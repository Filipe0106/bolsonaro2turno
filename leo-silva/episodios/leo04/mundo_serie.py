"""MUNDO DA SÉRIE: Mensagens pro Léo do Futuro.
Duas linhas do tempo: 2013 (Léo com 11 anos, periferia de Feira de Santana) e 2026 (Léo com 24, a casa nova).
"""
from motor import *   # noqa: F401,F403
from mundo import *   # noqa: F401,F403

# ---------- identidade ----------
NEGOCIO = 'OSVALDO CELULARES'          # a banca onde o Léo aprende o ofício (vira LÉO CELULARES no fim)
MARCA = (245, 170, 40)                 # amarelo-sol: a camiseta do Léo, a banca, a cor da série
PRODUTOS = ['celular', 'caixa', 'chave']

PLACAR = (('PLANOS TENTADOS', '0'), ('GUARDADO', 'R$ 0'))
CADERNO = False

GRADE = 'verao'           # presente quente; o passado entra com cinema.grade_em(..., 'memoria')
TELA_FIM = 'notificacao'  # tela final em forma de notificação de celular: "EU DO FUTURO digitando..."

# ---------- elenco ----------
AMARELO = MARCA
LEO = personagem('morena', 'curto', idade='crianca', camisa=AMARELO, calca=(60, 80, 130), sapato=(235, 235, 235))
LEO_ADULTO = personagem('morena', 'curto', camisa=(250, 250, 245), calca=(40, 50, 80), manga_longa=True)
DUDA = personagem('morena', 'coque', camisa=(120, 190, 170), calca=(50, 55, 75))                 # irmã, 20 anos, narradora
DUDA_CRIANCA = personagem('morena', 'coque', idade='crianca', camisa=(240, 130, 160), calca=(240, 130, 160))
MAE = personagem('morena', 'coque', cor_cabelo=(45, 30, 25), camisa=(150, 90, 150), avental=(235, 235, 230))  # Rosana, diarista
PAI = personagem('morena', 'bone', camisa=(150, 150, 140), calca=(90, 80, 70), bigode=True)                 # Jorge, pedreiro
OSVALDO = personagem('escura', 'calvo', idade='idoso', camisa=(60, 110, 170), manga_longa=True, bigode=True)  # o técnico
KAUA = personagem('clara', 'bone', idade='crianca', camisa=(220, 60, 60), calca=(40, 40, 50))               # o rival

LEO_JOVEM = personagem('morena', 'curto', camisa=AMARELO, calca=(60, 80, 130))                          # Léo com 14 a 17 anos
KAUA_JOVEM = personagem('clara', 'bone', camisa=(220, 60, 60), calca=(40, 40, 50))                      # Kauã com 17 anos
DIRETORA = personagem('media', 'coque', cor_cabelo=(90, 60, 40), camisa=(60, 70, 110), manga_longa=True)
VALDIR = personagem('media', 'bone', camisa=(230, 120, 40), calca=(70, 70, 80), bigode=True)             # mestre de obras
ARLINDO = personagem('clara', 'calvo', idade='idoso', camisa=(200, 190, 160), manga_longa=True)         # dono da casa
FILHO_ARLINDO = personagem('clara', 'penteado', camisa=(40, 50, 70), calca=(40, 50, 70), terno=True, gravata=(150, 40, 40))

PROTAGONISTA = LEO
OUTRO = OSVALDO
ELENCO = {
    'leo': LEO, 'leo_adulto': LEO_ADULTO, 'duda': DUDA, 'duda_crianca': DUDA_CRIANCA,
    'mae': MAE, 'pai': PAI, 'osvaldo': OSVALDO, 'kaua': KAUA,
    'leo_jovem': LEO_JOVEM, 'kaua_jovem': KAUA_JOVEM, 'diretora': DIRETORA, 'valdir': VALDIR,
    'arlindo': ARLINDO, 'filho_arlindo': FILHO_ARLINDO,
}


# ---------- cenários ----------
def cen_casa(bg, t):
    """A casa de 2013: cozinha pequena, parede sem reboco pintada de verde-água."""
    casa_interior(bg, t, 'cozinha', parede=(175, 205, 195), destaque=(200, 150, 90))


def cen_quarto(bg, t):
    """O quarto dividido com a Duda, à noite: onde ele escreve pro Léo do futuro."""
    casa_interior(bg, t, 'quarto', parede=(150, 165, 200), noite=True, destaque=AMARELO)


def cen_escola(bg, t):
    """Sala de aula da escola municipal."""
    interior(bg, t, parede=(235, 225, 190), piso=(190, 175, 150), piso_tipo='ceramica', meia_parede=(120, 160, 130))
    quadro(bg, 180, 520, 800, 800, 'menu', 'MATEMÁTICA', ['32 x 3 = ?', '678 ÷ 4 = ?'])
    janela_parede(bg, 830, 560, 960, 780)
    mesa_parede(bg, 120, 860, 1080, (150, 110, 75), produtos=['livros', 'livro', 'copo'])


def cen_banca(bg, t):
    """A banca do Seu Osvaldo: consertos de celular, prateleira de aparelhos, lâmpada pendurada."""
    loja(bg, t, NEGOCIO, (60, 110, 170), piso_tipo='cimento', produtos=['celular', 'caixa', 'celular'],
         balcao_produtos=['celular', 'chave', 'monitor'], quadro_tipo='aviso',
         linhas=['TROCA DE TELA', 'BATERIA', 'CONSERTO NA HORA'], janela=None, papel='tijolo', sub='CONSERTOS')


def cen_feira(bg, t):
    """A feira do bairro: onde ele vende geladinho e lava carro."""
    externo(bg, t, 'feira')


def cen_rua(bg, t):
    """A rua do bairro, com a banca do Osvaldo entre as lojas."""
    rua(bg, t, ((NEGOCIO, (60, 110, 170)), ('MERCADINHO BOM PREÇO', (200, 70, 60)), ('LAN HOUSE', (90, 70, 160))),
        destaque=0)


def cen_casa_nova(bg, t):
    """2026: a sala da casa nova, clara, com o sofá amarelo."""
    casa_interior(bg, t, 'sala', parede=(245, 238, 225), piso=(190, 150, 110), destaque=AMARELO)


def cen_loja_leo(bg, t):
    """O futuro da banca: LÉO CELULARES."""
    loja(bg, t, 'LÉO CELULARES', AMARELO, piso_tipo='ceramica', produtos=['celular', 'caixa', 'celular'],
         balcao_produtos=['celular', 'notebook', 'caixa_registradora'], quadro_tipo='aviso',
         linhas=['ASSISTÊNCIA TÉCNICA', 'DESDE 2019'], janela='esq')


CENARIOS = {
    'casa': (cen_casa, ['casa', 'cozinha', 'mãe', 'pai', 'janta', 'gás']),
    'quarto': (cen_quarto, ['noite', 'quarto', 'cama', 'mensagem', 'escreveu', 'digitou', 'futuro']),
    'escola': (cen_escola, ['escola', 'diretora', 'professora', 'prova', 'nota', 'aula']),
    'banca': (cen_banca, ['banca', 'osvaldo', 'conserto', 'consertar', 'tela', 'bateria']),
    'feira': (cen_feira, ['feira', 'geladinho', 'vendeu', 'carro', 'lavar']),
    'rua': (cen_rua, ['rua', 'esquina', 'bairro', 'kauã']),
    'casa_nova': (cen_casa_nova, ['chave', 'dois mil e vinte e seis', 'hoje', 'casa nova']),
    'loja_leo': (cen_loja_leo, ['léo celulares', 'loja', 'cliente']),
}
