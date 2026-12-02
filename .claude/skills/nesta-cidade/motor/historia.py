"""Peças para escrever a lista de planos de cada vídeo (historia.py da pasta do vídeo).

    Plano(t0, 'quarto', cam=Cam(540, 1000, 1.8), atores=[Ator('eu', 540, 1500, expr='choque')])

t0 vem de T('palavra'): o corte cai no começo da palavra-chave.
"""
import math

from .lib import (INK, W, clamp, ease_in_out, ease_out, fill_stroke, fit_text, hexc,
                  lerp, overshoot, rrect, setc, text_outline)


class Cam:
    """Câmera: foco (fx, fy) no mundo e zoom. Push-in contínuo de z0 até z1.
    Para close de rosto use fy ≈ y_pés - 770*escala e zoom 1.8-2.4."""
    def __init__(self, fx=540, fy=960, z0=1.0, z1=None, fx1=None, fy1=None, rot=0.0):
        self.fx, self.fy, self.z0 = fx, fy, z0
        self.z1 = z1 if z1 is not None else z0 * 1.07
        self.fx1 = fx if fx1 is None else fx1
        self.fy1 = fy if fy1 is None else fy1
        self.rot = rot

    def em(self, k):
        k = ease_in_out(k)
        return lerp(self.fx, self.fx1, k), lerp(self.fy, self.fy1, k), lerp(self.z0, self.z1, k)


def close(x_pes, y_pes, escala=1.0, zoom=1.6):
    """Atalho: câmera de close no rosto de quem está em (x_pes, y_pes).

    Rosto inteiro (cabelo e queixo dentro), no terço de cima, largura do rosto
    até ~65% da tela (zoom 1.6 com escala 1.0), e a legenda cai no peito."""
    z = zoom / escala
    topo_cabelo = y_pes - 1110 * escala          # alto do topete
    fy = topo_cabelo + (960 - 90) / (z * 1.07)   # 90 px de folga no fim do push-in
    return Cam(x_pes, fy, z)


def geral(zoom=1.0):
    return Cam(540, 960, zoom)


class Ator:
    """Um boneco no plano. x e y podem ser tuplas (início, fim) para andar.
    expr pode ser um nome ou uma lista [(t_absoluto, 'expr'), ...]."""
    def __init__(self, quem, x=540, y=1500, s=1.0, expr="neutro", bracos="baixo",
                 bracos_esq=None, olhar=(0, 0), virado=1, fala=False, pula=False):
        self.quem, self.x, self.y, self.s = quem, x, y, s
        self.expr, self.bracos, self.bracos_esq = expr, bracos, bracos_esq
        self.olhar, self.virado, self.fala, self.pula = olhar, virado, fala, pula

    def expr_em(self, t):
        if isinstance(self.expr, str):
            return self.expr, None
        atual, mudou = self.expr[0][1], None
        for tt, e in self.expr:
            if t >= tt:
                atual, mudou = e, tt
        return atual, mudou

    def pos(self, k):
        x = lerp(*self.x, ease_in_out(k)) if isinstance(self.x, tuple) else self.x
        y = lerp(*self.y, ease_in_out(k)) if isinstance(self.y, tuple) else self.y
        return x, y


class Plano:
    def __init__(self, t0, cena, cam=None, atores=(), luz="dia", cena_kw=None, extras=(),
                 kick=False):
        self.t0, self.cena, self.cam = t0, cena, cam or Cam()
        self.atores, self.luz = list(atores), luz
        self.cena_kw = cena_kw or {}
        self.extras = list(extras)     # desenhados no mundo (placas, objetos)
        self.kick = kick               # soco de zoom no corte
        self.t1 = None


