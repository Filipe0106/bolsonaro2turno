"""Bonecos 2D flat: cabeça grande e redonda, olhos grandes, braços e pernas em tubo,
mãos redondas, contorno escuro grosso. Pés em y=0, altura total ~900 unidades.

Uso:
    leo = Boneco(camisa='#3fae49', cabelo='espeto')
    leo.draw(ctx, x, y, escala, t=t, expr='choque', boca=0.6, bracos='rosto')
"""
import math

from .lib import (INK, LW, circle, darker, ellipse, fill_stroke, hexc, lighter,
                  rrect, setc, tube)

# Expressões: sobrancelha (ângulo, altura), olhos, boca, extras.
# olhos: normal | feliz (^) | arregalado | triste | fechado | bravo | meio
# boca:  sorriso | aberto | reta | triste | o | dentes | onda | grito
EXPR = {
    "neutro":     dict(sob=(0, 0),    olho="normal",     boca="reta"),
    "falando":    dict(sob=(0, 4),    olho="normal",     boca="sorriso"),
    "feliz":      dict(sob=(-6, 8),   olho="feliz",      boca="aberto", extra=["blush"]),
    "gargalhada": dict(sob=(-8, 12),  olho="feliz",      boca="grito",  extra=["blush", "lagrima_alegria"]),
    "choque":     dict(sob=(0, 26),   olho="arregalado", boca="o",      extra=["impacto"]),
    "surpreso":   dict(sob=(0, 18),   olho="arregalado", boca="o"),
    "preocupado": dict(sob=(14, 10),  olho="normal",     boca="onda",   extra=["suor"]),
    "triste":     dict(sob=(18, 4),   olho="triste",     boca="triste"),
    "choro":      dict(sob=(22, 4),   olho="fechado",    boca="triste", extra=["lagrimas"]),
    "marejado":   dict(sob=(16, 6),   olho="marejado",   boca="triste"),
    "bravo":      dict(sob=(-22, -6), olho="bravo",      boca="dentes", extra=["veia"]),
    "medo":       dict(sob=(16, 16),  olho="arregalado", boca="dentes", extra=["suor", "tremor"]),
    "pensativo":  dict(sob=(8, 10),   olho="cima",       boca="reta"),
    "desconfiado": dict(sob=(-12, 0), olho="meio",       boca="reta"),
    "aliviado":   dict(sob=(10, 6),   olho="fechado",    boca="sorriso"),
    "determinado": dict(sob=(-16, -2), olho="normal",    boca="reta"),
    "malicioso":  dict(sob=(-14, 2),  olho="meio",       boca="sorriso"),
    "dormindo":   dict(sob=(0, 0),    olho="fechado",    boca="reta", extra=["zzz"]),
}

# Braços: (cotovelo, mão) relativos ao ombro, para o lado direito do boneco (x+).
# O lado esquerdo espelha. Valores em unidades do boneco.
POSES = {
    "baixo":   ((40, 130), (50, 250)),
    "cintura": ((110, 90), (40, 170)),
    "acena":   ((110, -60), (120, -210)),
    "cima":    ((70, -140), (90, -290)),
    "rosto":   ((90, 20), (10, -150)),      # mão na lateral do rosto
    "aponta":  ((150, -10), (290, -40)),
    "frente":  ((60, 120), (-30, 190)),     # segurando algo na frente
    "abraco":  ((120, 60), (-40, 60)),
}


