---
name: "buduguinha-3d-threejs"
description: "Guia por perguntas (estilo visual, história, tom, referência, voz, câmera) e cria os vídeos verticais de história do Buduguinha em 3D estilo Roblox com three.js (sem abrir o Roblox Studio), usando os assets reais do PACOTE_BUDUGUINHA - personagens, cidades, objetos, luvas, rostos ALTIWYRE e sons. Roteiro, voz, planos com corte a cada 1-1,5 s, câmera de cinema, rostos vivos, efeitos, legenda e MP4 final. Seis estilos, incluindo o Vitoriano (anime 3D de época). Use quando o Thiago pedir vídeo do Buduguinha em three.js/3D/navegador, sem Roblox Studio, ou no estilo vitoriano."
---

# Buduguinha 3D (three.js com os assets do Roblox)

O mesmo jeito de fazer do `inthistown-thiago` (Portal, Luvas, Luvas 2), mas o palco é um motor three.js que roda no Chrome. Os cenários, personagens, luvas, rostos e sons vieram das places do Thiago (`references/ativos.md`). Nada depende do Studio: um vídeo é uma pasta com `cena.js`, a voz e a partitura.

## COMECE POR AQUI: a entrevista
**Vídeo novo? Antes de escrever ou gravar, leia `references/entrevista.md` e guie o Thiago por perguntas com botões** (AskUserQuestion, até 4 por rodada). Pule o que ele já respondeu. Correção ou continuação de projeto não passa por aqui.

0. **Estilo (sempre a primeira pergunta):** mande `references/estilos.jpg` e a lista abaixo, e pergunte qual ele quer. Na mesma rodada: "Nas lutas, quer misturar o Buduguinha e Spider-Man em alguns momentos, como assinatura?" Botões, padrões e regras em `references/estilos.md`.

| Estilo | Breve descrição |
|---|---|
| **1. Buduguinha Cinema** (padrão) | Visual de filme: luz realista, chuva ou pôr do sol, poder que ilumina a rua |
| **2. Buduguinha e Spider-Man** | Pintura suave e pose travada na conversa; na ação vira quadrinho: traço, pontinhos, cores que trocam e pausa no golpe |
| **3. Buduguinha Sério** | Frio e forte demais: poucas falas, música que manda nos cortes, sem pedir like |
| **4. Buduguinha Trancaforte** | Desenho de RPG colorido: contorno preto, floresta, moedas e níveis |
| **5. Buduguinha Blocos** | Roblox clássico: boneco quadrado, rosto de meme, dia claro, humor |
| **6. Vitoriano** | Anime 3D de época: casacas, espadas ornamentadas, salão do relógio, quadro colorido no golpe |

1. **História:** já tem na cabeça, baseada em anime, em um vídeo dele, ou quer ideias? Tom? Como começa (já no meio da ação)? Tem imagem de referência?
2. **Formato:** duração, tela, quem entra, como termina. Entregue ficha e roteiro. **Espere o OK.**
3. **Voz e desenhos:** texto inteiro (ElevenLabs) ou dividido em blocos de até 500 (Fish Studio), os dois **sem espaço depois da pontuação e sem enter** (`scripts/texto_voz.py`). Quer character sheet? Storyboard em imagem agora, com o áudio depois, ou as duas?
4. **Câmera:** analise o roteiro e **já sugira de 5 a 8 cenas com o movimento** (dolly zoom, bullet time, drone, plano-sequência...). Ele marca quais quer. Cardápio em `references/cardapio_camera.md`.

As regras "padrão" deste arquivo são do estilo 1. Escolheu outro? O arquivo dele em `references/estilos.md` ganha onde houver conflito.
Depois: texto da voz → fichas → storyboard em imagem → áudio → storyboard com áudio → abertura animada → vídeo inteiro → título e capa. Um OK por etapa. Diga sempre em que etapa está.
Exemplo que nasceu assim: `pedaco_maior/`.

