# Catálogo de expressões e do movimento das expressões

Sequências quadro a quadro (1 a cada 2 frames = 15 amostras/s, numeradas) em `expressoes/sequencias/`:
- `v1_ideia.jpg` — V1 30,3–31,9 s: Biel de dúvida → ideia (lâmpada)
- `v2_entendi.jpg` — V2 121,3–122,9 s: Biel boquiaberto ("entendi")
- `v3_raiva.jpg` — V3 83,9–85,5 s: Biel vermelho de raiva → se acalma
- `v2_mae_sorri.jpg` — V2 110,5–112,1 s: mãe olha o bolo e as bexigas

## Como as expressões se movem (técnica)
| Observação | Evidência | Como reproduzir |
|---|---|---|
| **Troca de expressão é instantânea** (pose-swap em 1 frame, sem interpolação de traço) | `v1_ideia` amostra 6→7: boca triste vira sorriso aberto, olhos viram para cima e a lâmpada aparece no mesmo frame | Biblioteca de bocas/olhos/sobrancelhas trocadas por chave |
| **Elemento "pop" acompanha a troca** | lâmpada surge com raios e leve escala (overshoot) | escala 0→110→100% em ~4 frames |
| **Lip-sync por troca de boca** a cada 2–4 frames | `v3_raiva` 0–11: alterna boca com dentes cerrados / aberta / fechada | 4–6 formas de boca (fechada, O, dentes, aberta, sorriso) |
| **Idle "respiração"**: corpo sobe/desce 1–3 px e braços balançam em loop | todas as sequências mostram micro-deslocamento sem mudar o rosto | wiggle/seno lento (~1 ciclo/s) no tronco |
| **Olhar dirigido**: as pupilas se deslocam dentro do olho para indicar atenção | `v2_mae_sorri` 0→16: pupilas vão de baixo-esquerda (bolo) para cima (bexigas) | mover só pupilas, 3–6 frames |
| **Piscar** curto (2–4 frames) | `v3_raiva` amostra 5: um olho fecha | piscadas a cada 2–4 s |
| **Mudança de cor do rosto** (raiva = vermelho) com dissolve de ~6–8 frames | `v3_raiva` 12→14: rosto vermelho volta ao marrom | camada de cor sobre a pele com opacidade animada |
| **Gesto de "pensar"**: mão ao queixo entra depois que o rosto se acalma | `v3_raiva` 22–23 | braço em pose-swap |
| **Push-in de câmera** sutil durante a fala | `v2_entendi`: personagem cresce poucos % ao longo do plano | zoom lento 100→105% |

## Dicionário de expressões (presentes nos 3 vídeos)
| Expressão | Olhos | Sobrancelhas | Boca | Extras | Exemplos |
|---|---|---|---|---|---|
| Neutro/contente | redondos, pupila central | arco suave | sorriso fechado curto | — | V2 P29, V3 P42 |
| Alegria / gargalhada | fechados em arco (^ ^) | erguidas | aberta grande, língua vermelha | braços para cima, confete | V1 P15, P47; V2 P3b |
| Euforia / ideia | arregalados olhando para cima | erguidas | aberta com dentes | lâmpada amarela, brilhos ✦ | V1 P11 |
| Preocupação | olhando para baixo/lado | inclinadas para cima no centro | curva para baixo | ombros encolhidos | V1 P1, V2 P6 |
| Surpresa / choque | muito abertos, pupilas pequenas | altas | **"O"** vermelho | mãos na cabeça, "!" | V2 P14, P48; V1 P24 |
| Medo / pânico | abertos, tremendo | altas | aberta | linhas de tremor, suor | V1 P25, P27 |
| Raiva | normais/estreitos | **V** grossas | dentes cerrados | rosto vermelho (V3), linhas de tensão, puxa o cabelo | V1 P21; V3 P5, P44, P69 |
| Deboche | semicerrados, olhar de lado | uma levantada | sorriso de canto | — | V3 Juca; V1 fiscal |
| Desconfiança / plano | olhar lateral | franzidas | reta/de lado | mão no queixo, coça a cabeça | V1 P32; V3 P45–47 |
| Cansaço / exaustão | semicerrados, olheiras | caídas | aberta ofegante | gotas de suor, bateria 1% | V2 P9, P42–43; V1 P29 |
| Sono | fechados | — | pequena | "zzz", deitado | V1 P49; V2 P27 |
| Desmaio ("apagou") | fechados ou em X | — | aberta | corpo no chão, tela preta | V2 P1, P24–25 |
| Tristeza / choro | olhando para cima | inclinadas | tremida | lágrima azul escorrendo | V3 P49, P52, P76 |
| Ternura | sorriso nos olhos | suaves | sorriso fechado | corações rosa | V2 P44–46 |
| Mudo/zerado (V3) | normais | — | **fita bege em X** | contador cinza "0" | V3 P6–7, P39, P72 |
| Constrangido | olhando para baixo | inclinadas | sorriso amarelo | mão atrás da cabeça, blush forte | V3 P24, P78 |

## Arcos de expressão típicos (por plano)
- **Problema → ideia**: preocupado → olhar lateral → lâmpada + euforia (V1 P11, V3 P8–9).
- **Escalada de raiva**: neutro → vermelho gritando → zerado/fita (V3 P37, P79–80).
- **Revelação emocional**: surpresa "O" segurada 0,5–1 s em close (V2 P48) → flashback.
- **Vilão derrotado**: confiante → vermelho e suado → mãos na cabeça (V3 P57–73; V1 P41–43).
