# API da cena (`cena.js`)

Port do `PortalCena` + `AtorLib` + `RostoVivo` para three.js. **Tudo é função do tempo**: o mesmo segundo dá sempre a mesma imagem, por isso dá para gravar quadro a quadro e regravar só um trecho.

## Pasta do vídeo
```
<pasta>/
  projeto.json    {"nome": "luvas3", "fim": 154.2, "fps": 30, "cenas": ["cena1.js", "cena2.js"], "luz": "dia",
                   "narracao": "narracao.wav", "destaque": ["luva", "galáxia"], "saida": "C:/.../MODELOS 3D para EDITAR"}
  roteiro.txt     uma fala por linha
  narracao.wav    + tempos.json   (saem do alinha.py)
  cena1.js ...    os planos
  partitura.json  os efeitos sonoros
```
`fim` = duração da voz. `destaque` = palavras que a legenda pinta de amarelo. Sem `tempos.json` não há legenda nem `q()`.

## Esqueleto de uma cena
```js
export default async function (C) {
  const { plano, ator, olha, V, lerp, suave, sai, passa, rampa, q, fx, mistura, anda } = C;
  C.chao({ cor: [96, 160, 80] });          // a grama/Baseplate (não vem nas peças)
  await C.cenario('cidade_luvas');          // cenários: references/catalogo.md
  const Y = 0.25;                           // altura do piso da praça

  plano(q(1, 'Ontem'), (u, T) => {          // começa na palavra; u = 0..1 dentro do plano; T = segundo do vídeo
    C.luz('ouro');
    const b = ator('Buduguinha', olha(0, 16, 0, 40, Y), 'acena', T > q(1, 'casa') ? 'rindo' : 'feliz', null, true);
    return C.enquadra(b, 'corpo', { ang: 15 });   // ou [V(x,y,z) câmera, V(x,y,z) alvo, fov]
  });
}
```
- Vários arquivos de cena (`cena1.js`, `cena2.js`...) somam planos; a ordem é pelo tempo.
- Quem não é citado no plano some sozinho (ator, objeto, efeito).
- Coordenadas e tamanhos em **studs**, iguais aos do Roblox Studio (Y para cima, o boneco olha para -Z).

## Tempo
| Função | O que faz |
|---|---|
| `q(fala, "palavra", +s)` | segundo em que a fala N diz a palavra (começo da palavra, sem acento/maiúscula). `q(5)` = começo da fala 5 |
| `rampa(t0, t1)` | 0→1 entre dois segundos |
| `suave(u)`, `sai(u)` (chega macio), `entra(u)`, `passa(u)` (passa do ponto e volta, bom para pop) | curvas |
| `lerp(a, b, k)`, `clamp(x)` | |

## Atores
`ator(nome, pés, pose, rosto, extra, fala, opções)` → devolve o ator (para `ator.ponto('RightHand')`, `ator.altura()`).
- **pés**: `olha(x, z, olhaX, olhaZ, y)` (fica em x,z olhando para o ponto) ou `pes(x, z, graus, y)`. Extras: `{ ...olha(...), inclina: 0.3 }` deita o corpo.
- **pose**: `empe vitoria aponta carrega voa pula mostra acena sustoP senta maosNaCintura bracosCruzados pensa corre caido soco poder chora`, ou tabela de graus por junta `{ RightShoulder: [120, 0, 10] }`. Juntas: `Root Waist Neck Right/LeftShoulder Right/LeftElbow Right/LeftWrist Right/LeftHip Right/LeftKnee Right/LeftAnkle`. X levanta o braço para a frente; no ombro direito +Z abre para fora, no esquerdo é o contrário.
- `mistura(a, b, k)` passa de uma pose para outra; `soma(a, b, ...)` junta; `anda(T, amplitude, velocidade)` = andar/correr (passe em `extra`).
- **rosto**: nome pronto, meme `{ m: 1..140 }` ou montado `{ o: 1-9, s: 0-6, b: "MS4", d: "esq", x: 1-3 }` (references/rostos.md).
- **fala** `true` mexe a boca (só quem fala na história, nunca o narrador).
- **opções** (lidas na primeira vez que o ator aparece): `{ base: "Nina" }` cria um boneco novo com o corpo de outro; `camisa`, `calca`, `sapato`, `mangaLonga`, `corCabelo`, `trocaCabelo: "319344974"` (põe outro cabelo real de `malhas/cabelos.json`), `pontasCabelo: ["#2b170f", "#8a5634"]` (raiz e pontas; o MessyHair do Buduguinha já vem assim), `cabeloDesenhado: true`, roupa de espadachim (roupas.js): `haori: { cor, cor2, padrao: 'ondas' | 'raio' | 'chamas' | 'liso', forro }`, `faixa: '#ecebe4'`, `polainas: '#ecebe4'`, `espada: 'cintura' | 'mao' | { onde, cor, brilho }` (o ator ganha `ator.espada`), `semLuva: true` (tira a luva de herói), `semEstampa: true`, `pele: '#ece4de'`, `olhos6: true` (rosto desenhado de demônio com 6 olhos que piscam e brilham; 'rindo' abre a boca, 'bravo' fecha as sobrancelhas), `chifres: true`, `semEnfeites: true` (tira enfeites da cabeça do boneco de base, como as bolinhas do Pai), `hakama: '#141418'`, `haori.comprido: true`, `pontasCabelo: [raiz, ponta, 'baixo']` (cabelo longo clareando para baixo), padrão de haori `'trincas'` (labaredas pretas). Rei dos Demônios pronto em `exemplo_rei/cena.js` (volta ao cabelo desenhado pelo motor), `luva: "luvaFogo"`, `cabelo: "cabeloSaiyan"`, `escala: 1.8`, `fem: true` (cílios), `marca: true` (mostra a Marca na testa).
- Ninguém fica congelado: respiração, olhar e piscada já são automáticos. `C.emTempo(true, T0)` congela tudo (tempo parado).

