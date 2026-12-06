"""Episódio 9 · O aluguel — Mensagens pro Léo do Futuro (estilo Cinema, cenas montadas por leo_cenas.montar)."""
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
AMARELAS = {'seiscentos', 'reais', 'cinco', 'quatrocentos', 'cinquenta', 'cento', 'sessenta', 'vinte', 'sete', 'mil', 'arlindo', 'desconto', 'silva', 'recibos'}
VERMELHAS = {'não', 'escondido', 'cheia', 'cobrança', 'devolver', 'chorou'}
ep = Ep(_H, AMARELAS, VERMELHAS)
T = ep.T
U = None
M = sys.modules[__name__]
M.ep = ep
LC.bind(M)
PARTE = 9


def _dt(a, b):
    return T(a) - T(b)


def _notas(n):
    def f(p, t, t0, k):
        notas(p, 490, 920, n=n, s=1.5)
    return f


def _geladeira(bg, fg, t, t0):
    bg.rect(640, 700, 880, 1440, (245, 248, 250), r=18, outline=(170, 175, 185), w=5)
    bg.line([(640, 960), (880, 960)], (170, 175, 185), 5)
    bg.rect(850, 760, 864, 900, (180, 185, 195), r=4); bg.rect(850, 1000, 864, 1200, (180, 185, 195), r=4)


def _pote(f, t, t0, k):
    pote(f, 490, 900, 1.8, cheio=k, rotulo='MARGARINA')


def _cobranca(f, t, t0, k):
    papel(f, 490, 860, ['COBRANÇA', 'aluguel: R$ 600', 'sem desconto'], s=1.15, tinta=(170, 40, 40), tam=64)


def _recibos(f, t, t0, k):
    n = 1 + int(clamp((t - t0) / 3.5) * 7)
    for j in range(n):
        papel(f, 490 + (j % 3 - 1) * 18, 900 - j * 14, ['RECIBO · R$ 450', '', 'Léo Silva'] if j == n - 1 else ['', '', ''],
              s=0.8, tam=58)


PLANOS = [
    dict(em='O Léo não foi', tipo='rosto', cen=cen_loja_leo, S=LEO_JOVEM, pose=dict(look=(0.3, 0), lid=0.3, brow=-0.2),
         etq=[(490, 1150, 'RECUSOU', _dt('Ele recusou', 'O Léo não foi') + 0.5, (200, 60, 60))]),
    dict(em='E à tarde', tipo='aberto', cen=cen_rua,
         atores=[(LEO_JOVEM, 330, 102, dict(look=(1, 0), lid=0.3, brow=0.3)),
                 (ARLINDO, 690, 104, dict(look=(-1, 0), lid=0.4, brow=0.3))],
         etq=[(690, 600, 'SEU ARLINDO · DONO DA CASA', 1.5)], sfx=[('knock', 0.6, 0.5)]),
    dict(em='O aluguel era', tipo='objeto', desenho=_notas(6), entra=0.5, cards=[(490, 480, 'R$ 600', 'O ALUGUEL', 0.5)]),
    dict(em='Minha mãe pagava', tipo='aberto', cen=cen_casa,
         atores=[(MAE, 490, 106, dict(look=(0, 0.8), lid=0.5, brow=0.5, gest=0.5))],
         etq=[(490, 600, 'TODO DIA 5', 0.5)]),
    dict(em='O Léo fez um acordo', tipo='aberto', cen=cen_rua,
         atores=[(LEO_JOVEM, 330, 102, dict(look=(1, 0), lid=0.3, brow=0.3, gest=0.6)),
                 (ARLINDO, 690, 104, dict(look=(-1, 0), lid=0.4, brow=0.5, boca='smile'))],
         cards=[(490, 560, 'R$ 450', 'ESCONDIDO, TODO MÊS', _dt('Todo mês', 'O Léo fez um acordo') + 1.0, (255, 120, 110))]),
    dict(em='E o Seu Arlindo diria', tipo='aberto', cen=cen_casa,
         atores=[(ARLINDO, 330, 104, dict(look=(1, 0), lid=0.4, brow=0.4, boca='smile', fala=('"Porque a senhora é', 'A partir'), gest=0.4)),
                 (MAE, 690, 106, dict(look=(-1, 0), lid=0.3, brow=0.6, boca='smile'))],
         etq=[(330, 600, 'DESCONTO?', 1.5)]),
    dict(em='A partir de abril', tipo='painel', med=[(MAE, 300, 820, 'MÃE: R$ 150', (160, 110, 200), 'smile'),
                                                    (LEO_JOVEM, 680, 820, 'LÉO: R$ 450')], r=150, elo=True,
         cards=[(490, 1150, 'R$ 600', 'O ALUGUEL, TODO MÊS', 2.0)]),
    dict(em='Ela trocou', tipo='aberto', cen=cen_casa,
         atores=[(MAE, 400, 106, dict(look=(1, 0), lid=0.3, brow=0.6, boca='smile'))], antes=_geladeira,
         etq=[(760, 640, 'GELADEIRA NOVA', 0.4)]),
    dict(em='E pela primeira', tipo='objeto', desenho=_pote, entra=3.0, etq=[(490, 470, 'NÃO É PRA EMERGÊNCIA', 1.5)]),
    dict(em='Foram cinco anos', tipo='objeto', desenho=_notas(10), entra=1.5,
         cards=[(490, 480, '60 MESES', '2019 A 2024', 0.4), (490, 1180, 'R$ 27.000', 'PAGOS ESCONDIDO', _dt('Sessenta meses', 'Foram cinco anos') + 1.2, (255, 120, 110))]),
    dict(em='Em dois mil e vinte e quatro', tipo='capitulo', numero='2024', titulo='O FILHO DO SEU ARLINDO'),
    dict(em='Em dois mil e vinte e quatro', dt=2.6, tipo='aberto', cen=cen_rua,
         atores=[(FILHO_ARLINDO, 490, 104, dict(look=(0, 0.3), lid=0.4, brow=-0.3))], etq=[(490, 600, 'O FILHO', 0.2)]),
    dict(em='E o filho mandou', tipo='objeto', desenho=_cobranca, entra=0.4, sfx=[('paper', 0.2, 0.5)]),
    dict(em='Minha mãe foi lá', tipo='aberto', cen=cen_rua,
         atores=[(MAE, 330, 106, dict(look=(1, 0), lid=0.4, brow=-0.5, gest=0.8, fala=('Minha mãe foi lá', 2.0))),
                 (FILHO_ARLINDO, 690, 104, dict(look=(-1, 0), lid=0.4, brow=0.4))]),
    dict(em='O filho abriu', tipo='objeto', desenho=_recibos, entra=0.3,
         cards=[(490, 480, '60 RECIBOS', 'R$ 450 CADA', _dt('Sessenta recibos', 'O filho abriu'))],
         etq=[(490, 1220, 'ASSINADOS: LÉO SILVA', _dt('Todos assinados', 'O filho abriu'), (200, 60, 60))]),
    dict(em='Ela voltou', tipo='aberto', cen=cen_casa,
         atores=[(MAE, 490, 106, dict(look=(0, 0.6), lid=0.6, brow=0.7, boca='flat'))]),
    dict(em='"Por que você', tipo='aberto', cen=cen_casa,
         atores=[(MAE, 330, 106, dict(look=(1, 0), lid=0.4, brow=0.8, fala=('"Por que você', 2.0))),
                 (LEO_ADULTO, 690, 108, dict(look=(-1, 0.3), lid=0.5, brow=0.6, fala=('"Porque a senhora ia', 2.2)))]),
    dict(em='Ela chorou', tipo='olho', S=MAE, lagrima=1.0, pupila=0.3),
    dict(em='Eu fingi', tipo='aberto', cen=cen_quarto,
         atores=[(DUDA, 490, 104, dict(look=(0.4, 0), lid=0.85, brow=0.5, boca='flat'))]),
    dict(em='E agora, em dois mil', tipo='aberto', cen=cen_casa_nova,
         atores=[(DUDA, 490, 104, dict(look=(0, 0.7), lid=0.4, brow=0.7, boca='o', hands=((450, 1110), (530, 1110))))],
         depois=lambda bg, fg, t, t0: celular_rachado(fg, 490, 1100, 0.13), etq=[(490, 600, 'DUDA · 2026', 0.3)]),
    dict(em='A última mensagem', tipo='chat', antigas=[('eu', 'Hoje eu fiz uma coisa'), ('eu', 'que a mãe nunca pode...')],
         msgs=[], digitando=('A última mensagem', 0.6, 2.6), sfx=[('notif', 0.6, 0.6)]),
    dict(em='Parte dez', tipo='fim', parte=10, l1='QUEM RESPONDEU', l2='A MENSAGEM?', pergunta='quem respondeu', segue='Segue'),
]

