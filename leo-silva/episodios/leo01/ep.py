"""Renderer de UM episódio (criado por novo_episodio.py).

Do jeito que vem, já gera um rascunho com o MUNDO DA SÉRIE (mundo_serie.py, cópia de series/<serie>_mundo.py):
uma cena por parágrafo, no cenário da série que combina com o parágrafo (palavras de CENARIOS), com o elenco
da série (fala entre aspas -> conversa com balão; dinheiro/conta -> caderno; resto -> cenário com cartão).
Para um episódio de verdade, escreva cenas próprias para o que ESTE roteiro conta (references/mundo.md,
references/motor.md e o exemplo em assets/exemplo/ep.py): cada cena é uma função sc_x(bg, fg, t) e começa
na frase passada para T('início da frase'). Objetos e detalhes do episódio (a encomenda, o boleto, o carro
quebrado) entram com item(...) ou desenhados com bg.rect/bg.poly.

Comandos (de dentro desta pasta, ou via scripts/render.py):
  python3 ep.py sheet 2 6 10 ...     mosaico de conferência (sheet.jpg)
  python3 ep.py preview 12.5         quadro em tamanho real com as margens do TikTok
  python3 ep.py sfx && python3 ep.py v.mp4
"""
import os, sys, re
sys.path.insert(0, r'/root/.claude/skills/fabrica-de-series/scripts/motor')
_H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, _H)
from motor import *  # noqa: F401,F403
from mundo import *  # noqa: F401,F403   construtor de cenários (loja, fachada, rua, casa_interior, galpao, externo, item...)
from mundo_serie import *  # noqa: F401,F403   cenários e elenco DESTA série (NEGOCIO, MARCA, PROTAGONISTA, OUTRO, ELENCO, CENARIOS)
import cinema   # estilo CINEMA, o visual padrão (references/cinema.md): pintura com volume, luz, closes de olho e de mãos
from cinema import (luz, bokeh, particulas, ceu, comodo, janela_noite, paisagem, fundo_pele, olho, mao, aperto,  # noqa: F401
                    rosto, painel, medalhao, elo, objeto_luz)
os.chdir(_H)

# Visual do episódio: 'cinema' (padrão: sombreado pintado, contorno claro, legenda condensada, brilho e granulação)
# ou 'classico' (o traço chapado das primeiras versões). Troque só se o usuário pedir.
ESTILO = 'cinema'

PARTE = 1
SERIE = 'MENSAGENS PRO LÉO DO FUTURO'
TOTAL = 'DE 10'          # aparece embaixo de "PARTE N" no placar, ex.: 'DE 20'

# O elenco (PROTAGONISTA, OUTRO, ELENCO) e os cenários (CENARIOS) vêm de mundo_serie.py.
# Personagem só deste episódio: crie aqui com personagem(...).
# No estilo cinema os olhos ganham íris colorida com brilho: mude a cor com S['iris'] = (r, g, b).
for _S in [PROTAGONISTA, OUTRO] + list(ELENCO.values()):
    if isinstance(_S, dict): _S.setdefault('iris', (110, 72, 42) if sum(_S.get('skin', (0, 0, 0))) < 560 else (95, 120, 150))

# Palavras da legenda em laranja (números, nomes) e vermelho (perigo). Minúsculas, sem pontuação.
AMARELAS = {'reais', 'real', 'onze', 'vinte', 'trinta', 'dois', 'quarenta', 'oito', 'cinquenta', 'centavos', 'chave', 'futuro', 'geladinho', 'treze', 'dezenove'}
VERMELHAS = {'não', 'goteira', 'diretora', 'bilhete', 'coragem'}
ep = Ep(_H, AMARELAS, VERMELHAS)
T = ep.T
U = None


# ---------- placar no topo: 3 caixas + 1 linha ----------
# Rótulos e valores iniciais vêm de PLACAR (mundo_serie.py); mude os valores ao longo do episódio
# com if t >= T('...'), seguindo a tabela "Placar na tela" do roteiro.
(_L1, _V1), (_L2, _V2) = PLACAR


