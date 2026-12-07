#!/usr/bin/env python3
"""Análise automática quadro a quadro de um vídeo.

Para CADA frame calcula: brilho, saturação, matiz média, contraste,
energia de movimento (diferença para o frame anterior), fluxo óptico
(magnitude e direção dominante), distância de histograma (detecção de corte).
Depois agrupa frames em planos (shots), extrai paleta dominante (k-means)
por plano e salva quadros-chave (início / meio / fim).

Uso: python3 analisar_frames.py VIDEO.mp4 PASTA_SAIDA ID_VIDEO
"""
import csv
import json
import math
import os
import sys

import cv2
import numpy as np
from sklearn.cluster import KMeans

CUT_THRESHOLD = 0.45      # distância Bhattacharyya de histograma HSV
MIN_SHOT_FRAMES = 6       # evita cortes falsos em flashes muito curtos


def color_name(rgb):
    r, g, b = [int(x) for x in rgb]
    h, s, v = cv2.cvtColor(np.uint8([[[b, g, r]]]), cv2.COLOR_BGR2HSV)[0, 0]
    h = int(h) * 2
    s = s / 255
    v = v / 255
    if v < 0.18:
        return "preto"
    if s < 0.15:
        if v > 0.85:
            return "branco"
        return "cinza claro" if v > 0.55 else "cinza escuro"
    if h < 15 or h >= 345:
        base = "vermelho"
    elif h < 40:
        base = "laranja" if s > 0.45 else "bege/pele"
    elif h < 65:
        base = "amarelo"
    elif h < 160:
        base = "verde"
    elif h < 195:
        base = "ciano"
    elif h < 250:
        base = "azul"
    elif h < 290:
        base = "roxo"
    else:
        base = "rosa/magenta"
    if base not in ("bege/pele",) and v < 0.45:
        base += " escuro"
    elif s < 0.4 and v > 0.7:
        base += " claro"
    return base


def palette(frames_small, k=6):
    px = np.concatenate([f.reshape(-1, 3) for f in frames_small]).astype(np.float32)
    if len(px) > 40000:
        idx = np.random.default_rng(0).choice(len(px), 40000, replace=False)
        px = px[idx]
    km = KMeans(n_clusters=k, n_init=3, random_state=0).fit(px)
    counts = np.bincount(km.labels_, minlength=k)
    order = np.argsort(-counts)
    out = []
    for i in order:
        bgr = km.cluster_centers_[i]
        rgb = bgr[::-1]
        out.append({
            "hex": "#%02x%02x%02x" % tuple(int(round(c)) for c in rgb),
            "nome": color_name(rgb),
            "proporcao": round(float(counts[i] / counts.sum()), 3),
        })
    return out


