# A pipa presa: personagens 2D num cenário 3D

Cena curta (12 s, 720×1280, 30 fps) com **personagens 2D originais** desenhados em vetor e animados dentro de um **cenário 3D** (three.js).

- `a_pipa_presa.mp4`: vídeo final
- `personagens.js`: Nina, Tito e Dona Lurdes (corpo, rosto, expressões) + pipa, lâmpada e balão de fala
- `cena.js`: rua 3D (casas, telhados, poste, fios, árvores, nuvens, luz com sombra, material toon com contorno), câmera, linha do tempo e legendas
- `index.html`: abre a cena animada no navegador
- `render.js`: renderiza frame a frame e gera o MP4

## Personagens
| | Visual | Papel |
|---|---|---|
| **Nina** | black power com tiara amarela, blusa roxa com estrela, tênis vermelho | tem a ideia e sobe nos ombros do Tito |
| **Tito** | boné vermelho para trás, camisa verde-água nº 7, sardas, dente separado | dono da pipa presa no fio |
| **Dona Lurdes** | coque branco, óculos vermelhos, vestido laranja florido, regador | vizinha que rega as plantas e comemora |

Os personagens são "recortes de papel" em pé na cena 3D: sempre virados para a câmera, com sombra no chão e oclusão real com o cenário. Cada frame redesenha o rosto: piscar, boca falando, direção do olhar, sobrancelhas e troca de expressão.

## Rodar
```bash
npm install            # three.js
node render.js a_pipa_presa.mp4   # precisa do Playwright + Chromium e do ffmpeg
```