def draw_hud(p, t):
    if t >= T('Parte dois'): return
    if t < T('Eu rolei') and t >= T('A primeira mensagem') or t >= T('Na segunda-feira'):
        planos = '1' if t >= T('"Plano um') else '0'
        guard = 'R$ 48' if t >= T('Na sexta-feira') else ('R$ 8' if t >= T('Com oito reais') else 'R$ 0')
        frac = 0.48 if t >= T('Na sexta-feira') else (0.08 if t >= T('Com oito reais') else 0.0)
        hud_row(p, 215, (f'PARTE {PARTE}', TOTAL, INK), ('GUARDADO', guard, AMB, frac, 0.32),
                ('PLANOS TENTADOS', planos, RD), (SERIE, 'MARÇO 2013', escuro(MARCA, 0.25)))
    else:
        p.rect(60, 215, 300, 280, (20, 18, 28), r=10); p.text(180, 248, '2026', 44, (255, 215, 120))
    p.rect(700, 186, 930, 210, (20, 18, 28), r=6); p.text(815, 198, 'HISTÓRIA FICTÍCIA', 18, (220, 220, 230))




# =====================================================================
# EPISÓDIO 1 · A CHAVE — cenas feitas à mão (estilo Cinema)
# 2026 em cor quente (verao); 2013 em cor de lembrança (memoria).
# =====================================================================
KEY_PARTE = 'Parte dois'
PELE = LEO['skin']
PELE_MAE = MAE['skin']
CINZA_TELA = (40, 44, 52)
for _S, _ir in ((LEO, (110, 70, 40)), (LEO_ADULTO, (110, 70, 40)), (DUDA, (90, 60, 40)), (MAE, (80, 55, 35))):
    _S['iris'] = _ir

# ---------------- objetos do episódio ----------------
def chave(p, cx, cy, s=1.0, ang=0.0, cor=(225, 185, 80)):
    ca, sa = math.cos(ang), math.sin(ang)
    R = lambda x, y: (cx + (x * ca - y * sa) * s, cy + (x * sa + y * ca) * s)
    escuro_ = mix(cor, (80, 50, 10), 0.45)
    p.poly([R(40, -14), R(230, -14), R(230, 14), R(40, 14)], cor, outline=escuro_, w=4)
    for x0 in (170, 200):
        p.poly([R(x0, 14), R(x0 + 20, 14), R(x0 + 20, 46), R(x0, 46)], cor, outline=escuro_, w=4)
    cxx, cyy = R(0, 0)
    p.circ(cxx, cyy, 62 * s, cor, outline=escuro_, w=5); p.circ(cxx, cyy, 24 * s, (40, 30, 20))
    # chaveiro com etiqueta
    ex, ey = R(-60, 40)
    p.rect(ex - 70 * s, ey, ex + 50 * s, ey + 60 * s, (250, 245, 230), r=8, outline=(150, 130, 90), w=3)
    p.text(ex - 10 * s, ey + 30 * s, 'CASA', 26 * s, (90, 60, 30))


def celular_rachado(p, cx, cy, s=1.0, tela=(30, 34, 44), texto=None, acesa=True):
    w, h = 230 * s, 440 * s
    p.rect(cx - w, cy - h, cx + w, cy + h, (24, 24, 28), r=46 * s)
    p.rect(cx - w + 16 * s, cy - h + 40 * s, cx + w - 16 * s, cy + h - 40 * s, tela if acesa else (10, 10, 14), r=24 * s)
    if acesa and texto:
        p.rect(cx - w + 16 * s, cy - h + 40 * s, cx + w - 16 * s, cy - h + 150 * s, (32, 110, 96), r=24 * s)
        p.circ(cx - w + 75 * s, cy - h + 95 * s, 28 * s, (200, 210, 220))
        p.text(cx - w + 115 * s, cy - h + 95 * s, texto, 30 * s, WHITE, anchor='lm')
    # rachaduras
    k = (240, 245, 250)
    for pts in (((0.35, -0.6), (0.1, -0.2), (0.25, 0.1), (-0.05, 0.45)), ((0.1, -0.2), (-0.4, -0.05), (-0.7, -0.25)),
                ((0.25, 0.1), (0.6, 0.3), (0.75, 0.2))):
        p.line([(cx + x * w, cy + y * h) for x, y in pts], k, max(2, int(4 * s)))


def geladinho(p, x, y, s=1.0, cor=(240, 90, 120)):
    p.poly([(x - 22 * s, y - 120 * s), (x + 22 * s, y - 120 * s), (x + 20 * s, y + 60 * s), (x - 20 * s, y + 60 * s)],
           mix(cor, WHITE, 0.15), outline=mix(cor, (60, 20, 30), 0.5), w=3)
    p.rect(x - 22 * s, y - 120 * s, x + 22 * s, y - 70 * s, mix(cor, WHITE, 0.55))
    p.line([(x - 26 * s, y + 62 * s), (x + 26 * s, y + 62 * s)], (230, 230, 235), int(6 * s))


