"""Episódio 10 · A resposta (FIM) — Mensagens pro Léo do Futuro (estilo Cinema, cenas montadas por leo_cenas.montar)."""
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
AMARELAS = {'sete', 'onze', 'vinte', 'quatro', 'nove', 'meio', 'treze', 'duas', 'seis', 'cento', 'oitenta', 'mil', 'trinta', 'gente', 'saiu', 'pote', 'celulares'}
VERMELHAS = {'não', 'sorte'}
ep = Ep(_H, AMARELAS, VERMELHAS)
T = ep.T
U = None
M = sys.modules[__name__]
M.ep = ep
LC.bind(M)
PARTE = 10


def _dt(a, b):
    return T(a) - T(b)


def _hora(bg, fg, t, t0):
    cinema.etiqueta(LC.U(), 490, 400, 'ENVIADA ÀS 07:00', pop(t, t0 + 1.4, 0.3))


def _chave(f, t, t0, k):
    chave(f, 380, 880, 1.6, ang=-0.3 + 0.05 * math.sin(t * 2))


def _dois_cel(f, t, t0, k):
    celular_rachado(f, 320, 880, 0.6, novo=True, tela=(60, 90, 140), texto='LÉO')
    celular_rachado(f, 680, 880, 0.6, texto='EU DO FUTURO')
    a = clamp((t - t0 - 0.6) / 0.8)
    f.line([(460, 880), (460 + 80 * a, 880)], (255, 215, 120), 10)


def _fracassos(f, t, t0, k):
    geladinho(f, 220, 900, 1.3, (240, 90, 120)); balde(f, 490, 1000, 0.8)
    celular_rachado(f, 760, 880, 0.4, texto='LÉO EXPLICA')
    a = clamp((t - t0 - 1.0) / 3.0)
    for j, x in enumerate((220, 490, 760)):
        if a > j / 3: f.line([(x - 110, 760), (x + 110, 1000)], (200, 40, 40), 10)


def _boletim(f, t, t0, k):
    boletim(f, 490, 860, '9,5', s=1.1, cor_nota=(40, 150, 70))


def _geladeira(bg, fg, t, t0):
    bg.rect(640, 640, 900, 1440, (245, 248, 250), r=18, outline=(170, 175, 185), w=5)
    bg.line([(640, 920), (900, 920)], (170, 175, 185), 5)
    if t >= T('Ela pegou') + 2.5: celular_rachado(bg, 720, 600, 0.09)
    if t >= T('Do lado'): pote(bg, 830, 615, 0.3)


def _fim_geladeira(f, t, t0, k):
    f.rect(230, 900, 750, 1180, (245, 248, 250), r=12, outline=(170, 175, 185), w=5)
    celular_rachado(f, 380, 790, 0.22)
    pote(f, 600, 870, 0.75)