## Câmera
`C.enquadra(alvos, tipo, { ang, lado, alt, mira, fov, dist })` → `[pos, alvo, fov]`
- `tipo`: `aberto corpo medio quase close inserto` (tabela de references/direcao.md, já escalada pela altura do boneco).
- `ang`: graus em volta da frente do(s) ator(es) (0 = de frente; 30-45 = três-quartos). `lado` desloca a mira para o lado (studs). `alt` = altura da câmera acima do chão.
- Vários alvos: `C.enquadra([a, b], 'medio')` abre o quadro para caber os dois.
- **Câmera calma automática** (`C.CAMERA_CALMA = true`): todo plano ganha push in / push out / arco curto em rodízio + balanço leve de mão. Plano que deve ficar exatamente como escrito: `plano(t, fn, { livre: true })` (ex.: voo de drone, inserto).
- `C.tremor(t, força)`: tremor de impacto que some em ~0,4 s.

## Mundo
| Função | |
|---|---|
| `await C.cenario(nome, { esconde: ["Carro"] })` | carrega um cenário das places (só no começo) |
| `C.chao({ cor, y, mat, tam })` | chão liso (Baseplate/terreno) |
| `C.luz(nome)` | `dia ouro magica fim meiodia tarde noite festa fogo roxo quarto penumbra breu salao` (tabela LUZ do PortalCena) |
| `C.obj("Balao1", [x, y, z], { ang, esc, id, inclina })` | objeto das places (lista no catálogo); `id` para ter dois iguais |
| `C.malha("pedra", [x, y, z], { esc, ang, cor, gira })` | malhas do pacote: pedra, luvas, cabelos, vestido, coroa |
| `C.povo(modo, { centro: [x, z], raio, n, buraco, olhaPara, y, semente })` | multidão: `mudo festa susto foge aplaude` |

## Efeitos (`fx`)
`fx.fogo(pos, T, {tam})`, `fx.jato(de, ate, u, {cor, tam})`, `fx.raio(de, ate, T)`, `fx.anel(pos, u, {raio, cor, deitado})`, `fx.estouro(pos, u, {tam, cor})`, `fx.aura(ator, T, {cor, forca})`, `fx.estrelas(pos, T, {raio, n, cor})`, `fx.portal(pos, T, {raio, cor, olhaY})`, `fx.clarao(força 0-1, cor)`.
Poderes (Kagura): `fx.corteFogo(origem, dir, u, {alcance})` lua de fogo que sai da espada e sobe; `fx.ceuFogo(pos, T, {alt, larg, forca})` céu em chamas; `fx.faiscas(ator, T, {n, raio})`; `fx.rastroRaio(de, ate, u, T, {grosso})` a pessoa vira um risco de luz; `fx.aguaGira(pos, T, {raio, forca})` fitas de água translúcidas; `fx.rocha(pos, u, {tam, dir})` montanha que racha ao meio; `fx.piscina(pos, {raio})` e `fx.boias(ator)`. Cena da lenda: `fx.sol(pos, {tam, forca})`, `fx.tumulo(pos, yaw)` (espada fincada), `fx.neve(centro, T, {raio, n})`, `fx.chaoNeve(centro, {raio})`, `fx.chinelo(pos, ang, {cor, tam, tomba})`; `fx.aguaGira` aceita `cor2` e `gotas` (fitas de fogo na dança: cor laranja). Poses `anda`/`anda2` (caminhada) e `corre`/`corre2` (ciclo: `mistura('corre', 'corre2', 0.5 + 0.5 * Math.sin(T * 26))`).
Poses novas: `guarda`, `ergue`, `corta` (espada nas duas mãos: use `espada: 'mao'`), `largada`, `agua`, `decepcionado`. Posições são arrays `[x, y, z]` (use `ator.ponto('LeftHand').toArray()`).