def balde(p, x, y, s=1.0, cor=(70, 120, 190), nivel=0.4, t=0.0):
    p.poly([(x - 110 * s, y - 150 * s), (x + 110 * s, y - 150 * s), (x + 85 * s, y + 60 * s), (x - 85 * s, y + 60 * s)],
           cor, outline=mix(cor, (10, 20, 40), 0.5), w=5)
    p.ell(x, y - 150 * s, 110 * s, 22 * s, mix(cor, (10, 20, 40), 0.4))
    p.ell(x, y - 150 * s, 96 * s, 16 * s, (120, 170, 220))
    # gota caindo do teto
    ph = (t * 0.9) % 1.0
    gy = lerp(200, y - 160 * s, ease(ph))
    p.ell(x, gy, 12 * s, 18 * s, (150, 200, 245))
    if ph > 0.85:
        for d in (-1, 1): p.circ(x + d * 30 * s * (ph - 0.8) * 5, y - 170 * s, 7 * s, (170, 210, 250))


def isopor(p, x, y, s=1.0):
    p.rect(x - 130 * s, y - 90 * s, x + 130 * s, y + 70 * s, (245, 245, 240), r=10, outline=(190, 190, 185), w=4)
    p.rect(x - 140 * s, y - 115 * s, x + 140 * s, y - 80 * s, (235, 235, 230), r=8, outline=(190, 190, 185), w=4)
    p.text(x, y, 'GELADINHO R$ 1', 26 * s, (220, 70, 90))


def bilhete(p, cx, cy, s=1.0, n=None):
    p.poly([(cx - 300 * s, cy - 230 * s), (cx + 290 * s, cy - 250 * s), (cx + 310 * s, cy + 230 * s), (cx - 290 * s, cy + 250 * s)],
           (252, 248, 236), outline=(200, 190, 170), w=4)
    linhas = ['Senhora Rosana,', 'compareça à escola', 'na segunda-feira.', '— A Diretora']
    for i, l in enumerate(linhas):
        txt = l if n is None else l[:max(0, n - sum(len(x) for x in linhas[:i]))]
        p.text(cx - 250 * s, cy - 150 * s + i * 95 * s, txt, 62 * s, (40, 50, 110), path=CAVEAT, anchor='lm')


def congelador(bg, fg, t, abre):
    ceu(bg, (40, 70, 110), (10, 20, 40), key='gel')
    # caixa do congelador
    bg.rect(90, 380, 890, 1300, (235, 240, 245), r=30)
    bg.rect(130, 430, 850, 1240, (190, 220, 240), r=18)
    luz(bg, 490, 760, 420, (200, 230, 255), 160)
    # prateleira de gelo e geladinhos no fundo
    for i in range(10):
        geladinho(bg, 210 + i * 64, 720, 0.7, cor=((240, 90, 120), (250, 170, 60), (140, 90, 200))[i % 3])
    # o frango na frente
    fx = lerp(490, 690, ease(clamp(abre)))
    fg.ell(fx, 830, 200, 120, (240, 225, 200), outline=(170, 150, 120), w=5)
    fg.ell(fx - 40, 800, 120, 60, (250, 238, 215))
    fg.text(fx, 860, 'FRANGO', 34, (150, 110, 80))
    particulas(fg, t, 'neve', n=20, area=(150, 450, 830, 1200))


# ---------------- cenas: 2026 ----------------
def sc_chave(bg, fg, t):
    t0 = 0.0
    ceu(bg, (240, 200, 140), (150, 90, 60), key='chv'); bokeh(bg, t, n=16, cor=(255, 220, 160))
    k = ease(clamp((t - 0.4) / 1.6))
    mao(fg, lerp(-200, 330, k), 900, ang=-8, s=1.0, pele=PELE, manga=LEO_ADULTO['shirt'], dedos_dobrados=0.2)
    mao(fg, 700, lerp(1260, 1080, k), ang=200, s=1.05, pele=PELE_MAE, manga=MAE['shirt'], dedos_dobrados=0.15 + 0.4 * k)
    chave(fg, lerp(260, 560, k), lerp(860, 960, k), s=1.0, ang=-0.25)


def sc_mae_ri(bg, fg, t):
    t0 = T('Achou que')
    cen_casa_nova(bg, t)
    rosto(bg, fg, t, MAE, tamanho=240, look=(0.3, 0.1), lid=0.4 if t < t0 + 1 else 0.6, blink=blinkf(t, 0.4),
          mouth='smile', brow=0.5, tilt=0.05 * math.sin(t * 6) if t < t0 + 1.5 else 0)


