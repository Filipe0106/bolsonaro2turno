"""Peças e montador de cenas da série "Mensagens pro Léo do Futuro".

Cada episódio (ep.py) importa este arquivo, chama bind(módulo) e descreve os planos como uma lista PLANOS
de dicionários; montar(PLANOS) devolve SCENES, CAMS, BLUR, PARALLAX e SEM_PINTURA no estilo Cinema.
"""
import math
from motor import *          # noqa: F401,F403
from mundo import *          # noqa: F401,F403
from mundo_serie import *    # noqa: F401,F403
import cinema
from cinema import (luz, bokeh, particulas, ceu, fundo_pele, olho, mao, aperto, rosto, painel, medalhao, elo,  # noqa: F401
                    objeto_luz)

_M = [None]


def bind(M):
    _M[0] = M


def U():
    return _M[0].U


def T(prefixo):
    return _M[0].T(prefixo)


for _S, _ir in ((LEO, (110, 70, 40)), (LEO_ADULTO, (110, 70, 40)), (LEO_JOVEM, (110, 70, 40)), (DUDA, (90, 60, 40)),
                (DUDA_CRIANCA, (90, 60, 40)), (MAE, (80, 55, 35)), (PAI, (80, 55, 35)), (OSVALDO, (70, 50, 35)),
                (KAUA, (70, 120, 90)), (KAUA_JOVEM, (70, 120, 90)), (DIRETORA, (90, 70, 50)), (VALDIR, (90, 70, 50)),
                (ARLINDO, (90, 120, 150)), (FILHO_ARLINDO, (90, 120, 150))):
    _S['iris'] = _ir

CORES_GEL = ((240, 90, 120), (250, 170, 60), (140, 90, 200))


# =====================================================================
# OBJETOS DA SÉRIE
# =====================================================================
def chave(p, cx, cy, s=1.0, ang=0.0, cor=(225, 185, 80)):
    ca, sa = math.cos(ang), math.sin(ang)
    R = lambda x, y: (cx + (x * ca - y * sa) * s, cy + (x * sa + y * ca) * s)
    esc = mix(cor, (80, 50, 10), 0.45)
    p.poly([R(40, -14), R(230, -14), R(230, 14), R(40, 14)], cor, outline=esc, w=4)
    for x0 in (170, 200):
        p.poly([R(x0, 14), R(x0 + 20, 14), R(x0 + 20, 46), R(x0, 46)], cor, outline=esc, w=4)
    cxx, cyy = R(0, 0)
    p.circ(cxx, cyy, 62 * s, cor, outline=esc, w=5); p.circ(cxx, cyy, 24 * s, (40, 30, 20))


def celular_rachado(p, cx, cy, s=1.0, tela=(30, 34, 44), texto=None, acesa=True, novo=False):
    w, h = 230 * s, 440 * s
    p.rect(cx - w, cy - h, cx + w, cy + h, (24, 24, 28) if not novo else (200, 205, 215), r=46 * s)
    p.rect(cx - w + 16 * s, cy - h + 40 * s, cx + w - 16 * s, cy + h - 40 * s, tela if acesa else (10, 10, 14), r=24 * s)
    if acesa and texto:
        p.rect(cx - w + 16 * s, cy - h + 40 * s, cx + w - 16 * s, cy - h + 150 * s, (32, 110, 96), r=24 * s)
        p.circ(cx - w + 75 * s, cy - h + 95 * s, 28 * s, (200, 210, 220))
        p.text(cx - w + 115 * s, cy - h + 95 * s, texto, 30 * s, WHITE, anchor='lm')
    if not novo:
        for pts in (((0.35, -0.6), (0.1, -0.2), (0.25, 0.1), (-0.05, 0.45)), ((0.1, -0.2), (-0.4, -0.05), (-0.7, -0.25)),
                    ((0.25, 0.1), (0.6, 0.3), (0.75, 0.2))):
            p.line([(cx + x * w, cy + y * h) for x, y in pts], (240, 245, 250), max(2, int(4 * s)))