def direction_name(dx, dy):
    if math.hypot(dx, dy) < 0.15:
        return "estático"
    ang = math.degrees(math.atan2(-dy, dx)) % 360
    names = ["→ direita", "↗ dir-cima", "↑ cima", "↖ esq-cima",
             "← esquerda", "↙ esq-baixo", "↓ baixo", "↘ dir-baixo"]
    return names[int(((ang + 22.5) % 360) // 45)]


def main(video, outdir, vid):
    os.makedirs(os.path.join(outdir, "keyframes"), exist_ok=True)
    cap = cv2.VideoCapture(video)  # OpenCV aplica a rotação do metadado
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    rows = []
    prev_gray = None
    prev_hist = None
    small_frames = []
    n = 0
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        h, w = frame.shape[:2]
        small = cv2.resize(frame, (96, int(96 * h / w)), interpolation=cv2.INTER_AREA)
        gray = cv2.cvtColor(cv2.resize(frame, (144, int(144 * h / w))), cv2.COLOR_BGR2GRAY)
        hsv = cv2.cvtColor(small, cv2.COLOR_BGR2HSV)
        hist = cv2.calcHist([hsv], [0, 1], None, [30, 16], [0, 180, 0, 256])
        cv2.normalize(hist, hist)
        hist_d = 0.0 if prev_hist is None else float(
            cv2.compareHist(prev_hist, hist, cv2.HISTCMP_BHATTACHARYYA))
        if prev_gray is None:
            diff, mag, dx, dy = 0.0, 0.0, 0.0, 0.0
        else:
            diff = float(np.mean(cv2.absdiff(gray, prev_gray)))
            flow = cv2.calcOpticalFlowFarneback(prev_gray, gray, None, 0.5, 2, 9, 2, 5, 1.1, 0)
            fx, fy = flow[..., 0], flow[..., 1]
            m = np.hypot(fx, fy)
            mag = float(m.mean())
            moving = m > 0.5
            dx = float(fx[moving].mean()) if moving.any() else 0.0
            dy = float(fy[moving].mean()) if moving.any() else 0.0
        hue = hsv[..., 0].astype(np.float32) * 2 * np.pi / 180
        sat = hsv[..., 1].astype(np.float32)
        hx = float((np.cos(hue) * sat).sum()); hy = float((np.sin(hue) * sat).sum())
        rows.append({
            "frame": n,
            "tempo_s": round(n / fps, 3),
            "brilho": round(float(hsv[..., 2].mean()) / 255, 4),
            "saturacao": round(float(sat.mean()) / 255, 4),
            "matiz_media_graus": round(math.degrees(math.atan2(hy, hx)) % 360, 1),
            "contraste": round(float(gray.std()) / 255, 4),
            "diferenca_frame": round(diff, 3),
            "fluxo_magnitude": round(mag, 4),
            "fluxo_dx": round(dx, 3),
            "fluxo_dy": round(dy, 3),
            "direcao_movimento": direction_name(dx, dy),
            "dist_histograma": round(hist_d, 4),
        })
        small_frames.append(small)
        prev_gray, prev_hist = gray, hist
        n += 1
    cap.release()

    # --- detecção de cortes / planos
    # corte = salto de histograma OU pico isolado de diferença de pixels
    # (os vídeos usam muitos cortes dentro do mesmo cenário, com cores parecidas)
    diffs = np.array([r["diferenca_frame"] for r in rows])
    cuts = [0]
    for r in rows[1:]:
        i = r["frame"]
        neigh = np.concatenate([diffs[max(1, i - 6):i], diffs[i + 1:i + 7]])
        local = float(np.median(neigh)) if len(neigh) else 0.0
        spike = diffs[i] > 30 and diffs[i] > 3.0 * max(local, 3.0)
        if (r["dist_histograma"] > CUT_THRESHOLD or spike) and i - cuts[-1] >= MIN_SHOT_FRAMES:
            cuts.append(i)
    bounds = list(zip(cuts, cuts[1:] + [n]))

    cap = cv2.VideoCapture(video)
    shots = []
    for si, (a, b) in enumerate(bounds, 1):
        seg = rows[a:b]
        mags = [r["fluxo_magnitude"] for r in seg[1:]] or [0]
        sdx = sum(r["fluxo_dx"] for r in seg[1:]); sdy = sum(r["fluxo_dy"] for r in seg[1:])
        nk = max(1, len(seg) - 1)
        energia = float(np.mean(mags))
        nivel = ("parado" if energia < 0.15 else "sutil" if energia < 0.6
                 else "moderado" if energia < 1.8 else "intenso")
        kf = {}
        for tag, fi in (("inicio", a), ("meio", (a + b - 1) // 2), ("fim", b - 1)):
            cap.set(cv2.CAP_PROP_POS_FRAMES, fi)
            ok, fr = cap.read()
            if ok:
                name = f"{vid}_plano{si:03d}_{tag}_f{fi:05d}.jpg"
                fr = cv2.resize(fr, (360, int(360 * fr.shape[0] / fr.shape[1])))
                cv2.imwrite(os.path.join(outdir, "keyframes", name), fr,
                            [cv2.IMWRITE_JPEG_QUALITY, 82])
                kf[tag] = f"keyframes/{name}"
        step = max(1, (b - a) // 12)
        shots.append({
            "plano": si,
            "frame_inicio": a,
            "frame_fim": b - 1,
            "inicio_s": round(a / fps, 2),
            "fim_s": round((b - 1) / fps, 2),
            "duracao_s": round((b - a) / fps, 2),
            "energia_movimento": round(energia, 3),
            "nivel_movimento": nivel,
            "pico_movimento": round(float(max(mags)), 3),
            "direcao_predominante": direction_name(sdx / nk, sdy / nk),
            "brilho_medio": round(float(np.mean([r["brilho"] for r in seg])), 3),
            "saturacao_media": round(float(np.mean([r["saturacao"] for r in seg])), 3),
            "paleta": palette(small_frames[a:b:step]),
            "keyframes": kf,
        })
    cap.release()

    with open(os.path.join(outdir, "frames.csv"), "w", newline="") as f:
        wr = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        wr.writeheader(); wr.writerows(rows)
    meta = {
        "video": vid, "fps": fps, "total_frames": n,
        "duracao_s": round(n / fps, 2),
        "resolucao_exibida": f"{small_frames[0].shape[1]}x{small_frames[0].shape[0]} (proporção)",
        "num_planos": len(shots),
        "duracao_media_plano_s": round(n / fps / len(shots), 2),
        "paleta_global": palette(small_frames[::15], k=10),
        "planos": shots,
    }
    with open(os.path.join(outdir, "planos.json"), "w") as f:
        json.dump(meta, f, ensure_ascii=False, indent=1)
    print(vid, n, "frames,", len(shots), "planos")


if __name__ == "__main__":
    main(*sys.argv[1:4])
