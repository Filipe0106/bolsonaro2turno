"""Legenda curta do formato: 2-3 palavras por vez, palavra-chave colorida.

No roteiro, marque a palavra-chave com asteriscos: "Nesta *cidade*, ninguém *dorme*."
A legenda fica no terço de baixo (y≈1240), acima da área coberta pela interface
do TikTok/Reels, e nunca em cima do rosto (o enquadramento sobe o personagem).
"""
from .lib import FONT, INK, W, hexc, overshoot, text_outline, text_size

COR_BASE = (1, 1, 1)
COR_CHAVE = hexc("#ffd23f")      # amarelo; troque por #ff9f43 (laranja) se preferir
Y = 1240
TAM = 74
MAX_PAL = 3
MAX_CHARS = 18


def blocos(palavras):
    """palavras: [{'w': 'cidade,', 't0': 1.2, 't1': 1.5, 'chave': True}, ...]
    Agrupa em blocos de até 3 palavras, quebrando na pontuação."""
    out, cur = [], []
    for p in palavras:
        cur.append(p)
        txt = " ".join(x["w"] for x in cur)
        fim = p["w"][-1:] in ".,:;!?…"
        if fim or len(cur) >= MAX_PAL or len(txt) >= MAX_CHARS:
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    # cada bloco fica na tela até o próximo começar
    res = []
    for i, b in enumerate(out):
        t0 = b[0]["t0"]
        t1 = out[i + 1][0]["t0"] if i + 1 < len(out) else b[-1]["t1"] + 0.6
        res.append({"t0": t0, "t1": t1, "pal": b})
    return res


def desenhar(ctx, bls, t, y=Y, tam=TAM):
    for b in bls:
        if b["t0"] <= t < b["t1"]:
            k = overshoot(min(1.0, (t - b["t0"]) / 0.16))
            s = 0.75 + 0.25 * k
            larg = sum(text_size(ctx, p["w"] + " ", tam)[0] for p in b["pal"])
            ctx.save()
            ctx.translate(W / 2, y)
            ctx.scale(s, s)
            x = -larg / 2
            for p in b["pal"]:
                cor = COR_CHAVE if p.get("chave") else COR_BASE
                adv = text_outline(ctx, p["w"], x, 0, tam, fill=cor, ink=INK,
                                   lw=tam * 0.22, align="left")
                x += adv + text_size(ctx, " ", tam)[0]
            ctx.restore()
            return