def geladinho(p, x, y, s=1.0, cor=(240, 90, 120)):
    p.poly([(x - 22 * s, y - 120 * s), (x + 22 * s, y - 120 * s), (x + 20 * s, y + 60 * s), (x - 20 * s, y + 60 * s)],
           mix(cor, WHITE, 0.15), outline=mix(cor, (60, 20, 30), 0.5), w=3)
    p.rect(x - 22 * s, y - 120 * s, x + 22 * s, y - 70 * s, mix(cor, WHITE, 0.55))


def balde(p, x, y, s=1.0, cor=(70, 120, 190), agua=True):
    p.poly([(x - 110 * s, y - 150 * s), (x + 110 * s, y - 150 * s), (x + 85 * s, y + 60 * s), (x - 85 * s, y + 60 * s)],
           cor, outline=mix(cor, (10, 20, 40), 0.5), w=5)
    p.ell(x, y - 150 * s, 110 * s, 22 * s, mix(cor, (10, 20, 40), 0.4))
    if agua: p.ell(x, y - 150 * s, 96 * s, 16 * s, (120, 170, 220))


def isopor(p, x, y, s=1.0):
    p.rect(x - 130 * s, y - 90 * s, x + 130 * s, y + 70 * s, (245, 245, 240), r=10, outline=(190, 190, 185), w=4)
    p.rect(x - 140 * s, y - 115 * s, x + 140 * s, y - 80 * s, (235, 235, 230), r=8, outline=(190, 190, 185), w=4)


def papel(p, cx, cy, linhas, s=1.0, n=None, cor=(252, 248, 236), tinta=(40, 50, 110), tam=62):
    """Papel/bilhete/recibo com texto manuscrito; n = quantas letras já apareceram."""
    p.poly([(cx - 300 * s, cy - 230 * s), (cx + 290 * s, cy - 250 * s), (cx + 310 * s, cy + 230 * s), (cx - 290 * s, cy + 250 * s)],
           cor, outline=(200, 190, 170), w=4)
    feito = 0
    for i, l in enumerate(linhas):
        txt = l if n is None else l[:max(0, n - feito)]
        feito += len(l)
        p.text(cx - 250 * s, cy - 150 * s + i * 95 * s, txt, tam * s, tinta, path=CAVEAT, anchor='lm')


def pote(p, x, y, s=1.0, cheio=0.0, rotulo='MARGARINA'):
    p.rect(x - 110 * s, y - 120 * s, x + 110 * s, y + 60 * s, (250, 240, 200), r=16, outline=(190, 160, 90), w=4)
    p.rect(x - 122 * s, y - 150 * s, x + 122 * s, y - 112 * s, (240, 200, 60), r=10, outline=(180, 140, 40), w=4)
    p.text(x, y - 50 * s, rotulo, 28 * s, (180, 120, 30))
    if cheio > 0:
        for k in range(int(6 * cheio)):
            p.rect(x - 80 * s + k * 8, y - 10 * s - k * 6, x + 60 * s + k * 6, y + 30 * s - k * 6, (120, 190, 120), r=4)


def boletim(p, cx, cy, nota, s=1.0, cor_nota=(200, 40, 40)):
    p.rect(cx - 280 * s, cy - 330 * s, cx + 280 * s, cy + 330 * s, (250, 250, 245), r=10, outline=(170, 170, 170), w=4)
    p.text(cx, cy - 270 * s, 'BOLETIM ESCOLAR', 40 * s, (40, 50, 90))
    for i, (mat, n) in enumerate((('PORTUGUÊS', '7,0'), ('MATEMÁTICA', nota), ('CIÊNCIAS', '7,5'), ('HISTÓRIA', '8,0'))):
        y = cy - 160 * s + i * 110 * s
        p.line([(cx - 240 * s, y + 45 * s), (cx + 240 * s, y + 45 * s)], (210, 210, 215), 3)
        p.text(cx - 230 * s, y, mat, 34 * s, (60, 60, 70), anchor='lm')
        p.text(cx + 200 * s, y, n, 46 * s, cor_nota if mat == 'MATEMÁTICA' else (60, 60, 70))
    if True:
        y = cy - 160 * s + 110 * s
        p.ell(cx + 200 * s, y, 70 * s, 44 * s, None, outline=cor_nota, w=5)


