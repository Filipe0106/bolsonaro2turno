"""Base do motor: tela, cores, easing, formas e texto."""
import math
import os
import subprocess

import cairo

W, H = 1080, 1920
INK = (0.16, 0.12, 0.20)          # contorno escuro de tudo
LW = 9                            # espessura do contorno a 1080p


def _pick_font():
    """Fonte da legenda: MOTOR_FONT > Poppins > Inter > DejaVu Sans."""
    if os.environ.get("MOTOR_FONT"):
        return os.environ["MOTOR_FONT"]
    try:
        fams = subprocess.run(["fc-list", ":", "family"], capture_output=True, text=True).stdout
    except OSError:
        fams = ""
    for name in ("Poppins", "Inter", "DejaVu Sans"):
        if name in fams:
            return name
    return "Sans"


FONT = _pick_font()


def hexc(h, a=None):
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(ch * 2 for ch in h)
    rgb = tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    return rgb if a is None else rgb + (a,)


def darker(c, k=0.82):
    return tuple(max(0.0, x * k) for x in c[:3])


def lighter(c, k=0.25):
    return tuple(x + (1 - x) * k for x in c[:3])


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def lerp(a, b, t):
    return a + (b - a) * t


def ease_out(t):
    t = clamp(t)
    return 1 - (1 - t) ** 3


def ease_in_out(t):
    t = clamp(t)
    return 3 * t * t - 2 * t * t * t


def overshoot(t, k=1.70158):
    """Pop com passada do ponto (carimbos, legenda)."""
    t = clamp(t) - 1
    return t * t * ((k + 1) * t + k) + 1


def rand(seed):
    """Número pseudo-aleatório estável (0..1) para o cenário não piscar entre quadros."""
    x = math.sin(seed * 12.9898 + 78.233) * 43758.5453
    return x - math.floor(x)


def setc(ctx, c):
    if len(c) == 4:
        ctx.set_source_rgba(*c)
    else:
        ctx.set_source_rgb(*c)


def fill_stroke(ctx, fill, lw=LW, ink=INK):
    setc(ctx, fill)
    ctx.fill_preserve()
    if lw:
        setc(ctx, ink)
        ctx.set_line_width(lw)
        ctx.set_line_join(cairo.LINE_JOIN_ROUND)
        ctx.stroke()
    else:
        ctx.new_path()


def rrect(ctx, x, y, w, h, r):
    r = min(r, w / 2, h / 2)
    ctx.new_sub_path()
    ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
    ctx.arc(x + r, y + r, r, math.pi, 3 * math.pi / 2)
    ctx.close_path()


def circle(ctx, x, y, r):
    ctx.new_sub_path()
    ctx.arc(x, y, r, 0, 2 * math.pi)


def ellipse(ctx, x, y, rx, ry):
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(rx, ry)
    ctx.new_sub_path()
    ctx.arc(0, 0, 1, 0, 2 * math.pi)
    ctx.restore()


def tube(ctx, pts, width, color, ink=INK, lw=LW):
    """Braço/perna em tubo: contorno escuro por baixo e cor por cima."""
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    for c, w in ((ink, width + 2 * lw), (color, width)):
        ctx.move_to(*pts[0])
        if len(pts) == 3:
            ctx.curve_to(pts[1][0], pts[1][1], pts[1][0], pts[1][1], *pts[2])
        else:
            for p in pts[1:]:
                ctx.line_to(*p)
        setc(ctx, c)
        ctx.set_line_width(w)
        ctx.stroke()


def vgrad(ctx, x, y, w, h, top, bottom):
    g = cairo.LinearGradient(0, y, 0, y + h)
    g.add_color_stop_rgb(0, *top[:3])
    g.add_color_stop_rgb(1, *bottom[:3])
    ctx.rectangle(x, y, w, h)
    ctx.set_source(g)
    ctx.fill()


def text_size(ctx, txt, size):
    ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    ctx.set_font_size(size)
    ext = ctx.text_extents(txt)
    return ext.x_advance, ext.height


def text_outline(ctx, txt, x, y, size, fill=(1, 1, 1), ink=INK, lw=None, align="center"):
    """Texto com contorno grosso. (x, y) = linha de base; align center/left."""
    ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    ctx.set_font_size(size)
    ext = ctx.text_extents(txt)
    if align == "center":
        x = x - ext.x_advance / 2
    ctx.move_to(x, y)
    ctx.text_path(txt)
    setc(ctx, ink)
    ctx.set_line_width(lw if lw is not None else size * 0.2)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    ctx.stroke_preserve()
    setc(ctx, fill)
    ctx.fill()
    return ext.x_advance


def fit_text(ctx, txt, max_w, size):
    """Diminui a fonte até o texto caber na largura (placas, etiquetas)."""
    while size > 10:
        w, _ = text_size(ctx, txt, size)
        if w <= max_w:
            return size
        size *= 0.92
    return size