## Direção padrão (câmera, cortes, movimento): vale para os 6 estilos
**Leia `references/direcao_vitoriana.md` antes de escrever qualquer plano.** É a direção do "Chefe do Tutorial", que o Thiago quer em tudo (29/12/2026), sem mudar o gráfico de cada estilo. O essencial:
- **Cada plano tem quadro A, gatilho e quadro B.** Sai aberto, algo acontece na palavra, a câmera bate no B em 0,13 s (`DIR.estalo`).
- **Seis movimentos:** estalo, corre e abre, detalhe → rosto, do chão, espiral, dolly zoom. Nunca o mesmo tamanho e ângulo duas vezes seguidas.
- **Câmera um pouco inclinada**, trocando de lado dentro do plano. **Chicote** em metade dos cortes, sempre saindo e entrando pelo mesmo lado.
- **Personagem:** pose em dois (`emDois`), antecipação longa, golpe em 1 pose, **batida seca** (`vira`), reação 0,17 s depois.
- **Condução:** já começa na ação, uma informação por plano, respiro antes da pancada, luz que muda com a história.
Código `motor/direcao.js` · modelo `teste_direcao/`. No estilo 3 (Sério) entra só uma parte: veja a tabela do guia.

## Regras do Thiago (valem aqui também)
- **Responda em português**, simples. Ele julga pelo que vê: mostre folha de quadros ou vídeo.
- **Herói e narrador: o Buduguinha novo** (`motor_hd/heroi.js`): cabelo branco médio jogado para o lado, olho anime âmbar, curativo, camisa BUDUGA, fone, xadrez na cintura. O boneco antigo só quando ele pedir.
- **Turma fixa** (`motor_hd/turma.js`): Joana, Arthur, Ryan, Lara (irmã) e Budugão (pai). Não invente outros nomes. Só o herói usa a logo BUDUGA.
- **Jeito de contar: estilo "Nesse Mundo"** (`references/estilo_nesse_mundo.md`). Leia antes de escrever qualquer roteiro.
- **Texto da voz** sempre pelo `scripts/texto_voz.py` (`inteiro` ou `dividido`). Na voz, "Riān"; na legenda, "Ryan".
- **Troca de plano a cada 1 a 1,5 s, na palavra.** Câmera, olhos e boca sempre vivos; cabeça se mexe pouco.
- **Todo plano começa aberto** e fecha devagar. Close só no susto, na piada e na coisinha boba da história. Números em `references/direcao.md`.
- **Sem música**, só narração e efeitos. Exceção: vídeos do Buduguinha sério (`references/soberbo.md`), em que a música é composta antes e manda nos cortes, e o estilo Vitoriano, com loop bem baixo do começo ao fim (`references/vitoriano.md`).
- **Voz:** ele manda os mp3 (Adam/FishStudio ou ElevenLabs). Não mude velocidade nem tom.
- **Vídeo de referência dá o formato, não a história.** Escreva história e falas novas.
- Nunca sobrescreva um vídeo entregue (o `mixa.py` põe data e hora no nome). Olhe a folha de quadros **antes** de mandar.
- Rostos: mostre a ideia antes de aplicar (`references/rostos.md`).

## História: estilo "Nesse Mundo" (pedido do Thiago, dez/2026)
Leia `references/estilo_nesse_mundo.md` (mapa do tempo, ficha, exemplo completo). O essencial:
- **Gatilho:** uma coisinha boba entra como piada até 20% do vídeo e volta no último segundo com peso de emoção. O herói vence pelo próprio defeito, não por força nova.
- **Loop:** sempre que couber, a última fala ou imagem encaixa na primeira. Se estragar a história, não faça.
- **Joinha e seguir são parte do jogo:** o Buduguinha olha para a câmera e fala com quem assiste ("Amigão, você que tá assistindo agora..."). O joinha é energia na hora do aperto e muda a cena em até 1 s; seguir é vínculo, no final. Teste do corte: sem o pedido, a história tem que quebrar.
- Preencha a ficha e mostre ao Thiago junto com o roteiro.

