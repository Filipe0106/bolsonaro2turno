# Versão 3: fidelidade à biblioteca

Cada item da versão 3 foi tirado de um arquivo da biblioteca (`biblioteca/`). Ao lado está o que foi feito na cena.

## Câmera e montagem (`estilo/ESTILO.md` §4–6)
| Regra da biblioteca | Como ficou na cena |
|---|---|
| Plano muda a cada ~2 s, corte seco | 8 planos de 1,0 a 2,2 s (média 1,5 s), com corte seco entre eles |
| Câmera quase sempre em movimento lento: push-in 100→105–110% ou pan lateral | Todo plano tem push-in de 4–10% ou pan. Exemplo: o plano 2 faz um pan da Dona Lurdes até a Nina |
| Personagens caminham no lugar enquanto o cenário corre | No plano 1 a câmera acompanha a Nina: ela fica parada no quadro e a rua passa |
| Close de detalhe para explicar a situação | Plano 5: close na pipa presa no fio, com tilt para cima |
| Whip-pan de 4–8 frames | Plano 5 → 6: giro rápido de 0,36 s com desfoque horizontal |
| Íris (círculo branco) de 6–12 frames | Abre no início e fecha no rosto da Nina no fim |
| Gancho 0–5 s com título | Título "A PIPA PRESA" de 0,3 a 2,1 s |
| Algo novo entra em quase todo plano | Balão, gota de suor, pipa, lâmpada, títulos e confete, cada um em um plano |

## Expressões (`expressoes/CATALOGO.md`)
| Regra | Como ficou |
|---|---|
| Troca de expressão instantânea (pose-swap em 1 frame) | Olhos, sobrancelhas e boca mudam por chave (`M.chave`) |
| O elemento "pop" acompanha a troca: escala 0→110→100% em ~4 frames | A lâmpada surge no mesmo quadro da cara de ideia (`M.pop`). Balão, legendas e títulos usam o mesmo pop |
| Lip-sync por troca de boca a cada 2–4 frames, com 5 formas | `M.labial`: fechada, O, dentes, aberta e sorriso, sem repetir a mesma forma em seguida |
| Olhar: só as pupilas se deslocam, em 3–6 frames | `M.troca` com 4 frames e sem overshoot |
| Piscada curta (2–4 frames) a cada 2–4 s | `M.piscada`: meio, fechado, meio (3 frames), com intervalo irregular por personagem |
| Idle de respiração: corpo sobe e desce 1–3 px, ~1 ciclo/s, braços balançam | Tronco ±2,5 px a 1 Hz e braços ±0,035 rad, com fase diferente para cada personagem |
| Gesto de "pensar": a mão vai ao queixo depois que o rosto se acalma | Nina, em 7,4–8,0 s: sobrancelha franzida, olhar de lado, boca "de lado" e mão no queixo, na frente do rosto |
| Arco "problema → ideia" | preocupada → pensa → IDEIA: olhos arregalados para cima, sobrancelhas altas, boca aberta com dentes, lâmpada e brilhos ✦ |
| Surpresa: olhos muito abertos, pupilas pequenas, boca "O" vermelha, segurada por 0,5–1 s | Tito, em 8,7–9,55 s: surpresa segurada por 0,85 s |
| Preocupação com ombros encolhidos | Tito com `shrug` (cabeça afunda e braços sobem) e gota de suor azul |
| Raiva/esforço: sobrancelhas em V e dentes cerrados, com linhas de tensão | Tito segurando a Nina: dentes cerrados, linhas de tremor e leve tremida |
| Alegria: olhos fechados em arco (^ ^), boca aberta com língua vermelha, braços para cima, confete | Comemoração final dos três personagens |
| Falas de outro personagem em vermelho | A legenda da fala do Tito ("Minha pipa... enroscou!") sai em vermelho |

## Traço e personagens (`personagens/CATALOGO.md`, `estilo/ESTILO.md` §3)
| Regra | Como ficou |
|---|---|
| Contorno escuro, uniforme e grosso `#241e2b` | Mesma cor nos personagens e no cenário 3D. No 3D o contorno é desenhado na tela a partir da profundidade e das normais, com largura constante |
| Cores chapadas, sombra de 1 tom, sem degradê | Cada peça do personagem recebe uma faixa de sombra no lado oposto à luz. O cenário usa material toon de 2 tons e sombra projetada de borda firme |
| Cabeça ≈ 1/3 da altura, olhos brancos grandes com pupila escura e brilho, blush oval, nariz pequeno | Mantido. A pupila ganhou o brilho branco no canto, como no Biel |
| Mãos simples de 4 dedos | Luva redonda com polegar e três risquinhos |
| Cabelo crespo com textura de pontinhos | O black power da Nina tem a textura de arquinhos |
| Rig de recorte: cabeça, tronco, braços e pernas como peças | A cabeça agora é uma peça própria, que inclina no pescoço |
| Uma cor-assinatura por personagem | Nina roxo, Tito verde-água, Dona Lurdes laranja |

