"""Episódio 8 · Sócios — Mensagens pro Léo do Futuro (estilo Cinema, cenas montadas por leo_cenas.montar)."""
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
AMARELAS = {'mil', 'oitocentos', 'vinte', 'reais', 'metade', 'oito', 'quatrocentos', 'duzentos', 'celulares', 'instagram', 'salvador', 'futuro', 'três'}
VERMELHAS = {'não', 'nunca', 'apagado', 'sozinho', 'mãe'}
ep = Ep(_H, AMARELAS, VERMELHAS)
T = ep.T
U = None
M = sys.modules[__name__]
M.ep = ep
LC.bind(M)
PARTE = 8


def _dt(a, b):
    return T(a) - T(b)


def _notas(n):
    def f(p, t, t0, k):
        notas(p, 490, 920, n=n, s=1.5)
    return f


def _antes_depois(f, t, t0, k):
    celular_rachado(f, 490, 880, 0.85, novo=True, tela=(250, 250, 250))
    f.rect(330, 560, 650, 860, (60, 60, 70), r=10); f.text(490, 600, 'ANTES', 40, WHITE)
    for pts in (((380, 650), (470, 720), (430, 800)), ((560, 660), (520, 760))):
        f.line(list(pts), (230, 230, 240), 4)
    f.rect(330, 900, 650, 1200, (60, 120, 200), r=10); f.text(490, 940, 'DEPOIS', 40, WHITE)
    f.text(490, 1150, '2.314 CURTIDAS', 36, (255, 120, 140))


def _fila(bg, fg, t, t0):
    pass


def _celular_2026(f, t, t0, k):
    celular_rachado(f, 490, 860, 0.95, texto='EU DO FUTURO')
    f.rect(290, 820, 690, 920, (150, 215, 140), r=20); f.text(490, 870, '... a mãe nunca pode', 34, (30, 40, 30))
    a = clamp((t - T('O resto foi')) / 0.5)
    if a: f.text(490, 1010, 'mensagem apagada', 40, (200, 80, 80))


ATORES_FILA = [(MAE, 560, 96), (ARLINDO, 700, 96), (VALDIR, 840, 96)]

PLANOS = [
    dict(em='Dentro do envelope', tipo='objeto', desenho=_notas(7), entra=0.6,
         cards=[(490, 480, 'R$ 1.820', 'EXATAMENTE O QUE FALTAVA', 0.8)]),
    dict(em='"Como você', tipo='aberto', cen=cen_banca,
         atores=[(LEO_JOVEM, 320, 102, dict(look=(1, 0), lid=0.2, brow=0.6, fala=('"Como você', 1.8))),
                 (KAUA_JOVEM, 680, 102, dict(look=(-1, 0), lid=0.4, brow=0.2, boca='smile', fala=('"Bairro', 'O Kauã trabalhava'), gest=0.5))]),
    dict(em='O Kauã trabalhava', tipo='aberto', cen=cen_rua,
         atores=[(KAUA_JOVEM, 490, 102, dict(look=(0.3, 0), lid=0.3, brow=0.2, boca='smile', gest=0.6))],
         etq=[(490, 560, 'LOJA DE CAPINHA', 0.4), (250, 680, 'VENDER: SIM', _dt('Sabia vender', 'O Kauã trabalhava')),
              (730, 680, 'INSTAGRAM: SIM', _dt('Sabia vender', 'O Kauã trabalhava') + 1.2),
              (490, 780, 'CHIP: NÃO', _dt('Sabia vender', 'O Kauã trabalhava') + 2.6, (200, 60, 60))]),
    dict(em='"Metade', tipo='painel', med=[(LEO_JOVEM, 300, 820, 'O CONSERTO'), (KAUA_JOVEM, 680, 820, 'A INTERNET', (200, 70, 60), 'smile')],
         r=150, elo=True, cards=[(490, 1150, '50% + 50%', 'SOCIEDADE', 1.5)]),
    dict(em='O Léo pensou', tipo='rosto', cen=cen_banca, S=LEO_JOVEM, pose=dict(look=(0.6, -0.4), lid=0.4, brow=0.1),
         etq=[(490, 1080, 'A MANGUEIRA', 0.4, (200, 60, 60)), (490, 1180, 'R$ 8 POR CARRO', _dt('Pensou nos oito', 'O Léo pensou'), (200, 60, 60))]),
    dict(em='E apertou', tipo='maos', S1=LEO_JOVEM, S2=KAUA_JOVEM),
    dict(em='Em março', tipo='capitulo', numero='MARÇO 2019', titulo='LÉO CELULARES'),
    dict(em='Léo Celulares', tipo='aberto', cen=cen_loja_leo,
         atores=[(LEO_JOVEM, 330, 102, dict(look=(1, 0), lid=0.3, brow=0.4, boca='smile')),
                 (KAUA_JOVEM, 680, 102, dict(look=(-1, 0), lid=0.4, brow=0.6, boca='sad'))],
         etq=[(680, 600, 'PERDEU NO PAR OU ÍMPAR', _dt('O Kauã quis', 'Léo Celulares') + 1.5)]),
    dict(em='No primeiro mês', tipo='objeto', desenho=_antes_depois, entra=0.4, luz=360),
    dict(em='A fila chegou', tipo='aberto', cen=cen_loja_leo,
         atores=[(LEO_JOVEM, 220, 100, dict(look=(1, 0), lid=0.3, brow=0.4, boca='smile', gest=0.6))] +
                [(S, x, r, dict(look=(-1, 0), lid=0.4, brow=0.2)) for S, x, r in ATORES_FILA],
         etq=[(700, 600, 'FILA NA CALÇADA', 0.3)]),
    dict(em='Dois mil e quatrocentos', tipo='objeto', desenho=_notas(8), entra=0.5,
         cards=[(490, 480, 'R$ 2.400', 'NO PRIMEIRO MÊS', 0.5),
                (490, 1180, 'R$ 1.200', 'PRA CADA UM', _dt('Mil e duzentos', 'Dois mil e quatrocentos'))]),
    dict(em='Foi quando chegou', tipo='chat', contato='EMPRESA · SALVADOR', antigas=[],
         msgs=[('outro', 'Vimos seus vídeos.'), ('outro', 'Vaga de técnico.'), ('outro', 'Carteira assinada.'), ('outro', 'R$ 1.800 por mês.')],
         atraso=_dt('Tinham visto', 'Foi quando chegou'), passo=1.6, sfx=[('notif', 0.3, 0.6)]),
    dict(em='Mais do que', tipo='aberto', cen=cen_obra,
         atores=[(PAI, 490, 106, dict(look=(0, 0.6), lid=0.5, brow=0.4, gest=0.5))],
         cards=[(490, 560, 'R$ 1.800', 'MAIS QUE UM MÊS DE OBRA', 0.4)]),
    dict(em='O Léo leu', tipo='rosto', cen=cen_loja_leo, S=LEO_JOVEM, pose=dict(look=(0, 0.8), lid=0.4, brow=0.5),
         etq=[(490, 1150, 'LEU 3 VEZES', 0.8)]),
    dict(em='O Kauã só disse', tipo='aberto', cen=cen_loja_leo,
         atores=[(KAUA_JOVEM, 380, 102, dict(look=(1, 0), lid=0.5, brow=0.6, boca='sad', fala=('O Kauã só disse', 'Naquela noite'))),
                 (LEO_JOVEM, 720, 102, dict(look=(-1, 0.4), lid=0.5, brow=0.5))]),
    dict(em='Naquela noite', tipo='aberto', cen=cen_quarto,
         atores=[(LEO_JOVEM, 490, 102, dict(look=(0, 0.8), lid=0.4, brow=0.4, hands=((450, 1100), (530, 1100))))],
         depois=lambda bg, fg, t, t0: celular_rachado(fg, 490, 1090, 0.12)),
    dict(em='E agora, olhando', tipo='aberto', cen=cen_casa_nova,
         atores=[(DUDA, 490, 104, dict(look=(0, 0.7), lid=0.4, brow=0.5, hands=((450, 1110), (530, 1110))))],
         depois=lambda bg, fg, t, t0: celular_rachado(fg, 490, 1100, 0.13), etq=[(490, 600, 'DUDA · 2026', 0.3)]),
    dict(em='"Eu do futuro, hoje eu', tipo='chat', antigas=[('eu', 'O mestre me deu'), ('eu', 'até sexta.')],
         msgs=['Hoje eu fiz uma coisa', 'que a mãe nunca pode...'], atraso=0.3, passo=1.6, sfx=[('notif', 0.3, 0.6)]),
    dict(em='A mensagem para', tipo='objeto', desenho=_celular_2026, entra=0.3, sfx=[('glitch', 2.0, 0.5)]),
    dict(em='Parte nove', tipo='fim', parte=9, l1='O QUE A MÃE', l2='NUNCA PODIA SABER?', pergunta='o que a minha', segue='Segue'),
]

