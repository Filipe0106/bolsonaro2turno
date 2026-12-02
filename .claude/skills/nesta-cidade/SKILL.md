---
name: nesta-cidade
description: >-
  Motor viral v3 para histórias animadas 2D no formato "Nesta cidade, [regra absurda]"
  (TikTok, Reels, Shorts): ideia, roteiro de 2 a 2min40, voz, render com o motor próprio em
  Python (bonecos, cenários, legenda curta, luz narrativa, loop), revisão quadro a quadro,
  capa, legendas de post e agendamento. Use quando o usuário quiser criar, roteirizar,
  renderizar ou revisar um vídeo animado desse formato, ou disser "faz o vídeo de hoje",
  "nesta cidade", "novo episódio", "roteiro de animação".
---

# Nesta Cidade — motor viral v3

Receita e motor para vídeos verticais de animação 2D narrados em 1ª pessoa por uma criança,
num mundo com uma regra absurda. **Modele o formato, nunca copie a história, o personagem
ou o visual de outro criador.**

## De onde vêm os parâmetros

Engenharia reversa de 9 vídeos de 2 perfis do nicho (dez/2026), medidos contra o normal de
cada perfil (mediana das views), e não pelas views brutas:

| perfil | vídeos | normal do perfil | o que estourou |
|---|---|---|---|
| @bieldozero_ | 5 | ~153 mil | 25x, 15x, 4,7x (os 2 fracos: 1,5x e 0,8x) |
| @aprendendocomvitinho | 4 | ~1,1 mi | 6x, 3x, 2,4x |

**Firme** (vale para os 9): 1ª frase "Nesta cidade, …", 1º quadro = capa, legenda curta o
vídeo inteiro, 2 a 3 minutos, narrador criança, nenhum "comenta X".
**Tendência** (ainda pouca amostra): regra que é metáfora de um sentimento real, virada
emocional, final que volta ao começo ou gancho de parte 2.
Os 2 vídeos fracos abriram com outra coisa e só disseram a regra aos 11 s. Isso é o
erro número 1 a evitar.

---

## 1. Parâmetros fixos (salvo pedido em contrário)

1. **Gancho = 1ª frase, literalmente:** "Nesta cidade, [regra absurda]." Dita nos primeiros
   ~2 s, sem saudação, sem nome, sem "hoje eu vou contar".
2. **Quadro 0 = capa:** close do protagonista já com a emoção (choque, choro, medo) **ou**
   a imagem absurda da regra, no cenário. Título escrito na capa é opcional (o maior vídeo
   analisado, 2,3 mi, não tinha). Abre com zoom inverso rápido (~0,5 s).
3. **A regra vira imagem já no quadro 0**, e a imagem da regra volta várias vezes no vídeo
   (a casa que sobe, o corredor que estica, o contador da regra).
4. **Duração:** 2:00 a 2:40. A ~3,0 palavras/s, isso dá **360 a 480 palavras**. Passa de 1 min
   com folga (monetização) e é o que os vídeos que estouraram usam.
5. **Legenda curta o vídeo inteiro:** 2 a 3 palavras por vez, branca com contorno escuro,
   **palavra-chave em amarelo** (`#ffd23f`). No terço de baixo (y≈1240), nunca sobre o rosto.
   No roteiro, marque a palavra-chave com `*asteriscos*`.
6. **Ritmo:** corte ou mudança forte de enquadramento a cada 1 a 1,5 s (6 a 9 trocas a cada
   10 s). Nenhum plano parado: push-in contínuo de 5 a 10%. A quantidade de cortes **não**
   explicou views nos 9 vídeos; movimento constante, sim.
7. **Rosto em destaque:** close com o rosto inteiro (cabelo e queixo dentro), no terço de
   cima, até ~65% da largura da tela. Plano geral mostra o corpo inteiro.