## Cenário, cores e texturas (`ambientes/CATALOGO.md` "Rua do bairro", `estilo/ESTILO.md` §2)
| Regra | Como ficou |
|---|---|
| Céu `#9ecdea`, asfalto `#4a4d5e`, calçada `#cbc4ba`, telhado `#c17253` | Cores aplicadas diretamente, com textura de telha, de placas de calçada e granulado do asfalto |
| Fundos com saturação média-baixa (≈0,3) para os personagens saltarem | Paredes em tons pastel. A correção de cor final leva o vídeo às médias medidas (tabela abaixo) |
| Casas geminadas, portas amarelas e azuis, varandas com grade, caixas d'água azuis, muro de tijolo, poste de madeira com fios, árvores redondas | Todos presentes. Muro com tijolos desenhados, poste com veios de madeira, venezianas verdes `#417b6b` (V3) |
| Camada de casario pálido ao fundo | Plano desenhado à mão, desbotado pela perspectiva aérea |
| Nuvens brancas arredondadas sem contorno | Nuvens 2D chapadas |
| V3: papel, granulado, desfoque de profundidade nos fundos, vinheta | Textura de papel fixa, grão leve, desfoque só atrás do foco e vinheta escura |
| Sombra de contato: elipse cinza sob o personagem | Elipse chapada com borda curta |

## Textos (`elementos/CATALOGO.md`)
| Regra | Como ficou |
|---|---|
| Legenda karaokê: 1–3 palavras, troca a cada 0,3–0,6 s, branca, extra-bold, com contorno preto | Fonte Poppins Black, 17 legendas de 0,32 a 0,55 s, a 70% da altura |
| Palavra-chave em amarelo | "fio" |
| Títulos de impacto amarelos com contorno azul-marinho e leve inclinação | "IDEIA!", "PEGOU!", "TIME DA RUA!" |

Correção feita na biblioteca: o catálogo dizia que a legenda fica a 55–60% da altura. Medindo nas referências, ela fica a 69–72%. O valor foi corrigido no catálogo.

## Medição com a ferramenta da própria biblioteca
`python3 biblioteca/ferramentas/analisar_frames.py cena_3d/a_pipa_presa_v3.mp4 <saida> PIPA`

| Métrica | V1 | V2 | V3 | **A pipa presa v3** |
|---|---|---|---|---|
| Brilho médio | 0,70 | 0,66 | 0,66 | **0,69** |
| Saturação média | 0,31 | 0,31 | 0,32 | **0,30** |
| Duração média do plano | 2,5 s | 2,7 s | 1,8 s | **1,5 s** (1,0–2,2 s) |
| Movimento dos planos | 19 sutil · 31 moderado · 3 intenso | 33 sutil · 26 moderado | 15 sutil · 57 moderado · 8 intenso | **3 sutil · 4 moderado · 1 parado** |
| Direção do fluxo nos planos de rua | pan para a esquerda (predominante) | — | — | **← esquerda** nos 2 primeiros planos |

A ferramenta encontrou exatamente os 8 planos planejados, com cortes em 2,2 · 3,75 · 5,3 · 6,4 · 7,4 · 8,7 · 10,3 s. Antes da correção de cor final, o vídeo media brilho 0,72 e saturação 0,27. Depois, ficou dentro da faixa dos três vídeos de referência.

## O que continua diferente da biblioteca, de propósito
- **60 fps com motion blur**, em vez de 30 fps. Foi pedido antes para o movimento ficar suave. Os tempos da biblioteca, medidos em frames de 30 fps, foram convertidos para segundos.
- **Braços com mola curta (4 Hz)**, em vez de troca seca. O rosto troca de expressão seco, como na biblioteca, mas os braços fazem uma transição de ~0,1 s para não perder a suavidade pedida na versão 2.
- **Cenário 3D**, como pedido. Os vídeos de referência são 2D de camada única. O contorno na tela, o toon de 2 tons e a textura de papel aproximam o 3D desse acabamento.
- **Sem áudio e sem narração**, ao contrário dos vídeos de referência.
