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

PARTE = 10
SERIE = 'MENSAGENS PRO LÉO DO FUTURO'
TOTAL = 'DE 10'          # aparece embaixo de "PARTE N" no placar, ex.: 'DE 20'

# O elenco (PROTAGONISTA, OUTRO, ELENCO) e os cenários (CENARIOS) vêm de mundo_serie.py.
# Personagem só deste episódio: crie aqui com personagem(...).
# No estilo cinema os olhos ganham íris colorida com brilho: mude a cor com S['iris'] = (r, g, b).
for _S in [PROTAGONISTA, OUTRO] + list(ELENCO.values()):
    if isinstance(_S, dict): _S.setdefault('iris', (110, 72, 42) if sum(_S.get('skin', (0, 0, 0))) < 560 else (95, 120, 150))

# Palavras da legenda em laranja (números, nomes) e vermelho (perigo). Minúsculas, sem pontuação.
AMARELAS = {'mil', 'reais', 'dias', 'cem', 'dez', 'vinte', 'trinta', 'quarenta', 'cinquenta'}
VERMELHAS = {'não', 'nunca', 'dívida', 'prejuízo', 'faltavam', 'prazo'}
ep = Ep(_H, AMARELAS, VERMELHAS)
T = ep.T
U = None


# ---------- placar no topo: 3 caixas + 1 linha ----------
# Rótulos e valores iniciais vêm de PLACAR (mundo_serie.py); mude os valores ao longo do episódio
# com if t >= T('...'), seguindo a tabela "Placar na tela" do roteiro.
(_L1, _V1), (_L2, _V2) = PLACAR


def draw_hud(p, t):
    if t >= T(KEY_PARTE): return
    hud_row(p, 215, (f'PARTE {PARTE}', TOTAL, INK),
            (_L1, _V1, AMB, 0.0, None),   # (rótulo, valor, cor, barra 0..1, marcador 0..1 ou None)
            (_L2, _V2, RD),
            (SERIE, NEGOCIO, escuro(MARCA, 0.25)))            # linha de baixo


# ---------- parágrafos do roteiro ----------
PARAS = [[l.strip() for l in b.splitlines() if l.strip()]
         for b in open(os.path.join(_H, 'narracao.txt'), encoding='utf-8').read().split('\n\n') if b.strip()]
I_PARTE = next(i for i, c in enumerate(ep.CH) if c['text'].lower().startswith('parte '))
KEY_PARTE = ep.CH[I_PARTE]['text'][:12]
_txt_parte = ep.CH[I_PARTE]['text']
if ':' in _txt_parte and _txt_parte.split(':', 1)[1].strip():   # "Parte dois: pergunta?" na mesma linha
    KEY_PERG = KEY_PARTE; _PQ = _txt_parte.split(':', 1)[1].strip()
else:                                                            # "Parte dois:" e a pergunta na linha seguinte
    KEY_PERG = ep.CH[I_PARTE + 1]['text'][:12]; _PQ = ep.CH[I_PARTE + 1]['text'].strip()
PERGUNTA = _PQ.rstrip('?.').upper()
Q = '?' if _PQ.endswith('?') else ''


def _first_chunk(par):
    return re.split(r'\.\.\.', par[0])[0].strip()[:18]


def _split_two(txt, n=22):
    a, b = [], []
    for x in txt.split():
        if not b and (not a or len(' '.join(a + [x])) <= n): a.append(x)
        else: b.append(x)
    return ' '.join(a), ' '.join(b)


def make_conversa(par, quem, fundo):
    lines = [(c['start'], c['end'], c['text'].replace('"', '')) for c in ep.CH if any(c['text'] in l for l in par)]
    t0 = lines[0][0]
    def sc(bg, fg, t):
        fundo(bg, t)
        actor(bg, fg, t, 280, 1440, 104, PROTAGONISTA, look=(1, 0), lid=0.3, blink=blinkf(t, 0.2), mouth='flat', brow=0.3)
        actor(bg, fg, t, 700, 1420, 106, quem, look=(-1, 0), lid=0.45, blink=blinkf(t, 0.5), mouth='flat',
              talk=speak(t, t0, lines[-1][1]), gest=0.4)
        bubble(U, 110, 430, 870, 680, (700, 790), lines, t, 52)
    return sc