8. **Luz conta a emoção, sem filtro azul:** `noite` é um cenário de noite de verdade
   (céu escuro com lua e estrelas, janelas acesas, postes com luz amarela; dentro de casa a
   janela mostra a noite e a luz fica quente de lâmpada) · `sepia` (lembrança) · `cinza`
   (solidão, isolamento) · `quente` (carinho) · flash branco em mudança de tempo/lugar.
9. **Final:** volta para a imagem do quadro 0 (loop) **ou** termina num gancho de parte 2
   (mistério aberto). Frase final espelhando a primeira quando der. **Sem "comenta X",
   sem "segue", sem "curte".** Se quiser pedir algo, é "marca quem…" ligado à emoção do vídeo.
10. **Números da regra na tela (opcional, forte em regra de contagem):** saldo, bateria,
    palavras restantes, dias. Contador fixo no topo, mudando junto com a fala.
11. **Trilha própria**, sintetizada, ~19 dB abaixo da voz; some ~1,7 s na virada. Master −14 LUFS.
12. **Entrega:** MP4 1080×1920 30 fps + capa PNG (quadro 0) + legenda de Instagram + legenda
    de TikTok, com hashtags do tema.
13. **Postagem:** dias de semana 18h30; sábado e domingo 11h50 (Brasília).

## 2. Roteiro: o arco "Nesta cidade"

Percentuais aproximados de um vídeo de ~2:20 (≈420 palavras).

| bloco | % | o que acontece |
|---|---|---|
| 1. Regra | 0–3 | "Nesta cidade, [regra]." Uma frase, uma imagem. |
| 2. Como o mundo funciona | 3–15 | 3 a 4 exemplos rápidos com outras pessoas (vizinha, padeiro, professora), escalando, com números quando couber ("subiu dois metros"). |
| 3. Eu | 15–22 | "Eu sou o [nome]" ou direto: comigo a regra é diferente / eu tenho um problema com ela. |
| 4. O conflito de casa | 22–45 | Alguém próximo (mãe, pai, vó, irmã) e um momento concreto e visual. |
| 5. Escalada | 45–62 | Tentativas que falham (regra de 3), o problema cresce. |
| 6. Virada | 62–70 | "Até que…" / "Mas…" / "Só que…" com a luz caindo (noite) e a trilha parando. |
| 7. Revelação | 70–85 | O sentimento real por trás da regra (saudade, vergonha, depressão, medo de esquecer). A regra era metáfora disso. |
| 8. Payoff | 85–95 | A resolução emocional, mostrada, não explicada. |
| 9. Fim | 95–100 | Volta à imagem do começo (loop) **ou** gancho de parte 2. |

**Regras de escrita**
- Frases curtas (2 a 15 palavras). **Cada frase vira uma imagem**; se não vira, corte.
- A regra precisa ser desejável ou assustadora **e** visual (dá para desenhar no quadro 0).
- A mensagem só aparece na virada e na revelação. Antes disso é história, não aula.
- Números por extenso, como serão falados ("dois metros", "três dias").
- Dois-pontos antes da punchline; reticências = pausa curta.
- Nunca descreva o que o espectador já vê. Não entregue o final no começo.
- Tema sensível (depressão, luto): tratar com cuidado, sem diagnóstico fácil, e mostrar
  que existe ajuda (o Vitinho fez assim: "Isso tem nome… e tem tratamento").

**Entregue do roteiro:** título da capa (opcional) · texto limpo para a voz com contagem de
palavras e duração estimada · as palavras-chave marcadas · legendas de Instagram e TikTok ·
horário de postagem.

## 3. Voz

ElevenLabs. Escolha a voz com `creative_list_voices` (narrador infantil ou jovem, natural;
nunca inventar `voice_id`) e diga qual escolheu. Gera créditos: uma tomada só, sem repetir a
chamada. Exportar **sem música**. Salve como `voz.mp3` na pasta do vídeo. Se o usuário gravar
um texto diferente do roteiro, peça o texto final: ele define os tempos.

## 4. Motor (esta pasta)

