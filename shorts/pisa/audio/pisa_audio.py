# Pisa short soundtrack: event table -> synthesized SFX (sfx_gen.py) + an original 6/8 tarantella-style score
# (instruments.py), ducked under the voice. Mix rule: voice unchanged, music +3 dB, SFX -6 dB (vs. the template's
# reference balance: music -13 LU and SFX -7.7 LU relative to the voice before the offsets); one equal master gain
# and a true-peak limiter at -1.2 dBTP. Output: mix.wav (48 kHz, exact picture length), stems, cues.md.
import json
import os
import sys
import numpy as np
from scipy import ndimage, signal

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, st, pan, place, fades, dbg, read_wav, write_wav, integrated, true_peak, phase, modal, colored, make_ir, convolve_st
import sfx_gen as G
import instruments as I

ROOT = os.path.dirname(HERE)
FPS = 30
TOTAL = 2120
DUR = TOTAL / FPS
N = ns(DUR)
WORDS = json.load(open(os.path.join(ROOT, "voice", "words.json")))

import unicodedata, re
def _norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9-]", "", s)
def at(w, after=0.0, n=1):
    k, c = _norm(w), 0
    for x in WORDS:
        if x["s"] < after:
            continue
        if _norm(x["w"]) == k:
            c += 1
            if c == n:
                return float(x["s"])
    raise KeyError(w)

W = {k: at(*v) if isinstance(v, tuple) else at(v) for k, v in dict(
    estourou="estourou", grana="grana", sino="sino", mole="mole", pudim="pudim", cinco="Cinco", pender="pender", ih="Ih",
    ai="Aí", tapa="tapa", obra="obra", quase="quase", cem="cem", salvou="salvou", continuassem="continuassem",
    empilhando="empilhando", era="era", benca="bença", felizmente="Felizmente", voltou="voltou", infelizmente="Infelizmente",
    mestre="mestre-de-obras", fez="fez", torto="torto", resultado="Resultado", curvada="curvada", banana="banana", praia="praia",
    pisou="Pisou", afunda="afunda", esperou="Esperou", escorre="escorre", firma="firma", em1934=("Em", 48), mussolini="Mussolini",
    vergonha="vergonha", mandou="mandou", cimento="cimento", entortou="entortou", toma="Toma", em1990=("Em", 56),
    fecharam="fecharam", engenheiros="engenheiros", tiraram="tiraram", colherada="colherada", voltou2=("voltou", 62),
    quarenta="quarenta", centimetros="centímetros", endireitar="Endireitar", naoNe=("não", 66), ninguem="Ninguém",
    reta="reta").items()}
FLASH = 101 / FPS
LEAD = 2 / FPS
# shot starts (frames, from story.ts)
SH = [0, 73, 106, 329, 465, 605, 682, 758, 812, 892, 946, 1103, 1236, 1449, 1582, 1665, 1691, 1763, 1869, 1943, TOTAL]
sh = lambda i: (SH[i - 1] / FPS, SH[i] / FPS)

R = rng(1173)


# ================================================================ extra effects (own synthesis)
def boing(r, f0=180, dur=0.7, down=True, depth=0.35):
    t = tt(dur)
    f = f0 * (1 + (0.6 if down else -0.35) * np.exp(-t / 0.08)) * (1 + depth * np.exp(-t / 0.25) * np.sin(TAU * 11 * t))
    y = np.sin(phase(f)) * np.exp(-t / (dur * 0.35)) + 0.3 * np.sin(2 * phase(f)) * np.exp(-t / (dur * 0.2))
    return fades(y, 0.002, 0.05)


def slide_whistle(r, f0, f1, dur):
    t = tt(dur)
    f = f0 * (f1 / f0) ** (t / dur)
    y = np.sin(phase(f * (1 + 0.006 * np.sin(TAU * 6 * t)))) + 0.04 * lp(r.standard_normal(len(t)), 3000)
    env = np.minimum(1, t / 0.03) * np.minimum(1, (dur - t) / 0.06)
    return fades(y * env, 0.003, 0.03)


def coins(r, n=7, spread=0.6):
    out = np.zeros(ns(spread + 0.4))
    for k in range(n):
        y = G.clink(r, r.uniform(2600, 5200), dur=0.25, bright=1.2)
        i = ns(r.uniform(0, spread))
        out[i:i + len(y)] += y * r.uniform(0.5, 1.0)
    return out


