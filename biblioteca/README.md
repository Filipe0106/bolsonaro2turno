# Biblioteca visual: análise quadro a quadro dos 3 vídeos

Biblioteca de referência extraída de três animações 2D verticais do mesmo universo (protagonista **Biel**, cidade com uma "regra absurda" e um prefeito antagonista).

| ID | Vídeo | Duração | Frames | Planos |
|---|---|---|---|---|
| V1 | **Cada passo é cobrado** (Taxa do Chão) | 133 s | 3.989 | 53 |
| V2 | **A bateria da cidade** (o bolo da mãe) | 161 s | 4.820 | 59 |
| V3 | **100 palavras por dia** (o contador) | 141 s | 4.229 | 80 |

## Estrutura
```
biblioteca/
├── README.md                  ← este índice
├── personagens/
│   ├── CATALOGO.md            ← todos os personagens: visual, cores, papel, variações
│   ├── folha_personagens.jpg  ← visão geral
│   └── referencias/           ← 42 frames de referência
├── expressoes/
│   ├── CATALOGO.md            ← dicionário de expressões + como elas se movem
│   └── sequencias/            ← tiras quadro a quadro de close-ups
├── ambientes/
│   ├── CATALOGO.md            ← cenários externos, internos e gráficos
│   ├── folha_ambientes.jpg
│   └── referencias/           ← 41 frames de referência
├── elementos/CATALOGO.md      ← indicadores, textos, placas, celular, objetos, efeitos
├── estilo/ESTILO.md           ← paleta, traço, câmera, movimento, transições, ritmo
├── videos/<ID>/
│   ├── PLANOS.md              ← roteiro de planos: cena, personagens, ação, expressão,
│   │                             ambiente, elementos + movimento, luz e paleta medidos
│   ├── descricao_planos.json  ← descrição de cada plano (dados)
│   ├── planos.json            ← métricas por plano + paleta + quadros-chave
│   ├── frames.csv             ← métricas de TODOS os frames
│   └── keyframes/             ← início/meio/fim de cada plano
└── ferramentas/               ← scripts para refazer a análise em novos vídeos
```

## Método
1. **Automático, em 100% dos frames** (`ferramentas/analisar_frames.py`, OpenCV): brilho, saturação, matiz média, contraste, diferença para o frame anterior, fluxo óptico (intensidade e direção do movimento) e distância de histograma. Os cortes de plano são detectados por salto de histograma ou pico isolado de diferença de pixels; por plano calcula paleta dominante (k-means), nível e direção do movimento, e salva quadros-chave.
2. **Revisão visual**: os quadros-chave de início, meio e fim de todos os 192 planos foram analisados um a um para descrever personagens, ações, expressões, ambientes e elementos.
3. **Movimento das expressões**: close-ups extraídos em sequência densa (1 a cada 2 frames) para identificar a técnica de animação facial (`expressoes/sequencias/`).
4. **Cores dos personagens** medidas por k-means em recortes dos frames de referência.

### Colunas do `frames.csv`
| coluna | significado |
|---|---|
| `frame`, `tempo_s` | índice e tempo |
| `brilho`, `saturacao`, `contraste` | 0–1 |
| `matiz_media_graus` | matiz médio ponderado pela saturação (0–360°) |
| `diferenca_frame` | diferença média de pixels para o frame anterior (0–255) |
| `fluxo_magnitude`, `fluxo_dx`, `fluxo_dy`, `direcao_movimento` | fluxo óptico Farnebäck (px/frame em 144 px de largura) |
| `dist_histograma` | distância Bhattacharyya HSV para o frame anterior (cortes > 0,45) |

## Limitações
- A narração não foi transcrita (o acesso ao modelo de transcrição foi bloqueado na rede). O texto vem das legendas gravadas no vídeo, que aparecem nos quadros-chave.
- Todos os frames passaram pela medição automática. A descrição escrita parte de 3 quadros por plano mais as sequências densas; micro-variações entre esses quadros estão nas métricas, não no texto.
- A detecção de planos também marca mudanças fortes de luz e transições como cortes. Por isso algumas descrições cobrem um intervalo de planos (ex.: "28-31").

## Reutilizar em outro vídeo
```bash
pip install opencv-python-headless numpy pillow scikit-learn
python3 ferramentas/analisar_frames.py VIDEO.mp4 videos/V4_nome V4
python3 ferramentas/folha_contato.py videos/V4_nome/keyframes folha.jpg 6
# escreva videos/V4_nome/descricao_planos.json e então:
python3 ferramentas/gerar_planos_md.py videos/V4_nome
```
