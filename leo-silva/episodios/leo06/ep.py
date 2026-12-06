"""Episódio 6 · O celular do mestre de obras — Mensagens pro Léo do Futuro (estilo Cinema, leo_cenas.montar)."""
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
AMARELAS = {'semana', 'vinte', 'oito', 'minutos', 'quarenta', 'três', 'cento', 'quinze', 'valdir', 'estuda', 'conserta', 'futuro', 'meia', 'hora'}
VERMELHAS = {'não', 'nenhum', 'doente', 'massa', 'fechar', 'obra', 'gritando'}
ep = Ep(_H, AMARELAS, VERMELHAS)
T = ep.T
U = None
M = sys.modules[__name__]
M.ep = ep
LC.bind(M)
PARTE = 6


def _dt(a, b):
    return T(a) - T(b)


def _porta(bg, fg, t, t0):
    bg.rect(120, 560, 860, 1300, (150, 150, 158), outline=(100, 100, 110), w=5)
    for y in range(580, 1300, 40): bg.line([(120, y), (860, y)], (120, 120, 130), 4)


def _massa(f, t, t0, k):
    celular_rachado(f, 490, 900, 0.7, novo=True, acesa=False)
    for j, (x, y, r) in enumerate(((400, 700, 80), (560, 930, 100), (440, 1080, 85), (590, 740, 50))):
        f.circ(x, y, r, (175, 170, 160), outline=(130, 125, 115), w=4)


def _ferr(f, t, t0, k):
    ferramentas(f, 490, 1000, 1.4)


def _cimento(bg, fg, t, t0):
    bg.rect(560, 1250, 860, 1400, (215, 205, 185), r=14, outline=(150, 140, 120), w=4)
    bg.text(710, 1325, 'CIMENTO', 34, (120, 110, 90))
    celular_rachado(fg, 710, 1215, 0.16, novo=True, acesa=False)


def _placa(f, t, t0, k):
    f.rect(270, 680, 710, 1040, (40, 120, 70), r=16, outline=(20, 70, 40), w=6)
    for j in range(6): f.line([(300, 720 + j * 55), (680, 720 + j * 55)], (200, 180, 90), 4)
    for (x, y) in ((360, 780), (520, 880), (620, 960)): f.rect(x - 40, y - 25, x + 40, y + 25, (30, 30, 35), r=4)
    bx = 490 + 150 * math.sin(t * 6)
    f.rect(bx - 20, 560, bx + 20, 800, (90, 160, 230), r=10); f.rect(bx - 35, 780, bx + 35, 830, (245, 245, 245), r=6)


def _liga(f, t, t0, k):
    celular_rachado(f, 490, 900, 0.7, novo=True, tela=(60, 90, 140), texto='LIGOU')


def _notas(f, t, t0, k):
    notas(f, 490, 900, n=2, s=1.5)


def _papel_mao(bg, fg, t, t0):
    papel(fg, 640, 1060, [''], s=0.25)