```
nesta-cidade/
  motor/lib.py        tela 1080x1920, cores, easing, formas, texto com contorno
  motor/boneco.py     bonecos flat: cabeça grande, olhos grandes, braços em tubo,
                      mãos redondas, 18 expressões, poses de braço, piscada, olhar vivo
  motor/cenarios.py   rua, praca, quarto, cozinha, sala, escola, corredor, fachada
                      (com nuvens, folhas, pássaros, cortina, relógio, gato, lâmpadas)
  motor/luz.py        luz narrativa + vinheta + grão
  motor/legenda.py    legenda de 2-3 palavras com palavra-chave colorida
  motor/tempos.py     tempo de cada palavra a partir da voz + envelope da boca
  motor/trilha.py     trilha sintetizada (some na virada)
  motor/historia.py   Plano, Cam, close(), Ator, Contador, Carimbo, Titulo, Objeto
  motor/render.py     prévia, render em partes, mix, capa e QA
  exemplo/            vídeo-molde completo (roteiro.txt + historia.py)
```

Requisitos: Python 3, `pip install pycairo numpy`, ffmpeg. Fonte da legenda: Poppins se
estiver instalada; senão Inter; troque com `MOTOR_FONT="Nome da Fonte"`.

### 4.1 Fluxo de um vídeo
```bash
cd .claude/skills/nesta-cidade
mkdir -p videos && cp -r exemplo videos/<slug> && rm -rf videos/<slug>/work videos/<slug>/out
# 1. escreva videos/<slug>/roteiro.txt (palavras-chave com *asteriscos*)
# 2. coloque a voz em videos/<slug>/voz.mp3
# 3. escreva os planos em videos/<slug>/historia.py
python3 -m motor.render videos/<slug> --folha          # prévia: 1 quadro por plano
python3 -m motor.render videos/<slug> --stills 0,12.5  # quadros soltos
python3 -m motor.render videos/<slug> --partes 4 --titulo <slug>   # vídeo + capa + QA
```
Sem `voz.mp3`, o motor faz prévia a 3,0 palavras/s (bom para montar os planos antes da voz).
Os tempos ficam em `work/tempos.json`. Se uma palavra cair errada, copie para
`work/tempos_fix.json`, corrija o `t0` e rode de novo (o motor usa o _fix se existir).
Velocidade medida aqui: ~0,16 s por quadro por processo; 2:20 a 30 fps com 4 partes ≈ 3 min.

### 4.2 Escrevendo a historia.py
```python
from motor.boneco import Boneco
from motor.historia import Ator, Cam, Carimbo, Contador, Objeto, Plano, Titulo, close

ELENCO = {"eu": Boneco(camisa="#5fb3c8", cabelo="espeto"),
          "vo": Boneco(camisa="#8e5aa8", cabelo="coque", cor_cabelo="#c8c8c8", oculos=True)}
TITULO = None      # ou Titulo("NESTA CIDADE,", "NINGUÉM DORME")
LOOP = True        # o último 0,5 s volta ao quadro 0

def planos(T):     # T("palavra", n=1) = instante em que a palavra é dita
    return [
        Plano(0.0, "rua", cam=close(540, 1500),
              atores=[Ator("eu", 540, 1500, expr="choque", bracos="rosto", fala=True)]),
        Plano(T("quando"), "corredor", cena_kw={"comprimento": 2.0}, luz="noite",
              cam=Cam(540, 1000, 1.0, 1.08), kick=True,
              atores=[Ator("eu", (300, 700), 1600, 0.7, expr=[(0, "triste"), (T("sozinho"), "choro")])]),
    ]

def HUD(T):        # opcional: números e carimbos de tela
    return [Contador(T("bateria"), T("fim"), [(T("bateria"), 3), (T("apaga"), 0)], sufixo="%")]

FLASH = lambda T: [T("anos")]    # também KICKS e SHAKES (lista ou função de T)
```
- **Plano** = `(t0, cena, cam, atores, luz, cena_kw, extras, kick)`. Um plano por frase; frase
  longa vira 2 ou 3 planos. O corte cai no começo da palavra-chave (`T("palavra")`).
