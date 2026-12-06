"""Episódio 2 · Proibido — Mensagens pro Léo do Futuro (estilo Cinema, cenas montadas por leo_cenas.montar)."""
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
AMARELAS = {'reais', 'quarenta', 'oito', 'dez', 'vinte', 'dois', 'sete', 'sessenta', 'margarina', 'pote', 'futuro', 'kauã'}
VERMELHAS = {'não', 'diretora', 'ninguém', 'vazio', 'nenhum', 'proibido', 'fiado'}
ep = Ep(_H, AMARELAS, VERMELHAS)
T = ep.T
U = None
M = sys.modules[__name__]
M.ep = ep
LC.bind(M)
PARTE = 2


def _isopor(f, t, t0, k):
    isopor(f, 490, 900, 1.6)
    f.text(490, 880, 'VAZIO', 60, (200, 60, 60))


def _geladinhos(bg, fg, t, t0):
    for j, c in enumerate(CORES_GEL):
        geladinho(fg, 300 + j * 50, 1000 + j * 8, 0.9, c)


def _pote(cheio):
    def f(p, t, t0, k):
        pote(p, 490, 900, 1.8, cheio=cheio * k)
    return f


def _pote_ger(bg, fg, t, t0):
    pote(bg, 760, 640, 0.55, cheio=0.0)


def _balde_leo(bg, fg, t, t0):
    balde(fg, 640, 1380, 0.55)


def _mangueira(bg, fg, t, t0):
    balde(fg, 860, 1390, 0.6, cor=(200, 70, 60))
    fg.line([(700, 1180), (600, 1250), (520, 1230), (420, 1300)], (60, 160, 90), 12)
    k = clamp((t - t0) / 0.6)
    for j in range(8):
        fg.circ(420 - 30 * j * k, 1300 + 6 * j * j * k, 10, (150, 200, 240))
    LC.U().rect(560, 820, 860, 960, (250, 250, 240), r=10, outline=(60, 60, 70), w=5)
    LC.U().text(710, 860, 'LAVO CARRO', 40, (40, 40, 60)); LC.U().text(710, 920, 'R$ 8', 54, (200, 40, 40))


def _conta(f, t, t0, k):
    papel(f, 490, 830, ['Léo: R$ 10 x 0 = 0', 'Kauã: R$ 8 x 6 = 48', 'mangueira = ?', 'plano 3 ...'],
          s=1.15, n=int(clamp((t - t0) / 3.0) * 80), tam=58)


