"""Episódio 4 · A banca — Mensagens pro Léo do Futuro (estilo Cinema, cenas montadas por leo_cenas.montar)."""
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
AMARELAS = {'reais', 'oitenta', 'nove', 'minutos', 'setenta', 'oito', 'vinte', 'seis', 'mil', 'cinco', 'quatro', 'boletim', 'osvaldo', 'estudar', 'futuro'}
VERMELHAS = {'não', 'rachada', 'medo', 'ninguém', 'nada'}
ep = Ep(_H, AMARELAS, VERMELHAS)
T = ep.T
U = None
M = sys.modules[__name__]
M.ep = ep
LC.bind(M)
PARTE = 4


def _dt(a, b):
    return T(a) - T(b)


def _cel_mao(bg, fg, t, t0):
    celular_rachado(fg, 640, 1080, 0.22)


def _celular(texto=None, tela_txt=(), acesa=True):
    def f(p, t, t0, k):
        celular_rachado(p, 490, 860, 0.95, texto=texto, acesa=acesa)
        for j, (txt, tam, cor) in enumerate(tela_txt):
            p.text(490, 860 + j * 90 - 40 * (len(tela_txt) - 1), txt, tam, cor)
    return f


def _abre(f, t, t0, k):
    celular_rachado(f, 490, 880, 0.75, acesa=False)
    a = 0.4 * math.sin(t * 3)
    f.line([(700, 560 + 20 * a), (560, 760)], (190, 190, 200), 10)
    f.rect(690, 460 + 20 * a, 740, 580 + 20 * a, (200, 60, 60), r=8)


def _bateria(f, t, t0, k):
    f.rect(300, 700, 680, 1020, (60, 60, 70), r=20, outline=(30, 30, 35), w=6)
    f.rect(680, 800, 720, 920, (60, 60, 70), r=6)
    f.text(490, 820, 'BATERIA', 56, WHITE); f.text(490, 910, 'USADA', 44, (255, 215, 120))


def _calc(f, t, t0, k):
    f.rect(290, 600, 690, 1180, (50, 55, 65), r=30, outline=(20, 20, 25), w=6)
    f.rect(330, 650, 650, 780, (170, 200, 160), r=10)
    f.text(620, 715, '2028', 90, (30, 40, 30), anchor='rm')
    for i in range(4):
        for j in range(3):
            f.rect(340 + j * 105, 820 + i * 85, 425 + j * 105, 890 + i * 85, (90, 95, 110), r=10)


def _boletim(f, t, t0, k):
    boletim(f, 490, 860, '6,5', s=1.1)


def _lista(f, t, t0, k):
    linhas = ['1. geladinho', '2. lavar carro', '3. youtuber', '4. consertar celular']
    papel(f, 490, 860, linhas, s=1.15, tam=58)
    q = clamp((t - t0 - 0.6) / 2.0)
    for i in range(4):
        a = clamp(q * 4 - i)
        if a > 0:
            y = 860 - 150 * 1.15 + i * 95 * 1.15
            f.line([(490 - 270, y), (490 - 270 + 520 * a, y)], (200, 40, 40), 8)