SCENES, CAMS, BLUR, PARALLAX, SEM_PINTURA, NOCAP, _SFX = LC.montar(PLANOS)
FGSIDE = {}
SHAKES = [(T('Todos assinados') + 0.2, 0.3, 8)]

ESTADOS = [(None, '6', 'R$ 0', 0.0), ('A partir de abril', '6', 'R$ 450', 0.02, 1.0),
           ('Foram cinco anos', '6', 'R$ 27.000', 1.0, _dt('Sessenta meses', 'Foram cinco anos') + 1.2, True)]


def draw_hud(p, t):
    LC.hud_leo(p, t, PARTE, ESTADOS, lambda t: '2024' if t >= T('Em dois mil e vinte e quatro') else '2019', 'Parte dez',
               mostrar=lambda t: t < T('E agora, em dois mil'), rotulos=('PAGO ESCONDIDO', 'PLANOS TENTADOS'))


cinema.usar_grade(GRADE)
cinema.grade_em(0.0, T('E agora, em dois mil') - 0.2, 'memoria')
PINTAR = lambda fg, fn, t: cinema.pintar(fg) if fn not in SEM_PINTURA else None
LEGENDA = cinema.legenda
POSFX = cinema.posfx


def events():
    ev = []; E = lambda name, tt, v=0.8: ev.append((tt, name, v))
    for s, f in SCENES[1:]: E('whoosh', s - 0.1, 0.4)
    for tt, nome, v in _SFX: E(nome, tt, v)
    E('cash', T('O aluguel era') + 0.5, 0.5); E('cash', T('Todo mês') + 1.0, 0.4)
    for k in range(7): E('paper', T('O filho abriu') + 0.5 * k, 0.25)
    E('thud', T('Todos assinados') + 0.2, 0.6); E('heart', T('"Porque a senhora ia') + 0.5, 0.6)
    E('riser', T('Parte dez') - 0.5, 0.4); E('notif', T('quem respondeu'), 0.7); E('boom', T('Parte dez') + 0.2, 0.7)
    return ev


def frame(i): return render_frame(M, i)
if __name__ == '__main__': main(M, frame, 'p')
