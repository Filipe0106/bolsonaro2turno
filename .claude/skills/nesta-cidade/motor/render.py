"""Render de um vídeo a partir da pasta dele (historia.py + roteiro.txt [+ voz.mp3]).

    python3 -m motor.render videos/meu_video --folha            # prévia: 1 quadro por plano
    python3 -m motor.render videos/meu_video --stills 0,3.2,10  # quadros soltos em PNG
    python3 -m motor.render videos/meu_video --partes 4         # vídeo final + capa + QA

A historia.py define: ROTEIRO (ou usa roteiro.txt), ELENCO, planos(T), e opcionais
HUD(T) (contadores/carimbos), TITULO, LOOP=True, LEGENDA=True.
"""
import argparse
import importlib.util
import json
import math
import multiprocessing as mp
import os
import shutil
import subprocess
import sys

import cairo
import numpy as np

from . import legenda, luz, tempos
from .cenarios import CENAS
from .lib import H, W, clamp, ease_out, lerp

FPS = 30
INTERIORES = {"quarto", "cozinha", "sala", "corredor"}


class Video:
    def __init__(self, pasta, voz=None, fps=FPS):
        self.pasta = os.path.abspath(pasta)
        spec = importlib.util.spec_from_file_location("historia", os.path.join(self.pasta, "historia.py"))
        mod = importlib.util.module_from_spec(spec)
        sys.path.insert(0, self.pasta)
        spec.loader.exec_module(mod)
        self.mod = mod
        self.fps = fps
        work = os.path.join(self.pasta, "work")
        os.makedirs(work, exist_ok=True)
        roteiro = getattr(mod, "ROTEIRO", None)
        if roteiro is None:
            roteiro = open(os.path.join(self.pasta, "roteiro.txt"), encoding="utf-8").read()
        voz = voz or next((os.path.join(self.pasta, f) for f in ("voz.mp3", "voz.wav", "voz.m4a")
                           if os.path.exists(os.path.join(self.pasta, f))), None)
        self.voz = voz
        fix = os.path.join(work, "tempos_fix.json")
        if os.path.exists(fix):
            self.tempos = json.load(open(fix, encoding="utf-8"))
        else:
            self.tempos = tempos.calcular(roteiro, voz, fps)
            tempos.salvar(self.tempos, os.path.join(work, "tempos.json"))
        self.dur = self.tempos["dur"]
        self.n = int(round(self.dur * fps))
        T = lambda w, n=1: tempos.palavra(self.tempos, w, n)
        self.T = T
        self.elenco = mod.ELENCO
        self.planos = sorted(mod.planos(T), key=lambda p: p.t0)
        for a, b in zip(self.planos, self.planos[1:]):
            a.t1 = b.t0
        self.planos[-1].t1 = self.dur
        self.hud = mod.HUD(T) if hasattr(mod, "HUD") else []
        self.titulo = getattr(mod, "TITULO", None)
        self.loop = getattr(mod, "LOOP", True)
        self.usa_legenda = getattr(mod, "LEGENDA", True)
        self.blocos = legenda.blocos(self.tempos["palavras"])
        self.cortes = [p.t0 for p in self.planos[1:]]
        def lista(nome):   # KICKS/SHAKES/FLASH: lista de tempos ou função f(T)
            v = getattr(mod, nome, [])
            return list(v(T) if callable(v) else v)
        self.kicks = [p.t0 for p in self.planos if p.kick] + lista("KICKS")
        self.shakes = lista("SHAKES")
        self.flashes = lista("FLASH")

    # ------------------------------------------------------------ quadro
    def plano_em(self, t):
        p = self.planos[0]
        for q in self.planos:
            if t >= q.t0:
                p = q
        return p

    def boca(self, t):
        env = self.tempos["env"]
        i = int(t * self.fps)
        return env[i] if 0 <= i < len(env) else 0.0

    def quadro(self, t, escala=1.0, capa=False):
        surf = cairo.ImageSurface(cairo.FORMAT_RGB24, int(W * escala), int(H * escala))
        ctx = cairo.Context(surf)
        ctx.scale(escala, escala)
        p = self.plano_em(t)
        # loop: o último meio segundo volta para o cenário e o enquadramento do quadro 0
        fim_loop = self.loop and t >= self.dur - 0.5 and not capa
        if fim_loop:
            p = self.planos[0]
        k = clamp((t - p.t0) / max(0.01, p.t1 - p.t0))
        fx, fy, z = p.cam.em(k)
        if p is self.planos[0]:
            if capa:       # a capa é o quadro 0: enquadramento 6% mais fechado
                fx, fy, z = p.cam.fx, p.cam.fy, p.cam.z0 * 1.06
            elif fim_loop:  # fecha o zoom até ficar igual ao quadro 0
                kk = ease_out((t - (self.dur - 0.5)) / 0.5)
                fx, fy, z = p.cam.fx, p.cam.fy, p.cam.z0 * lerp(0.95, 1.06, kk)
            elif t < 0.5:  # abre com zoom inverso rápido a partir da capa
                z *= lerp(1.06, 1.0, ease_out(t / 0.5))
        # soco de zoom nos impactos e nos cortes marcados
        for tk in self.kicks:
            if 0 <= t - tk < 0.45:
                z *= 1 + 0.085 * (1 - ease_out((t - tk) / 0.45))
        sx = sy = 0.0
        for ts in self.shakes:
            if 0 <= t - ts < 0.3:
                a = 14 * (1 - (t - ts) / 0.3)
                sx, sy = a * math.sin(t * 90), a * math.cos(t * 77)
        # câmera humanizada: deriva leve e contínua
        sx += math.sin(t * 0.9) * 4
        sy += math.cos(t * 0.7) * 4
        rot = p.cam.rot + math.sin(t * 0.5) * 0.002
        ctx.save()
        ctx.translate(W / 2 + sx, H / 2 + sy)
        ctx.rotate(rot)
        ctx.scale(z, z)
        ctx.translate(-fx, -fy)
        CENAS[p.cena](ctx, t, **p.cena_kw)
        for e in p.extras:
            e.draw(ctx, t)
        for a in sorted(p.atores, key=lambda a: a.pos(k)[1]):
            x, y = a.pos(k)
            ex, mudou = a.expr_em(t)
            pulo = 0.0
            if a.pula or (mudou is not None and 0 <= t - mudou < 0.3):
                pulo = math.sin(clamp((t - (mudou or p.t0)) / 0.3) * math.pi) * 22
            pisca = 1.0 if (mudou is not None and 0 <= t - mudou < 0.08) else None
            self.elenco[a.quem].draw(ctx, x, y - pulo, a.s, t=t, expr=ex,
                                     boca=self.boca(t) if a.fala else 0.0, olhar=a.olhar,
                                     pisca=pisca, bracos=a.bracos, bracos_esq=a.bracos_esq,
                                     virado=a.virado, fala=a.fala)
        ctx.restore()
        # a luz pinta só o mundo; números, título e legenda ficam com a cor certa por cima
        surf.flush()
        buf = np.ndarray((surf.get_height(), surf.get_width(), 4), np.uint8, surf.get_data())
        modo = p.luz
        if modo == "noite" and p.cena in INTERIORES:   # azul só do lado de fora
            modo = "noite_dentro"
        luz.aplicar(buf, modo, 1.0, t)
        surf.mark_dirty()
        for h in self.hud:
            h.draw(ctx, t)
        if self.titulo:
            if capa or t < 0.4:
                self.titulo.draw(ctx, t, forcar=capa)
            elif fim_loop:
                self.titulo.draw(ctx, max(0.0, self.dur - t - 0.15))
        if self.usa_legenda and not capa:
            legenda.desenhar(ctx, self.blocos, t)
        surf.flush()
        for tf in self.flashes:
            if 0 <= t - tf < 0.2:
                luz.flash(buf, 1 - (t - tf) / 0.2)
        return surf, buf


