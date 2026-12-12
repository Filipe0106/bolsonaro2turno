# Análise dos 7 vídeos de referência × nosso vídeo

Medição automática quadro a quadro (30 fps) + revisão visual a 4–15 fps.
Ferramentas: detecção de corte, nitidez (para achar transições com desfoque), estimativa de zoom/pan da câmera por pontos rastreados, e "animação interna" (o quanto a imagem se mexe depois de descontar o movimento da câmera).

## Números

| Métrica | Nosso (antes) | Média das refs | Mais rápidas (r3, r4, r5) |
|---|---|---|---|
| Duração | 86,7 s | 138 s | 125–153 s |
| Cortes a cada 10 s | 11,6 | 8,9 | 9,7–12,9 |
| Duração mediana do plano | 0,72 s | 1,1 s | 0,4–1,07 s |
| Planos com mais de 2 s | 4% | 17% | 1–8% |
| Transições com desfoque a cada 10 s | 3,5 (zoom/chicote) | 2,4 | 3,5–6,4 (desfoque de foco) |
| Câmera em movimento | 100% | 98% | 91–100% |
| Zoom mediano por segundo | 6,9% | 5,8% | 3,7–7,9% |
| Pan mediano por segundo | 16% da tela | 12% | 6–22% |
| **Animação interna (bonecos e objetos)** | **6,9** | **8,9** | **7,4–12** |
| Tela parada | 0% | 0% | 0% |
| Efeitos sonoros a cada 10 s | 9,7 | 7,4 | 2,3–8,5 |
| Loudness | −14 LUFS | −14 LUFS | — |
| Legenda na tela | não (antes) | **sim, em todos** | sim |

## O que isso mostra

1. **Não é o número de cortes.** Nosso vídeo já cortava mais que a média. Dois dos virais (r1, r2) têm planos longos (43% e 35% acima de 2 s) e mesmo assim performaram.
2. **O que muda é a ATUAÇÃO dentro do plano** (animação interna 29% maior nas refs):
   - O boneco troca de expressão a cada 0,5–0,8 s, junto com a emoção da frase (sem graça → vergonha → mãos no rosto → conformado).
   - O corpo acompanha: a pose dos braços muda a cada troca de expressão (mão no rosto, coçar a cabeça, apontar, ombros pra cima).
   - O rosto muda de cor (vermelho de vergonha/raiva), aparece gota de suor, olho fechado de vergonha.
3. **Onomatopeia em balão de quadrinho** ("PRRRT!", "BIP!", "TIC", "TAC") no exato quadro do som, com pop e tremida.
4. **Etiquetas que sobem e somem** ("+R$1", "-R$10", barras de %) — o valor "vive" na tela, como placar de jogo.
5. **Transição de desfoque de foco** (a imagem desfoca ~0,15 s e a cena nova entra focando), em vez de chicote lateral.
6. **Planos de detalhe** (o celular no bolso, o sensor, a tomada) para cada objeto citado — já usamos isso.
7. **Legenda sempre na tela** (1–3 palavras, branca com contorno, no meio-baixo da tela) em todos os 7.
8. **Figurantes reagem** (tampam o nariz, apontam) — a cena inteira atua, não só o protagonista.

## Resultado medido na versão nova (v5)

| Métrica | Antes | Depois | Média das refs |
|---|---|---|---|
| Animação interna | 6,9 | **8,3** | 8,9 |
| Cortes a cada 10 s | 11,6 | 10,4 | 8,9 |
| Transições com desfoque a cada 10 s | 3,5 | 2,7 | 2,4 |

## O que foi aplicado no nosso (sem mexer em história, roteiro, voz, cenas ou personagens)

- Léo com mais trocas de expressão por plano, ligadas às palavras (ex.: "Eu sou o Léo" feliz → orgulhoso → surpreso no "olha").
- Braços que mudam de pose com antecipação e overshoot (antes pulavam de uma pose para a outra).
- Pulinho com amassadinho na aterrissagem nas palavras fortes (Léo, bolso, afeta, justo, comenta…).
- Rosto corado/vermelho nas emoções fortes e suor automático quando ele fica preocupado ou nervoso.
- Cabeça balançando com a fala e uma leve inclinação contínua.
- 10 onomatopeias de quadrinho no quadro dos efeitos sonoros: CRASH!, CLINK!, PÁ!, POP!, CLANC!, TEC!, TUM!, PLOC!.
- Contadores vivos: "+1" pulando sobre a multidão enquanto o número sobe (53 mil e 1 milhão), "-R$" saindo da carteira e do cofre.
- Transições chicote trocadas por desfoque de foco (padrão das referências).
- Legenda na tela mantida.
