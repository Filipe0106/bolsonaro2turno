"""Trilha própria, sintetizada, sem direitos autorais.

Marcha leve em Dó maior (pad + baixo + marimba + shaker) a 96 BPM. Fica em tom
menor e mais suave nas frases marcadas como virada (palavra 'Mas', 'Só que',
'Até que'), e some ~1,7 s nessas viradas, como pede o formato.
O mix final põe a trilha ~19 dB abaixo da voz (render.py).
"""
import wave

import numpy as np

SR = 44100
BPM = 96
MAIOR = [[48, 52, 55], [53, 57, 60], [55, 59, 62], [48, 52, 55]]      # C F G C
MENOR = [[45, 48, 52], [41, 45, 48], [43, 47, 50], [45, 48, 52]]      # Am F G Am
VIRADAS = ("mas", "só", "até", "então", "porém")


def nota(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def env(n, a=0.01, r=0.3):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / r)


def gerar(path, dur, tempos=None):
    n = int(dur * SR) + SR
    out = np.zeros(n, np.float32)
    beat = 60 / BPM
    viradas = []
    if tempos:
        pal = tempos["palavras"]
        for i, p in enumerate(pal):
            prev = pal[i - 1]["w"] if i else "."
            if p["w"].lower().strip(",.") in VIRADAS and prev[-1] in ".!?":
                viradas.append(p["t0"])
    t = 0.0
    compasso = 0
    while t < dur + 1:
        menor = any(v <= t < v + 6 for v in viradas)
        acorde = (MENOR if menor else MAIOR)[compasso % 4]
        dur_c = beat * 4
        i0, i1 = int(t * SR), min(n, int((t + dur_c) * SR))
        tt = np.arange(i1 - i0) / SR
        pad = sum(np.sin(2 * np.pi * nota(m + 12) * tt) for m in acorde) / 3
        pad *= np.minimum(1, tt / 0.4) * np.minimum(1, (dur_c - tt) / 0.4)
        out[i0:i1] += 0.18 * pad
        for b in range(4):          # baixo e marimba
            bi = int((t + b * beat) * SR)
            if bi >= n:
                break
            m = acorde[0] - 12 if b % 2 == 0 else acorde[2] - 12
            k = min(n - bi, int(beat * SR))
            tk = np.arange(k) / SR
            out[bi:bi + k] += 0.35 * np.sin(2 * np.pi * nota(m) * tk) * env(k, 0.01, 0.25)
            if not menor:
                mm = acorde[(b + compasso) % 3] + 24
                k2 = min(n - bi, int(0.5 * SR))
                tk2 = np.arange(k2) / SR
                out[bi:bi + k2] += 0.22 * np.sin(2 * np.pi * nota(mm) * tk2) * env(k2, 0.003, 0.12)
            for h in (0, 0.5):      # shaker
                hi = int((t + (b + h) * beat) * SR)
                k3 = min(n - hi, 1800)
                if k3 > 0:
                    out[hi:hi + k3] += 0.05 * np.random.default_rng(hi).standard_normal(k3) * env(k3, 0.001, 0.02)
        t += dur_c
        compasso += 1
    # silêncio na virada (~1,7 s) com entrada suave depois
    for v in viradas:
        a, b = int(v * SR), int((v + 1.7) * SR)
        if a < n:
            out[a:min(b, n)] *= 0.0
            c = min(n, b + int(0.6 * SR))
            out[b:c] *= np.linspace(0, 1, c - b)
    fade = int(1.0 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)
    out = out[: int(dur * SR)]
    out /= max(1e-6, np.abs(out).max()) * 1.1
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((out * 32767).astype(np.int16).tobytes())
    return path