PLANOS = [
    dict(em='O Seu Osvaldo assistiu', tipo='aberto', cen=cen_banca,
         atores=[(OSVALDO, 520, 106, dict(look=(1, 0.6), lid=0.3, brow=0.3, hands=(None, (650, 1090)))),
                 (LEO, 820, 92, dict(look=(-1, 0), lid=0.4, brow=0.6))],
         depois=_cel_mao, etq=[(520, 640, '3:20 SEM PISCAR', _dt('Três minutos', 'O Seu Osvaldo assistiu'))]),
    dict(em='Depois olhou', tipo='rosto', cen=cen_banca, S=OSVALDO, pose=dict(look=(-0.5, -0.2), lid=0.3, brow=0.5, fala=('"Foi você', 2.0))),
    dict(em='A banca dele', tipo='aberto', cen=cen_banca, atores=[],
         etq=[(490, 640, '2 METROS', 0.4), (250, 760, 'LÂMPADA', _dt('Uma lâmpada', 'A banca dele')),
              (720, 760, '100 CELULARES', _dt('Uma lâmpada', 'A banca dele') + 1.5),
              (490, 880, 'RÁDIO AM', _dt('Uma lâmpada', 'A banca dele') + 4.0)]),
    dict(em='Ele abriu', tipo='objeto', desenho=_abre, entra=0.4, maos=[(200, 1180, 0.5, OSVALDO)]),
    dict(em='Trocou a bateria', tipo='objeto', desenho=_bateria, entra=0.4),
    dict(em='A tela continuou', tipo='objeto', desenho=_celular('EU DO FUTURO', (('ACENDEU', 70, (255, 215, 120)),)), entra=0.3, sfx=[('boot', _dt('Mas acendeu', 'A tela continuou') if False else 1.6, 0.5)]),
    dict(em='"Quanto é', tipo='aberto', cen=cen_banca,
         atores=[(LEO, 330, 94, dict(look=(1, 0), lid=0.3, brow=0.4, fala=('"Quanto é', 1.4))),
                 (OSVALDO, 680, 106, dict(look=(-1, 0), lid=0.4, brow=0.2, boca='smile', fala=('"Pra você', '"Dois mil'), gest=0.4))],
         cards=[(490, 600, '78 x 26 = ?', 'DE CABEÇA', _dt('"Pra você', '"Quanto é') + 2.0)]),
    dict(em='"Dois mil', tipo='rosto', cen=cen_banca, S=LEO, pose=dict(look=(0.4, 0), lid=0.3, brow=0.4, boca='smile', fala=('"Dois mil', 2.2)),
         cards=[(490, 500, '2.028', '78 x 26', 0.4)]),
    dict(em='O Seu Osvaldo conferiu', tipo='objeto', desenho=_calc, entra=0.4),
    dict(em='Ele trocava', tipo='aberto', cen=cen_banca,
         atores=[(OSVALDO, 490, 106, dict(look=(0, 0.7), lid=0.4, brow=0.0, gest=0.6))],
         cards=[(270, 640, '9 MIN', 'UMA TELA', 0.4), (710, 640, 'R$ 80', 'POR TELA', _dt('Cobrava', 'Ele trocava') if False else 2.5)]),
    dict(em='O Léo ficou ali', tipo='aberto', cen=cen_banca,
         atores=[(LEO, 490, 94, dict(look=(0.3, 0.2), lid=0.2, brow=0.6, boca='o'))]),
    dict(em='"Eu do futuro, plano quatro', tipo='chat', antigas=[('eu', 'Plano três:'), ('eu', 'virar youtuber.')],
         msgs=['Plano quatro:', 'aprender a consertar', 'celular.'], atraso=0.3, passo=1.2, sfx=[('notif', 0.3, 0.6)]),
    dict(em='No outro dia', tipo='aberto', cen=cen_banca,
         atores=[(LEO, 330, 94, dict(look=(1, 0), lid=0.3, brow=0.6, fala=('"Me ensina', 1.4))),
                 (OSVALDO, 680, 106, dict(look=(0, 0.8), lid=0.6, brow=0.0))]),
    dict(em='"Me traz', tipo='rosto', cen=cen_banca, S=OSVALDO, pose=dict(look=(-0.3, 0.3), lid=0.5, brow=-0.2, fala=('"Me traz', 1.5))),
    dict(em='O Léo trouxe', tipo='objeto', desenho=_boletim, entra=0.4, sfx=[('paper', 0.1, 0.5)]),
    dict(em='"Quem faz', tipo='aberto', cen=cen_banca,
         atores=[(OSVALDO, 380, 106, dict(look=(1, 0), lid=0.4, brow=-0.3, fala=('"Quem faz', 'Naquela noite'), gest=0.5)),
                 (LEO, 740, 92, dict(look=(-1, 0), lid=0.5, brow=0.6, boca='sad'))],
         cards=[(490, 600, 'META: 9', 'EM MATEMÁTICA', _dt('Volta quando', '"Quem faz'), (255, 215, 120))]),
    dict(em='Naquela noite', tipo='objeto', desenho=_lista, entra=0.3, fundo=((40, 50, 70), (12, 14, 22))),
    dict(em='E escreveu', tipo='chat', antigas=[('eu', 'Plano quatro:'), ('eu', 'aprender a consertar')],
         msgs=['Plano cinco: estudar.', 'Não conta pra ninguém', 'que eu tô com medo.'],
         atraso=_dt('"Plano cinco', 'E escreveu') + 0.2, passo=1.4, digitando=('E escreveu', 0.2, 1.7),
         sfx=[('notif', _dt('"Plano cinco', 'E escreveu') + 0.2, 0.6)]),
    dict(em='Parte cinco', tipo='fim', parte=5, l1='SERÁ QUE O LÉO', l2='TIROU NOVE?', pergunta='será que', segue='Segue'),
]

SCENES, CAMS, BLUR, PARALLAX, SEM_PINTURA, NOCAP, _SFX = LC.montar(PLANOS)
FGSIDE = {}
SHAKES = [(T('Matemática: seis') + 0.1, 0.3, 8)]

ESTADOS = [(None, '3', 'R$ 0', 0.0), ('"Eu do futuro, plano quatro', '4', 'R$ 0', 0.0, 0.5),
           ('"Plano cinco', '5', 'R$ 0', 0.0, 0.5)]


def draw_hud(p, t):
    LC.hud_leo(p, t, PARTE, ESTADOS, 'MAIO 2013', 'Parte cinco')


cinema.usar_grade(GRADE)
cinema.grade_em(0.0, T('Parte cinco') + 0.2, 'memoria')
PINTAR = lambda fg, fn, t: cinema.pintar(fg) if fn not in SEM_PINTURA else None
LEGENDA = cinema.legenda
POSFX = cinema.posfx


def events():
    ev = []; E = lambda name, tt, v=0.8: ev.append((tt, name, v))
    for s, f in SCENES[1:]: E('whoosh', s - 0.1, 0.4)
    for tt, nome, v in _SFX: E(nome, tt, v)
    E('click', T('Ele abriu') + 0.8, 0.4); E('click', T('Trocou a bateria') + 0.6, 0.4)
    E('ding', T('"Dois mil') + 0.5, 0.5); E('reveal', T('O Seu Osvaldo conferiu') + 0.6, 0.4)
    E('cash', T('Ele trocava') + 2.5, 0.4); E('thud', T('Matemática: seis') + 0.1, 0.5)
    E('riser', T('Parte cinco') - 0.5, 0.4); E('notif', T('será que'), 0.7); E('boom', T('Parte cinco') + 0.2, 0.7)
    return ev


def frame(i): return render_frame(M, i)
if __name__ == '__main__': main(M, frame, 'p')
