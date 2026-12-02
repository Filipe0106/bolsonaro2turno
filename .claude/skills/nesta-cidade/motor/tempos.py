"""Tempos de cada palavra a partir da voz (sem precisar de transcrição).

1. Lê o roteiro (palavras-chave entre *asteriscos*).
2. Acha os trechos de fala na voz (silencedetect do ffmpeg).
3. Distribui as palavras pelos trechos de fala na proporção das sílabas,
   encaixando as frases nas pausas quando o número bate.
4. Calcula o envelope de volume por quadro (para a boca abrir com a voz).

Sem voz (prévia), usa 3,0 palavras/s e um envelope falso.
Resultado em work/tempos.json; dá para corrigir à mão e rodar com --fix.
"""
import json
import re
import subprocess

import numpy as np

VOGAIS = re.compile(r"[aeiouáéíóúâêôãõàyü]+", re.I)


def silabas(w):
    w = re.sub(r"[^\wáéíóúâêôãõàçü]", "", w.lower())
    if not w:
        return 1
    if w.isdigit():
        return 2 * len(w)
    return max(1, len(VOGAIS.findall(w)))


def ler_roteiro(txt):
    pal = []
    frase = 0
    for tok in txt.split():
        chave = "*" in tok
        w = tok.replace("*", "")
        if not w:
            continue
        pal.append({"w": w, "chave": chave, "frase": frase, "s": silabas(w)})
        if w[-1] in ".!?…":
            frase += 1
    return pal


def duracao(audio):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                          "-of", "csv=p=0", audio], capture_output=True, text=True).stdout
    return float(out.strip())


def trechos_fala(audio, db=-35, minsil=0.18):
    err = subprocess.run(["ffmpeg", "-i", audio, "-af",
                          f"silencedetect=n={db}dB:d={minsil}", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    ini = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    fim = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    dur = duracao(audio)
    segs, cur = [], 0.0
    for a, b in zip(ini, fim + [dur] * (len(ini) - len(fim))):
        if a - cur > 0.05:
            segs.append((cur, a))
        cur = b
    if dur - cur > 0.05:
        segs.append((cur, dur))
    return segs, dur


def _mapear(pal, segs):
    """Espalha as sílabas pelo tempo de fala, segmento a segmento."""
    total_s = sum(p["s"] for p in pal)
    falado = sum(b - a for a, b in segs)
    # tempo de fala acumulado -> tempo real
    def real(x):
        for a, b in segs:
            if x <= b - a:
                return a + x
            x -= b - a
        return segs[-1][1]
    acc = 0
    for p in pal:
        p["t0"] = round(real(acc / total_s * falado), 3)
        acc += p["s"]
        p["t1"] = round(real(acc / total_s * falado - 0.02), 3)
    return pal


def alinhar(pal, segs):
    nfr = pal[-1]["frase"] + 1 if pal else 0
    # se as pausas maiores casam com as frases, alinha frase a frase
    grandes = sorted(range(len(segs) - 1), key=lambda i: segs[i + 1][0] - segs[i][1],
                     reverse=True)[:max(0, nfr - 1)]
    if nfr > 1 and len(segs) >= nfr:
        cortes = sorted(grandes)
        grupos, ini = [], 0
        for c in cortes + [len(segs) - 1]:
            grupos.append(segs[ini:c + 1])
            ini = c + 1
        if len(grupos) == nfr:
            for f in range(nfr):
                _mapear([p for p in pal if p["frase"] == f], grupos[f])
            return pal
    return _mapear(pal, segs)


def envelope(audio, fps, dur):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", audio, "-ac", "1", "-ar", "16000",
                          "-f", "s16le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768
    n = int(round(dur * fps))
    hop = 16000 / fps
    env = np.array([np.sqrt(np.mean(x[int(i * hop):int((i + 1) * hop)] ** 2) + 1e-9)
                    for i in range(n)])
    env = env / (np.percentile(env, 95) + 1e-6)
    return np.clip(env, 0, 1).round(3).tolist()


def calcular(roteiro, audio=None, fps=30, wps=3.0):
    pal = ler_roteiro(roteiro)
    if audio:
        segs, dur = trechos_fala(audio)
        alinhar(pal, segs)
        env = envelope(audio, fps, dur)
    else:   # prévia sem voz
        t = 0.3
        for p in pal:
            d = p["s"] / (wps * 2.0)
            p["t0"], p["t1"] = round(t, 3), round(t + d, 3)
            t += d + (0.35 if p["w"][-1] in ".!?" else 0.12 if p["w"][-1] in ",:" else 0.03)
        dur = t + 0.8
        env = []
        for i in range(int(dur * fps)):
            tt = i / fps
            ativo = any(p["t0"] <= tt < p["t1"] for p in pal)
            env.append(round(abs(np.sin(tt * 18)) * 0.9, 3) if ativo else 0.0)
    return {"dur": round(dur, 3), "fps": fps, "palavras": pal, "env": env}


def palavra(tempos, w, n=1):
    """Tempo (t0) da n-ésima ocorrência da palavra no roteiro. Use na história:
    T('quarto') -> corta/efeito exatamente quando ela é dita."""
    alvo = w.lower().strip(".,!?:;…*")
    k = 0
    for p in tempos["palavras"]:
        if p["w"].lower().strip(".,!?:;…") == alvo:
            k += 1
            if k == n:
                return p["t0"]
    raise KeyError(f"palavra '{w}' (ocorrência {n}) não está no roteiro")


def salvar(tempos, path):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(tempos, f, ensure_ascii=False, indent=1)
