"""Cenários ilustrados com profundidade e 2-4 detalhes sempre se mexendo.

Todos desenham no espaço do mundo (1080 x 1920, chão em y=1500) e recebem t
para animar folhas, nuvens, cortina, relógio etc. A noite é desenhada no próprio
cenário (céu escuro, lua, estrelas, janelas acesas, postes); sépia e cinza vêm da luz.py.

Cenários: rua, praca, quarto, cozinha, sala, escola, corredor, fachada (com placa)
"""
import math

from .lib import (INK, W, circle, darker, ellipse, fill_stroke, fit_text, hexc,
                  lighter, rand, rrect, setc, text_outline, vgrad)

CHAO = 1500
ESTADO = {"noite": False}   # o render liga isto nos planos com luz="noite"


def noite():
    return ESTADO["noite"]
PASTEL = ["#f6b8b8", "#b8d8f6", "#f6e0a8", "#c8e8c0", "#e0c8f0", "#f8c8a0", "#a8e0dc"]


# ----------------------------------------------------------------- peças
def ceu(ctx, t, top="#8fd3f4", bottom="#fdf3d8"):
    if noite():
        vgrad(ctx, -600, -600, W + 1200, CHAO + 600, hexc("#0f1530"), hexc("#3a3156"))
        for i in range(40):   # estrelas piscando
            x, y = rand(i) * (W + 400) - 200, rand(i + 50) * 900 - 100
            a = 0.5 + 0.5 * math.sin(t * (1.5 + rand(i + 9) * 2) + i)
            circle(ctx, x, y, 2.5 + rand(i + 3) * 3)
            setc(ctx, (1, 1, 0.9, 0.35 + 0.6 * a))
            ctx.fill()
        circle(ctx, 860, 260, 120)        # halo da lua
        setc(ctx, (1, 0.97, 0.85, 0.12))
        ctx.fill()
        circle(ctx, 860, 260, 72)
        setc(ctx, (1, 0.97, 0.85))
        ctx.fill()
        circle(ctx, 890, 245, 62)         # lua crescente
        setc(ctx, hexc("#141a36"))
        ctx.fill()
        nuvem = (0.75, 0.75, 0.9, 0.18)
    else:
        vgrad(ctx, -600, -600, W + 1200, CHAO + 600, hexc(top), hexc(bottom))
        circle(ctx, 880, 260, 90)
        setc(ctx, (1, 0.95, 0.7, 0.9))
        ctx.fill()
        nuvem = (1, 1, 1, 0.85)
    for i in range(4):   # nuvens andando devagar
        x = ((i * 380 + t * 18 * (1 + i * 0.3)) % (W + 600)) - 300
        y = 180 + i * 110
        for dx, r in ((0, 55), (60, 70), (125, 50)):
            circle(ctx, x + dx, y, r)
        setc(ctx, nuvem)
        ctx.fill()


def poste(ctx, x, base, t):
    """Poste de rua; à noite acende com um cone de luz amarela no chão."""
    rrect(ctx, x - 10, base - 560, 20, 560, 8)
    fill_stroke(ctx, hexc("#4a4f63"), lw=6)
    rrect(ctx, x - 50, base - 590, 100, 40, 14)
    fill_stroke(ctx, hexc("#4a4f63"), lw=6)
    if noite():
        tremula = 0.9 + 0.1 * math.sin(t * 23)
        ctx.move_to(x - 40, base - 555)
        ctx.line_to(x + 40, base - 555)
        ctx.line_to(x + 190, base + 40)
        ctx.line_to(x - 190, base + 40)
        ctx.close_path()
        setc(ctx, (1, 0.85, 0.45, 0.16 * tremula))
        ctx.fill()
        ellipse(ctx, x, base + 40, 200, 34)
        setc(ctx, (1, 0.85, 0.45, 0.22 * tremula))
        ctx.fill()
        circle(ctx, x, base - 550, 22)
        setc(ctx, (1, 0.93, 0.6))
        ctx.fill()