PLANOS = [
    dict(em='O Léo não largou', tipo='aberto', cen=cen_quarto,
         atores=[(PAI, 330, 106, dict(look=(1, 0), lid=0.5, brow=-0.2)),
                 (LEO_JOVEM, 700, 100, dict(look=(-1, 0), lid=0.3, brow=0.4))]),
    dict(em='Ele fez uma', tipo='rosto', cen=cen_quarto, S=LEO_JOVEM,
         pose=dict(look=(-0.4, 0), lid=0.3, brow=0.2, fala=('"Me dá', 'Meu pai aceitou')),
         cards=[(490, 1180, '1 SEMANA', 'OU VAI PRA OBRA', _dt('"Me dá', 'Ele fez uma') + 0.5)]),
    dict(em='Meu pai aceitou', tipo='rosto', cen=cen_quarto, S=PAI, pose=dict(look=(0.4, 0), lid=0.4, brow=0.3, boca='smile')),
    dict(em='Segunda. Terça', tipo='aberto', cen=cen_banca,
         atores=[(LEO_JOVEM, 490, 100, dict(look=(0, 0.4), lid=0.6, brow=0.2, boca='flat'))],
         etq=[(250, 620, 'SEG', 0.1), (490, 620, 'TER', 0.6), (730, 620, 'QUA', 1.1),
              (490, 720, 'CLIENTE NENHUM', _dt('Cliente nenhum', 'Segunda. Terça'), (200, 60, 60))]),
    dict(em='Na quinta', tipo='aberto', cen=cen_banca, atores=[], antes=_porta,
         etq=[(490, 900, 'FECHADA', 0.6, (200, 60, 60))]),
    dict(em='No sábado', tipo='aberto', cen=cen_obra,
         atores=[(PAI, 360, 106, dict(look=(1, 0), lid=0.5, brow=0.0)),
                 (LEO_JOVEM, 680, 100, dict(look=(-1, -0.2), lid=0.4, brow=0.4))],
         etq=[(490, 470, 'ÚLTIMO DIA', 0.3, (200, 60, 60))]),
    dict(em='O mestre de obras', tipo='aberto', cen=cen_obra,
         atores=[(VALDIR, 490, 108, dict(look=(0.3, 0.5), lid=0.2, brow=-0.7, fala=('O mestre de obras', 'Tinha caído'), gest=1.0))],
         etq=[(490, 600, 'SEU VALDIR', 0.8)]),
    dict(em='Tinha caído', tipo='objeto', desenho=_massa, entra=0.3,
         cards=[(490, 470, 'PAGAMENTOS', 'DA EQUIPE INTEIRA', _dt('E todos os', 'Tinha caído'), (255, 120, 110))]),
    dict(em='O Léo pediu', tipo='objeto', desenho=_ferr, entra=0.4,
         etq=[(270, 640, 'CHAVE', 0.4), (490, 560, 'SECADOR', 1.4), (710, 640, '30 MIN', 2.6)]),
    dict(em='Desmontou', tipo='aberto', cen=cen_obra,
         atores=[(LEO_JOVEM, 420, 100, dict(look=(1, 0.8), lid=0.4, brow=0.3, gest=0.7))], antes=_cimento),
    dict(em='Limpou a placa', tipo='objeto', desenho=_placa, entra=0.3),
    dict(em='Vinte e oito', tipo='objeto', desenho=_liga, entra=0.3,
         cards=[(490, 470, '28 MIN', 'E LIGOU', 1.5)], sfx=[('boot', 1.8, 0.6)]),
    dict(em='O Seu Valdir tirou', tipo='objeto', desenho=_notas, entra=0.5,
         cards=[(490, 520, 'R$ 40', 'DUAS NOTAS DE 20', 1.0)]),
    dict(em='"Quarenta', tipo='aberto', cen=cen_obra,
         atores=[(VALDIR, 360, 108, dict(look=(1, 0), lid=0.3, brow=0.4, boca='smile', fala=('"Quarenta', 'Meu pai ficou'), gest=0.5)),
                 (LEO_JOVEM, 690, 100, dict(look=(-1, 0), lid=0.2, brow=0.6, boca='smile'))],
         etq=[(360, 600, '+3 CELULARES', 2.0)]),
    dict(em='Meu pai ficou', tipo='olho', S=PAI, lagrima=0.6, pupila=0.4),
    dict(em='No caminho', tipo='aberto', cen=cen_rua,
         atores=[(PAI, 360, 106, dict(look=(1, 0), lid=0.4, brow=0.4, boca='smile', fala=('"Estuda', 2.2))),
                 (LEO_JOVEM, 660, 100, dict(look=(-1, 0), lid=0.3, brow=0.5))]),
    dict(em='"Eu do futuro, o pai', tipo='maos', S1=PAI, S2=LEO_JOVEM),
    dict(em='"Eu do futuro, o pai', dt=2.4, tipo='chat', antigas=[('eu', 'A lata salvou'), ('eu', 'a janta.')],
         msgs=['O pai apertou', 'minha mão hoje.', 'Guardado: 115.'], atraso=0.1, passo=1.1, sfx=[('notif', 0.1, 0.6)]),
    dict(em='Na segunda-feira', tipo='aberto', cen=cen_banca,
         atores=[(OSVALDO, 490, 106, dict(look=(0, 0.6), lid=0.6, brow=0.6, boca='sad', hands=(None, (640, 1060))))],
         depois=_papel_mao),
    dict(em='"No fim', tipo='rosto', cen=cen_banca, S=OSVALDO, pose=dict(look=(0.3, 0.2), lid=0.5, brow=0.7, fala=('"No fim', 2.4))),
    dict(em='Parte sete', tipo='fim', parte=7, l1='POR QUE O SEU OSVALDO', l2='VAI FECHAR A BANCA?', pergunta='por que', segue='Segue'),
]

SCENES, CAMS, BLUR, PARALLAX, SEM_PINTURA, NOCAP, _SFX = LC.montar(PLANOS)
FGSIDE = {}
SHAKES = [(T('O mestre de obras') + 0.5, 0.3, 6)]

ESTADOS = [(None, '5', 'R$ 75', 0.65), ('O Seu Valdir tirou', '5', 'R$ 115', 1.0, 1.0)]


def draw_hud(p, t):
    LC.hud_leo(p, t, PARTE, ESTADOS, '2015', 'Parte sete')


cinema.usar_grade(GRADE)
cinema.grade_em(0.0, T('Parte sete') + 0.2, 'memoria')
PINTAR = lambda fg, fn, t: cinema.pintar(fg) if fn not in SEM_PINTURA else None
LEGENDA = cinema.legenda
POSFX = cinema.posfx


def events():
    ev = []; E = lambda name, tt, v=0.8: ev.append((tt, name, v))
    for s, f in SCENES[1:]: E('whoosh', s - 0.1, 0.4)
    for tt, nome, v in _SFX: E(nome, tt, v)
    for k in range(3): E('tick', T('Segunda. Terça') + 0.1 + k * 0.5, 0.35)
    E('gate', T('Na quinta') + 0.4, 0.5); E('hammer', T('No sábado') + 0.4, 0.3)
    E('click', T('Desmontou') + 0.5, 0.4); E('cash', T('O Seu Valdir tirou') + 1.0, 0.6)
    E('heart', T('"Eu do futuro, o pai') + 0.4, 0.5); E('paper', T('Na segunda-feira') + 1.0, 0.4)
    E('riser', T('Parte sete') - 0.5, 0.4); E('notif', T('por que'), 0.7); E('boom', T('Parte sete') + 0.2, 0.7)
    return ev


def frame(i): return render_frame(M, i)
if __name__ == '__main__': main(M, frame, 'p')