def squish(r, dur=0.45, f=220):
    t = tt(dur)
    nz = r.standard_normal(len(t))
    y = G.resbank(nz, [(f * (1 + 0.5 * np.exp(-0.0)), 6, 1.0), (f * 2.3, 8, 0.5)]) if hasattr(G, "resbank") else bp(nz, f, f * 4)
    env = np.exp(-t / (dur * 0.35)) * np.minimum(1, t / 0.015)
    gl = np.sin(phase(f * 0.7 * (1 - 0.4 * t / dur))) * np.exp(-t / 0.12)
    return fades(lp(y, 1800) * env * 0.6 + gl * 0.5, 0.002, 0.04)


def jelly(r, dur=1.1):
    t = tt(dur)
    f = 95 * (1 + 0.25 * np.sin(TAU * 7 * t) * np.exp(-t / 0.35))
    y = np.sin(phase(f)) * np.exp(-t / 0.4) + 0.3 * squish(r, dur, 300)[: len(t)]
    return fades(y, 0.003, 0.05)


def thud(r, f0=60, dur=1.2, big=1.0):
    t = tt(dur)
    y = np.sin(phase(f0 * (1 + 0.8 * np.exp(-t / 0.03)))) * np.exp(-t / 0.25) * 1.4
    y += lp(r.standard_normal(len(t)), 900) * np.exp(-t / 0.12) * 0.7
    y += bp(r.standard_normal(len(t)), 200, 3000) * np.exp(-t / 0.02) * 0.6
    return fades(y * big, 0.0, 0.1)


def scrape(r, dur=0.35):
    t = tt(dur)
    nz = r.standard_normal(len(t))
    y = bp(nz, 900, 5000) * (0.5 + 0.5 * np.sin(TAU * 38 * t) ** 2) * np.sin(np.pi * t / dur) ** 0.6
    y += 0.4 * lp(nz, 600) * np.sin(np.pi * t / dur)  # soil
    return fades(y * 0.6, 0.004, 0.03)


def whistle_blast(r, dur=0.6):
    t = tt(dur)
    f = 2900 * (1 + 0.025 * np.sign(np.sin(TAU * 28 * t)))
    y = np.sin(phase(f)) + 0.3 * bp(r.standard_normal(len(t)), 2000, 6000)
    env = np.minimum(1, t / 0.02) * np.minimum(1, (dur - t) / 0.05)
    return fades(y * env * 0.5, 0.002, 0.02)


def shimmer(r, dur=1.0, up=True):
    out = np.zeros(ns(dur + 1.2))
    notes = [76, 79, 83, 86, 88, 91] if up else [91, 88, 86, 83, 79, 76]
    for k, m in enumerate(notes):
        y = I.glock(I.m2f(m), 0.5, r, 1.0)
        i = ns(k * dur / len(notes))
        out[i:i + len(y)] += y
    return out


def waves(dur, r):
    n = ns(dur)
    t = np.arange(n) / SR
    nz = colored(n, r, 0.8)
    swell = 0.55 + 0.45 * np.sin(TAU * t / 4.2 - 1.2) ** 2
    return lp(nz, 1400) * swell * 0.5 + hp(nz, 3500) * swell ** 3 * 0.12


# ================================================================ SFX timeline
sfx = np.zeros((2, N))
CUES = []


def add(x, t, g_db=0.0, p=0.0, name=""):
    x = np.asarray(x, float)
    y = pan(x, p) if x.ndim == 1 else x
    place(sfx, y, t, dbg(g_db))
    if name:
        CUES.append((t, name))