PLANOS = [
    dict(em='"Aqui é escola', tipo='aberto', cen=cen_escola,
         atores=[(DIRETORA, 300, 108, dict(look=(1, 0), brow=-0.4, fala=('"Aqui é escola', 2.0), gest=0.6)),
                 (MAE, 640, 106, dict(look=(-1, 0), lid=0.5, brow=0.5)),
                 (LEO, 840, 90, dict(look=(-1, 0.3), lid=0.5, boca='sad', brow=0.6))],
         etq=[(300, 640, 'DIRETORA', 0.3, (200, 60, 60))]),
    dict(em='O Léo estava', tipo='objeto', desenho=_isopor,
         cards=[(490, 1130, '7 FIADOS', 'NINGUÉM PAGOU', T('Sete colegas') - T('O Léo estava'), (255, 120, 110))]),
    dict(em='Em casa', tipo='aberto', cen=cen_casa,
         atores=[(MAE, 560, 106, dict(look=(-1, 0.2), boca='o', brow=0.7))], depois=_geladinhos),
    dict(em='Eu achei', tipo='rosto', cen=cen_casa, S=DUDA_CRIANCA, pose=dict(look=(0.5, 0), boca='o', brow=0.8, lid=0.2)),
    dict(em='Mas ela só', tipo='aberto', cen=cen_casa,
         atores=[(MAE, 330, 106, dict(look=(1, 0.2), lid=0.45, brow=0.2, fala=('Mas ela só', '"Quarenta'))),
                 (LEO, 700, 94, dict(look=(-1, -0.3), lid=0.4, brow=0.5, fala=('"Quarenta', 1.2)))],
         cards=[(490, 760, 'R$ 48', 'O LUCRO DO GELADINHO', T('"Quarenta') - T('Mas ela só'))]),
    dict(em='Ela pegou', tipo='objeto', desenho=_pote(1.0), entra=2.5,
         etq=[(490, 470, 'O POTE DE MARGARINA', 0.4)]),
    dict(em='"Isso aqui', tipo='rosto', cen=cen_casa, S=MAE, pose=dict(look=(0.4, 0), lid=0.4, brow=0.1, fala=('"Isso aqui', 3.4))),
    dict(em='No celular', tipo='chat', antigas=[('eu', 'A gente vai sair daqui.')],
         msgs=['A mãe confiscou', 'meu capital.', 'Plano dois:', 'lavar carro.'],
         atraso=T('"Eu do futuro, a mãe') - T('No celular') + 0.2, passo=1.2, digitando=('No celular', 0.3, 2.0),
         sfx=[('notif', T('"Eu do futuro, a mãe') - T('No celular') + 0.2, 0.6)]),
    dict(em='No domingo, ele', tipo='aberto', cen=cen_rua,
         atores=[(LEO, 480, 96, dict(look=(1, 0), boca='smile', brow=0.4, gest=0.5))], depois=_balde_leo,
         etq=[(480, 640, 'R$ 10 POR CARRO', T('Dez reais') - T('No domingo, ele'))]),
    dict(em='Ele lavou', tipo='objeto', desenho=_pote(0.6), entra=0.8,
         cards=[(490, 1150, 'R$ 68', '48 + 20 NO POTE', 1.2)]),
    dict(em='No domingo seguinte', tipo='aberto', cen=cen_rua,
         atores=[(LEO, 300, 96, dict(look=(1, 0), boca='flat', brow=0.3))], depois=_balde_leo),
    dict(em='o Kauã', tipo='aberto', cen=cen_rua,
         atores=[(KAUA, 330, 96, dict(look=(1, 0), boca='smile', brow=-0.3, gest=0.4))], depois=_mangueira,
         etq=[(330, 640, 'KAUÃ', 0.2, (200, 60, 60))], sfx=[('whistle', 0.2, 0.3)]),
    dict(em='O Léo ficou', tipo='aberto', cen=cen_rua,
         atores=[(LEO, 490, 96, dict(look=(0, 0.6), lid=0.6, boca='sad', brow=0.6))],
         etq=[(490, 640, 'NENHUM CARRO', T('Nenhum carro') - T('O Léo ficou'), (200, 60, 60))]),
    dict(em='Mas ele não', tipo='rosto', cen=cen_rua, S=LEO, pose=dict(look=(0.6, -0.5), lid=0.3, brow=0.3, boca='flat')),
    dict(em='Ele ficou fazendo', tipo='objeto', desenho=_conta, fundo=((80, 70, 60), (30, 24, 22)), entra=0.5),
    dict(em='Uma semana depois', tipo='aberto', cen=cen_casa,
         atores=[(MAE, 420, 106, dict(look=(1, -0.8), lid=0.3, brow=0.3))], depois=_pote_ger),
    dict(em='Ele estava vazio', tipo='objeto', desenho=_pote(0.0), entra=0.3,
         etq=[(490, 470, 'VAZIO', 0.2, (200, 60, 60))], sfx=[('boom', 0.1, 0.5)]),
    dict(em='Parte três', tipo='fim', parte=3, l1='ONDE FORAM PARAR', l2='OS R$ 68?', pergunta='onde foram', segue='Segue'),
]

SCENES, CAMS, BLUR, PARALLAX, SEM_PINTURA, NOCAP, _SFX = LC.montar(PLANOS)
FGSIDE = {}
SHAKES = [(T('Ele estava vazio') + 0.1, 0.3, 10), (T('o Kauã'), 0.3, 6)]

ESTADOS = [(None, '1', 'R$ 48', 0.48), ('Ela pegou', '1', 'R$ 48', 0.48),
           ('"Eu do futuro, a mãe', '2', 'R$ 48', 0.48, 2.0), ('Ele lavou', '2', 'R$ 68', 0.68, 1.0),
           ('Ele estava vazio', '2', 'R$ 0', 0.0, 0.1, True)]


def draw_hud(p, t):
    LC.hud_leo(p, t, PARTE, ESTADOS, 'MARÇO 2013', 'Parte três')


cinema.usar_grade(GRADE)
cinema.grade_em(0.0, T('Parte três') + 0.2, 'memoria')
PINTAR = lambda fg, fn, t: cinema.pintar(fg) if fn not in SEM_PINTURA else None
LEGENDA = cinema.legenda
POSFX = cinema.posfx


def events():
    ev = []; E = lambda name, tt, v=0.8: ev.append((tt, name, v))
    for s, f in SCENES[1:]: E('whoosh', s - 0.1, 0.4)
    for tt, nome, v in _SFX: E(nome, tt, v)
    E('door', T('Em casa') + 0.4, 0.4); E('cash', T('"Quarenta') + 0.3, 0.5); E('pop', T('Colocou'), 0.4)
    E('cash', T('Ele lavou') + 1.2, 0.5); E('paper', T('Ele ficou fazendo') + 0.2, 0.4)
    E('riser', T('Parte três') - 0.5, 0.4); E('notif', T('onde foram'), 0.7); E('boom', T('Parte três') + 0.2, 0.7)
    return ev


def frame(i): return render_frame(M, i)
if __name__ == '__main__': main(M, frame, 'p')
