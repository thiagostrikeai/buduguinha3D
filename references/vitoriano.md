# Estilo 6: Vitoriano (anime em 3D, `vitoriano/`)
Nasceu com o "Chefe do Tutorial" (28 e 29/12/2026). O Thiago aprovou gráfico, câmera, cortes e condução: "um trabalho excelente". Personagens com proporção de anime, casacas, armas ornamentadas, salão de pedra com relógio, contorno de tinta e quadro colorido no golpe.
**Leia junto:** `direcao_vitoriana.md` (câmera e movimento). Motor próprio, separado do motor do Buduguinha: aqui os bonecos têm corpo, pano e cabelo com física.

## Primeira vez
```
cd vitoriano && npm install
node grava.mjs modelo.js modelo folha m.jpg 0.28 4,24,30,64,90,112     # filme novo: copie modelo.js
node grava.mjs resto.js tutorial folha t.jpg 0.28 743,2952,3100         # o filme aprovado
node grava.mjs modelo.js modelo filme saida.mkv 0 134                    # 1080x1920, 24 quadros por segundo
```

## Elenco pronto (`at('nome', q, pose, rosto, opções)`)
| Nome | Quem é | Arma |
|---|---|---|
| `caetano` | ruivo, casaca verde | lança do relógio |
| `aurora` | cabelo branco, vestido vinho | espada da rosa |
| `osvaldo` / `osvaldo:novo` | esqueleto de cartola, o chefe do tutorial | sabre enferrujado / novo |
| `valentim` | loiro, armadura de ouro | montante |
| `tome` | óculos, casaca azul | bengala |
| `guarda#0`, `guarda#1`... | tropa de elite (cópias com #) | alabarda |
| `duque`, `mago`, `conde` / `conde#f` | as três evoluções / asas fechadas | montante de brasa, cajado, foice |

Fichas em `vitoriano/fichas/` (fichas, storyboard e loop ficam só no GitHub, branch `estilo-vitoriano`). Personagem novo: acrescente em `elenco.js` (cores em `P`, peças em `v`, rosto em `rosto` ou `cav`) e faça a ficha com `ficha2.mjs`. **Pergunte ao Thiago se quer o elenco pronto, gente nova ou a turma dele em versão vitoriana** (a turma ainda não existe neste estilo: precisa de fichas e do OK dele). Só original: nada de personagem de jogo ou anime.

## Peças
- **Poses** `Q`: baixo, orgulho, guarda, alto, golpe, desce, abaixa, tomba, esquiva, sentado, tropeca, aponta, ri, pipoca, ombro, mao, passo, fala, marcha, magia, rei, escolhe, cai. Mais em `XP` (`abertura.js`) e `corre(q)`. Ajuste por cima: `e('baixo', { x, z, r, cab: [..] })`.
- **Corpo:** `q` quadril (x, y, z) · `inc` inclina · `pel`, `esp`, `cab` giram pelve, coluna e cabeça · `mR`, `mL` mãos · `arma` direção da arma · `pR`, `pL` pés · `gR`, `gL` giro do pé. `r` = para onde ele olha: 0 câmera, 90 direita, -90 esquerda, 180 costas.
- **Rostos** `EX`: normal, bravo, ri, riso, susto, fala, lado, fecha, terno, tedio, cima. Boca com a voz: `abre: voz(q)`. Piscar: `ab: pisca(q)`.
- **Luz** `luz('salao' | 'ouro' | 'alerta' | 'pb' ...)` (lista em `MOOD`, `sb.js`). `S.porta(0..1)` abre o portão.
- **Efeitos:** `rastro` (lâmina), `puf` (poeira), `estala` (faísca), `onda` (anel), `brilhos`, `halo`, `placa` (aviso de jogo), `cartaC` (cartas), `corvos`, `chamas`.
- **O plano devolve** `{ gibi: { pop, troca, estrela, quem }, risco: [ponto, força, 1] }`. Chicote: 3º argumento de `plano(t0, fn, [x, y])`.
- **Salão:** portão e sol em z negativo; relógio gigante e parede de riscos em z positivo; desenhos na parede da esquerda.

## Ordem que deu certo
1. Fichas → **OK** → storyboard em imagem (`sb.mjs`) e roteiro → **OK**.
2. Texto da voz por personagem, um bloco só cada. Ele manda um mp3 por voz.
3. Voz em `<pasta>/narracao.wav` e `legenda.json` (`[{ p: plano, w: palavra, a: início, b: fim, c: '#cor' }]`), depois `python3 boca.py <pasta>`. Modelos: `tutorial/costura.py`, `tutorial/legenda.py`.
4. Storyboard com áudio → abertura animada (18 s) → **OK** → resto do filme.
5. `node grava.mjs ... filme` em 4 pedaços de uns 680 quadros, 2 por vez (na nuvem, cerca de 13 min cada par). Confira a contagem de quadros e junte com ffmpeg.
6. Som: `tutorial/som.py` (rode dentro de `tutorial/`; precisa de `loop.wav`, feito do mp3 com `ffmpeg -i loop-musica-1min.mp3 -ac 2 -ar 48000 -c:a pcm_f32le loop.wav`). Entregue completo e leve (até 30 MB).

## Som
- **Música em loop do começo ao fim**, sem parar: `tutorial/loop-musica-1min.mp3`, escolhida por ele. A trilha composta que sobe e para foi trocada.
- **Bem baixa:** cerca de 17 dB abaixo da voz na fala e uns 4 dB a mais nas pausas. Na primeira tentativa (11 dB abaixo) ele pediu mais baixo.
- Emenda no ponto exato da frase: 2.757.070 amostras a 48 kHz (57,44 s), com 50 ms de cruzamento.
- Efeitos no gatilho, não no corte: passo, espada, contato, estrela, porta, pedra. Whoosh em toda transição. Silêncio de efeitos antes da palavra principal.
- A narração não está no repositório.

## Legenda
Até 3 palavras, Luckiest Guy, a 73% da altura. Cor por personagem; palavra forte maior e amarela (`projeto.json`: `"forte": "TREINO|SOL"`).

## Fórmula da série (capítulos com votação)
O capítulo 1 engajou muito. Mantenha este esqueleto em todo capítulo novo. Modelo: `vitoriano/parte2.js`.
1. **O voto abre o vídeo**, já em ação: "vocês escolheram X, então vai ser X".
2. **O poder escolhido decepciona** ou não funciona de cara.
3. **Missão simples com contador e preço** (barra de vida, golpes, mortes).
4. **Saudade das outras opções:** duas falas "se eu fosse...", mostrando o que elas fariam ali.
5. **Quase perde** e descobre a regra do poder no pior momento: quase silêncio, explosão, golpes rápidos.
6. **"Ficou muito fácil"**, seguido de um momento de paz e emoção.
7. **O Sistema para tudo** e oferece A, B e C. Cada opção tem uma vantagem e uma perda; uma delas é um personagem que já apareceu, reforçado.
8. **O mundo cresce no último segundo** (algo muito maior aparece) e "Qual eu viro? A, B ou C?".

**Estojos de poder:** o Osvaldo só guarda 3 poderes. 1 = Duque Carmesim; 2 = voto do capítulo 2; 3 = vazio. Mostre os estojos antes de toda escolha (`estojos()` em `parte2.js`).
**Som:** trilha composta para as cenas (`musica.py`), com o mesmo tema da caixinha em todos os capítulos, e não um loop. Falas niveladas em `som.py`.