def bed(x, a, b, g_db, fade=0.4, p=0.0, name=""):
    n = ns(b - a)
    x = x[:n] if x.ndim == 1 else x[:, :n]
    k = np.ones(n); f = min(ns(fade), n // 2)
    k[:f] = np.linspace(0, 1, f); k[n - f:] = np.linspace(1, 0, f)
    x = x * k if x.ndim == 1 else x * k[None]
    add(x, a, g_db, p, name)


# ambience beds per place (birds + breeze in the piazza, wind on the field, waves on the beach)
for i in range(1, 21):
    a, b = sh(i)
    place_ = {2: "field", 6: "field", 13: "beach"}.get(i, "piazza")
    if place_ == "piazza":
        bed(G.bird_chirps(b - a + 0.5, R, 0.35) * 0.5 + G.breeze(b - a + 0.5, R, 0.5), a, b, -20, 0.15)
    elif place_ == "field":
        bed(G.breeze(b - a + 0.5, R, 1.1, 0.3), a, b, -17, 0.1)
    else:
        bed(waves(b - a + 0.5, R) + G.bird_chirps(b - a + 0.5, R, 0.2, "gull") * 0.3 if True else 0, a, b, -15, 0.2)
# hook crowd + camera clicks
bed(G.babble(sh(1)[1] + 0.3, R, 160, 1.0) * 0.4 + G.babble(sh(1)[1] + 0.3, R, 120, 0.95) * 0.4, 0, sh(1)[1], -22, 0.2, name="tourist murmur")
for tc in (0.8, 1.7):
    add(G.clink(R, 3000, 0.05) + hp(R.standard_normal(ns(0.05)), 2000) * np.exp(-tt(0.05) / 0.01), tc, -14, 0.4, "camera click")
# 2: sword clash
add(G.whoosh(0.35, R, 0.28, 600, 3000), W["estourou"] - 0.32, -8, -0.2)
for k, f0 in enumerate((2400, 3300, 1900)):
    add(G.clink(R, f0, 0.9, 1.3) * 1.6, W["estourou"] + k * 0.012, -3, (k - 1) * 0.2, "sword clash" if not k else "")
add(G.oof(R, "oof"), W["estourou"] + 0.18, -10, 0.25)
add(G.whoosh(0.5, R, 0.42, 300, 5000, tail=0.15), FLASH - 0.42, -9, 0, "flash whoosh")
# 3: coins, model ding
add(coins(R), W["grana"] - LEAD, -9, 0.2, "coins")
add(I.glock(I.m2f(84), 0.7, R, 1.6), W["sino"] - LEAD, -10, 0.1, "model ding")
add(I.glock(I.m2f(91), 0.5, R, 1.6), W["sino"] + 0.09, -12, 0.1)
for k in range(8):
    add(G.hammer_hit(R, 0.5), sh(3)[0] + 1.2 + k * 0.53 + R.uniform(0, 0.1), -22, -0.3 + 0.08 * k)
# 4: mud squelch + jelly wobble
add(squish(R, 0.5, 160), W["mole"] - LEAD, -6, 0.1, "mud squish")
add(jelly(R), W["pudim"] - LEAD, -5, -0.1, "pudding wobble")
add(boing(R, 260, 0.5), W["pudim"] + 0.02, -12, -0.1)
# 5: three floors hammered up, creak, "ih"
for k in range(3):
    t0 = W["cinco"] + 0.05 + k * 0.55
    for j in range(2):
        add(G.hammer_hit(R, 0.8), t0 + j * 0.2, -13, 0.2 - 0.2 * j)
add(G.creak(1.0, R, 70, 40, G.TIMBER, scale=0.8), W["pender"] - 0.1, -6, 0, "tower creak")
add(G.whoa(R, 140, 0.6), W["ih"] - LEAD, -11, 0.3, "workers whoa")
# 6: armies charge and clash
for k in range(int((W["tapa"] - W["ai"]) / 0.25)):
    add(G.boot(R, 1.0) * 0.8, W["ai"] + k * 0.25, -13, -0.3 if k % 2 else 0.3)
add(G.whoosh(0.4, R, 0.3, 400, 2600), W["tapa"] - 0.32, -9)
for k in range(6):
    add(G.clink(R, R.uniform(1800, 3600), 0.8, 1.2) * 1.4, W["tapa"] + k * 0.035, -4, R.uniform(-0.6, 0.6), "battle clash" if not k else "")
add(thud(R, 70, 0.8, 0.8), W["tapa"], -9)
add(G.hurrah(R, 130, 1.0), W["tapa"] + 0.25, -14, -0.4)
add(G.hurrah(R, 115, 0.95), W["tapa"] + 0.3, -14, 0.4)
# 7: work stops; time-lapse
add(G.whoosh(0.6, R, 0.15, 500, 2500, tail=0.3), W["obra"] - 0.1, -10, 0.4, "worker runs off")
for k in range(5):
    add(G.whoosh(0.5, R, 0.25, 300, 1400, tail=0.2), W["quase"] + k * 0.42, -18, -0.6 + 0.3 * k)
for k in range(7):
    add(G.bird_chirps(1.6, R, 4.0)[ns(0.2):], W["quase"] + k * 0.28, -16, R.uniform(-0.5, 0.5))
add(boing(R, 600, 0.25, False, 0.1), W["cem"] - LEAD, -14, 0.2, "nest pop")
# 8: sparkle
add(I.triangle(0.6, R, 1.6), W["salvou"] - LEAD, -12, 0.2, "triangle")
# 9: dream: fast hammering, big creak, the fall
for k in range(10):
    add(G.hammer_hit(R, 0.6), W["continuassem"] + 0.1 + k * 0.2, -16, R.uniform(-0.4, 0.4))
add(G.creak(1.2, R, 60, 30, G.TIMBER, scale=0.7), W["era"] - 0.2, -5, 0, "dream creak")
add(G.whoosh(1.0, R, 0.9, 150, 1500, tail=0.1), W["benca"] - 0.9, -7, 0.2)
add(thud(R, 45, 2.0, 1.6), W["benca"] + 0.02, -1, 0, "tower crash")
add(G.timber_tear(R, 0.8) * 0.8, W["benca"] + 0.02, -8, 0.3)
add(G.whoa(R, 120, 0.8), W["era"] + 0.05, -12, -0.4)
# 10-11: resume; master builder; banana
add(G.hurrah(R, 140, 1.05), W["voltou"], -14, 0.3, "workers cheer")
for k in range(6):
    add(G.hammer_hit(R, 0.7), W["fez"] + k * 0.32, -15, R.uniform(-0.3, 0.3))
add(G.creak(1.4, R, 90, 60, G.WOOD, scale=0.9), W["torto"] - 0.3, -9, 0)
add(slide_whistle(R, 500, 1400, 0.55), W["banana"] - 0.2, -10, 0.2, "banana slide whistle")
add(boing(R, 200, 0.6), W["banana"] + 0.35, -12, 0.2)
# 13: beach
add(G.whoosh(0.35, R, 0.25, 500, 2000), W["pisou"] - LEAD, -12, -0.3)
add(squish(R, 0.7, 140) + G.splash_big(R)[: ns(0.7)] * 0.15, W["pisou"] - LEAD + 0.32, -5, -0.3, "wet sand squelch")
add(G.bubbles(1.0, R, 18), W["afunda"] - 0.1, -11, -0.3)
add(G.whoa(R, 150, 0.5), W["afunda"], -13, -0.3)
add(I.whistle([(0.0, 0.4, 79), (0.4, 0.4, 76)], R) if False else I.glock(I.m2f(79), 0.4, R, 1.0), W["esperou"], -18, 0.3)
add(G.boot(R, 1.2) * 1.5, W["firma"] - LEAD + 0.12, -6, 0.3, "firm step")
add(I.triangle(0.5, R, 1.2), W["firma"] + 0.1, -14, 0.3)
# 14-16: Mussolini, cement, "Toma"
add(I.timpani(I.m2f(38), 0.8, R, 2.0), W["mussolini"] - LEAD, -10, 0, "timpani")
add(I.timpani(I.m2f(38), 0.9, R, 2.0), W["vergonha"] - LEAD, -10, 0)
for k in range(3):
    add(squish(R, 0.6, 110), W["cimento"] + k * 0.15, -8, 0.2 * (k - 1), "cement pour" if not k else "")
add(G.creak(0.9, R, 55, 35, G.TIMBER, scale=0.75), W["entortou"] - 0.1, -4, 0, "tower lurch")
add(thud(R, 55, 1.0, 1.0), W["entortou"] + 0.05, -6)
add(G.whoosh(0.3, R, 0.25, 300, 1800), W["toma"] - 0.5, -12)
add(thud(R, 80, 0.6, 0.7), W["toma"] - 0.25, -8, 0.3, "dust puff")
add(G.oof(R, "oof", 105), W["toma"] - 0.15, -9, 0.3)
add(boing(R, 900, 0.8, True, 0.1) * 0.4, W["toma"], -16, 0.3)
# 17-19: 1990
add(whistle_blast(R, 0.55), W["fecharam"] - LEAD, -12, 0.2, "whistle")
for k in range(8):
    add(G.boot(R, 0.4) * 0.5, W["fecharam"] + 0.2 + k * 0.33, -20, 0.4)
for k in range(int((sh(18)[1] - W["colherada"]) / 0.45)):
    t0 = W["colherada"] + k * 0.45
    add(scrape(R) if k % 2 == 0 else G.clink(R, 2200, 0.2) * 0.6, t0, -11 if k % 2 == 0 else -15, -0.4, "spoon scoops" if not k else "")
add(G.creak(1.6, R, 40, 90, G.TIMBER, scale=0.8), W["voltou2"], -9, 0, "tower eases back")
add(G.hurrah(R, 130, 1.0), W["quarenta"], -14, -0.3, "engineers cheer")
add(G.hurrah(R, 150, 1.05), W["quarenta"] + 0.05, -14, 0.3)
# 20: magic straightening, snap back, laugh
add(shimmer(R, 0.5, True), W["endireitar"] - 0.05, -10, 0, "magic shimmer")
add(G.creak(0.3, R, 120, 200, G.WOOD), W["endireitar"], -12)
add(G.whoa(R, 160, 0.4), W["endireitar"] + 0.3, -15, 0.3)
add(boing(R, 150, 0.9), W["naoNe"] - LEAD, -6, 0, "snap-back boing")
add(G.creak(0.4, R, 80, 50, G.TIMBER), W["naoNe"], -10)
add(G.babble(1.4, R, 170, 1.1, rate=7) * 0.6, W["naoNe"] + 0.3, -18, 0.2, "crowd laugh")
add(G.applause(2.5, R, 30), W["reta"] - 0.3, -20, 0, "applause")

# ================================================================ score (6/8, bar = 1 s, eighth = 1/6 s)
E = 1 / 6
music = np.zeros((2, N))
CH = {"Am": [57, 60, 64], "E7": [52, 56, 59, 62], "Dm": [50, 53, 57], "C": [48, 52, 55], "G7": [43, 47, 50, 53], "F": [53, 57, 60]}
ROOTS = {"Am": 45, "E7": 40, "Dm": 38, "C": 36, "G7": 43, "F": 41}
PROG_MIN = ["Am", "E7", "E7", "Am", "Am", "Dm", "E7", "Am"]
PROG_MAJ = ["C", "G7", "G7", "C", "C", "F", "G7", "C"]


def mput(x, t, g=0.0, p=0.0):
    x = np.asarray(x, float)
    place(music, pan(x, p) if x.ndim == 1 else x, t, dbg(g))


def tarantella(t0, t1, prog, vel=1.0, mel=True, perc=True, transpose=0, seed=0):
    r = rng(seed)
    nb = int(np.floor((t1 - t0) + 1e-6))
    for b in range(nb):
        tb = t0 + b
        ch = prog[b % len(prog)]
        notes = [n + transpose for n in CH[ch]]
        root = ROOTS[ch] + transpose
        # bass on beats 1 and 2 (dotted quarters)
        mput(I.pluck(I.m2f(root - 12), 0.9 * vel, r, 0.5, 0.3), tb, -4, -0.1)
        mput(I.pluck(I.m2f(root - 5), 0.7 * vel, r, 0.45, 0.3), tb + 0.5, -6, -0.1)
        # guitar after-beats (eighths 2,3,5,6)
        for k in (1, 2, 4, 5):
            for n in notes[:3]:
                mput(I.pluck(I.m2f(n), 0.35 * vel, r, 0.25, 0.7), tb + k * E + r.uniform(0, 0.006), -12, 0.25)
        if mel:
            # mandolin melody: chord-tone run up and back, tremolo on the long notes
            line = [notes[0] + 12, notes[1] + 12, notes[2] + 12, notes[1] + 12 + (2 if b % 2 else 0), notes[0] + 12, notes[2]]
            if b % 4 == 3:
                line = [notes[2] + 12] * 3 + [notes[0] + 12] * 3
            for k, m in enumerate(line):
                if b % 4 == 3 and k % 3:
                    continue
                if b % 4 == 3:  # tremolo
                    for j in range(9):
                        mput(I.pluck(I.m2f(m), 0.45 * vel * (1 - j / 14), r, 0.12, 0.9), tb + k * E + j * E / 3, -9, -0.25)
                else:
                    mput(I.pluck(I.m2f(m), 0.6 * vel, r, 0.3, 0.9), tb + k * E, -8, -0.25)
        if perc:
            for k in range(6):
                mput(I.brush(0.35 if k in (0, 3) else 0.18, r, 0.2), tb + k * E, -15, 0.35)
            if b % 2 == 1:
                mput(I.triangle(0.25, r, 0.6), tb + 0.5, -20, 0.4)


def chord_hit(t, ch, vel=0.8, dur=1.2, transpose=0, g=0.0):
    r = rng(int(t * 100))
    for n in CH[ch]:
        mput(I.pluck(I.m2f(n + transpose), vel, r, dur, 0.6), t, -6 + g, 0.1)
    mput(I.pluck(I.m2f(ROOTS[ch] - 12 + transpose), vel, r, dur, 0.3), t, -3 + g)


# hook: quiet pizz, stops at the flash
tarantella(0.0, 3.0, PROG_MIN, 0.6, mel=False, perc=False, seed=1)
chord_hit(3.0, "E7", 0.6)
# main groove
tarantella(FLASH + 0.1, 24.1, PROG_MIN, 1.0, seed=2)
# dream: sustained pad + timpani roll crescendo, crash on "bença", silence till "Felizmente"
mput(I.pad([I.m2f(n) for n in (50, 53, 57)], 2.2, 0.5, R, 0.8, 0.6), 24.1, -6)
mput(I.pad([I.m2f(n) for n in (52, 56, 59, 62)], 2.6, 0.55, R, 0.3, 0.3), 26.3, -6)
for k in range(int((W["benca"] - W["continuassem"]) * 14)):
    tk = W["continuassem"] + k / 14
    u = (tk - W["continuassem"]) / (W["benca"] - W["continuassem"])
    mput(I.timpani(I.m2f(40), 0.25 + 0.6 * u, R, 0.6), tk, -14 + 8 * u)
mput(I.cymbal(0.9, R, 2.4), W["benca"] + 0.02, -9)
# luckily: bright major lift; unluckily: back to minor
chord_hit(W["felizmente"] - LEAD, "C", 0.8, 1.6)
mput(I.glock(I.m2f(84), 0.6, R, 1.6), W["felizmente"] - LEAD, -12)
tarantella(W["felizmente"] + 0.6, W["infelizmente"] - 0.1, PROG_MAJ, 0.8, perc=False, seed=3)
chord_hit(W["infelizmente"] - LEAD, "Dm", 0.7, 1.2, g=-2)
tarantella(W["infelizmente"] + 0.9, W["praia"] - 1.2, PROG_MIN, 0.95, seed=4)
# beach: light, no bass percussion
tarantella(W["praia"] - 1.2 + 0.15, W["em1934"] - 0.2, PROG_MAJ, 0.6, mel=True, perc=False, transpose=5, seed=5)
# Mussolini: pompous 2-beat march in D minor (tuba + snare), stop on "Toma"
mt0, mt1 = W["em1934"] - 0.1, W["toma"] - 0.3
for b in range(int((mt1 - mt0) / 1.0)):
    tb = mt0 + b
    root = [38, 33, 38, 33, 34, 33, 38, 33][b % 8]
    mput(I.brass(I.m2f(root), 0.3, 0.7, R, "tuba"), tb, -6)
    mput(I.brass(I.m2f(root + 7), 0.3, 0.55, R, "tuba"), tb + 0.5, -9)
    mput(I.snare(0.5, R, 0.25), tb + 0.5, -14, 0.2)
    mput(I.snare(0.25, R, 0.2), tb + 0.75, -18, 0.2)
mput(I.cymbal(0.7, R, 1.8), W["toma"] - 0.25, -14)
# 1990: light pizz in C, glock tune
tarantella(W["em1990"] - 0.05, W["endireitar"] - 0.3, PROG_MAJ, 0.75, perc=True, seed=6)
mput(I.cymbal(0.5, R, 1.6), W["quarenta"], -18)
# ending: hold a high shimmer pad on "Endireitar", groove back on "não", cadence after "reta"
mput(I.pad([I.m2f(n) for n in (72, 76, 79)], 1.0, 0.35, R, 0.1, 0.4), W["endireitar"] - 0.1, -10)
tarantella(W["naoNe"] + 0.1, W["reta"] + 0.5, PROG_MIN, 0.95, seed=7)
chord_hit(W["reta"] + 0.55, "E7", 0.8, 0.5)
chord_hit(W["reta"] + 1.05, "Am", 0.95, 1.6, g=1)
mput(I.cymbal(0.5, R, 1.6), W["reta"] + 1.05, -16)

# room
ir = make_ir(0.9, 7)
music = 0.8 * music + 0.25 * convolve_st(music, ir)[:, :N]
sfx = 0.9 * sfx + 0.12 * convolve_st(sfx, make_ir(0.6, 9))[:, :N]

# ================================================================ mix
vraw, sr = read_wav(os.path.join(ROOT, "voice", "voice.wav"))
assert sr == SR
v = np.zeros(N); vv = vraw[0]; v[: min(N, len(vv))] = vv[:N]
voice = st(v)
Lv = integrated(voice)
# ducking from the word timings (key = words.json)
ctrl = 1000
va = np.zeros(int(DUR * ctrl) + 2)
for w in WORDS:
    va[max(0, int((w["s"] - 0.08) * ctrl)): int((w["e"] + 0.15) * ctrl)] = 1
env = np.zeros_like(va); e = 0.0
ka, kr = 1 - np.exp(-1 / (0.07 * ctrl)), 1 - np.exp(-1 / (0.45 * ctrl))
for i in range(len(va)):
    e += (va[i] - e) * (ka if va[i] > e else kr); env[i] = e
duck = dbg(np.interp(np.arange(N) / SR, np.arange(len(va)) / ctrl, -4.0 * env))
music *= duck[None]
# balance: template reference (music -13 LU, SFX -7.7 LU vs voice) + standard offsets (music +3 dB, SFX -6 dB)
Lm, Ls = integrated(music), integrated(sfx)
gm = dbg(Lv - 13.0 + 3.0 - Lm)
gs = dbg(Lv - 7.7 - 6.0 - Ls)
music *= gm; sfx *= gs
mix = voice + music + sfx
# one equal master gain to -15 LUFS integrated, then the true-peak limiter (-1.2 dBTP)
Lmix = integrated(mix)
G_ = dbg(-15.0 - Lmix)
mix *= G_
sys.path.insert(0, HERE)
from mix import limiter  # template limiter (4x oversampled, look-ahead)
mix, gr = limiter(mix, -1.2)
out = HERE
write_wav(os.path.join(out, "mix.wav"), mix)
write_wav(os.path.join(out, "stem_voice.wav"), voice * G_)
write_wav(os.path.join(out, "stem_music.wav"), music * G_)
write_wav(os.path.join(out, "stem_sfx.wav"), sfx * G_)
rep = dict(samples=mix.shape[1], seconds=mix.shape[1] / SR, mix_lufs=integrated(mix), mix_tp=true_peak(mix),
           voice_lufs=integrated(voice * G_), music_lufs=integrated(music * G_), sfx_lufs=integrated(sfx * G_),
           master_gain_db=20 * np.log10(G_), max_gr_db=-20 * np.log10(gr.min()))
with open(os.path.join(out, "cues.md"), "w") as f:
    f.write("# Pisa short - soundtrack cues\n\nAll sound original (numpy synthesis). Voice: ElevenLabs take B, gain only.\n\n")
    f.write("## Loudness\n" + "\n".join(f"- {k}: {v:.2f}" if isinstance(v, float) else f"- {k}: {v}" for k, v in rep.items()) + "\n\n")
    f.write("## SFX cues\n| t (s) | cue |\n|---|---|\n" + "\n".join(f"| {t:.2f} | {n} |" for t, n in sorted(CUES)) + "\n")
print(json.dumps(rep, indent=1, default=float))