# ------------------------------------------------------------- saídas
def _parte(args):
    pasta, voz, fps, i0, i1, out, escala = args
    v = Video(pasta, voz, fps)
    w, h = int(W * escala) // 2 * 2, int(H * escala) // 2 * 2
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra",
                           "-s", f"{int(W * escala)}x{int(H * escala)}", "-r", str(fps), "-i", "-",
                           "-vf", f"scale={w}:{h}", "-c:v", "libx264", "-preset", "veryfast",
                           "-crf", "16", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    for i in range(i0, i1):
        _, buf = v.quadro(i / fps, escala)
        ff.stdin.write(buf.tobytes())
    ff.stdin.close()
    ff.wait()
    return out


def render_video(pasta, voz=None, fps=FPS, partes=2, escala=1.0, trilha=True, titulo="video"):
    v = Video(pasta, voz, fps)
    out_dir = os.path.join(v.pasta, "out")
    work = os.path.join(v.pasta, "work")
    os.makedirs(out_dir, exist_ok=True)
    passo = math.ceil(v.n / partes)
    jobs = [(v.pasta, v.voz, fps, i, min(v.n, i + passo), os.path.join(work, f"p{k}.mp4"), escala)
            for k, i in enumerate(range(0, v.n, passo))]
    print(f"render: {v.n} quadros, {len(jobs)} partes, {v.dur:.1f}s")
    with mp.Pool(len(jobs)) as pool:
        arquivos = pool.map(_parte, jobs)
    lista = os.path.join(work, "lista.txt")
    with open(lista, "w") as f:
        f.writelines(f"file '{a}'\n" for a in arquivos)
    mudo = os.path.join(work, "mudo.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lista,
                    "-c", "copy", mudo], check=True)
    final = os.path.join(out_dir, f"{titulo}.mp4")
    if v.voz:
        entradas = ["-i", mudo, "-i", v.voz]
        filtro = "[1:a]loudnorm=I=-16:TP=-2[v]"
        if trilha:
            from .trilha import gerar
            wav = os.path.join(work, "trilha.wav")
            gerar(wav, v.dur, v.tempos)
            entradas += ["-i", wav]
            # trilha ~19 dB abaixo da voz, depois master a -14 LUFS
            filtro += ";[2:a]loudnorm=I=-35:TP=-9[m];[v][m]amix=inputs=2:normalize=0[mx];" \
                      "[mx]loudnorm=I=-14:TP=-1:LRA=11,aresample=48000[a]"
        else:
            filtro += ";[v]loudnorm=I=-14:TP=-1,aresample=48000[a]"
        subprocess.run(["ffmpeg", "-v", "error", "-y", *entradas, "-filter_complex", filtro,
                        "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-crf", "21",
                        "-preset", "medium", "-c:a", "aac", "-b:a", "192k", "-shortest",
                        "-movflags", "+faststart", final], check=True)
    else:
        shutil.copy(mudo, final)
    capa(v, os.path.join(out_dir, "capa.png"))
    qa(final)
    return final