## PADRÃO dos vídeos novos (dez/2026) — vale para tudo, a não ser que ele peça outro estilo
Atenção: `cena_susto/` e `references/padrao_hd.md` não estão no GitHub (conferido em 26/12/2026). Trabalhe no branch `estilo-vitoriano`, que juntou todos os outros em 29/12/2026. **Modelo atual: `ferias/`** (vídeo inteiro, 126 cortes, com a turma, poderes, contador e cenários). Também: `heroi_chuva/` (fala, poder, golpe).
- **Visual dos shorts de luta (padrão):** leia `references/heroi.md`. Material realista e SEM contorno preto (`"tinta": { "real": true, "linha": 0 }`), `motor_hd/rua.js` (noite, chuva, chão que espelha) e `motor_hd/poder.js` (fumaça com volume, bola de energia, faíscas, anel, água). A luz do poder ilumina rosto, chão, chuva e fumaça. Três climas: noite de chuva, sol baixo dourado com poeira (`luzOuro`, em `references/luta.md`), ou fim de tarde roxo e laranja sem chuva com `S.quadro(T, { verao: 1 })` (nele, luz do poder a 55%).
- **Poderes em 6 níveis** (`motor_hd/niveis.js`, `{ nivel: 1..6, monta: 0..1 }`): raio no tênis, foguete nos braços, armadura, laser dos olhos, armadura com capa, cabelo branco com faixa. Cada nível tem que ser mais impactante que o anterior.
- **Objetos e contador** (`motor_hd/coisas.js`): moto, caminhão, mesa com pizza, bola, trilha de raio e `K.contador(n, t)`, a cartela de amigos no alto da tela.
- **Cabelo:** topo da cabeça parado, só as pontas penduradas mexem um pouco. Nunca entorte ou estique o cabelo inteiro: parece gelatina e abre careca. **Teste obrigatório** ao mudar cabelo ou criar personagem: `teste_cabelo/`, conferido de frente, lado, costas e cima.
- **Cada plano começa com** `C.luz(...)`, `G.R.inicio()`, `K.quadro()`, `S.quadro(T)`, `E.quadro(T)` e termina com `E.fecha(posição da câmera)`. Sem `G.R.inicio()`, quem não está na cena aparece.
- **Primeiro segundo com a tela cheia:** abertura com muito asfalto ou parede vazia deve ser refeita.
- **Vida (corpo, roupa, cenário):** `"vida": true` no `projeto.json`; leia `references/vida.md`.
- **Boca com o áudio:** com `narracao.wav` e `tempos.json` prontos, rode `python scripts/boca.py <pasta>` e ponha `fala: true` só em quem está falando no plano. Narrador não mexe a boca.
- **Câmera de cinema:** leia `references/camera.md` antes dos planos. Movimentos com nome em `C.CAM` (dolly, zoom, pan, chicote, lateral, segue, lidera, orbita, grua, drone, foco, vertigem, parada). Todo plano tem quadro inicial, caminho, quadro final, o que fica parado e ritmo; um movimento principal por plano.
- **No `projeto.json`:** `"cine": { "sub": 6, "obturador": 0.5, "mao": 0.35, "impacto": 3.2 }` liga desfoque de movimento, câmera de operador e tremor em rotação. Rascunho com `sub: 1`; final com 5 a 8, ou `"rapido": [[de, até, 4]]` para borrar só os golpes (muito mais rápido de gravar).
- **Luta, chegada de poder e coisa quebrando:** leia `references/luta.md` antes. `motor_hd/impacto.js` faz a carga com pedras subindo, o contato de 10 quadros com estrela e aro (`tempoGolpe` + `I.golpe`), a coluna que quebra com física e a luz de sol baixo com poeira (`luzOuro`); `motor/cinema.js` faz raios de sol, ar dobrando, velocidade e cor de filme. Modelo: `teste_luta/luta.js`.
- **Golpe pequeno:** `C.paradaImpacto(T, tc)` no boneco segura 3 quadros no contato. `C.congela` + `orbita` faz bullet time (1 vez por vídeo).
- **Corte em movimento:** ritmo `corte` é o padrão. No máximo 1 em cada 3 planos com aproximação simples.
- **Boneco antigo R6 HD** (`motor_hd/r6hd.js`), só quando ele pedir o Buduguinha antigo: cabelo MessyHair, camisa BUDUGA, calça preta.
- **Rostos do herói e da turma nova:** olho anime desenhado em todas as expressões (lista em `references/heroi.md`), sem meme.
- **Rostos do boneco antigo:** desenhados no normal; **meme só em susto, desconfiança, raiva** (e grito/nervoso). Já é o padrão do `criaR6HD(C)`.
- **Movimento cartoon:** antecipação antes de toda ação, ease in/out, swing nos braços (cabeça firme), freada com mola, corpo vivo parado. Use `motor_hd/anima.js`: `poses`, `passo`, `corrida`, `pulo`, `golpe`, `mola`, `sobreposta`. No golpe, o braço chega 0,1 s antes do contato.
- **Câmera:** travelling acompanhando, **snap zoom** nas reações e impactos (`snap`), aproximação lenta na tensão, tremor curto no impacto, abre no final.
- **Luz: iluminação de 3 pontos em todo vídeo novo** (seção abaixo). Fundo bem desfocado; visual do `PROJETO_PADRAO`. O `luzHD(C)` só entra quando o projeto não usa `tinta`; nunca os dois juntos.
- **Primeiros 3 segundos:** algo grande já acontecendo no quadro 1 e câmera rápida. Abertura lenta ele recusou. Golpe sempre com carga, contato, demora e destruição. Leia `references/careca_mosquito.md`.
- **Vídeo do Buduguinha sério (Soberbo):** tem música própria, sem pedido de like. Depois da coisa absurda e do espanto de todo mundo, entra o edit de 4 a 8 s (`references/camera_edit.md`).
- **Som: só whoosh** (cortes e movimentos rápidos). **Nada de efeito de meme** (boing, gasp, som de surpresa, risada, "dun").

