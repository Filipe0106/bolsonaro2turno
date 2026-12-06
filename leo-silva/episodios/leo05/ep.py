"""Episódio 5 · O gás — Mensagens pro Léo do Futuro (estilo Cinema, cenas montadas por leo_cenas.montar)."""
import os, sys
sys.path.insert(0, r'/root/.claude/skills/fabrica-de-series/scripts/motor')
_H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, _H)
from motor import *  # noqa: F401,F403
from mundo import *  # noqa: F401,F403
from mundo_serie import *  # noqa: F401,F403
import cinema
import leo_cenas as LC
from leo_cenas import *  # noqa: F401,F403
os.chdir(_H)

ESTILO = 'cinema'
AMARELAS = {'nove', 'meio', 'cinco', 'reais', 'treze', 'cento', 'vinte', 'quarenta', 'setenta', 'quinze', 'lata', 'bateria', 'futuro'}
VERMELHAS = {'não', 'ninguém', 'parou', 'sumiu', 'acabou', 'obra', 'nenhum', 'panela'}
ep = Ep(_H, AMARELAS, VERMELHAS)
T = ep.T
U = None
M = sys.modules[__name__]
M.ep = ep
LC.bind(M)
PARTE = 5


def _dt(a, b):
    return T(a) - T(b)


def lata(p, x, y, s=1.0, moedas=0):
    p.rect(x - 120 * s, y - 170 * s, x + 120 * s, y + 90 * s, (170, 175, 185), r=14, outline=(100, 105, 115), w=5)
    for k in range(3): p.line([(x - 120 * s, y - 100 * s + k * 70 * s), (x + 120 * s, y - 100 * s + k * 70 * s)], (140, 145, 155), 4)
    p.ell(x, y - 170 * s, 120 * s, 24 * s, (120, 125, 135))
    for k in range(moedas):
        p.circ(x - 60 * s + (k * 37) % 120 * s, y - 180 * s - (k % 3) * 8, 22 * s, (230, 190, 70), outline=(170, 130, 40), w=3)


def _boletim(f, t, t0, k):
    boletim(f, 490, 860, '9,5', s=1.1, cor_nota=(40, 150, 70))


def _regra(f, t, t0, k):
    papel(f, 490, 860, ['manhã: escola', 'tarde: dever de casa', '17h às 19h: banca'], s=1.15, n=int(clamp((t - t0) / 4.5) * 60), tam=60)


def _lata(n):
    def f(p, t, t0, k):
        lata(p, 490, 940, 1.5, moedas=int(n * k))
    return f


def _banquinho(bg, fg, t, t0):
    bg.rect(740, 1300, 900, 1330, (150, 105, 60), r=6); bg.line([(760, 1330), (750, 1440)], (120, 80, 45), 10)
    bg.line([(880, 1330), (890, 1440)], (120, 80, 45), 10)


def _fogao(f, t, t0, k):
    f.rect(230, 900, 750, 1180, (235, 235, 235), r=16, outline=(150, 150, 150), w=5)
    f.ell(490, 880, 210, 40, (60, 60, 65)); f.rect(300, 760, 680, 880, (150, 150, 160), r=10, outline=(90, 90, 100), w=4)
    q = 1 - clamp((t - T('E numa quinta') - 2.2) / 0.8)
    if q > 0:
        for j in range(7):
            x = 360 + j * 45
            f.poly([(x - 16, 900), (x + 16, 900), (x, 900 - 60 * q * (0.8 + 0.3 * math.sin(t * 13 + j)))], (90, 150, 255))


def _botijao(f, t, t0, k):
    botijao(f, 490, 1000, 1.5)


def _carrega(bg, fg, t, t0):
    botijao(fg, 600, 980, 0.45)


