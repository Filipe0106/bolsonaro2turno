"""Episódio 7 · Três mil — Mensagens pro Léo do Futuro (estilo Cinema, cenas montadas por leo_cenas.montar)."""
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
AMARELAS = {'setenta', 'dezesseis', 'sete', 'minutos', 'três', 'mil', 'reais', 'cento', 'oitenta', 'oitocentos', 'vinte', 'sexta', 'kauã', 'envelope', 'futuro', 'dez'}
VERMELHAS = {'não', 'nada', 'faltavam', 'ida', 'mercadinho', 'terça', 'vista'}
ep = Ep(_H, AMARELAS, VERMELHAS)
T = ep.T
U = None
M = sys.modules[__name__]
M.ep = ep
LC.bind(M)
PARTE = 7


def _dt(a, b):
    return T(a) - T(b)


def _passagem(f, t, t0, k):
    passagem(f, 490, 880, 1.25)


def _caderno(f, t, t0, k):
    papel(f, 490, 860, ['preço: R$ 3.000', 'tenho: R$ 1.180', 'falta: R$ 1.820'], s=1.15,
          n=int(clamp((t - t0) / 6.0) * 60), tam=64)


def _notas3000(f, t, t0, k):
    notas(f, 490, 920, n=8, s=1.5)


def _envelope(f, t, t0, k):
    envelope(f, 490, 880, 1.3)


def _env_mao(bg, fg, t, t0):
    envelope(fg, 610, 1060, 0.22)


def _tremor(t, t0):
    return 0.04 * math.sin(t * 40)


PLANOS = [
    dict(em='O papel era', tipo='objeto', desenho=_passagem, entra=0.4, sfx=[('paper', 0.2, 0.5)]),
    dict(em='A filha do Seu', tipo='aberto', cen=cen_banca,
         atores=[(OSVALDO, 490, 106, dict(look=(0, 0.7), lid=0.6, brow=0.6, boca='sad', tilt=_tremor))],
         etq=[(490, 620, '71 ANOS', _dt('Ele tinha setenta', 'A filha do Seu'))]),
    dict(em='Mas ele não fechou', tipo='aberto', cen=cen_banca,
         atores=[(OSVALDO, 340, 106, dict(look=(1, 0), lid=0.4, brow=0.3, boca='smile')),
                 (LEO_JOVEM, 690, 100, dict(look=(0, 0.7), lid=0.4, brow=0.3, gest=0.6))],
         etq=[(490, 600, 'ADIOU', _dt('Ele adiou', 'Mas ele não fechou') + 0.3), (490, 700, 'ADIOU DE NOVO', _dt('Ele adiou', 'Mas ele não fechou') + 1.6)]),
    dict(em='Eu acho que ele', tipo='rosto', cen=cen_banca, S=OSVALDO, pose=dict(look=(0.5, 0.1), lid=0.3, brow=0.4, boca='smile')),
    dict(em='Dois anos depois', tipo='capitulo', numero='2018', titulo='16 ANOS'),
    dict(em='Dois anos depois', dt=2.8, tipo='aberto', cen=cen_banca,
         atores=[(LEO_JOVEM, 490, 102, dict(look=(0, 0.7), lid=0.4, brow=0.3, gest=0.8))],
         cards=[(490, 560, '7 MIN', 'UMA TELA · O MESTRE: 9', _dt('Trocava tela', 'Dois anos depois') - 2.6)]),
    dict(em='E já tinha', tipo='aberto', cen=cen_banca,
         atores=[(LEO_JOVEM, 340, 102, dict(look=(1, 0), lid=0.3, brow=0.3, boca='smile', gest=0.5)),
                 (ARLINDO, 690, 104, dict(look=(-1, 0), lid=0.4, brow=0.3, boca='smile'))],
         etq=[(690, 620, 'CLIENTE FIEL', 0.5)]),
    dict(em='Foi aí que', tipo='aberto', cen=cen_banca,
         atores=[(OSVALDO, 340, 106, dict(look=(1, 0), lid=0.4, brow=0.3, fala=('"Agora', 'O Léo foi direto'), gest=0.4)),
                 (LEO_JOVEM, 690, 102, dict(look=(-1, 0), lid=0.3, brow=0.5, boca='o'))],
         cards=[(490, 560, 'R$ 3.000', 'FERRAMENTA · PRATELEIRA · CLIENTELA', _dt('Ferramenta', 'Foi aí que') + 2.4)]),
    dict(em='O Léo foi direto', tipo='objeto', desenho=_caderno, entra=0.4),
    dict(em='E não era', tipo='aberto', cen=cen_rua, atores=[],
         etq=[(490, 620, 'O MERCADINHO DA ESQUINA', _dt('O dono do', 'E não era'), (200, 60, 60))]),
    dict(em='E pagava', tipo='objeto', desenho=_notas3000, entra=0.5,
         cards=[(490, 480, 'R$ 3.000', 'À VISTA', 0.8, (255, 120, 110))]),
    dict(em='"Eu do futuro, o mestre', tipo='chat', antigas=[('eu', 'O pai apertou'), ('eu', 'minha mão hoje.')],
         msgs=['O mestre me deu', 'até sexta.', 'Hoje é terça.'], atraso=0.3, passo=1.2, sfx=[('notif', 0.3, 0.6)]),
    dict(em='Ele tentou', tipo='aberto', cen=cen_casa,
         atores=[(LEO_JOVEM, 490, 102, dict(look=(0.3, 0.3), lid=0.5, brow=0.6, boca='flat', gest=0.5))],
         etq=[(490, 600, 'TIO: NADA', _dt('Pediu emprestado', 'Ele tentou') + 1.5, (200, 60, 60)),
              (490, 700, 'EM 10 VEZES?', _dt('Ofereceu', 'Ele tentou') + 0.5)]),
    dict(em='Na quinta à noite', tipo='aberto', cen=cen_banca,
         atores=[(LEO_JOVEM, 380, 102, dict(look=(1, 0), lid=0.2, brow=0.6, boca='o'))], sfx=[('knock', 1.8, 0.7)]),
    dict(em='Era o Kauã', tipo='aberto', cen=cen_banca,
         atores=[(LEO_JOVEM, 300, 102, dict(look=(1, 0), lid=0.4, brow=-0.2)),
                 (KAUA_JOVEM, 700, 102, dict(look=(-1, 0), lid=0.4, brow=0.2, boca='smile', hands=(None, (610, 1060))))],
         depois=_env_mao, etq=[(700, 600, 'KAUÃ', 0.2)]),
    dict(em='Com um envelope', tipo='objeto', desenho=_envelope, entra=0.4),
    dict(em='Parte oito', tipo='fim', parte=8, l1='O QUE O KAUÃ', l2='QUERIA COM O LÉO?', pergunta='o que o Kauã', segue='Segue'),
]