def sc_casa_nova(bg, fg, t):
    t0 = T('Uma casa')
    cen_casa_nova(bg, t)
    actor(bg, fg, t, 250, 1440, 104, LEO_ADULTO, look=(1, 0), lid=0.3, blink=blinkf(t, 0.2), mouth='smile', brow=0.2)
    actor(bg, fg, t, 520, 1440, 104, MAE, look=(-1, -0.2), lid=0.5, blink=blinkf(t, 0.6), mouth='smile', brow=0.6,
          hands=((470, 1050), (560, 1040)), elbow_down=True)
    actor(bg, fg, t, 780, 1450, 100, DUDA, look=(-1, 0), lid=0.3, blink=blinkf(t, 0.9), mouth='o', brow=0.6)
    chave(fg, 515, 1020, s=0.35, ang=-0.3)
    cinema.etiqueta(U, 250, 760, 'LÉO, 24', pop(t, t0 + 0.2, 0.3))
    cinema.etiqueta(U, 520, 760, 'MÃE, ROSANA', pop(t, t0 + 0.6, 0.3))
    cinema.etiqueta(U, 780, 780, 'EU, DUDA', pop(t, t0 + 1.0, 0.3))


def sc_duda(bg, fg, t):
    cen_casa_nova(bg, t)
    rosto(bg, fg, t, DUDA, tamanho=235, look=(-0.4, 0.3), lid=0.45, blink=blinkf(t, 0.3), mouth='flat', brow=0.55)


def sc_achou(bg, fg, t):
    t0 = T('Até eu')
    ceu(bg, (90, 70, 60), (30, 22, 24), key='ach'); bokeh(bg, t, n=12, cor=(255, 210, 150))
    k = ease(clamp((t - t0) / 1.2))
    objeto_luz(fg, t, 490, 820, lambda f: celular_rachado(f, 490, lerp(1000, 820, k), s=0.95, acesa=t > t0 + 1.4), r=300)
    mao(fg, 300, lerp(1350, 1170, k), ang=-60, s=0.9, pele=PELE, manga=DUDA['shirt'], dedos_dobrados=0.5)


def sc_contato(bg, fg, t):
    ceu(bg, (60, 50, 50), (20, 16, 18), key='cont')
    luz(bg, 490, 820, 420, (180, 220, 255), 120)
    celular_rachado(fg, 490, 820, s=1.0, texto='EU DO FUTURO')
    mao(fg, 230, 1150, ang=-60, s=0.95, pele=PELE, manga=DUDA['shirt'], dedos_dobrados=0.6)


# ---------------- cenas: 2013 ----------------
def sc_capitulo(bg, fg, t):
    cinema.capitulo(bg, t, T('A primeira mensagem'), 'MARÇO DE 2013', 'PLANO 1')


def sc_leo_quarto(bg, fg, t):
    t0 = T('O Léo tinha')
    cen_quarto(bg, t)
    actor(bg, fg, t, 520, 1450, 100, LEO, look=(0.3, 0.6), lid=0.3, blink=blinkf(t, 0.2), mouth='flat', brow=0.3,
          hands=((470, 1080), (560, 1080)), elbow_down=True)
    celular_rachado(fg, 515, 1070, s=0.13, texto=None)
    luz(fg, 515, 1060, 90, (180, 220, 255), 120)
    cinema.etiqueta(U, 520, 760, 'LÉO, 11 ANOS', pop(t, t0 + 0.2, 0.3))


MSG1 = ['Eu do futuro,', 'hoje eu descobri', 'que pro governo', 'eu valho R$ 32 por mês']
MSG2 = 'Plano 1: geladinho'
MSG3 = ['Eu do futuro,', 'a gente vai sair daqui.', 'Prometo.']


def sc_chat1(bg, fg, t):
    ceu(bg, (40, 40, 60), (14, 14, 22), key='chat'); bokeh(bg, t, n=10, cor=(160, 200, 255))
    t0 = T('"Eu do futuro, hoje')
    cinema.celular_chat(U, t, [(t0 + 0.1 + 0.9 * i, 'eu', m) for i, m in enumerate(MSG1)], contato='EU DO FUTURO', eu=(150, 215, 140))


