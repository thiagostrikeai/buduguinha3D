# Estilo "Buduguinha e Spider-Man" (quadrinho pintado, `gibi`)
Estudo dos 15 primeiros segundos do trailer 2 de "Através do Aranhaverso" que o Thiago mandou (27/12/2026). Copiamos a linguagem visual, nunca personagem, logo ou cena do filme.
Modelo pronto: `estilo_gibi/` (11,75 s: andar + luta). Código: `motor/gibi.js`.

## Dois modos (o mais importante)
Recorte de 16,5 s que o Thiago mandou em 27/12/2026: **na maioria das cenas não há ação, e a imagem é outra.** Traço preto, ponto grande e cor trocando são só para o golpe.

| | Modo calmo (padrão) | Modo ação |
|---|---|---|
| Quando | conversa, andar, olhar, reação | golpe, poder, voo, arrancada |
| Boneco | liso, volume suave, um lado na sombra, **sem contorno preto**, pontinho miúdo só na luz | traço preto falhado, degraus, hachura, filete rosa/ciano |
| Fundo | lavado, mais claro que o boneco, prédios em camadas na névoa, luzes com a cor separada | pintura forte, riscos, paleta chapada |
| Cor | tudo numa família só (pêssego, rosa, lilás) + uma cor viva no boneco | neon |
| Câmera | quase parada, aproximação mínima | corre, inclina, treme |
| Plano | média de 1,6 s; em conversa, de 1 a 4 s | 0,5 a 1,5 s |

**Troca sozinho:** `pop`, `risco` e `estala` passam o plano para ação; sem eles, é calmo. Forçar: `C.gibi({ calma: 0..1 })`. No modo `mescla` o padrão é ação.
Modelo: `teste_calma/` (conversa de 9,5 s que vira ação no fim).

### Receita da cena calma
- **Boneco mais escuro que o fundo.** Luz de lado: `principal: [68, 30], forcaPreenche: 0.22, ambiente: 0.42`.
- **Alguém na frente, fora de foco,** na beira do quadro (ombro de quem escuta). Ele NÃO entra em `quem`: assim vira mancha macia de cor.
- **Fundo com camadas:** gente parada longe, varal de luz e a cidade (`CID` em `teste_calma/cena.js`), nos dois lados da rua. Céu vazio atrás do boneco fica pobre.
- **Atuação:** uma pose nova só quando a fala pede, com `'mola'` de 0,3 s, e segura. Cabeça inclinada + olho desviando + uma mão. Não balance o corpo sem motivo.
- **Uma pausa de graça:** plano de lado em que ninguém se mexe por 1 s.
- Névoa por clima, em `"gibi"`: `"nevoa": [escuro, meio, claro]`. Fim de tarde (padrão) `#7d5c84 #cf9c98 #f3d3b4`; escola de manhã, tons de `#4e3b42 #c3a375 #fbe2aa`; trem no fim do dia, `#4b364c #c290a2 #ebdad9`.
- Som: rua baixinha e roupa mexendo. Sem whoosh em corte de conversa.
- Braço cruzado não funciona neste boneco (braço curto). Use mão na cintura (`CRUZ`) ou mão na nuca (`RightShoulder: [120, 0, 60]`, cotovelo 116), com `motor_hd/junta.js`.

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

## Misturar com outro visual (assinatura nas lutas)
`projeto.json`: `"gibi": { "mescla": true }`. O vídeo sai igual ao normal, e o estilo só entra nos quadros em que o plano chama:
```js
if (T >= tc && T < tc + 0.48) { I.quadro(); E.quadro(); S.poder(V(3, 6, 4), 0.35, '#ffe0b0'); C.cinema({ onda: null, sol: null, corre: null });
  C.gibi({ liga: 1, pop: T < tc + 0.067 ? 'rosa' : 'verde', troca: 1, estrela: [contato, 6], quem: [H, A] }); }
```
- Isso vem DEPOIS de desenhar o plano: apaga pedra, faísca, clarão e ar dobrado, que abrem buraco no boneco no quadro chapado.
- Entra no contato exato e sai quando o outro voa. A 1ª pose em uma cor, o resto em outra.
- Tire esses quadros do `cine.rapido` (borrão de movimento), senão as cores se misturam.
- Duração: golpe principal 12 a 15 quadros; batida ou chegada do poder 2 a 5. No máximo 5 entradas por vídeo.
- `liga: 1` sem `pop` dá o quadrinho pintado normal: use para a luta inteira.
- Modelo: `teste_luta_mescla/`.

## Movimento
- Todos os tempos na grade de 1/12 s (`g(n) = n / 12`), senão o contato cai entre duas poses.
- Andar: `anima.passo` a 1,5 ciclo por segundo = 8 poses por ciclo.
- Antecipação longa (4 poses paradas) e golpe em 1 pose. Pose bem mais aberta que o normal.
- Câmera correndo junto do boneco: a posição dele usa `T` e só a pose usa `q`. Se a posição usar `q`, ele treme.
- Soco: câmera de lado e braços de quem apanha para fora, para o punho aparecer.

## Erros que já aconteceram
- Traço preto e ponto grande em cena de conversa: pesado e longe da referência. Deixe o modo calmo agir.
- `risco` em plano de andar suja tudo: só em golpe, arrancada e voo.
- `I.pedras` depois da explosão passa na frente da câmera; em quadro `pop` elas viram buraco no boneco.
- `pop` toda hora cansa. Trocas rápidas de cor podem incomodar quem é sensível a luz piscando: no máximo 3 por segundo em vídeo publicado.

## Passar um vídeo pronto para este estilo (testado em `careca_mosquito_gibi/`, 28/12/2026)
- A pasta nova só tem `projeto.json` (com `"gibi": { "limpo": 1.3 }`, 24 quadros), voz e tempos, e um `cena.js` de uma linha que reaproveita a cena original. A cena liga o estilo com `C.projeto.gibi`; sem ele, sai igual ao original.
- `roda()` em `careca_mosquito/cena.js`: câmera no tempo cheio e pose a 12 por segundo, sem mexer nos planos. Câmera grudada em algo que anda (gota, passo) fica toda no tempo cheio.
- Luz quente escurece a pele e deixa a camisa laranja: use `limpo`.
- Céu abrindo, céu azul e globo somem debaixo do céu pintado: use `C.gibi({ ceuReal: true })` (ou `0` para o quadro inteiro).
- Não volte de ação para calmo no meio do mesmo plano: pisca. Mude no corte.
- **Troca de foco (pedido do Thiago):** nada de foco lavado do modo calmo, que muda a cor e parece sombra. Use a lente do vídeo normal: `C.gibi({ real: 1 })` + `foco` e `desfoco: 3` no plano, tudo no tempo cheio, passagem de 0,62 s. Vale para todo plano com alguém desfocado.
- **Destruição (prédio, céu, cidade):** `C.gibi({ real: [1, 0], ceuReal: true })`: fundo com cor e movimento do original, só os bonecos em tinta. Pedra a 12 poses por segundo fica dura.
- Vídeo com troca de foco: grave a 30 quadros, pose a 15 por segundo.
- Comentário `//` dentro de uma linha do shader apaga o resto da linha e a tela fica preta.
- Tempo na nuvem (vídeo de 50 s, 2 gravações juntas): a 24 quadros por segundo, 540p 14 min, 720p 24 min, 1080p cerca de 45 min; a 30 quadros, 720p 35 min e 1080p 1h (medido), mais uns 5 min para juntar.
