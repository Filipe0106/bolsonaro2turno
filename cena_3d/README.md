# A pipa presa: personagens 2D num cenário 3D

Cena curta (12 s, 720×1280) com **personagens 2D originais** desenhados em vetor e animados dentro de um **cenário 3D** (three.js).

| Versão | Arquivo | O que mudou |
|---|---|---|
| v1 | `a_pipa_presa.mp4` | primeira cena, 30 fps |
| v2 | `a_pipa_presa_v2.mp4` | movimento suave: curvas C2, molas, física, 60 fps com motion blur (`analise/MOVIMENTO.md`) |
| **v3** | **`a_pipa_presa_v3.mp4`** | **fiel à biblioteca**: planos com corte, push-in, whip-pan e íris; expressões por troca de pose; traço, cores e texturas medidos nos vídeos de referência (`analise/FIDELIDADE.md`) |

## Arquivos
- `personagens.js`: Nina, Tito e Dona Lurdes (rig de recorte, dicionário de expressões, cel-shading de 1 tom) + pipa, lâmpada com brilhos, balão de fala, gota de suor, linhas de tremor
- `cena.js`: rua 3D, texturas, pós-processamento (contorno grosso, desfoque de fundo, papel e grão), lista de planos, linha do tempo, legendas karaokê e títulos
- `movimento.js`: motor de movimento (splines, molas, envelopes) + tempos medidos na biblioteca (piscada, pop, lip-sync, troca de olhar)
- `index.html`: abre a cena no navegador (`?t=8.3` mostra um quadro)
- `render.js`: renderiza frame a frame e gera o MP4

## Personagens
| | Visual | Cor-assinatura | Papel |
|---|---|---|---|
| **Nina** | black power texturizado com tiara amarela, blusa roxa com estrela, tênis vermelho | roxo | tem a ideia e sobe nos ombros do Tito |
| **Tito** | boné vermelho para trás, camisa verde-água nº 7, sardas, dente separado | verde-água | dono da pipa presa no fio |
| **Dona Lurdes** | coque branco, óculos vermelhos, vestido laranja florido, regador | laranja | vizinha que rega as plantas e comemora |

Os personagens são recortes 2D em pé na cena 3D: sempre virados para a câmera, com sombra de contato e oclusão real com o cenário.

## Rodar
```bash
npm install            # three.js e a fonte Poppins
node render.js a_pipa_presa_v3.mp4   # precisa do Playwright + Chromium e do ffmpeg
```
