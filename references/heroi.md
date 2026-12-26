# Personagem novo e visual dos shorts de luta (dez/2026)

Pedido do Thiago: vídeos novos usam este personagem (não o Buduguinha antigo) e o visual abaixo, o mais perto possível dos 3 shorts de referência.
Original nosso: cabelo branco médio jogado para o lado, olho âmbar, curativo na bochecha, camisa BUDUGA, fone no pescoço, xadrez na cintura, calça larga, tênis grosso. Não copie o protagonista da referência nem personagem de anime.

## Arquivos
- `motor_hd/heroi.js`: `const H = await criaHeroi(C)`; `H.ator(pes, pose, rosto, extra, { fala, poder: 0..1, vento: 0..1, olhar, piscar })`; `H.ambiente({ ceu, chao, forca, luzes })` = reflexo nos materiais.
- `motor_hd/rua.js`: `const S = criaRua(C)`; `S.quadro(T)` no começo do plano; `S.poder(ponto, força, cor)` ilumina boneco, chão, chuva e fumaça; `S.onda(x, z, t, força)` faz onda na água.
- `motor_hd/poder.js`: `const E = criaPoder(C, S)`; `E.quadro(T)`, `E.fumaca`, `E.bola`, `E.brasas`, `E.puxa`, `E.faiscas`, `E.anel`, `E.agua` e, por último, `E.fecha(posição da câmera)`.
- Exemplos: `heroi_chuva/` (10 s: fala, poder, golpe) e `ficha_heroi/` (giro e 12 expressões).

## projeto.json
`"tinta": { "real": true, "linha": 0 }` (material realista, SEM contorno preto), `"vida": true`, `"pro": { "tomAO": [0.4, 0.42, 0.48], "tres": {...} }`, `"cine"`. Copie o de `heroi_chuva/`.

## Expressões do olho anime
neutro, feliz, rindo, falando, bravo, determinado, susto, gritando, piscando, esperto, triste, nervoso, chora, dormindo, tedio.

## Cuidados
- Fumaça some perto da lente de propósito; ponha a cortina atrás do boneco (z menor), nunca na frente do rosto.
- Luz do poder: 0,5 perto do rosto, 2 no impacto. Mais que isso estoura o branco do cabelo.
- Plano de rosto: `C.tres({ principal: [16, 26] })`.
- Golpe: braço precisa chegar uns 0,1 s antes do contato (as partes têm atraso natural).

## Níveis de poder (`motor_hd/niveis.js`)
`criaHeroi(C, { niveis: true })` e, no ator, `{ nivel: 0..6, monta: 0..1 }`. Cabelo escuro de 0 a 5; branco só no 6.
1 tênis com raio · 2 foguete nos braços · 3 armadura com visor · 4 raio vermelho dos olhos · 5 armadura completa com capa · 6 casaco branco, cabelo branco e faixa xadrez nos olhos.
- `monta` de 0 a 1 faz as peças da armadura chegarem voando, uma por uma (transformação).
- `laser: false` desliga o raio no nível 4. `claro: 0..1` faz o branco subir pelo cabelo.
- Exemplo com luz e pose de cada nível: `ficha_niveis/`.

## Sem-Fim, o monstro das férias (`motor_hd/semfim.js`)
Gigante feito de espaço, relógio do peito parado em 11h59, ponteiros no lugar dos braços, rasgo no céu atrás.
`const F = criaSemFim(C, { x: 1, z: -92, esc: 7.6 })`; em cada plano, `F.quadro(T, { bracoD, bracoE, cabeca, boca, raiva, hora, rasgo, y })` ou `F.some()`.
- Braços para cima e para dentro do quadro: `bracoD: [160, -20, 8, 2]`, `bracoE: [150, -24, 16, 14]`. Aberto demais, some atrás dos prédios.
- `raiva: 1` deixa vermelho. `hora` faz o relógio voltar a andar (no fim da história). `rasgo: 0..1` abre o céu na chegada.
- Use `S.quadro(T, { varais: 1 })` para os varais de luz não taparem o rosto dele.
- Exemplo: `ficha_semfim/`.

## Turma fixa das histórias
Arthur, Joana, Ryan, Lara (irmã) e Budugão (pai). Não invente outros nomes. No texto da voz, Ryan vira "Riān"; na legenda, "Ryan".

- `motor_hd/turma.js`: `const G = await criaTurma(C, { criancas: 6 })` devolve `H0` (herói com níveis), `arthur, joana, ryan, lara, pai, crianca[]`. Todos usam `G.x.ator(...)` igual ao herói. Chame `G.R.inicio()` no começo de cada plano, senão quem não está no plano aparece.
- Arthur dos 312 amigos = `{ nivel: 5 }` (armadura verde e dourada, sem a logo). Só o herói usa a logo BUDUGA.

## Fim de tarde de férias, objetos e contador
- `S.quadro(T, { verao: 1 })`: céu roxo e laranja, sem chuva. `verao: 0` = noite de chuva (chegada do monstro).
- `motor_hd/coisas.js`: `K.moto`, `K.caminhao`, `K.mesa` (pizza), `K.bola`, `K.trilha` (raio atrás de quem corre) e `K.contador(n, t, { cor, de })`. `K.quadro()` no começo do plano.
- `{ fogo: 0..2 }` controla a chama do nível 2; `{ alcance: 3.9 }` encurta o laser do nível 4 (senão ele atravessa a mesa).
- Reduza a força da luz do poder para 55% no fim de tarde, senão lava as cores.
- Exemplo completo: `ferias/` (parte 1, 0 a 24,5 s).

## Cabelo: raiz presa, só a ponta balança
Pedido do Thiago (dez/2026): o cabelo não pode balançar como gelatina nem abrir careca. Em `heroi.js` o balanço é por mecha (`uFio`, no shader): zero na raiz, cresce do meio até a ponta, para rápido e nunca entra na cabeça. Há uma camada na cor do cabelo da testa para cima.
- Nunca volte a entortar ou esticar o grupo inteiro do cabelo.
- Franja reta nasce no alto da cabeça e desce por cima; franja que nasce na testa mostra um degrau.
- Confira com a cabeça inclinada para baixo e para cima, e com 6 a 8 quadros seguidos.
- O topo do cabelo (acima da testa) fica 100% parado. Só pontas penduradas e rabo de cavalo se mexem, pouco. Pescoço quase parado na corrida.
- **Teste obrigatório** ao mudar cabelo ou criar personagem: `teste_cabelo/` sacode todos com força, de 4 lados. Se aparecer pele acima da testa, não entregue.

## Cenários e peças de história (`motor_hd/cenicos.js`)
`K2 = criaCenicos(C)`: sala de aula, sofá, chave "MODO MÃE", planeta com olhos, calendário, contrato, festa, brigadeiro, ônibus escolar, controles (com e sem plástico), mão azul do joinha (`K2.mao`, `K2.megaMao`), ponteiro gigante, pedras, tábuas que quebram, relógio digital (`K2.hora`).
- Vídeo inteiro de exemplo: `ferias/` (`comum.js` + `cena.js` a `cena4.js`, 126 cortes, 2:57). O último plano usa a mesma função da abertura com o tempo recuado (`abertura(T - FINAL, 0)`): é assim que se faz o loop de imagem.
- Personagem encostado nas lojas: `S.sombraPredios(false)` e `S.sol(0.6)`, senão o prédio escurece o rosto.
- Câmera em volta do herói na rua: os carros parados ficam em x = ±8,7. Não passe por dentro deles.
- Gravação longa na nuvem: em pedaços de uns 14 s, pulando os que já ficaram prontos.
