# Estilo quadrinho pintado (gibi)
Estudo dos 15 primeiros segundos do trailer 2 de "Através do Aranhaverso" que o Thiago mandou (27/12/2026). Copiamos a linguagem visual, nunca personagem, logo ou cena do filme.
Modelo pronto: `estilo_gibi/` (11,75 s: andar + luta). Código: `motor/gibi.js`.

## O que a medição mostrou (vídeo a 24 quadros por segundo)
| Recurso | No trailer | No motor |
|---|---|---|
| Pose "em dois" | a pose muda a cada 2 quadros (12 por segundo) e a câmera anda nos 24 | `const q = emDois(T)`: pose usa `q`, câmera usa `T` |
| Quadro parado | salto aos 12,5 s: 12 quadros (0,5 s) chapados, estrela atrás, a pose quase não anda | `tempoGolpe(q, tc, { quadros: 15 })` + `C.gibi({ pop, estrela })` |
| Troca de cor atrás | 5 a 6 quadros por fundo; a personagem continua igual | `pop` trocando a cada 5 quadros, `troca: 0.45` |
| Boneco pisca de cor | 2 quadros | `pop` por 1 pose, `troca: 0.8 a 1` |
| Fora de foco | não borra: separa rosa e ciano | automático, cresce com a distância do foco |
| Textura | fundo de tinta, pontos de impressão, hachura na sombra | automático |
| Contorno | traço falhado que treme a cada pose, com sobra rosa/ciano | automático em `quem` |
| Velocidade | a tinta estica em riscos com ponta dura | `C.gibi({ risco: [V, 0..1] })` |
| Sem borrão de movimento | rastro desenhado | `cine.sub: 1` e a função `rastro` de `estilo_gibi/cena.js` |

## Ligar
`projeto.json`: `"gibi": {}`, `"fps": 24`, `"cine": { "sub": 1 }`, `"visual": { "desfoco": 0 }` (copie o de `estilo_gibi/`). Precisa de `tinta`. Em TODO plano: `C.gibi({ quem: [bonecos] })`, senão eles viram fundo.
Cores em `"gibi"`: `sombra, meio, luz, longe, ceuAlto, ceu, ceuBaixo, fileteA, fileteB`. Paletas do `pop`: verde, mostarda, laranja, noite, rosa.

## Movimento
- Todos os tempos na grade de 1/12 s (`g(n) = n / 12`), senão o contato cai entre duas poses.
- Andar: `anima.passo` a 1,5 ciclo por segundo = 8 poses por ciclo.
- Antecipação longa (4 poses paradas) e golpe em 1 pose. Pose bem mais aberta que o normal.
- Câmera correndo junto do boneco: a posição dele usa `T` e só a pose usa `q`. Se a posição usar `q`, ele treme.
- Soco: câmera de lado e braços de quem apanha para fora, para o punho aparecer.

## Erros que já aconteceram
- `risco` em plano de andar suja tudo: só em golpe, arrancada e voo.
- `I.pedras` depois da explosão passa na frente da câmera; em quadro `pop` elas viram buraco no boneco.
- `pop` toda hora cansa. Trocas rápidas de cor podem incomodar quem é sensível a luz piscando: no máximo 3 por segundo em vídeo publicado.
