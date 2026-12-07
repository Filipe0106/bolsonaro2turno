# Guia de estilo: cores, câmera, movimento, transições e ritmo

Números medidos automaticamente em **todos os 13.038 frames** (ver `videos/*/frames.csv` e `planos.json`).

## 1. Ficha técnica
| | V1 Taxa do Chão | V2 Bateria / Bolo | V3 100 Palavras |
|---|---|---|---|
| Arquivo original | 57a81261-1000375644.mp4 | 1fdb0609-1000375645.mp4 | 06aa8bdf-1000375646.mp4 |
| Formato | 576×1024 (9:16), 30 fps | 576×1024 (9:16), 30 fps | 1280×720 com rotação → 720×1280 (9:16), 30 fps |
| Duração / frames | 133,0 s / 3.989 | 160,7 s / 4.820 | 141,0 s / 4.229 |
| Planos detectados | 53 | 59 | 80 |
| Duração média do plano | 2,5 s (0,7–6,8 s) | 2,7 s (0,8–7,6 s) | 1,8 s (0,5–7,4 s) |
| Movimento dos planos | 19 sutil · 31 moderado · 3 intenso | 33 sutil · 26 moderado | 15 sutil · 57 moderado · 8 intenso |
| Brilho / saturação médios | 0,70 / 0,31 | 0,67 / 0,32 | 0,65 / 0,32 |
| Áudio | AAC 44,1 kHz estéreo, narração em 1ª pessoa | idem | idem |

Obs.: "planos" incluem cortes, mudanças fortes de luz (dia/noite) e entradas de transição; o número real de cenas narrativas está em `videos/*/descricao_planos.json`.

## 2. Paleta
### Paleta global (k-means sobre 1 frame a cada 15)
- **V1**: `#9ecdea` céu azul claro (22%) · `#4a4d5e` asfalto/contorno (14%) · `#cbc4ba` calçada (10%) · `#5e7b83` · `#eeeeec` branco · `#86523d` pele/madeira · `#c17253` telhado/pele · `#ecc86f` amarelo.
- **V2**: `#514e5a` cinza escuro · `#956049` pele/madeira · `#eccb83` parede amarela da sala · `#cbc4bd` · `#627988` azul do quarto · `#f0eadd` creme · `#cb825b` sofá laranja · `#9abbd3` céu.
- **V3**: `#d2cbbf` creme/papel · `#95493b` cortina vermelha · `#ebebe6` branco · `#4e434a` · `#c69254` madeira · `#35231e` contorno · `#7bb0d3` céu · `#417b6b` verde das venezianas.

### Cores de marca do universo
| Uso | Cor |
|---|---|
| Moletom do Biel / positivo / dinheiro | verde `#319858` |
| Títulos, lâmpada, logo B, carregando | amarelo `#ecc86f` / `#e5c439` |
| Negativo, multa, alerta, carimbo | vermelho `#d94b4b` aprox. / cortina `#9e3439` |
| Contornos | quase-preto arroxeado `#241e2b` |
| Céu | `#9ecdea` |
| Pele (variações) | `#935e45`, `#805043`, `#d8aa85` |

### Regras de cor
- Fundos com saturação média-baixa (≈0,3) para os personagens saltarem.
- Noite = mesmo cenário com sobreposição azul-arroxeada e brilho reduzido (V1 P22, V2 P50–51).
- Flashback/lembrança = moldura branca com rótulo "LEMBRANÇA" e tom levemente dessaturado (V2 P9).
- V3 aplica textura de papel/grão + vinheta escura nas bordas em todos os frames.

## 3. Traço e render
- Vetor 2D chapado, contorno escuro uniforme e grosso, sombras de 1 tom (cel-shading), sem gradientes nos personagens (V1/V2).
- V3: mesmo design com acabamento "papel" (granulado, sombras suaves, desfoque de profundidade nos fundos).
- Animação de recortes (rig): membros e cabeça como peças; poucas poses desenhadas, muito movimento de câmera.

## 4. Câmera e movimento
- **Câmera quase sempre em movimento lento**: push-in (zoom 100→105–110%) ou pan lateral. Direção predominante do fluxo óptico: V1 pan para a esquerda (16 planos), V3 deslocamento para baixo (20 planos – tilt/zoom), V2 mais estático (18 planos).
- **Personagens caminham no lugar** enquanto o cenário corre (rua passa de um lado ao outro).
- **Close de detalhe** (pé, mão segurando o fio, tela de celular) para explicar a regra.
- **Zoom-in em círculo** (iris) para foco num rosto ou objeto.
- Picos de movimento ("intenso") = whip-pans, quedas, chuvas de moedas, confete.
- Plano de "plateia de nucas" em primeiro plano (V3) para dar escala ao palco.

## 5. Transições
| Transição | Duração aprox. | Onde |
|---|---|---|
| Corte seco | 1 frame | maioria |
| Iris/círculo branco que abre ou fecha | 6–12 frames | V1 P3→4, P10, P32, P41, P43, P48; V2 P9, P50, P52–53, P56–57 |
| Whip-pan / deslize lateral (cena empurra a outra) | 4–8 frames | V1 P13, P24, P36, P53; V2 P42 |
| Desfoque (blur) de saída e entrada | 10–20 frames | V3 em quase todas as mudanças de lugar (P2, P3, P8, P10, P16, P26, P33, P40, P42, P48, P53, P75, P77) |
| Tela preta (blackout) | ~10 frames | V2 P25 ("E apaguei") |
| Mudança de luz no mesmo enquadramento | ~15 frames | V1 P28–31 (dia/noite) |

## 6. Ritmo narrativo (estrutura comum aos 3 vídeos)
1. **Gancho (0–5 s)**: regra absurda da cidade mostrada visualmente + título/indicador ("Nesta cidade…").
2. **Exemplos rápidos (5–30 s)**: 3–5 planos curtos de outros moradores sofrendo a regra.
3. **Problema pessoal do Biel**.
4. **Brecha / ideia** (lâmpada) → todo o bairro copia.
5. **Contra-ataque do poder** (prefeito, fiscal, assessor: taxa nova, multa, placa).
6. **Virada** em que o poder é pego pela própria regra.
7. **Comemoração coletiva** (confete, festa, "BIEL! BIEL!").
8. **Twist final/piada** nos últimos 5–10 s (taxa nova por ficar parado; Biel zera de novo com o Juca) ou **fecho emocional + CTA** (V2).
- Legenda muda a cada 0,3–0,6 s; plano muda a cada ~2 s; algo novo (texto, ícone, número) entra em praticamente todo plano.
