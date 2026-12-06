"""Episódio 3 · Onze visualizações — Mensagens pro Léo do Futuro (estilo Cinema, cenas montadas por leo_cenas.montar)."""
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
AMARELAS = {'reais', 'sessenta', 'oito', 'trinta', 'vinte', 'cinco', 'treze', 'onze', 'três', 'sete', 'youtuber', 'explica', 'futuro', 'osvaldo'}
VERMELHAS = {'não', 'mentira', 'zero', 'diretora', 'balde', 'nenhuma'}
ep = Ep(_H, AMARELAS, VERMELHAS)
T = ep.T
U = None
M = sys.modules[__name__]
M.ep = ep
LC.bind(M)
PARTE = 3


def _dt(a, b):
    return T(a) - T(b)


def _notas68(f, t, t0, k):
    notas(f, 490, 860, n=6, s=1.5)


def _compras(f, t, t0, k):
    a1, a2, a3 = (pop(t, T('Trinta de crédito') + d, 0.3) for d in (0.2, 2.1, 4.2))
    if a1:
        f.rect(170, 720, 370, 980, (60, 140, 200), r=16, outline=(30, 70, 120), w=5)
        f.rect(210, 760, 290, 840, (230, 200, 90), r=6); f.text(270, 920, 'CHIP', 40, WHITE)
    if a2:
        f.line([(490, 860), (490, 1010)], (40, 40, 45), 8); f.ell(490, 820, 40, 55, (40, 40, 45))
    if a3:
        tripe(f, 780, 1000, 0.8)


def _celular(texto=None, tela_txt=(), acesa=True):
    def f(p, t, t0, k):
        celular_rachado(p, 490, 860, 0.95, texto=texto, acesa=acesa)
        for j, (txt, tam, cor) in enumerate(tela_txt):
            p.text(490, 860 + j * 90 - 40 * (len(tela_txt) - 1), txt, tam, cor)
    return f


def _tripe_cozinha(bg, fg, t, t0):
    tripe(fg, 780, 1400, 0.9)


def _balde_cai(f, t, t0, k):
    balde(f, 490, 1000, 1.6)
    q = ease(clamp((t - T('o celular caiu')) / 0.6))
    if q < 1:
        celular_rachado(f, 490 + 80 * (1 - q), 560 + 200 * q, 0.35 * (1 - 0.3 * q))
    else:
        for j in range(6):
            f.circ(400 + 35 * j, 760 - 40 * math.sin(j + t * 6), 12, (150, 200, 240))


def _arroz(f, t, t0, k):
    f.ell(490, 980, 330, 110, (200, 200, 205), outline=(140, 140, 150), w=5)
    for j in range(60):
        f.ell(240 + (j * 37) % 500, 900 + (j * 13) % 90, 12, 6, (250, 248, 240))
    celular_rachado(f, 490, 880, 0.4, acesa=False)


