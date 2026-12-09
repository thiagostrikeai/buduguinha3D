# Rostos (pack ALTIWYRE, 427 desenhos do pacote)

O rosto é pintado numa casca colada na frente da cabeça (como a `RostoPlaca` do Roblox), montado em camadas: olhos, sobrancelhas, boca e extra. Sozinho ele pisca (~2,6 s), muda o olhar e mexe a boca quando `fala` está ligado. É o mesmo código do `RostoVivo`, então as fichas do Roblox valem aqui.

**Prontos:** feliz, rindo, neutro, falando, susto, nervoso, triste, bravo, gritando, esperto, orgulhoso, desconfiado, maligno, curioso, tedio, dormindo.
**Meme:** `{ m: 1 a 140 }` troca o rosto inteiro (não pisca nem fala). Folhas para escolher: `assets/rostos/folhas/_misc.jpg`, `_p1.jpg`, `_p2.jpg`.
**Montado:** `{ o: olho 1-9, s: sobrancelha 0-6, b: "MS4", d: "frente|cima|baixo|esq|dir|auto", x: olho fechado 1-3, p: false (não pisca) }`. Bocas: `MP1..MP40` (abertas) e `MS1..MS44` (fechadas) — veja `assets/rostos/folhas/_bocas.jpg`, olhos em `_olhos.jpg`.

## Direção
- Rosto muda na palavra, não no corte. Um plano de reação pode ter dois rostos.
- Cada personagem tem cara-padrão e uma evolução (vilão: metido → desconfiado → bravo → maligno).
- Susto e grito perdem a graça repetidos; guarde para as viradas. Meme é tempero.
- Entre dois memes seguidos, o fim de um igual ao início do outro.
- Boca só mexe em quem fala na história; o narrador não.

## Processo com o Thiago
1. Monte uma folha com a ideia de rostos (tempo, personagem, rosto) e mostre: `grava.mjs <pasta> --folha t1,t2,...`.
2. Só aplique com o OK. Ele pode pedir "no 34,2 o Zeca com o meme 57": mude a linha do plano.
3. O autor do pack aceita uso pessoal e não gosta de uso para lucro: avise se o canal for monetizado.