def casa(ctx, x, base, w, h, cor, seed, t=0, telhado=True):
    cor = hexc(cor)
    rrect(ctx, x, base - h, w, h, 8)
    fill_stroke(ctx, cor)
    # lateral 3D
    ctx.move_to(x + w, base - h)
    ctx.line_to(x + w + 26, base - h - 16)
    ctx.line_to(x + w + 26, base - 16)
    ctx.line_to(x + w, base)
    ctx.close_path()
    fill_stroke(ctx, darker(cor, 0.8))
    if telhado:
        ctx.move_to(x - 20, base - h + 4)
        ctx.line_to(x + w / 2, base - h - w * 0.38)
        ctx.line_to(x + w + 20, base - h + 4)
        ctx.close_path()
        fill_stroke(ctx, hexc("#e07a52"))
    cols = max(1, int(w // 110))
    rows = max(1, int((h - 90) // 130))
    for r in range(rows):
        for c in range(cols):
            wx = x + 30 + c * (w - 60) / cols + ((w - 60) / cols - 60) / 2
            wy = base - h + 40 + r * 130
            rrect(ctx, wx, wy, 60, 76, 8)
            lit = rand(seed * 31 + r * 7 + c) > (0.3 if noite() else 0.5)
            fill_stroke(ctx, (1, 0.93, 0.6) if lit else hexc("#cfeaf7"), lw=6)
            ctx.move_to(wx + 30, wy)
            ctx.line_to(wx + 30, wy + 76)
            setc(ctx, INK)
            ctx.set_line_width(4)
            ctx.stroke()
    # porta
    rrect(ctx, x + w / 2 - 40, base - 130, 80, 130, 10)
    fill_stroke(ctx, darker(cor, 0.6), lw=7)


def arvore(ctx, x, base, s, t, seed=0):
    sway = math.sin(t * 1.5 + seed) * 6
    rrect(ctx, x - 16 * s, base - 160 * s, 32 * s, 160 * s, 10)
    fill_stroke(ctx, hexc("#9a6b45"), lw=7)
    for dx, dy, r in ((0, -230, 95), (-70, -180, 70), (70, -180, 70)):
        circle(ctx, x + (dx + sway) * s, base + dy * s, r * s)
        fill_stroke(ctx, hexc("#6cc070"), lw=7)


def folhas(ctx, t, n=8):
    for i in range(n):
        ph = (t * 0.25 + rand(i) * 5) % 1
        x = rand(i + 9) * W + math.sin(t * 2 + i) * 40
        y = -100 + ph * (CHAO + 200)
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(t * 2 + i)
        ellipse(ctx, 0, 0, 14, 7)
        setc(ctx, hexc("#f2b544" if i % 2 else "#8ccf6a"))
        ctx.fill()
        ctx.restore()


def passaros(ctx, t):
    if noite():
        return
    for i in range(3):
        x = ((t * 60 + i * 120) % (W + 300)) - 150
        y = 300 + i * 40 + math.sin(t * 3 + i) * 10
        f = math.sin(t * 12 + i) * 12
        ctx.move_to(x - 22, y - f)
        ctx.line_to(x, y)
        ctx.line_to(x + 22, y - f)
        setc(ctx, INK)
        ctx.set_line_width(5)
        ctx.stroke()


def calcada(ctx):
    ctx.rectangle(-600, CHAO - 40, W + 1200, 220)
    setc(ctx, hexc("#f3ead8"))
    ctx.fill()
    # ondas de pedra portuguesa
    ctx.set_line_width(14)
    setc(ctx, hexc("#3b3f6b"))
    for row in range(2):
        y = CHAO + 30 + row * 80
        ctx.move_to(-600, y)
        for i in range(-12, 40):
            ctx.curve_to(i * 60 + 15, y - 22, i * 60 + 45, y + 22, i * 60 + 60, y)
        ctx.stroke()
    ctx.rectangle(-600, CHAO + 180, W + 1200, 600)
    setc(ctx, hexc("#5a5e72"))
    ctx.fill()


def piso(ctx, cor="#c9a27a", linhas=True):
    cor = hexc(cor)
    ctx.rectangle(-600, CHAO - 60, W + 1200, 1200)
    setc(ctx, cor)
    ctx.fill()
    if linhas:
        setc(ctx, darker(cor, 0.85))
        ctx.set_line_width(5)
        for i in range(-10, 30):
            ctx.move_to(i * 110, CHAO - 60)
            ctx.line_to(i * 110 - 60, CHAO + 700)
        ctx.stroke()


def parede(ctx, cor="#f6e7c8", listra=None):
    cor = hexc(cor)
    ctx.rectangle(-600, -600, W + 1200, CHAO + 540)
    setc(ctx, cor)
    ctx.fill()
    if listra:
        setc(ctx, hexc(listra) + (0.35,))
        for i in range(-10, 30):
            ctx.rectangle(i * 90, -600, 40, CHAO + 540)
        ctx.fill()
    # rodapé
    ctx.rectangle(-600, CHAO - 90, W + 1200, 32)
    fill_stroke(ctx, darker(cor, 0.75), lw=6)


def janela(ctx, x, y, w, h, t, noite=None):
    noite = ESTADO["noite"] if noite is None else noite
    rrect(ctx, x, y, w, h, 12)
    fill_stroke(ctx, hexc("#ffffff"))
    vgrad(ctx, x + 14, y + 14, w - 28, h - 28,
          hexc("#20285a" if noite else "#8fd3f4"), hexc("#4a3d7a" if noite else "#e8f6fb"))
    ctx.move_to(x + w / 2, y)
    ctx.line_to(x + w / 2, y + h)
    ctx.move_to(x, y + h / 2)
    ctx.line_to(x + w, y + h / 2)
    setc(ctx, INK)
    ctx.set_line_width(8)
    ctx.stroke()
    # cortina balançando
    for side in (0, 1):
        sw = math.sin(t * 1.8 + side) * 10
        cx = x - 30 if side == 0 else x + w - 50
        ctx.move_to(cx, y - 30)
        ctx.line_to(cx + 80, y - 30)
        ctx.curve_to(cx + 70 + sw, y + h * 0.5, cx + 90 + sw, y + h, cx + 60 + sw, y + h + 20)
        ctx.line_to(cx + sw, y + h + 20)
        ctx.close_path()
        fill_stroke(ctx, hexc("#e8838f"), lw=7)


def quadro(ctx, x, y, w, h, cor="#7cc4a4"):
    rrect(ctx, x, y, w, h, 6)
    fill_stroke(ctx, hexc("#f4d58d"))
    ctx.rectangle(x + 16, y + 16, w - 32, h - 32)
    fill_stroke(ctx, hexc(cor), lw=5)
    ctx.move_to(x + 16, y + h - 16)
    ctx.line_to(x + w * 0.45, y + h * 0.4)
    ctx.line_to(x + w - 16, y + h - 16)
    fill_stroke(ctx, hexc("#4f9a6a"), lw=4)


def relogio(ctx, x, y, r, t):
    circle(ctx, x, y, r)
    fill_stroke(ctx, (1, 1, 1))
    for ang, ln, wd in ((t * 0.5, r * 0.75, 6), (t * 0.04, r * 0.5, 9)):
        ctx.move_to(x, y)
        ctx.line_to(x + math.sin(ang) * ln, y - math.cos(ang) * ln)
        setc(ctx, INK)
        ctx.set_line_width(wd)
        ctx.stroke()


def gato_dormindo(ctx, x, y, t):
    b = 1 + math.sin(t * 2.2) * 0.04
    ellipse(ctx, x, y, 80 * b, 42 * b)
    fill_stroke(ctx, hexc("#f2a65a"), lw=7)
    circle(ctx, x - 70, y - 10, 36)
    fill_stroke(ctx, hexc("#f2a65a"), lw=7)
    text_outline(ctx, "z", x - 40, y - 70 - (t * 25) % 40, 44)


def placa(ctx, x, y, w, h, txt, cor="#ffffff", cor_txt="#2b1f33", sub=None):
    """Placa/etiqueta do mundo. O texto encolhe sozinho para caber."""
    rrect(ctx, x - w / 2, y - h / 2, w, h, 16)
    fill_stroke(ctx, hexc(cor))
    size = fit_text(ctx, txt, w * 0.86, h * (0.42 if sub else 0.55))
    text_outline(ctx, txt, x, y + size * 0.36 - (h * 0.12 if sub else 0), size,
                 fill=hexc(cor_txt), lw=0)
    if sub:
        s2 = fit_text(ctx, sub, w * 0.86, h * 0.22)
        text_outline(ctx, sub, x, y + h * 0.32, s2, fill=hexc(cor_txt), lw=0)


# ----------------------------------------------------------------- cenas
def rua(ctx, t, **kw):
    ceu(ctx, t)
    for i in range(7):
        w = 260 + rand(i) * 120
        h = 420 + rand(i + 3) * 380
        casa(ctx, -400 + i * 300, CHAO - 40, w, h, PASTEL[i % len(PASTEL)], i, t)
    arvore(ctx, 120, CHAO - 40, 1.1, t, 1)
    arvore(ctx, 980, CHAO - 40, 1.0, t, 2)
    calcada(ctx)
    poste(ctx, 400, CHAO - 30, t)
    poste(ctx, 1180, CHAO - 30, t)
    passaros(ctx, t)
    folhas(ctx, t)


def praca(ctx, t, placa_txt=None, **kw):
    ceu(ctx, t, "#a8dcf0", "#fdf0d0")
    for i in range(6):
        casa(ctx, -350 + i * 330, CHAO - 120, 280, 360 + rand(i + 1) * 200, PASTEL[(i + 2) % 7], i + 20, t)
    # torre do relógio
    rrect(ctx, 460, 380, 160, CHAO - 500, 10)
    fill_stroke(ctx, hexc("#b9a0dc"))
    relogio(ctx, 540, 520, 62, t)
    piso(ctx, "#e8d9bc", linhas=False)
    for i in range(14):   # pedras da praça
        ellipse(ctx, 40 + (i % 7) * 160 + (i // 7) * 60, CHAO + 90 + (i // 7) * 140, 60, 22)
        setc(ctx, hexc("#d6c3a0"))
        ctx.fill()
    arvore(ctx, 160, CHAO - 60, 1.2, t, 3)
    arvore(ctx, 930, CHAO - 60, 1.1, t, 4)
    poste(ctx, 320, CHAO - 40, t)
    poste(ctx, 780, CHAO - 40, t)
    if placa_txt:
        placa(ctx, 540, 300, 520, 130, placa_txt, "#fff6dc")
    passaros(ctx, t)
    folhas(ctx, t, 6)


def quarto(ctx, t, **kw):
    parede(ctx, "#cfe3f5", listra="#ffffff")
    janela(ctx, 600, 330, 300, 360, t)
    quadro(ctx, 150, 420, 200, 160)
    relogio(ctx, 420, 360, 55, t)
    piso(ctx, "#c9a27a")
    # cama
    rrect(ctx, -120, CHAO - 330, 520, 120, 30)
    fill_stroke(ctx, hexc("#7aa0e0"))
    rrect(ctx, -140, CHAO - 420, 60, 380, 20)
    fill_stroke(ctx, hexc("#9a6b45"))
    rrect(ctx, 0, CHAO - 380, 160, 70, 30)
    fill_stroke(ctx, (1, 1, 1))
    # abajur que balança de leve
    sw = math.sin(t * 1.3) * 3
    rrect(ctx, 880, CHAO - 260, 120, 170, 10)
    fill_stroke(ctx, hexc("#e3b779"))
    ctx.move_to(900 + sw, CHAO - 420)
    ctx.line_to(980 + sw, CHAO - 420)
    ctx.line_to(1010 + sw, CHAO - 320)
    ctx.line_to(870 + sw, CHAO - 320)
    ctx.close_path()
    fill_stroke(ctx, hexc("#ffe08a"))
    gato_dormindo(ctx, 820, CHAO + 60, t)


def cozinha(ctx, t, **kw):
    parede(ctx, "#d5ecf2")
    for r in range(6):            # azulejos
        for c in range(14):
            rrect(ctx, -100 + c * 100, 700 + r * 100, 92, 92, 8)
            setc(ctx, hexc("#bfe0ea"))
            ctx.fill()
    janela(ctx, 380, 260, 320, 300, t)
    relogio(ctx, 880, 340, 60, t)
    # bancada com espessura
    rrect(ctx, -200, CHAO - 380, 1500, 60, 10)
    fill_stroke(ctx, hexc("#f3e3c3"))
    rrect(ctx, -200, CHAO - 320, 1500, 290, 10)
    fill_stroke(ctx, hexc("#e5b86c"))
    for i in range(5):
        rrect(ctx, -160 + i * 300, CHAO - 290, 260, 230, 10)
        fill_stroke(ctx, hexc("#f0c98a"), lw=6)
    # panela com vapor
    rrect(ctx, 120, CHAO - 470, 170, 90, 20)
    fill_stroke(ctx, hexc("#e0524f"))
    for i in range(3):
        ph = (t * 0.6 + i / 3) % 1
        circle(ctx, 180 + i * 25 + math.sin(t * 3 + i) * 12, CHAO - 500 - ph * 160, 18 + ph * 14)
        setc(ctx, (1, 1, 1, 0.6 * (1 - ph)))
        ctx.fill()
    piso(ctx, "#e8d2a8")


def sala(ctx, t, **kw):
    parede(ctx, "#f3d9c2", listra="#f8e6d6")
    janela(ctx, 90, 300, 300, 340, t)
    quadro(ctx, 520, 360, 240, 180, "#f2b5a0")
    relogio(ctx, 900, 330, 55, t)
    piso(ctx, "#b98b62")
    # sofá
    rrect(ctx, 80, CHAO - 380, 920, 200, 60)
    fill_stroke(ctx, hexc("#6f8fd6"))
    rrect(ctx, 120, CHAO - 260, 840, 160, 40)
    fill_stroke(ctx, hexc("#88a6e6"))
    # tapete
    ellipse(ctx, 540, CHAO + 120, 460, 80)
    fill_stroke(ctx, hexc("#c9a6e6"), lw=6)
    gato_dormindo(ctx, 760, CHAO - 300, t)


def escola(ctx, t, **kw):
    ceu(ctx, t)
    rrect(ctx, -300, 520, 1680, CHAO - 560, 10)
    fill_stroke(ctx, hexc("#f2dca0"))
    ctx.rectangle(-300, 520, 1680, 40)
    fill_stroke(ctx, hexc("#d9534f"))
    for r in range(2):
        for c in range(9):
            rrect(ctx, -240 + c * 180, 640 + r * 220, 110, 130, 8)
            fill_stroke(ctx, hexc("#cfeaf7"), lw=6)
    placa(ctx, 540, 600, 360, 90, "ESCOLA", "#f4fff4", "#2e7d5b")
    rrect(ctx, 400, CHAO - 380, 280, 340, 20)
    fill_stroke(ctx, hexc("#e8913c"))
    calcada(ctx)
    folhas(ctx, t, 5)


def corredor(ctx, t, comprimento=1.0, **kw):
    """Corredor em perspectiva. comprimento > 1 estica o corredor (fuga mais longe)."""
    vx, vy = W / 2, 820
    d = 120 / max(0.3, comprimento)
    setc(ctx, hexc("#e9e0cc"))
    ctx.paint()
    # paredes laterais
    for sx in (-1, 1):
        ctx.move_to(vx + sx * d, vy - d * 1.6)
        ctx.line_to(vx + sx * 1400, -600)
        ctx.line_to(vx + sx * 1400, 2600)
        ctx.line_to(vx + sx * d, vy + d * 1.6)
        ctx.close_path()
        fill_stroke(ctx, hexc("#cfe8d8") if sx < 0 else hexc("#c2dcca"), lw=6)
    # chão e tapete vermelho
    ctx.move_to(vx - d, vy + d * 1.6)
    ctx.line_to(vx + d, vy + d * 1.6)
    ctx.line_to(vx + 1400, 2600)
    ctx.line_to(vx - 1400, 2600)
    ctx.close_path()
    fill_stroke(ctx, hexc("#c9a27a"), lw=6)
    ctx.move_to(vx - d * 0.4, vy + d * 1.6)
    ctx.line_to(vx + d * 0.4, vy + d * 1.6)
    ctx.line_to(vx + 520, 2600)
    ctx.line_to(vx - 520, 2600)
    ctx.close_path()
    fill_stroke(ctx, hexc("#d8615c"), lw=6)
    # porta no fundo
    rrect(ctx, vx - d * 0.7, vy - d * 1.4, d * 1.4, d * 3.0, 6)
    fill_stroke(ctx, hexc("#f2a6c0"), lw=5)
    # lâmpadas em sequência, balançando
    for i in range(5):
        k = (i + 1) / 6
        y = lerp_(vy - d * 1.6, -300, 1 - k)
        x = vx + math.sin(t * 1.4 + i) * 6 * k
        ctx.move_to(x, y - 80 * k)
        ctx.line_to(x, y)
        setc(ctx, INK)
        ctx.set_line_width(4)
        ctx.stroke()
        ellipse(ctx, x, y, 50 * k, 22 * k)
        fill_stroke(ctx, hexc("#ffe08a"), lw=5)


def lerp_(a, b, t):
    return a + (b - a) * t


def fachada(ctx, t, nome="LOJA", cor="#f6b8c8", **kw):
    ceu(ctx, t)
    casa(ctx, 140, CHAO - 40, 800, 820, cor, 77, t, telhado=False)
    # toldo listrado
    for i in range(10):
        ctx.rectangle(120 + i * 84, CHAO - 640, 84, 90)
        setc(ctx, hexc("#e85d5d") if i % 2 == 0 else (1, 1, 1))
        ctx.fill()
    ctx.rectangle(120, CHAO - 640, 840, 90)
    setc(ctx, INK)
    ctx.set_line_width(7)
    ctx.stroke()
    placa(ctx, 540, CHAO - 780, 640, 120, nome, "#fff6dc")
    calcada(ctx)
    folhas(ctx, t, 5)


CENAS = {
    "rua": rua, "praca": praca, "quarto": quarto, "cozinha": cozinha,
    "sala": sala, "escola": escola, "corredor": corredor, "fachada": fachada,
}