def capa(v, path):
    surf, _ = v.quadro(0.0, 1.0, capa=True)
    surf.write_to_png(path)
    print("capa:", path)


def stills(v, ts, prefixo, escala=0.5):
    for t in ts:
        surf, _ = v.quadro(t, escala)
        surf.write_to_png(f"{prefixo}_{t:06.2f}.png")


def folha(v, path, cols=6, escala=0.25):
    """Prévia: um quadro do meio de cada plano, numa folha só, com o tempo."""
    from .lib import text_outline
    ps = v.planos
    tw, th = int(W * escala), int(H * escala)
    rows = math.ceil(len(ps) / cols)
    sheet = cairo.ImageSurface(cairo.FORMAT_RGB24, cols * tw, rows * th)
    c = cairo.Context(sheet)
    for i, p in enumerate(ps):
        t = (p.t0 + p.t1) / 2
        surf, _ = v.quadro(t, escala)
        c.set_source_surface(surf, (i % cols) * tw, (i // cols) * th)
        c.paint()
        text_outline(c, f"{i}  {p.t0:.1f}s", (i % cols) * tw + 8, (i // cols) * th + 30, 24,
                     fill=(1, 0.9, 0.2), align="left")
    sheet.write_to_png(path)
    print("folha:", path)


def qa(video):
    """Confere congelamento, quadro preto, loudness, tamanho e fps."""
    err = subprocess.run(["ffmpeg", "-i", video, "-vf", "freezedetect=n=0.001:d=0.4,blackdetect=d=0.1",
                          "-af", "ebur128=framelog=quiet", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    congel = err.count("freeze_start")
    preto = err.count("black_start")
    lufs = [l.strip() for l in err.splitlines() if l.strip().startswith("I:")][-1:]
    info = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries",
                           "stream=width,height,r_frame_rate:format=duration,size", "-of",
                           "compact", video], capture_output=True, text=True).stdout.strip()
    print(f"QA: congelamentos>=0,4s: {congel} | quadros pretos: {preto} | {' '.join(lufs)}\n    {info}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pasta")
    ap.add_argument("--voz")
    ap.add_argument("--fps", type=int, default=FPS)
    ap.add_argument("--partes", type=int, default=max(1, min(4, os.cpu_count() or 2)))
    ap.add_argument("--escala", type=float, default=1.0, help="0.5 = prévia rápida em 540x960")
    ap.add_argument("--sem-trilha", action="store_true")
    ap.add_argument("--titulo", default="video")
    ap.add_argument("--folha", action="store_true")
    ap.add_argument("--stills")
    ap.add_argument("--capa", action="store_true")
    a = ap.parse_args()
    if a.folha or a.stills or a.capa:
        v = Video(a.pasta, a.voz, a.fps)
        os.makedirs(os.path.join(v.pasta, "out"), exist_ok=True)
        if a.folha:
            folha(v, os.path.join(v.pasta, "out", "folha.png"))
        if a.stills:
            stills(v, [float(x) for x in a.stills.split(",")], os.path.join(v.pasta, "out", "still"))
        if a.capa:
            capa(v, os.path.join(v.pasta, "out", "capa.png"))
        return
    render_video(a.pasta, a.voz, a.fps, a.partes, a.escala, not a.sem_trilha, a.titulo)


if __name__ == "__main__":
    main()