SCENES, CAMS, BLUR, PARALLAX, SEM_PINTURA, NOCAP, _SFX = LC.montar(PLANOS)
FGSIDE = {}
SHAKES = [(T('O resto foi') + 0.1, 0.3, 6)]

ESTADOS = [(None, '5', 'R$ 1.180', 0.39), ('Dentro do envelope', '5', 'R$ 3.000', 1.0, 0.8),
           ('Em março', '6', 'R$ 0', 0.0, 0.5), ('Dois mil e quatrocentos', '6', 'R$ 1.200', 0.4, _dt('Mil e duzentos', 'Dois mil e quatrocentos'))]


def draw_hud(p, t):
    LC.hud_leo(p, t, PARTE, ESTADOS, lambda t: '2019' if t >= T('Em março') else '2018', 'Parte nove',
               mostrar=lambda t: not (T('E agora, olhando') <= t))


cinema.usar_grade(GRADE)
cinema.grade_em(0.0, T('E agora, olhando') - 0.2, 'memoria')
PINTAR = lambda fg, fn, t: cinema.pintar(fg) if fn not in SEM_PINTURA else None
LEGENDA = cinema.legenda
POSFX = cinema.posfx


def events():
    ev = []; E = lambda name, tt, v=0.8: ev.append((tt, name, v))
    for s, f in SCENES[1:]: E('whoosh', s - 0.1, 0.4)
    for tt, nome, v in _SFX: E(nome, tt, v)
    E('cash', T('Dentro do envelope') + 0.8, 0.6); E('heart', T('E apertou') + 0.5, 0.5)
    E('party', T('Léo Celulares') + 0.2, 0.4); E('cash', T('Dois mil e quatrocentos') + 0.5, 0.5)
    for k in range(3): E('notif', T('Tinham visto') + 1.6 * (k + 1), 0.35)
    E('tick', T('Naquela noite') + 0.5, 0.3); E('tick', T('Naquela noite') + 1.2, 0.3)
    E('riser', T('Parte nove') - 0.5, 0.4); E('notif', T('o que a minha'), 0.7); E('boom', T('Parte nove') + 0.2, 0.7)
    return ev


def frame(i): return render_frame(M, i)
if __name__ == '__main__': main(M, frame, 'p')