PLANOS = [
    dict(em='Nove e meio', tipo='objeto', desenho=_boletim, entra=0.3, sfx=[('ding', 0.2, 0.6)]),
    dict(em='Ele levou', tipo='aberto', cen=cen_banca,
         atores=[(LEO, 330, 94, dict(look=(1, 0), lid=0.3, brow=0.5, boca='smile')),
                 (OSVALDO, 680, 106, dict(look=(-1, 0.4), lid=0.4, brow=0.3))],
         etq=[(330, 640, 'ÚLTIMO DIA DE AULA', 0.4)]),
    dict(em='O Seu Osvaldo leu', tipo='aberto', cen=cen_banca,
         atores=[(OSVALDO, 420, 106, dict(look=(1, 0), lid=0.3, brow=0.4, boca='smile', gest=0.5)),
                 (LEO, 700, 94, dict(look=(-1, 0), lid=0.2, brow=0.6, boca='o'))], antes=_banquinho),
    dict(em='A regra era', tipo='objeto', desenho=_regra, entra=0.4),
    dict(em='Cada conserto', tipo='objeto', desenho=_lata(3), entra=1.5,
         cards=[(490, 520, 'R$ 5', 'POR CONSERTO', 1.0)]),
    dict(em='Em dois mil e quinze', tipo='capitulo', numero='2015', titulo='13 ANOS'),
    dict(em='Em dois mil e quinze', dt=2.6, tipo='aberto', cen=cen_banca,
         atores=[(LEO_JOVEM, 490, 100, dict(look=(0, 0.7), lid=0.4, brow=0.3, gest=0.6))],
         etq=[(490, 620, 'PRIMEIRA BATERIA SOZINHO', 0.3)]),
    dict(em='Na lata', tipo='objeto', desenho=_lata(12), entra=0.6,
         cards=[(490, 520, 'R$ 120', 'NA LATA', 0.6)]),
    dict(em='Foi quando a obra', tipo='aberto', cen=cen_obra,
         atores=[(PAI, 490, 106, dict(look=(0, 0.5), lid=0.6, brow=0.7, boca='sad'))],
         etq=[(490, 640, '15 DIAS SEM PAGAR', _dt('O dono sumiu', 'Foi quando a obra'), (200, 60, 60))]),
    dict(em='Minha mãe perdeu', tipo='aberto', cen=cen_casa,
         atores=[(MAE, 490, 106, dict(look=(0, 0.5), lid=0.6, brow=0.7, boca='sad'))],
         etq=[(490, 640, '- 2 FAXINAS', 0.4, (200, 60, 60))]),
    dict(em='E numa quinta', tipo='objeto', desenho=_fogao, entra=0.3, fundo=((70, 60, 55), (25, 20, 20)),
         etq=[(490, 470, 'O GÁS ACABOU', 2.6, (200, 60, 60))]),
    dict(em='O botijão', tipo='objeto', desenho=_botijao, entra=0.4,
         cards=[(490, 470, 'R$ 45', 'NINGUÉM TINHA', 0.5, (255, 120, 110))]),
    dict(em='O Léo foi até', tipo='aberto', cen=cen_rua,
         atores=[(LEO_JOVEM, 490, 100, dict(look=(1, 0), lid=0.3, brow=0.2, hands=(None, (600, 900))))], depois=_carrega,
         etq=[(490, 620, 'R$ 120 - R$ 45', 1.5)]),
    dict(em='Minha mãe não disse', tipo='aberto', cen=cen_casa,
         atores=[(MAE, 400, 106, dict(look=(1, 0), lid=0.5, brow=0.5, boca='smile')),
                 (LEO_JOVEM, 720, 100, dict(look=(-1, 0), lid=0.4, brow=0.3))]),
    dict(em='"Eu do futuro, hoje', tipo='chat', antigas=[('eu', 'Plano cinco: estudar.')],
         msgs=['A lata salvou', 'a janta.', 'Sobrou 75.'], atraso=0.3, passo=1.4, sfx=[('notif', 0.3, 0.6)]),
    dict(em='Mas meu pai viu', tipo='rosto', cen=cen_casa, S=PAI, pose=dict(look=(0.5, 0.2), lid=0.5, brow=0.8, boca='sad')),
    dict(em='Naquela noite', tipo='aberto', cen=cen_quarto,
         atores=[(PAI, 330, 106, dict(look=(1, 0), lid=0.5, brow=-0.2, fala=('"Amanhã', 'Parte seis'))),
                 (LEO_JOVEM, 700, 100, dict(look=(-1, 0), lid=0.3, brow=0.7, boca='o'))],
         etq=[(330, 620, 'OBRA', _dt('"Amanhã', 'Naquela noite') + 0.5, (200, 60, 60))]),
    dict(em='Parte seis', tipo='fim', parte=6, l1='O LÉO VAI', l2='LARGAR A ESCOLA?', pergunta='o Léo vai', segue='Segue'),
]

SCENES, CAMS, BLUR, PARALLAX, SEM_PINTURA, NOCAP, _SFX = LC.montar(PLANOS)
FGSIDE = {}
SHAKES = [(T('E numa quinta') + 2.6, 0.3, 8)]

ESTADOS = [(None, '5', 'R$ 0', 0.0), ('Cada conserto', '5', 'R$ 15', 0.15, 2.5),
           ('Na lata', '5', 'R$ 120', 1.0, 0.6), ('O Léo foi até', '5', 'R$ 75', 0.62, 1.5, True)]


def draw_hud(p, t):
    LC.hud_leo(p, t, PARTE, ESTADOS, lambda t: '2015' if t >= T('Em dois mil e quinze') else 'DEZEMBRO 2013', 'Parte seis')


cinema.usar_grade(GRADE)
cinema.grade_em(0.0, T('Parte seis') + 0.2, 'memoria')
PINTAR = lambda fg, fn, t: cinema.pintar(fg) if fn not in SEM_PINTURA else None
LEGENDA = cinema.legenda
POSFX = cinema.posfx


def events():
    ev = []; E = lambda name, tt, v=0.8: ev.append((tt, name, v))
    for s, f in SCENES[1:]: E('whoosh', s - 0.1, 0.4)
    for tt, nome, v in _SFX: E(nome, tt, v)
    E('paper', T('A regra era') + 0.3, 0.4)
    for k in range(3): E('cash', T('Cada conserto') + 1.0 + k * 0.4, 0.3)
    E('cash', T('Na lata') + 0.6, 0.5); E('thud', T('E numa quinta') + 2.6, 0.5)
    E('knock', T('Naquela noite') + 1.0, 0.6)
    E('riser', T('Parte seis') - 0.5, 0.4); E('notif', T('o Léo vai'), 0.7); E('boom', T('Parte seis') + 0.2, 0.7)
    return ev


def frame(i): return render_frame(M, i)
if __name__ == '__main__': main(M, frame, 'p')
