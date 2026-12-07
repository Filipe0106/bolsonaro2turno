# Estudo de movimento — "A pipa presa"

Gráficos: `graficos_movimento.png` (antes x depois) · dados: `curvas.json` · resumo: `metricas.json`
Reproduzir: `node analise/amostrar.js && python3 analise/graficos.py`

## Diagnóstico da versão 1
| Problema | Causa | Medida |
|---|---|---|
| Câmera "anda e para" | cada trecho entre pontos-chave usava smoothstep (começa e termina parado) | 5 paradas em 12 s; aceleração de pico 4,9 m/s² |
| Nina para de repente | interpolação linear da posição; velocidade de 2 m/s → 0 em 1 frame | desaceleração 60,8 m/s² |
| Pé deslizando | fase das pernas presa ao relógio, não à distância andada | — |
| Braços teleportam | poses trocadas sem transição | salto de 2,62 rad em 1 frame |
| Aceno, tremedeira e palmas começam do nada | seno com amplitude cheia ligada de uma vez | — |
| Pulo sem peso | arco senoidal, sem preparação nem impacto; depois balanço mecânico | — |
| Balão, lâmpada e legendas | aparecem e somem de uma vez | — |
| Confete "de chumbo" | queda em velocidade constante | — |
| 30 fps sem motion blur | movimento rápido "picota" | — |

## Regras aplicadas na versão 2 (`movimento.js`)
1. **Tudo é função do tempo** (sem estado entre frames). Isso permite renderizar subframes, trocar de fps e repetir o resultado exatamente.
2. **Câmera em spline cúbico C2** que passa pelos pontos-chave com velocidade e aceleração contínuas. Só o começo e o fim partem do repouso. Tem um tremor de "câmera na mão" de ±1,2 cm com ruído suave.
3. **Poses com mola** (`canal`): cada troca de alvo é a resposta analítica de um oscilador amortecido. Os parâmetros são frequência (Hz) e amortecimento (ζ): ζ≈0,5 passa do ponto e acomoda; ζ=1 chega sem passar. Transições sobrepostas somam por superposição.
4. **Caminhada física:** velocidade constante seguida de frenagem em S (v = v₀·(1 − smoothstep)). A fase da perna vem da distância percorrida (0,55 m por passo). A amplitude das pernas, o balanço do corpo e a inclinação para a frente acompanham a velocidade. Os braços balançam em oposição às pernas.
5. **Pulo com os 12 princípios da animação:**
   - preparação: agacha 14%;
   - voo: arco parabólico, horizontal quase constante, estica até 13% conforme a velocidade vertical, leve giro no ar;
   - pouso: amassa 15% e volta com mola.
   O Tito também amassa com o peso dela, e a Nina gira junto com o balanço dele em torno da base.
6. **Oscilações com envelope** (aceno, tremedeira, comemoração): entram e saem com rampa senoidal. A tremedeira mistura seno com ruído para não parecer máquina.
7. **Pop com mola** em balão, lâmpada, título e legendas (ζ 0,4–0,5). A saída é amortecida e rápida.
8. **Piscada com pálpebra:** fecha em 50 ms, segura 30 ms e abre em 90 ms, com intervalo irregular por personagem.
9. **Olhar com mola rápida** (5 Hz, ζ 0,75–0,8): as pupilas chegam antes do corpo, o que dá antecipação.
10. **Pipa e rabiola:** vento com ruído; cada pedaço da rabiola repete o movimento do anterior com 90 ms de atraso (ação sobreposta). A pegada segue um arco até a mão.
11. **Confete balístico:** explosão para cima, gravidade de 6 m/s² e arrasto linear (solução analítica), com rodopio e balanço lateral.
12. **60 fps com motion blur:** 4 subframes por frame e obturador de 180°.

## Resultado medido
| Métrica | Antes | Depois |
|---|---|---|
| Paradas da câmera | 5 | 1 (pausa intencional na revelação da pipa) |
| Aceleração de pico da câmera | 4,88 m/s² | 1,68 m/s² |
| Maior salto do braço em 1/30 s | 2,62 rad | 0,81 rad (pico da mola) |
| Desaceleração máxima da Nina | 60,8 m/s² | 2,0 m/s² |