def _quebra(txt, n=30):
    out, cur = [], ''
    for w in txt.split():
        if cur and len(cur) + 1 + len(w) > n: out.append(cur); cur = w
        else: cur = (cur + ' ' + w).strip()
    return out + ([cur] if cur else [])


def make_caderno(par):
    lines = [(c['start'], l) for c in ep.CH if any(c['text'] in x for x in par) for l in _quebra(c['text'])][:8]
    def sc(bg, fg, t):
        caderno(bg)
        for i, (ts, txt) in enumerate(lines):
            escrita(bg, t, 470 + i * 84, txt, ts + 0.5 * (i > 0 and lines[i - 1][0] == ts), RD if i == 0 else (40, 50, 90), 50 if i == 0 else 46)
    return sc


def make_cartao(par, fundo):
    t0 = T(_first_chunk(par))
    l1, l2 = _split_two(par[0].rstrip('.').upper(), 24)
    def sc(bg, fg, t):
        fundo(bg, t)
        actor(bg, fg, t, 495, 1470, 96, PROTAGONISTA, look=(0, -0.4), lid=0.35, blink=blinkf(t, 0.2), mouth='flat', brow=0.3)
        oy = card(U, 130, 430, 850, 690, pop(t, t0 + 0.1, 0.3), SERIE, escuro(MARCA, 0.25))
        U.text(490, 560 + oy, l1, min(44, 1300 / max(1, len(l1))), INK)
        if l2: U.text(490, 630 + oy, l2, min(40, 1300 / max(1, len(l2))), RD)
    return sc


# ---------- closes do estilo cinema (o rascunho usa quando o parágrafo pede) ----------
_CLOSES = []


def make_olho(par):
    """Close no olho de quem sente: medo, choque, decisão. A pupila cresce no meio da frase."""
    t0 = T(_first_chunk(par)); S = PROTAGONISTA
    def sc(bg, fg, t):
        fundo_pele(bg, S['skin'])
        k = ease(clamp((t - t0 - 0.3) / 0.9))
        olho(fg, t, cx=490, cy=860, s=1.1, pele=S['skin'], iris=S.get('iris', (110, 72, 42)),
             fechado=0.9 if blinkf(t, 0.3) else 0.0, pupila=1.0 + 0.45 * k)
        particulas(U, t, 'poeira', n=10)
    _CLOSES.append(sc)
    return sc


def make_maos(par):
    """Close em mãos: aperto de mão, entrega, acordo, assinatura."""
    t0 = T(_first_chunk(par)); S1, S2 = PROTAGONISTA, OUTRO
    def sc(bg, fg, t):
        ceu(bg, escuro(MARCA, 0.55), (24, 18, 22), key='maos'); bokeh(bg, t, n=14)
        aperto(fg, t, prog=ease(clamp((t - t0) / 1.2)), pele1=S1['skin'], pele2=S2['skin'],
               manga1=S1.get('shirt'), manga2=S2.get('shirt'))
    return sc


PALAVRAS_OLHO = ('olhou', 'olhos', 'olhar', 'medo', 'lágrima', 'chorou', 'gelou', 'travou', 'silêncio', 'arrepiou')
PALAVRAS_MAOS = ('apertou a mão', 'aperto de mão', 'apertamos', 'fechamos negócio', 'fechou negócio', 'assinou', 'assinei', 'acordo', 'entregou')