def sc_bolsa(bg, fg, t):
    t0 = T('Era o Bolsa')
    painel(bg, t)
    medalhao(fg, t, 300, 760, 150, LEO, borda=(245, 170, 40), a=pop(t, t0, 0.35), look=(0.4, 0), lid=0.4, mouth='flat')
    a = pop(t, t0 + 0.5, 0.35)
    if a:
        U.rect(520, 650, 900, 870, (20, 30, 70), r=18, outline=(110, 170, 255), w=4)
        U.text(710, 730, 'R$ 32', 90 * max(a, .01), (255, 215, 120)); U.text(710, 820, 'POR MÊS', 40 * max(a, .01), WHITE)
    cinema.etiqueta(U, 300, 960, 'BOLSA FAMÍLIA', pop(t, t0 + 0.3, 0.3))


def sc_mae(bg, fg, t):
    t0 = T('Minha mãe')
    cen_casa(bg, t)
    actor(bg, fg, t, 560, 1440, 106, MAE, look=(-1, 0), lid=0.55, blink=blinkf(t, 0.6), mouth='flat', brow=0.4,
          lean=-0.04, hands=(None, (700, 1180)))
    balde(fg, 720, 1290, 0.5, cor=(220, 80, 80), t=0)
    cinema.etiqueta(U, 560, 640, 'R$ 50 POR FAXINA', pop(t, t0 + 1.0, 0.3))


def sc_pai(bg, fg, t):
    t0 = T('Meu pai')
    cen_rua(bg, t)
    actor(bg, fg, t, 420, 1440, 108, PAI, look=(1, 0), lid=0.55, blink=blinkf(t, 0.5), mouth='flat', brow=-0.2,
          lean=0.06, hands=((350, 1140), (500, 1140)))
    fg.rect(310, 1090, 540, 1210, (215, 205, 185), r=16, outline=(150, 140, 120), w=4)
    fg.text(425, 1150, 'CIMENTO', 30, (110, 100, 90))
    cinema.etiqueta(U, 420, 640, 'SEM CARTEIRA', pop(t, t0 + 1.2, 0.3), cor=(230, 90, 80), tinta=WHITE)


def sc_goteira(bg, fg, t):
    cen_quarto(bg, t)
    objeto_luz(fg, t, 490, 1180, lambda f: balde(f, 490, 1260, 1.0, t=t), r=200, cor=(150, 190, 255))


def sc_olho_leo(bg, fg, t):
    t0 = T('"Plano um')
    fundo_pele(bg, PELE)
    k = ease(clamp((t - t0 - 0.2) / 0.7))
    olho(fg, t, cx=490, cy=860, s=1.1, pele=PELE, iris=LEO['iris'], fechado=0.9 if blinkf(t, 0.2) else 0.0,
         pupila=1.0 + 0.5 * k, brilho_iris=(255, 200, 90) if k > 0.4 else None,
         reflexo=lambda L, x, y, r: geladinho(L, x, y + r * 0.2, s=r / 160))
    particulas(U, t, 'poeira', n=10)


def sc_moedas(bg, fg, t):
    t0 = T('Com oito')
    ceu(bg, (120, 90, 60), (40, 28, 22), key='moe'); bokeh(bg, t, n=12, cor=(255, 210, 140))
    fg.rect(-60, 1080, 1040, 1500, (150, 105, 70))
    k = ease(clamp((t - t0) / 1.0))
    for i in range(6):
        x = 260 + i * 80; y = 1050 - (i % 2) * 14
        fg.ell(x, y, 46, 18, (215, 190, 110), outline=(140, 110, 50), w=3)
    fg.rect(520, 960, 700, 1070, (250, 150, 60), r=10, outline=(160, 80, 30), w=4)
    fg.text(610, 1010, 'SUCO', 30, WHITE)
    for j in range(5): fg.rect(720 + j * 22, 990 - j * 6, 790 + j * 22, 1070 - j * 6, (230, 235, 245, 200), r=6)
    mao(fg, lerp(-200, 250, k), 900, ang=10, s=0.95, pele=PELE, manga=LEO['shirt'], dedos_dobrados=0.3)
    cinema.etiqueta(U, 490, 700, 'R$ 8 DE TROCO DE PÃO', pop(t, t0 + 0.5, 0.3))