- **Cam(fx, fy, z0, z1)**: foco no mundo e push-in de z0 a z1. `close(x, y_pés)` enquadra o
  rosto certo (terço de cima, cabelo dentro, legenda no peito).
- **Ator**: `x`/`y` podem ser tuplas para andar; `expr` pode mudar por tempo
  `[(t, 'expr'), …]` (troca com piscada e pulinho); `fala=True` mexe a boca com a voz.
- Expressões: neutro, falando, feliz, gargalhada, choque, surpreso, preocupado, triste,
  choro, marejado, bravo, medo, pensativo, desconfiado, aliviado, determinado, malicioso, dormindo.
- Braços: baixo, cintura, acena, cima, rosto, aponta, frente, abraco (`bracos_esq` para o
  outro lado).
- Cabelo: espeto, rabo (com `laco`), longo, cacheado, coque, careca; `oculos`, `barba`,
  `bigode`, `altura` (0,7 criança pequena, 1,15 adulto), `largura`.
- Cenário novo ou objeto da regra: escreva uma função `f(ctx, t)` e passe como
  `Objeto(f)` em `extras` (veja `casa_flutuando` no exemplo), ou adicione em `CENAS`.

## 5. Revisão quadro a quadro (obrigatória antes de entregar)

`ffmpeg -i out/<slug>.mp4 -vf "fps=4,scale=216:384,tile=10x6" qa/%02d.jpg` e confira:
- [ ] A 1ª frase é "Nesta cidade, …" e o quadro 0 já mostra a regra ou o rosto com a emoção.
- [ ] Legenda em todos os momentos de fala, 2 a 3 palavras, palavra-chave colorida, **nunca
      sobre o rosto**; nada cortado na borda.
- [ ] Cada efeito, número e corte cai **na palavra** certa (confira em `work/tempos.json`).
- [ ] Luz combina com a emoção da frase; a virada escurece e a trilha some.
- [ ] Nenhum personagem cortado ao meio na borda; rosto inteiro nos closes.
- [ ] Movimento em todos os planos (push-in, personagem respirando, detalhes do cenário).
- [ ] Último quadro emenda no primeiro (ou termina num gancho claro de parte 2).
- [ ] QA do render: 0 congelamentos ≥ 0,4 s, 0 quadros pretos, −14 LUFS, 1080×1920,
      duração = voz.

## 6. Entrega e agendamento

1. MP4 + `out/capa.png` + legenda de Instagram + legenda de TikTok (com hashtags do tema).
   A legenda do post pode repetir a regra ("Nesta cidade, …") e terminar com uma pergunta.
2. Agendamento pelo Metricool: o usuário manda os links do Dropbox do vídeo e da capa
   (troque `dl=0` por `dl=1`). Confira a marca com `getBrandSettings` e o horário livre com
   `getScheduledPosts`. Dois posts separados:
   - Instagram: `providers [{network: instagram}]`, `instagramData {type: "REEL",
     showReelOnFeed: true, isAiGenerated: true}`, `videoThumbnailUrl` = capa.
   - TikTok: `providers [{network: tiktok}]`, `tiktokData {title, privacyOption:
     "PUBLIC_TO_EVERYONE", isAigc: true}`.
   Confirme dia, hora e redes com o usuário antes de criar.

## 7. Ética e originalidade
- Mundo, regra, personagens, nomes, cenários e falas próprios. Analisar outro criador é para
  extrair a **receita** (estrutura, ritmo, luz), nunca a história ou o boneco.
- Pessoas reais não viram personagens. Trilha e efeitos sintetizados ou livres de direitos.
- Marcar o vídeo como feito com IA quando a plataforma pedir (`isAiGenerated`, `isAigc`).