def botijao(p, x, y, s=1.0):
    p.rect(x - 110 * s, y - 230 * s, x + 110 * s, y + 60 * s, (60, 110, 190), r=60, outline=(30, 60, 120), w=5)
    p.rect(x - 50 * s, y - 290 * s, x + 50 * s, y - 220 * s, (70, 70, 80), r=10)
    p.line([(x - 110 * s, y - 90 * s), (x + 110 * s, y - 90 * s)], (40, 80, 150), 6)
    p.text(x, y - 150 * s, 'GÁS', 44 * s, WHITE)


def envelope(p, cx, cy, s=1.0, texto=''):
    p.rect(cx - 260 * s, cy - 170 * s, cx + 260 * s, cy + 170 * s, (235, 215, 170), r=10, outline=(170, 140, 90), w=5)
    p.line([(cx - 260 * s, cy - 170 * s), (cx, cy + 10 * s), (cx + 260 * s, cy - 170 * s)], (170, 140, 90), 5)
    if texto: p.text(cx, cy + 100 * s, texto, 44 * s, (110, 80, 40))


def notas(p, x, y, n=5, s=1.0):
    for k in range(n):
        p.rect(x - 150 * s + k * 10, y - 70 * s - k * 12, x + 150 * s + k * 10, y + 70 * s - k * 12, (120, 190, 120),
               r=8, outline=(60, 120, 70), w=3)
        p.circ(x + k * 10, y - k * 12, 34 * s, (150, 210, 150))


def passagem(p, cx, cy, s=1.0):
    p.rect(cx - 330 * s, cy - 150 * s, cx + 330 * s, cy + 150 * s, (250, 250, 240), r=14, outline=(120, 120, 140), w=4)
    p.rect(cx - 330 * s, cy - 150 * s, cx + 330 * s, cy - 80 * s, (40, 90, 170), r=14)
    p.text(cx, cy - 115 * s, 'PASSAGEM RODOVIÁRIA', 32 * s, WHITE)
    p.text(cx - 300 * s, cy - 20 * s, 'FEIRA DE SANTANA', 36 * s, (40, 40, 60), anchor='lm')
    p.text(cx - 300 * s, cy + 50 * s, 'VIT. DA CONQUISTA', 36 * s, (40, 40, 60), anchor='lm')
    p.text(cx + 300 * s, cy + 100 * s, 'SÓ IDA', 34 * s, (200, 40, 40), anchor='rm')


def tripe(p, x, y, s=1.0):
    for dx in (-80, 0, 80):
        p.line([(x, y - 220 * s), (x + dx * s, y + 60 * s)], (40, 40, 45), int(8 * s))
    p.rect(x - 60 * s, y - 330 * s, x + 60 * s, y - 210 * s, (24, 24, 28), r=10)
    p.circ(x, y - 270 * s, 26 * s, (90, 120, 170))


def placa_loja(p, cx, cy, texto, cor=AMARELO, s=1.0):
    w, _ = p.tsize(texto, 70 * s)
    p.rect(cx - w / 2 - 50, cy - 70 * s, cx + w / 2 + 50, cy + 70 * s, cor, r=16, outline=escuro(cor, 0.4), w=6)
    p.text(cx, cy, texto, 70 * s, (40, 30, 20))


def ferramentas(p, x, y, s=1.0):
    p.rect(x - 200 * s, y - 20 * s, x + 200 * s, y + 20 * s, (90, 90, 100), r=8)
    for k, c in enumerate(((200, 60, 60), (60, 120, 200), (240, 190, 60), (80, 160, 90))):
        p.line([(x - 150 * s + k * 100 * s, y - 20 * s), (x - 150 * s + k * 100 * s, y - 150 * s)], (180, 180, 190), int(10 * s))
        p.rect(x - 170 * s + k * 100 * s, y - 220 * s, x - 130 * s + k * 100 * s, y - 140 * s, c, r=8)