## Texto na tela
- Legenda automática a partir do `tempos.json` (1 ou 2 palavras, branca com contorno, a 70 % da altura).
- `C.texto("LUVA!", { y: 0.2, tam: 190, cor: "#ffe03a" })`: letreiro que entra com pop no começo do plano.
- `C.balao("Zeca", "Socorro!")`: balão de fala em cima da cabeça.
- Placas e cartazes das places (SurfaceGui) já vêm escritos nos cenários e objetos.

## Conferir
- Prévia: `PREVIA.bat <pasta>` (ou `node grava.mjs <pasta> --servir`) abre no navegador com barra de tempo e voz.
- Folha: `node grava.mjs <pasta> --folha cortes --escala 0.5` (1º quadro de cada plano) ou `--folha 1.2,3.4,5`.
- Trecho: `node grava.mjs <pasta> --de 40 --ate 60`.
- Erro na cena aparece em vermelho na prévia e no terminal (`ERRO: ...`), com a linha.

## Visual estilo RTX (visual.js)
Ligado por padrão: desfoco do fundo pela profundidade (foco no alvo da câmera), bloom, ACES, correção de cor (contraste, saturação, sombras frias/luzes quentes), vinheta e grão. Ajuste em projeto.json: `"visual": { "desfoco": 1, "bloom": 0.9, "exposicao": 0.8, "contraste": 1.14, "saturacao": 1.22, "vinheta": 0.35 }` ou `"visual": false` para desligar.
Efeito de luz (fogo, raio) usa material que soma luz e brilha no bloom; água usa material translúcido (não soma luz) para não estourar a tela.

- `projeto.json` `"afasta": 1.35` afasta a câmera em todos os `C.enquadra` (mais cenário em volta). Personagem deitado de costas: pés `{ x, z, y: piso + 0.45, ang, inclina: -1.5 }` com pose `caido`. `fx.corteFogo(..., { sobe: 0.05, paleta: 'agua' | 'sangue' })` corte reto e de outra cor; `fx.sol(pos, { cor, nucleo })` serve de lua vermelha. Povo novo: `C.povo('ri', ...)` gargalhando e apontando. Efeitos da cena 3: `fx.lousa`, `fx.ringue`, `fx.balcao(pos, yaw, { cortado })`, `fx.nuvemChuva`.
- `fx.placa(pos, yaw, 'TEXTO\nEM LINHAS', { larg, alt, balanca })` placa de madeira pendurada com texto.

## Primeira pessoa (POV, plano-sequência sem cortes)
Exemplo completo: `pov_escola/` (sala de aula feita com `fx._caixa`, simulado de terremoto, 20 s num plano só).
- `projeto.json` → `"olhoPeixe": 0.28` liga a lente olho de peixe (0 ou ausente = desligada).
- `tempos.json` → cada fala aceita `"cor": "#FFD23F"`: a legenda daquela fala sai nessa cor (uma cor por personagem).
- Plano `livre` pode devolver `{ pos, alvo, fov, roll, livre: true }`: `roll` inclina a câmera (radianos).
- A câmera é o olho do Budu: o ator é posto de modo que a cabeça fique 0,55 atrás do olho; depois `b.partes.Head.visible = false` e `b.partes.UpperTorso.visible = false`. Mãos sentado na mesa: `soma('senta', { RightShoulder: [38, 0, -48], RightElbow: [32, 0, 0], LeftShoulder: [38, 0, 48], LeftElbow: [32, 0, 0] })`.
- Quem fala com o Budu vira para a câmera (`olha(x, z, olho.x, olho.z)` + `Neck`). Altura do olho: em pé ~4,6, sentado 3,5, agachado embaixo da mesa ~1,55.