class Boneco:
    def __init__(self, pele="#e8b48a", camisa="#5fb3c8", calca="#d9c7a0", tenis="#f07070",
                 cabelo="espeto", cor_cabelo="#7a4a26", oculos=False, barba=False,
                 bigode=False, laco=None, altura=1.0, largura=1.0):
        self.pele = hexc(pele)
        self.camisa = hexc(camisa)
        self.calca = hexc(calca)
        self.tenis = hexc(tenis)
        self.cabelo = cabelo
        self.cor_cabelo = hexc(cor_cabelo)
        self.oculos = oculos
        self.barba = barba
        self.bigode = bigode
        self.laco = hexc(laco) if laco else None
        self.altura = altura      # 0.7 = criança pequena, 1.15 = adulto alto
        self.largura = largura    # 1.3 = corpo largo

    # ---------------------------------------------------------------- corpo
    def draw(self, ctx, x, y, s=1.0, t=0.0, expr="neutro", boca=0.0, olhar=(0, 0),
             pisca=None, bracos="baixo", bracos_esq=None, virado=1, sombra=True, fala=False):
        """Desenha o boneco com os pés em (x, y).

        boca: 0..1, abertura extra pela voz (envelope).  olhar: (-1..1, -1..1).
        virado: 1 = de frente, -1 = espelhado.  fala: inclina a cabeça no ritmo.
        """
        e = EXPR.get(expr, EXPR["neutro"])
        if pisca is None:   # piscada automática a cada ~3,3 s
            ph = (t + (hash(id(self)) % 100) / 37.0) % 3.3
            pisca = 1.0 if ph < 0.12 else 0.0
        tremor = 4 * math.sin(t * 60) if "tremor" in e.get("extra", []) else 0
        sway = math.sin(t * 2.2) * 0.012
        breathe = 1 + math.sin(t * 2.6) * 0.008

        ctx.save()
        ctx.translate(x + tremor, y)
        ctx.scale(s * virado, s)
        if sombra:
            ellipse(ctx, 0, 0, 170 * self.largura, 30)
            setc(ctx, (0.55, 0.45, 0.70, 0.30))
            ctx.fill()
        ctx.scale(self.largura ** 0.5, self.altura)
        ctx.rotate(sway)
        ctx.scale(1, breathe)

        self._pernas(ctx)
        self._tronco(ctx)
        esq = bracos_esq or bracos
        frente_cabeca = bracos in ("rosto",)
        if not frente_cabeca:
            self._braco(ctx, 1, bracos, t)
        if esq not in ("rosto",):
            self._braco(ctx, -1, esq, t)
        inc = math.sin(t * 7) * 0.025 if fala else 0
        self._cabeca(ctx, e, boca, olhar, pisca, t, inc)
        if frente_cabeca:
            self._braco(ctx, 1, bracos, t)
        if esq == "rosto":
            self._braco(ctx, -1, esq, t)
        ctx.restore()

    def _pernas(self, ctx):
        for sx in (-1, 1):
            tube(ctx, [(sx * 55, -250), (sx * 60, -40)], 66, self.calca)
            # tênis grande com sola branca
            rrect(ctx, sx * 60 - 60 + sx * 18, -62, 120, 62, 30)
            fill_stroke(ctx, self.tenis)
            rrect(ctx, sx * 60 - 60 + sx * 18, -22, 120, 22, 11)
            fill_stroke(ctx, (1, 1, 1), lw=6)

    def _tronco(self, ctx):
        # quadril
        rrect(ctx, -115, -320, 230, 110, 40)
        fill_stroke(ctx, self.calca)
        # camisa/moletom
        rrect(ctx, -135, -560, 270, 290, 90)
        fill_stroke(ctx, self.camisa)
        # sombreado em meia-lua do lado oposto à luz
        ctx.save()
        rrect(ctx, -135, -560, 270, 290, 90)
        ctx.clip()
        ellipse(ctx, 150, -400, 90, 200)
        setc(ctx, darker(self.camisa, 0.85) + (0.6,))
        ctx.fill()
        ctx.restore()
        rrect(ctx, -135, -560, 270, 290, 90)
        setc(ctx, INK)
        ctx.set_line_width(LW)
        ctx.stroke()

    def _braco(self, ctx, lado, pose, t):
        (ex, ey), (hx, hy) = POSES.get(pose, POSES["baixo"])
        if pose == "acena":
            hx += math.sin(t * 9) * 35
        ox, oy = lado * 118, -520
        pts = [(ox, oy), (ox + lado * ex, oy + ey), (ox + lado * hx, oy + hy)]
        tube(ctx, pts, 58, self.camisa)
        # punho da manga e mão redonda
        circle(ctx, pts[2][0], pts[2][1], 34)
        fill_stroke(ctx, self.pele)

    # --------------------------------------------------------------- cabeça
    def _cabeca(self, ctx, e, boca, olhar, pisca, t, inc):
        cy = -770
        ctx.save()
        ctx.translate(0, -560)
        ctx.rotate(inc)
        ctx.translate(0, 560)
        # pescoço
        rrect(ctx, -38, -600, 76, 70, 20)
        fill_stroke(ctx, self.pele)
        if self.cabelo in ("rabo", "longo"):
            self._cabelo_tras(ctx, cy)
        # cabeça redonda e grande (~40% da altura)
        ellipse(ctx, 0, cy, 205, 195)
        fill_stroke(ctx, self.pele)
        ctx.save()
        ellipse(ctx, 0, cy, 205, 195)
        ctx.clip()
        ellipse(ctx, 170, cy + 60, 90, 170)
        setc(ctx, darker(self.pele, 0.9) + (0.5,))
        ctx.fill()
        ctx.restore()
        # orelhas
        for sx in (-1, 1):
            ellipse(ctx, sx * 205, cy + 20, 30, 40)
            fill_stroke(ctx, self.pele, lw=7)
        if self.barba:
            ctx.save()
            ctx.new_path()
            ctx.arc(0, cy + 20, 200, 0.15 * math.pi, 0.85 * math.pi)
            ctx.close_path()
            fill_stroke(ctx, self.cor_cabelo, lw=7)
            ctx.restore()
        self._rosto(ctx, e, boca, olhar, pisca, t, cy)
        self._cabelo_frente(ctx, cy)
        if self.oculos:
            for sx in (-1, 1):
                circle(ctx, sx * 78, cy - 5, 62)
                setc(ctx, INK)
                ctx.set_line_width(10)
                ctx.stroke()
            ctx.move_to(-16, cy - 8)
            ctx.line_to(16, cy - 8)
            ctx.stroke()
        ctx.restore()

    def _rosto(self, ctx, e, boca, olhar, pisca, t, cy):
        extra = e.get("extra", [])
        ang, alt = e["sob"]
        olho = e["olho"]
        ox, oy = olhar
        # saccade: o olhar muda de leve sozinho a cada ~1,4 s
        k = math.floor(t / 1.4)
        ox += (math.sin(k * 7.3) * 0.25)
        oy += (math.cos(k * 3.1) * 0.15)
        for sx in (-1, 1):
            ex, ey = sx * 78, cy - 5
            r = 60 if olho == "arregalado" else 50
            if olho in ("feliz", "fechado") or pisca > 0.5:
                ctx.new_path()
                if olho == "feliz":
                    ctx.arc(ex, ey + 12, 32, math.pi * 1.1, math.pi * 1.9)
                else:
                    ctx.arc(ex, ey - 8, 32, math.pi * 0.1, math.pi * 0.9)
                setc(ctx, INK)
                ctx.set_line_width(10)
                ctx.stroke()
            else:
                ellipse(ctx, ex, ey, r * 0.9, r)
                fill_stroke(ctx, (1, 1, 1), lw=7)
                pr = 16 if olho == "arregalado" else 24
                px, py = ex + ox * 18, ey + oy * 16 + (10 if olho == "triste" else 0)
                if olho == "cima":
                    py -= 18
                circle(ctx, px, py, pr)
                setc(ctx, (0.22, 0.35, 0.62))
                ctx.fill()
                circle(ctx, px, py, pr * 0.55)
                setc(ctx, INK)
                ctx.fill()
                circle(ctx, px + pr * 0.35, py - pr * 0.4, pr * 0.28)
                setc(ctx, (1, 1, 1))
                ctx.fill()
                if olho in ("meio", "bravo"):   # pálpebra caída
                    ctx.save()
                    ellipse(ctx, ex, ey, r * 0.9, r)
                    ctx.clip()
                    ctx.rectangle(ex - r, ey - r - 2, 2 * r, r * 0.95)
                    setc(ctx, self.pele)
                    ctx.fill()
                    ctx.restore()
                    ctx.move_to(ex - r * 0.9, ey - r * 0.05 + (sx * 8 if olho == "bravo" else 0))
                    ctx.line_to(ex + r * 0.9, ey - r * 0.05 - (sx * 8 if olho == "bravo" else 0))
                    setc(ctx, INK)
                    ctx.set_line_width(8)
                    ctx.stroke()
                if olho == "marejado":
                    ellipse(ctx, ex, ey + r * 0.55, r * 0.7, r * 0.25)
                    setc(ctx, (0.6, 0.85, 1, 0.8))
                    ctx.fill()
            # sobrancelha
            by = ey - 78 - alt
            ctx.save()
            ctx.translate(ex, by)
            ctx.rotate(math.radians(ang) * sx)
            rrect(ctx, -38, -9, 76, 18, 9)
            setc(ctx, darker(self.cor_cabelo, 0.7))
            ctx.fill()
            ctx.restore()
        # nariz pequeno
        ellipse(ctx, 0, cy + 45, 16, 12)
        setc(ctx, darker(self.pele, 0.85))
        ctx.fill()
        if self.bigode:
            for sx in (-1, 1):
                ellipse(ctx, sx * 34, cy + 72, 40, 16)
                setc(ctx, self.cor_cabelo)
                ctx.fill()
        self._boca(ctx, e["boca"], boca, cy + 105)
        if "blush" in extra:
            for sx in (-1, 1):
                ellipse(ctx, sx * 128, cy + 55, 30, 16)
                setc(ctx, (1, 0.45, 0.5, 0.45))
                ctx.fill()
        if "lagrimas" in extra or "lagrima_alegria" in extra:
            for sx in (-1, 1):
                d = (t * 300) % 140
                ellipse(ctx, sx * 100, cy + 30 + d, 12, 18)
                setc(ctx, (0.5, 0.8, 1, 0.9))
                ctx.fill()
        if "suor" in extra:
            ellipse(ctx, 160, cy - 90 + (t * 40) % 30, 16, 24)
            fill_stroke(ctx, (0.6, 0.85, 1), lw=5)
        if "veia" in extra:
            ctx.save()
            ctx.translate(140, cy - 120)
            for a in range(4):
                ctx.rotate(math.pi / 2)
                ctx.move_to(6, 6)
                ctx.curve_to(18, 6, 6, 18, 20, 22)
            setc(ctx, (0.85, 0.15, 0.2))
            ctx.set_line_width(7)
            ctx.stroke()
            ctx.restore()
        if "impacto" in extra:
            for i in range(6):
                a = -math.pi * 0.9 + i * math.pi * 0.16
                ctx.move_to(math.cos(a) * 250, cy + math.sin(a) * 250)
                ctx.line_to(math.cos(a) * 310, cy + math.sin(a) * 310)
            setc(ctx, INK)
            ctx.set_line_width(9)
            ctx.stroke()
        if "zzz" in extra:
            from .lib import text_outline
            dz = (t * 30) % 60
            text_outline(ctx, "z", 230, cy - 160 - dz, 70, fill=(1, 1, 1))

    def _boca(self, ctx, tipo, abre, y):
        abre = max(0.0, min(1.0, abre))
        setc(ctx, INK)
        ctx.set_line_width(9)
        ctx.set_line_cap(1)
        if tipo in ("reta", "triste", "onda", "sorriso") and abre < 0.15:
            ctx.new_path()
            if tipo == "reta":
                ctx.move_to(-40, y)
                ctx.line_to(40, y)
            elif tipo == "triste":
                ctx.arc_negative(0, y + 40, 45, -0.25 * math.pi, -0.75 * math.pi)
            elif tipo == "onda":
                ctx.move_to(-50, y)
                for i in range(1, 5):
                    ctx.line_to(-50 + i * 25, y + (10 if i % 2 else -10))
            else:
                ctx.arc(0, y - 30, 55, 0.2 * math.pi, 0.8 * math.pi)
            ctx.stroke()
            return
        # boca aberta: a forma segue a emoção, a altura segue a voz
        h = {"aberto": 45, "grito": 70, "o": 40, "dentes": 30}.get(tipo, 22) + abre * 40
        w = {"o": 34, "dentes": 70, "grito": 75}.get(tipo, 62)
        ctx.new_path()
        if tipo == "triste":
            ctx.save()
            ctx.translate(0, y + 10)
            ctx.scale(w, h * 0.6)
            ctx.arc_negative(0, 0, 1, 0, math.pi)
            ctx.restore()
            ctx.close_path()
        elif tipo in ("o",):
            ellipse(ctx, 0, y + 6, w, h * 0.6)
        else:
            ctx.save()
            ctx.translate(0, y - 8)
            ctx.scale(w, h)
            ctx.arc(0, 0, 1, 0, math.pi)
            ctx.restore()
            ctx.close_path()
        path = ctx.copy_path()
        setc(ctx, (0.45, 0.12, 0.18))
        ctx.fill()
        ctx.append_path(path)
        ctx.save()
        ctx.clip()
        if tipo == "dentes":
            ctx.rectangle(-w, y - 8, 2 * w, h * 0.45)
            setc(ctx, (1, 1, 1))
            ctx.fill()
        else:
            ellipse(ctx, 0, y + h * 0.75, w * 0.6, h * 0.4)
            setc(ctx, (0.95, 0.45, 0.5))
            ctx.fill()
        ctx.restore()
        ctx.append_path(path)
        setc(ctx, INK)
        ctx.set_line_width(8)
        ctx.stroke()

    def _cabelo_tras(self, ctx, cy):
        if self.cabelo == "longo":
            rrect(ctx, -215, cy - 150, 430, 380, 150)
        else:
            ellipse(ctx, 0, cy - 40, 215, 205)
            ellipse(ctx, 200, cy + 40, 55, 110)
        fill_stroke(ctx, self.cor_cabelo)

    def _cabelo_frente(self, ctx, cy):
        c = self.cor_cabelo
        if self.cabelo == "careca":
            for sx in (-1, 1):
                ellipse(ctx, sx * 178, cy - 70, 26, 48)
                fill_stroke(ctx, c, lw=6)
            return
        # calota presa no crânio, franja acima das sobrancelhas
        ctx.new_path()
        ctx.arc(0, cy, 207, math.pi * 1.02, math.pi * 1.98)
        ctx.curve_to(150, cy - 110, 60, cy - 140, 0, cy - 120)
        ctx.curve_to(-60, cy - 140, -150, cy - 110, -207, cy - 10)
        ctx.close_path()
        fill_stroke(ctx, c)
        if self.cabelo == "espeto":     # topete de 3 pontas no alto
            for i, (dx, hgt, rot) in enumerate(((-40, 120, -0.25), (15, 150, 0.05), (65, 115, 0.35))):
                ctx.save()
                ctx.translate(dx, cy - 185)
                ctx.rotate(rot)
                ctx.move_to(-32, 20)
                ctx.curve_to(-20, -hgt * 0.5, 0, -hgt * 0.9, 6, -hgt)
                ctx.curve_to(14, -hgt * 0.6, 26, -hgt * 0.3, 32, 20)
                ctx.close_path()
                fill_stroke(ctx, c)
                ctx.restore()
        elif self.cabelo == "cacheado":
            for i in range(9):
                a = math.pi * (1.05 + i * 0.11)
                circle(ctx, math.cos(a) * 195, cy + math.sin(a) * 185, 52)
                fill_stroke(ctx, c, lw=7)
        elif self.cabelo == "coque":
            circle(ctx, 0, cy - 225, 70)
            fill_stroke(ctx, c)
        elif self.cabelo == "rabo" and self.laco:
            circle(ctx, 175, cy - 120, 26)
            fill_stroke(ctx, self.laco, lw=6)