PLANOS = [
    dict(em='Sessenta e oito', tipo='objeto', desenho=_notas68, entra=0.5,
         cards=[(490, 1150, 'R$ 68', 'O POTE INTEIRO', 0.3)]),
    dict(em='Trinta de crédito', tipo='objeto', desenho=_compras, luz=380, fundo=((70, 80, 100), (20, 22, 30)),
         etq=[(270, 640, 'R$ 30', 0.3), (490, 640, 'R$ 25', 2.2), (780, 640, 'R$ 13', 4.3)]),
    dict(em='O Léo não roubou', tipo='rosto', cen=cen_casa, S=LEO, pose=dict(look=(0.5, 0), lid=0.3, brow=0.4, boca='smile')),
    dict(em='"Eu do futuro, plano três', tipo='chat', antigas=[('eu', 'Plano dois:'), ('eu', 'lavar carro.')],
         msgs=['Plano três:', 'virar youtuber.', 'Youtuber não precisa', 'de diretora.'], atraso=0.3, passo=1.2,
         sfx=[('notif', 0.3, 0.6)]),
    dict(em='O canal se chamava', tipo='objeto', desenho=_celular('LÉO EXPLICA', (('LÉO', 70, WHITE), ('EXPLICA', 70, (255, 215, 120)))),
         entra=0.5, etq=[(490, 450, 'CONTA DE CABEÇA', _dt('O primeiro vídeo', 'O canal se chamava'))]),
    dict(em='Ele gravou', tipo='aberto', cen=cen_casa,
         atores=[(LEO, 380, 96, dict(look=(1, 0), boca='smile', brow=0.4, gest=0.7))], depois=_tripe_cozinha,
         etq=[(380, 640, 'TAKE 37', _dt('Trinta e sete', 'Ele gravou'), (200, 60, 60))]),
    dict(em='Na primeira semana', tipo='objeto', desenho=_celular('LÉO EXPLICA', (('11', 150, (255, 215, 120)), ('visualizações', 50, WHITE))),
         entra=0.4, sfx=[('ding', 1.5, 0.4)]),
    dict(em='Uma era minha', tipo='painel', med=[(DUDA_CRIANCA, 300, 820, 'DUDA: 1', (245, 170, 40), 'smile'),
                                                 (MAE, 680, 820, 'MÃE: 3', (245, 170, 40), 'o')], r=150),
    dict(em='Ela não brigou', tipo='aberto', cen=cen_casa,
         atores=[(MAE, 340, 106, dict(look=(1, 0.2), lid=0.5, brow=-0.5, fala=('"Você me', 1.4), gest=0.5)),
                 (LEO, 700, 92, dict(look=(-1, 0.5), lid=0.6, boca='sad', brow=0.7))],
         etq=[(340, 640, 'A MENTIRA', _dt('Ela brigou', 'Ela não brigou'), (200, 60, 60))]),
    dict(em='Naquela noite', tipo='aberto', cen=cen_quarto,
         atores=[(LEO, 420, 96, dict(look=(1, 0.6), lid=0.4, brow=0.2))], depois=lambda bg, fg, t, t0: balde(fg, 700, 1400, 0.6)),
    dict(em='Quando ele', tipo='objeto', desenho=_balde_cai, fundo=((40, 50, 70), (12, 14, 22)), entra=0.3,
         sfx=[('glass', _dt('o celular caiu', 'Quando ele') + 0.5, 0.6)]),
    dict(em='Ele tirou', tipo='objeto', desenho=_arroz, entra=0.4,
         etq=[(490, 640, '2 DIAS NO ARROZ', _dt('Dois dias', 'Ele tirou'))]),
    dict(em='A tela não', tipo='objeto', desenho=_celular(acesa=False), entra=0.3,
         etq=[(490, 450, 'NÃO LIGA', 0.4, (200, 60, 60))]),
    dict(em='Três planos', tipo='rosto', cen=cen_quarto, S=LEO, pose=dict(look=(0, 0.6), lid=0.6, brow=0.8, boca='sad'),
         cards=[(490, 500, '3 PLANOS', 'R$ 0 · SEM CELULAR', 0.5, (255, 120, 110))]),
    dict(em='No dia seguinte', tipo='aberto', cen=cen_banca,
         atores=[(LEO, 330, 94, dict(look=(1, 0), lid=0.4, brow=0.5)),
                 (OSVALDO, 700, 104, dict(look=(-1, 0.3), lid=0.5, brow=0.0))],
         etq=[(700, 640, 'SEU OSVALDO', _dt('O dono da banca', 'No dia seguinte'))]),
    dict(em='E a tela abriu', tipo='objeto', desenho=_celular('LÉO EXPLICA', (('11', 150, (255, 215, 120)), ('visualizações', 50, WHITE))),
         entra=0.4, sfx=[('boot', 0.2, 0.5)]),
    dict(em='Parte quatro', tipo='fim', parte=4, l1='O QUE O SEU OSVALDO', l2='VIU NAQUELE VÍDEO?', pergunta='o que o Seu', segue='Segue'),
]

SCENES, CAMS, BLUR, PARALLAX, SEM_PINTURA, NOCAP, _SFX = LC.montar(PLANOS)
FGSIDE = {}
SHAKES = [(T('o celular caiu') + 0.5, 0.3, 10)]

ESTADOS = [(None, '2', 'R$ 68', 0.68), ('Trinta de crédito', '2', 'R$ 0', 0.0, 6.0, True),
           ('"Eu do futuro, plano três', '3', 'R$ 0', 0.0, 0.5, True)]


def draw_hud(p, t):
    LC.hud_leo(p, t, PARTE, ESTADOS, 'ABRIL 2013', 'Parte quatro')


cinema.usar_grade(GRADE)
cinema.grade_em(0.0, T('Parte quatro') + 0.2, 'memoria')
PINTAR = lambda fg, fn, t: cinema.pintar(fg) if fn not in SEM_PINTURA else None
LEGENDA = cinema.legenda
POSFX = cinema.posfx


def events():
    ev = []; E = lambda name, tt, v=0.8: ev.append((tt, name, v))
    for s, f in SCENES[1:]: E('whoosh', s - 0.1, 0.4)
    for tt, nome, v in _SFX: E(nome, tt, v)
    for d in (0.2, 2.1, 4.2): E('cash', T('Trinta de crédito') + d, 0.4)
    for k in range(4): E('click', T('Trinta e sete') + k * 0.5, 0.3)
    E('heart', T('"Você me'), 0.4)
    E('riser', T('Parte quatro') - 0.5, 0.4); E('notif', T('o que o Seu'), 0.7); E('boom', T('Parte quatro') + 0.2, 0.7)
    return ev


def frame(i): return render_frame(M, i)
if __name__ == '__main__': main(M, frame, 'p')