# ---------------------------------------------------------------- tela (HUD)
class Contador:
    """Número fixo da regra na tela (saldo, bateria, dias...). Fica no topo."""
    def __init__(self, t0, t1, chaves, prefixo="", sufixo="", y=260, cor="#ffd23f",
                 rotulo=None):
        self.t0, self.t1, self.chaves = t0, t1, chaves  # [(t, valor), ...]
        self.prefixo, self.sufixo, self.y, self.cor, self.rotulo = prefixo, sufixo, y, hexc(cor), rotulo

    def valor(self, t):
        ch = self.chaves
        if t <= ch[0][0]:
            return ch[0][1]
        for (ta, va), (tb, vb) in zip(ch, ch[1:]):
            if ta <= t < tb:
                return va + (vb - va) * ease_out((t - ta) / max(0.01, tb - ta))
        return ch[-1][1]

    def draw(self, ctx, t):
        if not (self.t0 <= t < self.t1):
            return
        v = self.valor(t)
        txt = f"{self.prefixo}{int(round(v))}{self.sufixo}"
        k = overshoot(min(1, (t - self.t0) / 0.2))
        ctx.save()
        ctx.translate(W / 2, self.y)
        ctx.scale(k, k)
        rrect(ctx, -230, -95, 460, 150, 34)
        fill_stroke(ctx, (1, 1, 1), lw=10)
        text_outline(ctx, txt, 0, 30, 100, fill=self.cor, lw=18)
        if self.rotulo:
            text_outline(ctx, self.rotulo, 0, 105, 40, fill=(1, 1, 1), lw=10)
        ctx.restore()


class Carimbo:
    """Carimbo/pílula com pop (número, nome, palavra forte). Nunca sobre o rosto."""
    def __init__(self, t0, t1, txt, x=540, y=420, cor="#ff5d5d", tam=90, rot=-0.08):
        self.t0, self.t1, self.txt, self.x, self.y = t0, t1, txt, x, y
        self.cor, self.tam, self.rot = hexc(cor), tam, rot

    def draw(self, ctx, t):
        if not (self.t0 <= t < self.t1):
            return
        k = overshoot(min(1, (t - self.t0) / 0.22))
        ctx.save()
        ctx.translate(self.x, self.y)
        ctx.rotate(self.rot)
        ctx.scale(k, k)
        size = fit_text(ctx, self.txt, 860, self.tam)
        from .lib import text_size
        w, _ = text_size(ctx, self.txt, size)
        rrect(ctx, -w / 2 - 40, -size * 0.95, w + 80, size * 1.4, 24)
        fill_stroke(ctx, self.cor, lw=10)
        text_outline(ctx, self.txt, 0, size * 0.18, size, fill=(1, 1, 1), lw=size * 0.18)
        ctx.restore()


class Titulo:
    """Título da capa (opcional). Aparece no quadro 0 e sai subindo em ~0,35 s."""
    def __init__(self, linha1, linha2="", sai=0.35, cor2="#ffd23f"):
        self.l1, self.l2, self.sai, self.cor2 = linha1, linha2, sai, hexc(cor2)

    def draw(self, ctx, t, forcar=False):
        k = 0.0 if forcar else clamp(t / self.sai)
        if k >= 1:
            return
        ctx.save()
        ctx.translate(W / 2, 230 - 160 * ease_out(k))
        s = 1 + 0.25 * k
        ctx.scale(s, s)
        a = 1 - k
        for i, (txt, cor) in enumerate(((self.l1, (1, 1, 1)), (self.l2, self.cor2))):
            if txt:
                size = fit_text(ctx, txt, 980, 120)
                text_outline(ctx, txt, 0, i * 135, size, fill=cor + (a,), ink=INK + (a,), lw=22)
        ctx.restore()


class Objeto:
    """Objeto do mundo desenhado por uma função f(ctx, t). Ex.: placa, bolo, celular."""
    def __init__(self, f, t0=-1e9, t1=1e9):
        self.f, self.t0, self.t1 = f, t0, t1

    def draw(self, ctx, t):
        if self.t0 <= t < self.t1:
            self.f(ctx, t)