# =====================================================================
# CENÁRIOS EXTRAS
# =====================================================================
def cen_obra(bg, t):
    externo(bg, t, 'cidade')
    bg.rect(-60, 760, 1040, 1180, (175, 170, 160))
    for y in range(780, 1180, 60):
        for x in range(-60 + (y // 60 % 2) * 60, 1040, 120): bg.rect(x, y, x + 116, y + 56, (190, 110, 80), outline=(150, 80, 60), w=3)
    for x in (120, 860):
        bg.line([(x, 560), (x, 1180)], (120, 120, 130), 10)
    bg.line([(120, 640), (860, 640)], (120, 120, 130), 10)
    for x in (300, 650):
        bg.rect(x, 1090, x + 160, 1180, (215, 205, 185), r=10, outline=(150, 140, 120), w=3)


def cen_fundo(bg, t, topo=(90, 70, 60), base=(30, 22, 24), cor_bokeh=(255, 210, 150), key='fundo'):
    ceu(bg, topo, base, key=key); bokeh(bg, t, n=12, cor=cor_bokeh)


# =====================================================================
# MONTADOR DE CENAS
# =====================================================================
def _pose(S, d, t, t0):
    pz = dict(look=d.get('look', (0, 0)), lid=d.get('lid', 0.35), blink=blinkf(t, d.get('fase', 0.3)),
              mouth=d.get('boca', 'flat'), brow=d.get('brow', 0.2))
    for k in ('lean', 'tilt', 'gest', 'hands', 'elbow_down'):
        if k in d: pz[k] = d[k](t, t0) if callable(d[k]) and k != 'hands' else d[k]
    if 'fala' in d:
        a, b = d['fala']
        pz['talk'] = speak(t, T(a) + (0 if not isinstance(b, (int, float)) else 0), (T(b) if isinstance(b, str) else T(a) + b))
    return pz


def montar(PLANOS):
    """PLANOS: lista de dicts com 'em' (início da frase) e 'tipo'. Devolve (SCENES, CAMS, BLUR, PARALLAX, SEM_PINTURA, NOCAP, SFX)."""
    SCENES, CAMS, BLUR, PARALLAX, SEM, NOCAP, SFX = [], {}, {}, {}, [], [], []
    for i, d in enumerate(PLANOS):
        t0 = T(d['em']) + d.get('dt', 0.0)
        fn = _fabrica(d, t0)
        SCENES.append((t0 if i == 0 else t0 - 0.2, fn))
        tipo = d['tipo']
        z = d.get('zoom', 1.1 if tipo in ('aberto', 'rosto', 'objeto', 'maos') else (1.2 if tipo == 'olho' else 1.0))
        cy = d.get('cy', {'aberto': 980, 'rosto': 860, 'olho': 860}.get(tipo, 900))
        cx = d.get('cx', 490)
        if z != 1.0:
            CAMS[fn] = (lambda t0=t0, z=z, cx=cx, cy=cy: (lambda t: keys(t, [(t0, 1.0, cx, cy), (t0 + 3.5, z, cx, cy - 20)])))()
        BLUR[fn] = d.get('blur', {'aberto': 2.5, 'rosto': 7.0, 'objeto': 6.0, 'maos': 6.0}.get(tipo, 0))
        if tipo in ('olho', 'chat', 'painel', 'capitulo', 'fim'):
            PARALLAX[fn] = 1.0; SEM.append(fn)
        if tipo == 'fim': NOCAP.append(fn)
        for nome, dt, v in d.get('sfx', ()): SFX.append((t0 + dt, nome, v))
    return SCENES, CAMS, BLUR, PARALLAX, tuple(SEM), tuple(NOCAP), SFX


def _etiquetas(d, t, t0):
    for e in d.get('etq', ()):
        x, y, txt = e[:3]; dt = e[3] if len(e) > 3 else 0.3
        cor = e[4] if len(e) > 4 else AMARELO
        cinema.etiqueta(U(), x, y, txt, pop(t, t0 + dt, 0.3), cor=cor, tinta=WHITE if cor != AMARELO else cinema.TINTA)


def _cards(d, t, t0):
    for c in d.get('cards', ()):
        x, y, big, small = c[:4]; dt = c[4] if len(c) > 4 else 0.4
        cor = c[5] if len(c) > 5 else (255, 215, 120)
        a = pop(t, t0 + dt, 0.3)
        if not a: continue
        w = max(U().tsize(big, 80)[0], U().tsize(small, 32)[0]) / 2 + 40
        U().rect(x - w, y - 85, x + w, y + 85, (20, 18, 28), r=18, outline=(110, 170, 255), w=4)
        U().text(x, y - 18, big, 80 * max(a, .01), cor); U().text(x, y + 50, small, 32 * max(a, .01), WHITE)


def _fabrica(d, t0):
    tipo = d['tipo']

    if tipo == 'aberto':
        def sc(bg, fg, t):
            d['cen'](bg, t)
            if 'antes' in d: d['antes'](bg, fg, t, t0)
            for a in d.get('atores', ()):
                S, x, r = a[0], a[1], a[2]; pz = a[3] if len(a) > 3 else {}
                foot = pz.get('pe', 1440)
                if pz.get('sentado'):
                    sentado_poltrona(bg, fg, t, x, pz['sentado'], r, S, **_pose(S, pz, t, t0))
                else:
                    actor(bg, fg, t, x, foot, r, S, **_pose(S, pz, t, t0))
            if 'depois' in d: d['depois'](bg, fg, t, t0)
            _etiquetas(d, t, t0); _cards(d, t, t0)
    elif tipo == 'rosto':
        def sc(bg, fg, t):
            d['cen'](bg, t)
            S = d['S']; pz = d.get('pose', {})
            rosto(bg, fg, t, S, tamanho=d.get('tam', 235), **_pose(S, pz, t, t0))
            if 'depois' in d: d['depois'](bg, fg, t, t0)
            _etiquetas(d, t, t0); _cards(d, t, t0)
    elif tipo == 'olho':
        def sc(bg, fg, t):
            S = d['S']; fundo_pele(bg, S['skin'])
            k = ease(clamp((t - t0 - 0.2) / 0.8))
            olho(fg, t, cx=490, cy=860, s=1.1, pele=S['skin'], iris=S['iris'],
                 fechado=d.get('fechado', 0) * k if d.get('fechado') else (0.9 if blinkf(t, 0.2) else 0.0),
                 pupila=1.0 + d.get('pupila', 0.5) * k, brilho_iris=d.get('brilho') if k > 0.4 else None,
                 reflexo=d.get('reflexo'), lagrima=d.get('lagrima', 0) * k, olhar=d.get('olhar', (0, 0)))
            particulas(U(), t, 'poeira', n=10)
    elif tipo == 'chat':
        def sc(bg, fg, t):
            ceu(bg, (40, 40, 60), (14, 14, 22), key='chat'); bokeh(bg, t, n=10, cor=(160, 200, 255))
            msgs = [(0, q, m) for q, m in d.get('antigas', ())]
            for j, m in enumerate(d['msgs']):
                q, txt = (m if isinstance(m, tuple) else ('eu', m))
                msgs.append((t0 + d.get('atraso', 0.1) + d.get('passo', 0.9) * j, q, txt))
            cinema.celular_chat(U(), t, msgs, contato=d.get('contato', 'EU DO FUTURO'), eu=(150, 215, 140),
                                digitando=(lambda x: (T(x[0]) + x[1], T(x[0]) + x[2]))(d['digitando']) if 'digitando' in d else None)
            if 'depois' in d: d['depois'](bg, fg, t, t0)
    elif tipo == 'painel':
        def sc(bg, fg, t):
            painel(bg, t)
            for j, m in enumerate(d.get('med', ())):
                S, x, y, lab = m[:4]; borda = m[4] if len(m) > 4 else (245, 170, 40)
                medalhao(fg, t, x, y, d.get('r', 140), S, borda=borda, a=pop(t, t0 + (m[6] if len(m) > 6 else 0.4 * j), 0.35), look=(0.3 if x < 490 else -0.3, 0),
                         lid=0.35, mouth=m[5] if len(m) > 5 else 'flat')
                cinema.etiqueta(U(), x, y + d.get('r', 140) + 50, lab, pop(t, t0 + (m[6] if len(m) > 6 else 0.4 * j) + 0.2, 0.3))
            if d.get('elo') and len(d.get('med', ())) >= 2:
                (a1, b1), (a2, b2) = (d['med'][0][1], d['med'][0][2]), (d['med'][1][1], d['med'][1][2])
                elo(fg, (a1 + 150, b1), (a2 - 150, b2), clamp((t - t0 - 0.9) / 0.8))
            if 'depois' in d: d['depois'](bg, fg, t, t0)
            _cards(d, t, t0)
    elif tipo == 'objeto':
        def sc(bg, fg, t):
            cen_fundo(bg, t, *d.get('fundo', ((90, 70, 60), (30, 22, 24))), key=('obj', d['em']))
            k = ease(clamp((t - t0) / d.get('entra', 1.0)))
            objeto_luz(fg, t, 490, d.get('y', 830), lambda f: d['desenho'](f, t, t0, k), r=d.get('luz', 300))
            for m in d.get('maos', ()):   # (x, y, ang, S)
                x, y, ang, S = m
                mao(fg, x, y, ang=ang, s=0.95, pele=S['skin'], manga=S['shirt'], dedos_dobrados=0.4)
            _etiquetas(d, t, t0); _cards(d, t, t0)
    elif tipo == 'maos':
        def sc(bg, fg, t):
            cen_fundo(bg, t, *d.get('fundo', ((120, 90, 60), (40, 28, 22))), key=('maos', d['em']))
            S1, S2 = d['S1'], d['S2']
            aperto(fg, t, prog=ease(clamp((t - t0 - 0.2) / 1.2)), pele1=S1['skin'], pele2=S2['skin'], manga1=S1['shirt'], manga2=S2['shirt'])
            _etiquetas(d, t, t0)
    elif tipo == 'capitulo':
        def sc(bg, fg, t):
            cinema.capitulo(bg, t, t0, d['numero'], d['titulo'])
    elif tipo == 'fim':
        def sc(bg, fg, t):
            cinema.tela_fim_estilo(bg, t, 'notificacao', 'PARTE %d' % d['parte'] if isinstance(d['parte'], int) else d['parte'],
                                   d['l1'], d['l2'], t0, T(d['pergunta']), T(d['segue']))
    else:
        raise ValueError(tipo)
    sc.__name__ = f"sc_{tipo}_{d['em'][:10]}"
    return sc


def hud_leo(p, t, parte, estados, linha, fim_em, mostrar=lambda t: True, rotulos=('GUARDADO', 'PLANOS TENTADOS')):
    """estados: lista de (prefixo ou None, planos, guardado, frac) em ordem; vale o último já alcançado."""
    if t >= T(fim_em): return
    if mostrar(t):
        st = estados[0]
        for e in estados:
            if e[0] is None or t >= T(e[0]) + (e[4] if len(e) > 4 else 0): st = e
        cor_v = RD if (len(st) > 5 and st[5]) else AMB
        hud_row(p, 215, (f'PARTE {parte}', 'DE 10', INK), (rotulos[0], st[2], cor_v, st[3], None),
                (rotulos[1], st[1], RD), ('MENSAGENS PRO LÉO DO FUTURO', linha(t) if callable(linha) else linha, escuro(MARCA, 0.25)))
    else:
        p.rect(60, 215, 300, 280, (20, 18, 28), r=10); p.text(180, 248, '2026', 44, (255, 215, 120))
    p.rect(700, 186, 930, 210, (20, 18, 28), r=6); p.text(815, 198, 'HISTÓRIA FICTÍCIA', 18, (220, 220, 230))