PLANOS = [
    dict(em='A resposta tinha', tipo='chat', antigas=[('eu', 'Hoje eu fiz uma coisa'), ('eu', 'que a mãe nunca pode...')],
         msgs=[('outro', 'Léo de onze anos.')], atraso=0.9, depois=_hora, sfx=[('notif', 0.9, 0.7)]),
    dict(em='No dia em que', tipo='objeto', desenho=_chave, entra=0.5, etq=[(490, 470, 'O DIA DA CHAVE', 0.3)]),
    dict(em='Do celular novo', tipo='objeto', desenho=_dois_cel, entra=0.4,
         etq=[(320, 1240, 'NOVO', 0.4), (680, 1240, 'ANTIGO', 1.0)]),
    dict(em='O Léo do futuro', tipo='painel', med=[(LEO, 300, 820, 'LÉO · 11 ANOS'), (LEO_ADULTO, 680, 820, 'LÉO · 24 ANOS', (245, 170, 40), 'smile')],
         r=150, elo=True),
    dict(em='Eu chamei', tipo='aberto', cen=cen_casa_nova,
         atores=[(DUDA, 330, 104, dict(look=(1, 0), lid=0.3, brow=0.6, hands=(None, (420, 1110)))),
                 (MAE, 690, 106, dict(look=(-1, 0.3), lid=0.4, brow=0.5, fala=('Ela pediu', 1.6)))],
         depois=lambda bg, fg, t, t0: celular_rachado(fg, 420, 1100, 0.12)),
    dict(em='"Léo de onze', tipo='chat', antigas=[('eu', 'que a mãe nunca pode...')],
         msgs=[('outro', 'Léo de onze anos.'), ('outro', 'Aqui é você.'), ('outro', 'Com 24.')], atraso=0.1, passo=1.3),
    dict(em='O geladinho não', tipo='objeto', desenho=_fracassos, entra=0.4, luz=380,
         etq=[(490, 470, 'NÃO DEU CERTO', 1.0, (200, 60, 60))]),
    dict(em='Mas foi por causa', tipo='aberto', cen=cen_banca,
         atores=[(OSVALDO, 380, 106, dict(look=(1, 0.5), lid=0.3, brow=0.4, boca='smile', hands=(None, (520, 1090)))),
                 (LEO, 720, 92, dict(look=(-1, 0), lid=0.3, brow=0.5))],
         depois=lambda bg, fg, t, t0: celular_rachado(fg, 520, 1080, 0.18)),
    dict(em='Você tirou', tipo='objeto', desenho=_boletim, entra=0.3,
         etq=[(490, 1260, '1ª BATERIA · 13 ANOS', 2.6)]),
    dict(em='Você apertou', tipo='maos', S1=LEO_JOVEM, S2=KAUA_JOVEM),
    dict(em='Hoje a Léo', tipo='aberto', cen=cen_loja_leo,
         atores=[(LEO_ADULTO, 330, 108, dict(look=(1, 0), lid=0.3, brow=0.4, boca='smile', gest=0.4)),
                 (KAUA_JOVEM, 690, 104, dict(look=(-1, 0), lid=0.3, brow=0.4, boca='smile'))],
         cards=[(270, 580, '2 LOJAS', 'LÉO CELULARES', 0.6), (710, 580, '6', 'FUNCIONÁRIOS', 1.8)]),
    dict(em='A casa custou', tipo='aberto', cen=cen_casa_nova, atores=[],
         cards=[(490, 640, 'R$ 180 MIL', 'A CASA', 0.4),
                (490, 900, 'R$ 36 MIL', 'DE ENTRADA · O RESTO, JUNTOS', _dt('A gente deu', 'A casa custou'))]),
    dict(em='Não foi sorte', tipo='painel', r=125,
         med=[(MAE, 250, 680, 'O POTE', (160, 110, 200), 'smile', _dt('A mãe que', 'Não foi sorte')),
              (PAI, 730, 680, 'ESTUDA E CONSERTA', (120, 120, 130), 'smile', _dt('O pai que', 'Não foi sorte')),
              (OSVALDO, 490, 1000, 'O BOLETIM', (70, 110, 180), 'smile', _dt('O Seu Osvaldo, que', 'Não foi sorte'))]),
    dict(em='Você prometeu', tipo='rosto', cen=cen_quarto, S=LEO, pose=dict(look=(0, -0.3), lid=0.2, brow=0.5, boca='flat')),
    dict(em='Eu só vim', tipo='chat', antigas=[('eu', 'A gente vai sair daqui.')],
         msgs=[('outro', 'A gente saiu.')], atraso=_dt('a gente saiu', 'Eu só vim') + 0.1, digitando=('Eu só vim', 0.1, 1.2),
         sfx=[('heart', _dt('a gente saiu', 'Eu só vim') + 0.1, 0.8)]),
    dict(em='Minha mãe não', tipo='olho', S=MAE, lagrima=1.0, pupila=0.3),
    dict(em='Ela pegou', tipo='aberto', cen=cen_casa_nova,
         atores=[(MAE, 430, 106, dict(look=(1, -0.6), lid=0.3, brow=0.5, boca='smile', hands=(None, (690, 640))))], antes=_geladeira),
    dict(em='"Isso aqui', tipo='rosto', cen=cen_casa_nova, S=MAE, pose=dict(look=(0.3, 0), lid=0.3, brow=0.4, boca='smile', fala=('"Isso aqui', 3.6))),
    dict(em='Fim.', tipo='objeto', desenho=_fim_geladeira, entra=0.6, fundo=((120, 90, 60), (40, 28, 22)),
         etq=[(490, 470, 'FIM', 0.2)]),
]

SCENES, CAMS, BLUR, PARALLAX, SEM_PINTURA, NOCAP, _SFX = LC.montar(PLANOS)
FGSIDE = {}
SHAKES = []

ESTADOS = [(None, '6', 'R$ 36 MIL', 0.2), ('A gente deu', '6', 'R$ 36 MIL', 0.2)]


def draw_hud(p, t):
    if t >= T('Fim.'): return
    LC.hud_leo(p, t, PARTE, ESTADOS, '2026', 'Fim.', mostrar=lambda t: T('A casa custou') <= t < T('Não foi sorte'),
               rotulos=('ENTRADA DA CASA', 'PLANOS TENTADOS'))


cinema.usar_grade(GRADE)
cinema.grade_em(T('O geladinho não') - 0.2, T('Hoje a Léo') - 0.2, 'memoria')
PINTAR = lambda fg, fn, t: cinema.pintar(fg) if fn not in SEM_PINTURA else None
LEGENDA = cinema.legenda
POSFX = cinema.posfx


def events():
    ev = []; E = lambda name, tt, v=0.8: ev.append((tt, name, v))
    for s, f in SCENES[1:]: E('whoosh', s - 0.1, 0.4)
    for tt, nome, v in _SFX: E(nome, tt, v)
    E('jingle', T('No dia em que') + 0.4, 0.4)
    for k in range(3): E('tear', T('O geladinho não') + 1.0 + k, 0.3)
    E('ding', T('Você tirou') + 0.4, 0.5); E('heart', T('Você apertou') + 0.5, 0.5)
    E('party', T('Hoje a Léo') + 0.5, 0.3); E('cash', T('A gente deu') + 0.2, 0.5)
    E('pop', T('A mãe que'), 0.4); E('pop', T('O pai que'), 0.4); E('pop', T('O Seu Osvaldo, que'), 0.4)
    E('reveal', T('Fim.'), 0.6)
    return ev


def frame(i): return render_frame(M, i)
if __name__ == '__main__': main(M, frame, 'p')