## Iluminação de 3 pontos (padrão de luz, pedido do Thiago em dez/2026)
Os ângulos são em volta do personagem, medidos a partir da câmera (+ = direita, - = esquerda):

| Luz | Ângulo | Altura | Papel |
|---|---|---|---|
| Principal | +48° | 38° | a mais forte, a única que faz sombra |
| Preenchimento | -60° | 18° | 30% da principal, azulada, sem sombra: abre o lado escuro |
| Contraluz | -140° (atrás) | 40° | dourada, filete no contorno: separa o personagem do fundo |

**Como ligar:** o motor desta skill já tem (`motor/motor.js` e `motor/pro.js`). No `projeto.json`, junto com `"tinta": {...}`:

```json
"pro": { "ao": 1, "raioAO": 2.6, "volume": 0.8, "pcss": { "luz": 1500, "max": 22 },
  "tres": { "principal": [48, 38], "preenche": [-60, 18], "contraluz": [-140, 40],
            "contra": 1.5, "ambiente": 0.6, "forcaPreenche": 0.3, "corContra": "#ffdca4" } }
```

Vídeo no visual de luta: use o bloco `pro` de `ferias/projeto.json`, já ajustado para noite.

**Regras que o teste ensinou:**

- A luz fica presa à câmera do começo de cada plano, então não gira quando a câmera anda. O motor já faz isso.
- **Rosto limpo:** se grade, cabelo ou objeto faz sombra no rosto, desvie a luz só naquele plano, com `C.tres({ principal: [14, 30] })` na primeira linha da função do plano. Foi o que limpou o rosto do menino na jaula.
- Personagem virado para a esquerda da câmera fica com o rosto na sombra: vire-o para a direita ou use `principal: [-48, 38]`, `preenche: [60, 18]` e `contraluz: [140, 40]` naquele plano.
- Inverta a luz só quando precisar. Planos seguidos da mesma conversa ficam com a luz do mesmo lado.
- A contraluz é um filete, não uma mancha. Se deixar cinza o cabelo, o chapéu ou o chão, baixe `contra`.
- **Cena escura é onde mais ajuda** (noite, jaula, caverna). De dia a diferença é discreta. Escuro bom ainda mostra o rosto.
- Teste com três quadros, antes e depois lado a lado, antes de gravar o vídeo inteiro.

**O bloco `pro` liga também** sombra que amolece com a distância (PCSS), cantos mais escuros (GTAO) e raios de luz no ar. Cenário com árvores fractais, lago com reflexo e partículas: copie `trancaforte/natureza.js` (no repositório). Árvore nova não pode entrar na frente da câmera: confira um quadro de cada plano. Pesa na gravação: na nuvem, dois `grava.mjs` ao mesmo tempo, em pedaços de 120 quadros `.mkv`, e confira a contagem de quadros de cada um.

## Onde ficam os assets (não vêm dentro da skill)
Os assets (~40 MB: sons, malhas, rostos, cenários) ficam no GitHub, no repositório **thiagostrikeai/buduguinha3D**, pasta `assets/`. A skill instalada no Claude é a versão leve (SKILL.md, references, scripts, motor, motor_hd e exemplos em código, sem voz nem vídeo). Ela aceita no máximo 200 arquivos: `ficha_*`, `exemplo/`, `teste_luta_antes/`, `truque_da_toalha/`, `careca_mosquito_capa/`, `armaduras/` e `mindinho/` ficam só no GitHub.
Os scripts procuram os assets nesta ordem: variável `BUDUGUINHA_ASSETS` → `<pasta da skill>/assets` → `C:\Users\epthi\OneDrive\Área de Trabalho\CLAUDE AI\buduguinha-assets`.
- **No PC:** `git clone -b estilo-vitoriano https://github.com/thiagostrikeai/buduguinha3D` e rode os scripts de dentro do clone (ele já tem `assets/`), ou aponte `set BUDUGUINHA_ASSETS=<clone>\assets`.
- **Na nuvem (sessão do Claude):** clone o repositório no início, no branch `estilo-vitoriano`, que tem tudo (`git clone` funciona pela rede liberada) e trabalhe dentro do clone.
- Atualizou um asset ou a skill? Faça commit e push no repositório. Ao mudar o SKILL.md, reinstale também a versão leve no Claude.