def sc_vinte(bg, fg, t):
    t0 = T('Deu vinte'); t1 = T('Quarenta')
    ceu(bg, (250, 210, 150), (200, 120, 90), key='vin'); bokeh(bg, t, n=14)
    n = int(20 * clamp((t - t0) / 1.4)) if t < t1 else 20
    for i in range(n):
        geladinho(fg, 190 + (i % 10) * 66, 760 + (i // 10) * 230, 0.8, cor=((240, 90, 120), (250, 170, 60), (140, 90, 200))[i % 3])
    if t >= t1:
        a = pop(t, t1, 0.3)
        U.rect(130, 1060, 470, 1210, (20, 18, 28), r=16); U.text(300, 1105, 'CUSTO', 30 * max(a, .01), (200, 200, 210))
        U.text(300, 1165, 'R$ 0,40', 52 * max(a, .01), (255, 140, 140))
        b = pop(t, (T('Quarenta') + 2.0), 0.3)
        if b:
            U.rect(510, 1060, 850, 1210, (20, 18, 28), r=16); U.text(680, 1105, 'VENDA', 30 * b, (200, 200, 210))
            U.text(680, 1165, 'R$ 1,00', 52 * b, (140, 230, 140))
    cinema.etiqueta(U, 490, 520, f'{max(n, 0)} GELADINHOS', pop(t, t0, 0.3))


def sc_congelador(bg, fg, t):
    congelador(bg, fg, t, (t - T('Escondeu') - 1.2) / 1.0)


def sc_escola(bg, fg, t):
    t0 = T('E levou')
    cen_escola(bg, t)
    actor(bg, fg, t, 470, 1450, 98, LEO, look=(1, 0), lid=0.3, blink=blinkf(t, 0.2), mouth='smile', brow=0.3,
          hands=((360, 1110), (580, 1110)), elbow_down=True)
    isopor(fg, 470, 1150, 0.95)
    actor(bg, fg, t, 820, 1430, 92, KAUA, look=(-1, 0), lid=0.5, blink=blinkf(t, 0.7), mouth='flat', brow=-0.4)
    cinema.etiqueta(U, 820, 820, 'KAUÃ', pop(t, t0 + 1.0, 0.3))


def sc_sexta(bg, fg, t):
    t0 = T('Na sexta')
    ceu(bg, (90, 120, 80), (30, 40, 26), key='sex'); bokeh(bg, t, n=12, cor=(210, 255, 180))
    k = ease(clamp((t - t0) / 1.6))
    money(fg, 490, 980, int(2 + 6 * k))
    mao(fg, 230, 1150, ang=-30, s=0.95, pele=PELE, manga=LEO['shirt'], dedos_dobrados=0.5)
    a = pop(t, t0 + 1.4, 0.3)
    if a: U.text(490, 640, 'R$ 48', 140 * a, (255, 220, 110))


def sc_comparar(bg, fg, t):
    t0 = T('Mais do que')
    painel(bg, t)
    for i, (lab, v, c) in enumerate((('GOVERNO / MÊS', 32, (110, 170, 255)), ('LÉO / SEMANA', 48, (245, 170, 40)))):
        k = ease(clamp((t - t0 - 0.3 * i) / 0.9))
        x = 300 + i * 380; h = v * 11 * k
        fg.rect(x - 90, 1150 - h, x + 90, 1150, c, r=10)
        U.text(x, 1130 - h - 50, f'R$ {int(v * k)}', 60, WHITE)
        U.text(x, 1210, lab, 30, (200, 210, 240))


def sc_promessa(bg, fg, t):
    ceu(bg, (40, 40, 60), (14, 14, 22), key='chat'); bokeh(bg, t, n=10, cor=(160, 200, 255))
    t0 = T('"Eu do futuro, a gente')
    msgs = [(0, 'eu', m) for m in MSG1[2:]] + [(0, 'eu', MSG2)] + [(t0 + 0.1 + 0.9 * i, 'eu', m) for i, m in enumerate(MSG3)]
    cinema.celular_chat(U, t, msgs, contato='EU DO FUTURO', eu=(150, 215, 140))


# ---------------- volta a 2026 ----------------
def sc_rolar(bg, fg, t):
    t0 = T('Eu rolei')
    cen_casa_nova(bg, t)
    sentado_poltrona(bg, fg, t, 500, 1300, 104, DUDA, look=(0.2, 0.8), lid=0.35, blink=blinkf(t, 0.3), mouth='flat', brow=0.4,
                     hands=((455, 1060), (555, 1060)), elbow_down=True)
    celular_rachado(fg, 505, 1050, s=0.13)
    luz(fg, 505, 1040, 110, (180, 220, 255), 130)


def sc_2019(bg, fg, t):
    t0 = T('A última')
    ceu(bg, (60, 50, 50), (20, 16, 18), key='cont'); luz(bg, 490, 820, 420, (180, 220, 255), 110)
    celular_rachado(fg, 490, 820, s=1.0, texto='EU DO FUTURO')
    a = pop(t, t0 + 0.4, 0.3)
    if a:
        U.rect(300, 880, 680, 960, (60, 64, 72), r=14); U.text(490, 920, '12 DE ABRIL DE 2019', 30 * max(a, .01), (220, 220, 230))
        U.rect(220, 990, 700, 1110, (215, 245, 200, 255), r=22)
        for j in range(3): U.rect(250, 1012 + j * 30, 660 - j * 90, 1030 + j * 30, (150, 170, 150), r=8)
        U.rect(220, 990, 700, 1110, (230, 230, 230, 150), r=22)


def sc_olho_duda(bg, fg, t):
    t0 = T('E eu não')
    fundo_pele(bg, DUDA['skin'])
    k = ease(clamp((t - t0) / 1.4))
    olho(fg, t, cx=490, cy=860, s=1.1, pele=DUDA['skin'], iris=DUDA['iris'], fechado=0.25 * k, pupila=1.2,
         olhar=(0, 0.3), lagrima=0.5 * k)


def sc_bilhete(bg, fg, t):
    t0 = T('Na segunda-feira')
    ceu(bg, (110, 90, 70), (40, 30, 26), key='bil'); bokeh(bg, t, n=12, cor=(255, 210, 150))
    k = ease(clamp((t - t0) / 0.8))
    objeto_luz(fg, t, 490, 830, lambda f: bilhete(f, 490, lerp(1100, 830, k), s=1.0, n=int(70 * clamp((t - t0 - 0.6) / 1.8))), r=320)
    mao(fg, 760, 1230, ang=200, s=0.9, pele=PELE_MAE, manga=MAE['shirt'], dedos_dobrados=0.3)


def sc_fim(bg, fg, t):
    cinema.tela_fim_estilo(bg, t, 'notificacao', 'PARTE 2', 'POR QUE A DIRETORA', 'CHAMOU A MÃE?',
                           T('Parte dois'), T('por que'), T('Segue'))


SCENES = [(0, sc_chave), (T('Achou que'), sc_mae_ri), (T('Uma casa'), sc_casa_nova), (T('Ninguém'), sc_duda),
          (T('Até eu'), sc_achou), (T('Tela rachada'), sc_contato),
          (T('A primeira mensagem'), sc_capitulo), (T('O Léo tinha'), sc_leo_quarto), (T('"Eu do futuro, hoje'), sc_chat1),
          (T('Era o Bolsa'), sc_bolsa), (T('Minha mãe'), sc_mae), (T('Meu pai'), sc_pai), (T('E nós quatro'), sc_goteira),
          (T('"Plano um'), sc_olho_leo), (T('Com oito'), sc_moedas), (T('Deu vinte'), sc_vinte),
          (T('Escondeu'), sc_congelador), (T('E levou'), sc_escola), (T('Na sexta'), sc_sexta), (T('Mais do que'), sc_comparar),
          (T('"Eu do futuro, a gente'), sc_promessa),
          (T('Eu rolei'), sc_rolar), (T('A última'), sc_2019), (T('E eu não'), sc_olho_duda),
          (T('Na segunda-feira'), sc_bilhete), (T('Parte dois') + 0.2, sc_fim)]
SCENES = [(s if i == 0 else s - 0.2, f) for i, (s, f) in enumerate(SCENES)]
NOCAP = (sc_fim,)
SEM_PINTURA = (sc_fim, sc_olho_leo, sc_olho_duda, sc_capitulo, sc_bolsa, sc_comparar, sc_chat1, sc_promessa, sc_2019, sc_contato)
CAMS = {sc_chave: lambda t: keys(t, [(0, 1.0, 490, 960), (3.2, 1.1, 490, 920)]),
        sc_mae_ri: lambda t: keys(t, [(T('Achou que'), 1.0, 490, 880), (T('Uma casa'), 1.1, 490, 840)]),
        sc_casa_nova: lambda t: keys(t, [(T('Uma casa'), 1.0, 495, 980), (T('Ninguém'), 1.08, 495, 960)]),
        sc_duda: lambda t: keys(t, [(T('Ninguém'), 1.0, 490, 880), (T('Até eu'), 1.12, 490, 840)]),
        sc_achou: lambda t: keys(t, [(T('Até eu'), 1.0, 490, 900), (T('Tela rachada'), 1.1, 490, 860)]),
        sc_leo_quarto: lambda t: keys(t, [(T('O Léo tinha'), 1.0, 495, 1000), (T('"Eu do futuro, hoje'), 1.15, 510, 980)]),
        sc_olho_leo: lambda t: keys(t, [(T('"Plano um'), 1.0, 490, 860), (T('Com oito'), 1.25, 490, 830)]),
        sc_goteira: lambda t: keys(t, [(T('E nós quatro'), 1.0, 490, 1000), (T('"Plano um'), 1.12, 490, 1060)]),
        sc_escola: lambda t: keys(t, [(T('E levou'), 1.0, 495, 980), (T('Na sexta'), 1.1, 560, 960)]),
        sc_olho_duda: lambda t: keys(t, [(T('E eu não'), 1.0, 490, 860), (T('Na segunda-feira'), 1.2, 490, 840)]),
        sc_bilhete: lambda t: keys(t, [(T('Na segunda-feira'), 1.0, 490, 900), (T('Parte dois'), 1.08, 490, 880)]),
        sc_fim: lambda t: (1.0, 490, 960)}
BLUR = {sc_chave: 6.0, sc_mae_ri: 7.0, sc_duda: 7.0, sc_achou: 6.0, sc_contato: 0, sc_capitulo: 0, sc_chat1: 0, sc_bolsa: 0,
        sc_olho_leo: 0, sc_moedas: 6.0, sc_vinte: 5.0, sc_congelador: 3.0, sc_sexta: 6.0, sc_comparar: 0, sc_promessa: 0,
        sc_2019: 0, sc_olho_duda: 0, sc_bilhete: 6.0, sc_fim: 0}
PARALLAX = {sc_bolsa: 1.0, sc_comparar: 1.0, sc_olho_leo: 1.0, sc_olho_duda: 1.0, sc_capitulo: 1.0, sc_fim: 1.0,
            sc_chat1: 1.0, sc_promessa: 1.0, sc_2019: 1.0, sc_contato: 1.0}
FGSIDE = {}
SHAKES = [(T('"Plano um') + 0.2, 0.3, 8), (T('Na segunda-feira') + 0.4, 0.3, 10)]

cinema.usar_grade(GRADE)
cinema.grade_em(T('A primeira mensagem') - 0.2, T('Eu rolei') - 0.2, 'memoria')
cinema.grade_em(T('Na segunda-feira') - 0.2, T('Parte dois') + 0.2, 'memoria')
PINTAR = lambda fg, fn, t: cinema.pintar(fg) if fn not in SEM_PINTURA else None
LEGENDA = cinema.legenda
POSFX = cinema.posfx


def events():
    ev = []; E = lambda name, tt, v=0.8: ev.append((tt, name, v))
    for s, f in SCENES[1:]: E('whoosh', s - 0.1, 0.4)
    E('click', 1.6, 0.5); E('heart', T('Uma casa'), 0.45)
    E('reveal', T('Até eu') + 1.3, 0.45); E('glitch', T('Tela rachada'), 0.35)
    E('boot', T('A primeira mensagem'), 0.4)
    E('notif', T('"Eu do futuro, hoje') + 0.1, 0.6)
    E('pop', T('Era o Bolsa'), 0.4); E('cash', T('Era o Bolsa') + 0.5, 0.4)
    for k in range(4): E('tick', T('E nós quatro') + 0.3 + k * 1.1, 0.35)
    E('heart', T('"Plano um') + 0.2, 0.7)
    E('cash', T('Com oito') + 0.5, 0.4)
    for k in range(5): E('pop', T('Deu vinte') + k * 0.28, 0.3)
    E('ding', (T('Quarenta') + 2.0), 0.4)
    E('door', T('Escondeu') + 1.1, 0.4)
    E('cash', T('Na sexta') + 1.4, 0.6); E('ding', T('Mais do que') + 0.9, 0.4)
    E('notif', T('"Eu do futuro, a gente') + 0.1, 0.6)
    E('paper', T('Eu rolei') + 0.4, 0.3); E('heart', T('E eu não'), 0.6)
    E('paper', T('Na segunda-feira') + 0.2, 0.5)
    E('riser', T('Parte dois') - 0.5, 0.4); E('notif', T('por que'), 0.7); E('boom', T('Parte dois') + 0.2, 0.7)
    return ev


M = sys.modules[__name__]
M.ep = ep
def frame(i): return render_frame(M, i)
if __name__ == '__main__': main(M, frame, 'p')
