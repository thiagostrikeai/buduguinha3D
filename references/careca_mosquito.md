# O careca e o mosquito: receitas que o Thiago aprovou (27/12/2026)

Vídeo modelo: `careca_mosquito/` (50 s, 39 planos). Som em `careca_mosquito/som.py`, capa em `careca_mosquito_capa/`.

## Abertura que prende (0 a 3 s)
A primeira versão começava com um drone lento e ele achou "pouco chamativo". O que funcionou:
- **Tomada só, rápida:** algo absurdo já acontecendo no quadro 1 (robôs gigantes trocando soco; o primeiro soco em 0,33 s), alguém passa raspando na câmera (1 s), mergulho até a rua (2 s) e freada seca no rosto do personagem, na palavra certa da narração (3,15 s).
- O caos em volta contrasta com a calma dele. Continue a piada: o robô aterrissa atrás e ele nem pisca.
- Câmera por pontos com spline (`cam0` na cena), lente de 66 para 34 graus na freada, tomba até 0,26 rad no meio.

## Golpe em cinco tempos
Golpe de poucos quadros "não ficou claro". Use sempre:
1. **Carga, 1,5 s:** o membro sobe devagar, o corpo torce para trás, luz cai pela metade, pedrinhas são sugadas, segura 0,3 s tremendo.
2. **Golpe, 0,65 s:** outra câmera, de lado, corpo inteiro. 0,15 s parado, 0,12 s de braço, 3 quadros de preto e branco no contato (`tinta`), depois segura.
3. **Demora, 0,7 s:** silêncio total, nada acontece.
4. **Destruição em sequência:** cada prédio estoura na sua vez, cada vez mais rápido (`frente(q) = 9 + 130q + 620q²`), com som em cada um.
5. **Vista de cima, alinhada com o golpe**, para mostrar o tamanho.
Confira o contato de perto: a mão tem que chegar na frente do corpo, e nada pode tampar a câmera.

## Silêncios
Curtos: encarada 1,6 s, depois do golpe 0,7 s, antes do edit 2,6 s. Cinco segundos ele achou longo.

## Troca de foco
Receita em `cinema_musica.md`, seção 3.

## Peças novas
- `motor_hd/cidade.js`: calçadão no pôr do sol, prédios até o horizonte. `S.quadro(T, { furo: { r, y, z, abre, dente, alto, ate }, ceu: 0..1, dia: 0..1, espaco: 1, varal, luz, hemi })`. `furo` = túnel que atravessa tudo; `ate` = até onde ele já chegou; `alto` menor que 1 abre para cima e leva os telhados; `ceu` = céu rachado ao meio com azul. `S.globo(k, T)` = planeta com nuvens abrindo. `S.fumaca`, `S.pedras`, `S.mat`. `criaMosquito(C)`.
- `motor_hd/robo.js`: `criaRobo(C, { caixa: H.R.caixa, mat: S.mat, cor, cor2, cor3, luz, chifre })`, robô gigante com pose.
- `motor_hd/tiozao.js`: o careca e a sacola do pão.
- `motor/visual.js`: o plano pode devolver `desfoco` (força só daquele plano). A distância do foco agora está certa.
- `"legendaPergunta": true` no projeto mantém o "?" na legenda.

## Som
Tremor somado com desfoque de movimento vira fantasma: em plano aberto com `sub` alto, tremor até 0,15.
Efeitos abaixam sozinhos quando alguém fala. Corte seco para o espaço: zera tudo e deixa só um grave. Não use `loudnorm`, que achata os silêncios.

## Gravação final
`node scripts/grava.mjs <pasta> --camadas <saida> --subs subs.json` em dois processos: 4 posições por quadro nas partes rápidas, 1 nas calmas. Se cair, rode de novo que ele continua.