## Instalação (uma vez, no PC)
1. Node.js 20+ e Chrome ou Edge. Na pasta `scripts/` desta skill: `npm install` (só o `puppeteer-core`).
2. Python com `numpy` (mixagem) e, para alinhar a voz, `faster-whisper` + `imageio-ffmpeg` (o `.venv` do `roblox-tools` já tem).
3. ffmpeg no PATH (ou `set FFMPEG=C:\Users\epthi\roblox-tools\earshot-venv\Scripts\ffmpeg.exe`).

## Passo a passo de um vídeo novo
1. **Entrevista e história** → `references/entrevista.md`, depois `estilo_nesse_mundo.md` (e `historia.md`). Entregue a ficha e o `roteiro.txt` (um bloco por linha). **Espere o OK.**
2. **Voz** → peça os mp3. `python scripts/alinha.py roteiro.txt <pasta> a1.mp3 a2.mp3 ...` → `narracao.wav` + `tempos.json`.
3. **Pasta do vídeo** → copie `ferias/` (projeto.json, cena.js, partitura.json; o `exemplo/` é do visual antigo) e ajuste `nome`, `fim` (= duração da voz) e `saida`.
4. **Primeiros 15-30 s** → escreva os planos em `cena.js` com `q(fala, "palavra")` (`references/api.md`), rostos e sons. Rode `python scripts/boca.py <pasta>`. Confira com `node scripts/grava.mjs <pasta> --folha cortes --escala 0.5` e **olhe a folha** (rosto visível, ninguém de costas sem querer, câmera fora de poste/parede, cabeças dentro do 9:16). Grave o trecho, mostre. **Espere o OK.**
5. **Resto do vídeo**, um lugar por vez (`cena2.js`, `cena3.js`...), conferindo do mesmo jeito.
6. **Gravar e montar** → `node scripts/grava.mjs <pasta>` e depois `python scripts/mixa.py <pasta>`. Entregue a versão cheia e a `_leve` (celular, < 30 MB). No PC dele: `GRAVAR.bat <pasta>`.
7. **Prévia para ele mexer**: `PREVIA.bat <pasta>` abre no navegador com barra de tempo e voz. Ele pede a mudança, você muda a linha do plano.

Pedido pequeno (trocar rosto, som, um plano)? Mude a linha e grave só o trecho (`--de 40 --ate 60`) para mostrar; depois regrave tudo e mixe.

## Estilo R6 "RoStoriez" (bonecos de blocos)
Quando o Thiago pedir **"estilo R6"**, **"estilo RoStoriez"** ou **"bonecos de blocos com a camisa do Buduguinha"**:
- O código fica em `nessa_cidade/r6.js` e `inthistown_r6/`; `estilo_r6.md` e `renasce_r6/` não foram achados no GitHub (26/12/2026).
- Use os bonecos R6 de `r6.js` (corpo de blocos, rostos e roupas desenhados) em vez dos atores do pacote.
- Cabelos: sempre os **cabelos reais do pacote** (`doador: 'Buduguinha' | 'Nina' | 'Davi' | 'Vo' | 'BrunoKid' | 'Bruno' | 'Padeiro' | 'Mae' | 'Lia'`).
- O Buduguinha veste a **camisa amarela do pacote** (`camisa: 'budu'`, com `await carregaCamisaBudu()` no começo da cena). Calça preta. Só ele usa essa camisa.
- Luz clara e suave, legenda em minúsculas (Luckiest Guy), câmera **aberta**: corpo inteiro a 9-12 de distância. Close só no susto, no grito, no relógio ou em objeto importante. No 9:16, zoom demais corta tudo.
- Modelo: projeto `nessa_cidade/`, no repositório.

