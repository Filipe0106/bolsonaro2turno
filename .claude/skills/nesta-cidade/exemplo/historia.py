"""Exemplo do formato: "Nesta cidade, quando alguém sente saudade, a casa flutua."

Molde para os próximos vídeos: copie esta pasta, troque roteiro.txt e a lista de planos.
Os cortes usam T('palavra'): o plano começa exatamente quando a palavra é dita.
"""
import math

from motor.boneco import Boneco
from motor.cenarios import casa
from motor.historia import Ator, Cam, Carimbo, Contador, Objeto, Plano, Titulo, close, geral

ELENCO = {
    "eu":  Boneco(camisa="#5fb3c8", calca="#d9c7a0", cabelo="espeto", cor_cabelo="#7a4a26"),
    "vo":  Boneco(camisa="#8e5aa8", pele="#f0c8a0", cabelo="coque", cor_cabelo="#c8c8c8",
                  oculos=True, altura=0.95, tenis="#9a6b45"),
    "viz": Boneco(camisa="#f2c14e", pele="#c98b5f", cabelo="rabo", cor_cabelo="#5a3418",
                  laco="#e85d75", altura=1.1),
}

TITULO = None          # capa sem título: o close + a regra dita já são o gancho
LOOP = True            # o fim volta para o quadro 0
LEGENDA = True         # 2-3 palavras, palavra-chave em amarelo


def casa_flutuando(x, base, w, h, cor, t0, subida, seed):
    def f(ctx, t):
        k = min(1.0, max(0.0, (t - t0) / 1.2))
        k = 1 - (1 - k) ** 3
        y = base - subida * k + math.sin(t * 2) * 8 * k
        casa(ctx, x, y, w, h, cor, seed, t)
    return Objeto(f)


def planos(T):
    return [
        # 0 · capa = quadro 0: close no rosto em choque, a regra é dita junto
        Plano(0.0, "rua", cam=close(540, 1500),
              atores=[Ator("eu", 540, 1500, expr="choque", bracos="rosto", fala=True)]),
        # 1 · a regra vira imagem: a casa sobe na palavra "flutuar"
        Plano(T("quando"), "rua", cam=Cam(540, 1000, 0.95, 1.02),
              extras=[casa_flutuando(300, 1460, 420, 520, "#f6b8b8", T("flutuar"), 520, 3)],
              atores=[Ator("eu", 900, 1640, 0.6, expr=[(0, "surpreso"), (T("flutuar"), "choque")],
                           olhar=(-1, -0.6))]),
        # 2 · exemplo concreto com número
        Plano(T("vizinha"), "rua", cam=Cam(420, 1100, 1.15, 1.25), kick=True,
              extras=[casa_flutuando(170, 1460, 420, 520, "#c8e8c0", T("subiu"), 300, 5)],
              atores=[Ator("viz", 760, 1540, 0.75, expr="triste", bracos="acena")]),
        # 3 · a exceção: a minha casa não sai do chão
        Plano(T("minha"), "quarto", cam=close(540, 1560),
              atores=[Ator("eu", 540, 1560, expr=[(0, "neutro"), (T("chão"), "desconfiado")], fala=True,
                           bracos="cintura")]),
        # 4 · a virada: luz cai para azul-noite, música para
        Plano(T("Até"), "sala", luz="noite", cam=Cam(540, 1050, 1.1, 1.2),
              atores=[Ator("vo", (520, 980), 1530, 0.8, expr="marejado", bracos="acena", virado=-1),
                      Ator("eu", 300, 1560, 0.85, expr=[(0, "triste"), (T("longe"), "choro")])]),
        # 5 · o gancho do fim: acordei no céu
        Plano(T("naquela"), "quarto", luz="noite", cam=close(540, 1560, 1.0, 1.45), kick=True,
              atores=[Ator("eu", 540, 1560, expr=[(0, "dormindo"), (T("acordei"), "choque")],
                           bracos="baixo")]),
        # 6 · o payoff: a casa dele no céu, à noite (flash na palavra)
        Plano(T("céu"), "rua", luz="noite", cam=Cam(540, 900, 0.9, 1.0), kick=True,
              extras=[casa_flutuando(330, 1460, 420, 520, "#5fb3c8", T("céu") - 1.2, 900, 9)]),
    ]


def HUD(T):
    return [
        Carimbo(T("metros"), T("minha"), "2 METROS", y=380, cor="#3fae49"),
    ]


SHAKES = []                       # tremidas: lista de tempos ou função de T
FLASH = lambda T: [T("céu")]      # flash branco na palavra "céu"