def sc_fim(bg, fg, t):
    a, b = _split_two(PERGUNTA, max(14, len(PERGUNTA) // 2 + 2))
    if ESTILO == 'cinema':
        try: t_segue = T('Segue')
        except Exception: t_segue = T(KEY_PERG) + 1.5
        cinema.tela_fim_estilo(bg, t, globals().get('TELA_FIM', 'painel'), f'PARTE {PARTE + 1}', a, (b + Q) if b else Q,
                               T(KEY_PARTE), T(KEY_PERG), t_segue)
    else:
        tela_final(bg, t, ep, PARTE + 1, a, (b + Q) if b else Q, KEY_PARTE, KEY_PERG, SERIE)


# Cenários da série (mundo_serie.py): o rascunho escolhe, para cada parágrafo, o lugar cujas palavras aparecem nele
_LUGARES = [(n, v if isinstance(v, tuple) else (v, [])) for n, v in CENARIOS.items()]


def fundo_para(k, texto):
    low = texto.lower(); melhor, pontos = None, 0
    for nome, (fn, palavras) in _LUGARES:
        pts = sum(low.count(w.lower()) for w in palavras)
        if pts > pontos: melhor, pontos = fn, pts
    return melhor or _LUGARES[k % len(_LUGARES)][1][0]

SCENES = []
for k, par in enumerate(PARAS):
    if par[0].lower().startswith('parte '): break
    start = T(_first_chunk(par))
    joined = ' '.join(par)
    low = joined.lower()
    if ESTILO == 'cinema' and k > 0 and any(w in low for w in PALAVRAS_MAOS): fn = make_maos(par)
    elif ESTILO == 'cinema' and k > 0 and '"' not in joined and any(w in low for w in PALAVRAS_OLHO): fn = make_olho(par)
    elif '"' in joined: fn = make_conversa(par, OUTRO, fundo_para(k, joined))
    elif CADERNO and re.search(r'\b(mil|reais|cento|vezes|por cento)\b', joined.lower()): fn = make_caderno(par)
    else: fn = make_cartao(par, fundo_para(k, joined))
    SCENES.append((start, fn))
SCENES.append((T(KEY_PARTE) + 0.25, sc_fim))
SCENES = [(s if i == 0 else s - 0.25, f) for i, (s, f) in enumerate(SCENES)]   # a imagem entra um pouco antes da frase
NOCAP = (sc_fim,)                        # cenas sem legenda
CAMS = {sc_fim: lambda t: keys(t, [(T(KEY_PARTE), 1.3, 495, 600), (T(KEY_PARTE) + 0.7, 1.0, 495, 800)])}
BLUR = {sc_fim: 0}                       # desfoque do fundo por cena (padrão 2.0)
PARALLAX = {sc_fim: 1.0}                 # quanto o fundo acompanha o zoom (padrão 0.55)
FGSIDE = {}                              # folhagem em primeiro plano: {cena: 'left' | 'right'}
SHAKES = []                              # tremidas: [(instante, duração, intensidade)], ex.: (T('Não dava'), 0.4, 12)
SEM_PINTURA = (sc_fim, *_CLOSES)        # cenas que não passam pelo sombreado automático (closes já pintados, telas de texto)

if ESTILO == 'cinema':                   # acabamento do estilo cinema, aplicado pelo motor em toda cena
    cinema.usar_grade(globals().get('GRADE', 'quente'))   # cor da série (mundo_serie.py); trechos: cinema.grade_em(t0, t1, 'memoria')
    PINTAR = lambda fg, fn, t: cinema.pintar(fg) if fn not in SEM_PINTURA else None
    LEGENDA = cinema.legenda
    POSFX = cinema.posfx


def events():
    """Efeitos sonoros: E(nome_do_wav_em_sfx, instante, volume)."""
    ev = []; E = lambda name, tt, v=0.8: ev.append((tt, name, v))
    for s, f in SCENES[1:]: E('whoosh', s - 0.15, 0.5)
    E('heart', 0.3, 0.5)
    E('riser', T(KEY_PARTE) - 0.5, 0.4); E('boom', T(KEY_PARTE) + 0.25, 0.9)
    return ev


M = sys.modules[__name__]
M.ep = ep
def frame(i): return render_frame(M, i)
if __name__ == '__main__': main(M, frame, 'p')