## Onde está cada coisa
| O quê | Onde |
|---|---|
| **Perguntas do começo e ordem das etapas** | `references/entrevista.md` |
| **Movimentos de câmera para sugerir** | `references/cardapio_camera.md` |
| Texto da voz (inteiro ou dividido) · storyboard (imagem e com áudio) | `scripts/texto_voz.py` · `scripts/storyboard.py` |
| Família do fogo e do gelo: chama, muro de gelo, picolé, cabelo de duas cores (`metade`) | `motor_hd/familia.js`, `pedaco_maior/`, `ficha_familia/` |
| **Jeito de contar a história, loop e joinha no jogo** | `references/estilo_nesse_mundo.md` |
| Herói, turma, níveis de poder, rua, objetos, cabelo | `references/heroi.md`, `motor_hd/` |
| **Luta: carga, contato, arremesso, quebra, sol baixo** | `references/luta.md`, `motor_hd/impacto.js`, `motor/cinema.js`, `teste_luta/` |
| **Direção padrão: câmera, cortes, movimento e condução** | `references/direcao_vitoriana.md`, `motor/direcao.js`, `teste_direcao/` |
| **Estilo Vitoriano** (motor, elenco, filme aprovado) | `references/vitoriano.md`, `vitoriano/` (fichas, storyboard e loop: só no GitHub) |
| **Lista de estilos e como perguntar** | `references/estilos.md`, `references/estilos.jpg` |
| **Estilo Buduguinha e Spider-Man** (vídeo inteiro ou misturado na luta) | `references/gibi.md`, `motor/gibi.js`, `teste_calma/`, `estilo_gibi/`, `teste_luta_mescla/` |
| Câmera de cinema · vida (roupa, boca, corpo) | `references/camera.md` · `references/vida.md` |
| Vídeo modelo no visual novo | `ferias/` |
| **Câmera de edit (dança na batida), depois da coisa absurda** | `references/camera_edit.md`, `motor/edit.js`, `scripts/batida_funk.py`, `teste_edit/` |
| **Corte na batida, volume, foco e luz (estudo de referência)** | `references/cinema_musica.md` |
| **Abertura que prende, golpe em cinco tempos, cidade furada, robôs, globo, troca de foco** | `references/careca_mosquito.md`, `careca_mosquito/`, `motor_hd/cidade.js`, `motor_hd/robo.js`, `motor_hd/tiozao.js` |
| **Herói sério e prepotente, força absurda** | `references/soberbo.md`, `motor_hd/soberbo.js`, `truque_da_toalha/` |
| Teste de cabelo | `teste_cabelo/` |
| Motor (atores, poses, rostos vivos, câmera calma, luz, efeitos, legenda) | `motor/` (`motor.js`, `ator.js`, `mundo.js`, `fx.js`, `index.html`) |
| API da cena, com exemplos | `references/api.md` |
| Personagens, cenários, objetos, malhas e sons disponíveis | `references/catalogo.md` |
| Ritmo, câmera, atuação, coordenadas dos lugares | `references/direcao.md` |
| Rostos | `references/rostos.md` |
| Som e partitura | `references/som.md` |
| O que é real do Roblox e o que foi recriado; reconverter o pacote | `references/ativos.md` |
| Vídeo de exemplo pronto (abertura do Luvas 2, 12,9 s) | `exemplo/` (sem a voz: ponha a `narracao.wav` dele) |
| Gravar, conferir, mixar | `scripts/grava.mjs`, `scripts/mixa.py`, `GRAVAR.bat`, `PREVIA.bat` |

## Antes de mostrar
- Conferência final do `estilo_nesse_mundo.md`: coisinha boba volta, joinha passa no teste do corte, loop testado.
- Nenhuma careca nem cabelo balançando no topo; olhe 6 a 8 quadros seguidos de cada pessoa em movimento.
- Média por plano entre 1 e 1,5 s (o `grava.mjs` imprime).
- Folha com o 1º quadro de **cada** corte (`--folha cortes`): rosto de frente ou a 45°, nada tampando, legenda legível.
- Grupo de costas = o `enquadra` está do lado errado: troque `ang` ou o ponto para onde eles olham.
- Luta: no contato dá para ver os dois, a estrela não tampa o punho por mais de 3 quadros e a poeira fica atrás do rosto.
- Luz: em cada plano dá para ver o rosto, sem sombra de objeto cortando os olhos, e o personagem se separa do fundo.
- Plano com poste ou árvore na frente: mude a câmera ou use `{ livre: true }` com posição escrita.
- Você não ouve o som: confira pelo relatório do `mixa.py`, diga isso e peça o ouvido dele.
- No PC dele, com placa de vídeo, a gravação é bem mais rápida que aqui (aqui ~0,8 s por quadro em 1080x1920).