SCENES, CAMS, BLUR, PARALLAX, SEM_PINTURA, NOCAP, _SFX = LC.montar(PLANOS)
FGSIDE = {}
SHAKES = [(T('E pagava') + 0.8, 0.3, 6)]

ESTADOS = [(None, '5', 'R$ 115', 0.04), ('Dois anos depois', '5', 'R$ 1.180', 0.39, 2.8)]


def draw_hud(p, t):
    LC.hud_leo(p, t, PARTE, ESTADOS, lambda t: '2018' if t >= T('Dois anos depois') else '2015', 'Parte oito')


cinema.usar_grade(GRADE)
cinema.grade_em(0.0, T('Parte oito') + 0.2, 'memoria')
PINTAR = lambda fg, fn, t: cinema.pintar(fg) if fn not in SEM_PINTURA else None
LEGENDA = cinema.legenda
POSFX = cinema.posfx


def events():
    ev = []; E = lambda name, tt, v=0.8: ev.append((tt, name, v))
    for s, f in SCENES[1:]: E('whoosh', s - 0.1, 0.4)
    for tt, nome, v in _SFX: E(nome, tt, v)
    E('cash', T('Ferramenta') + 2.4, 0.5); E('paper', T('O Léo foi direto') + 0.3, 0.4)
    E('cash', T('E pagava') + 0.8, 0.5); E('thud', T('Pediu emprestado') + 1.5, 0.4)
    E('reveal', T('Era o Kauã') + 0.2, 0.5)
    E('riser', T('Parte oito') - 0.5, 0.4); E('notif', T('o que o Kauã'), 0.7); E('boom', T('Parte oito') + 0.2, 0.7)
    return ev


def frame(i): return render_frame(M, i)
if __name__ == '__main__': main(M, frame, 'p')
