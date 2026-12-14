// Cena 2 (31 a 68 s): Ok, Mano, o bebê Pizza, o Ignácio (Buduguinha), a Nora e o Max no estádio
import { prepara } from './comum.js';
import { atalho } from './planos.js';
export default async function (C) {
  const K = await prepara(C); const { R, E, Y, W, placa, cabeca, povo, cx, cofrinho, piscinaOuro, estadio, torcida, EST, contador } = K;
  const { q, V, lerp, sai, rampa, fx, mistura } = C; const U = atalho(C, K); const Z = 14;
  const B = E.BUDU;

  // "A Ok tem três mansões e um jatinho."
  U(q(20), [['Ok', E.OK, 0, Z, 'acena', 'orgulhoso']], (at, u, T) => {
    C.obj('CasaB', [-11, Y, Z - 12], { id: 'm1' }); C.obj('CasaB', [0, Y, Z - 16], { id: 'm2' }); C.obj('CasaB', [11, Y, Z - 12], { id: 'm3' });
    return [V(lerp(2, 0, u), 4.5, Z + 20), V(0, 6, Z - 4), 55];
  }, { placas: [['3 MANSÕES', { em: [0, 13.5, Z - 8], larg: 4.4, alt: 1.4, borda: '#ffe03a', t0: q(20, 'mansoes') }],
    ['+ 1 JATINHO', { em: [0, 11.5, Z - 8], larg: 4.4, alt: 1.3, borda: '#43f08a', t0: q(20, 'jatinho') }]] });
  // "E tem um cara chamado Mano."
  U(q(21), [['Mano', E.MANO, 0, Z, 'maosNaCintura', 'esperto']], { tipo: 'medio', ang: 14, alt: 3, mira: 0.95 },
    { placas: [['MANO', { larg: 3, alt: 1.4, borda: '#ff5050', t0: q(21, 'mano') }]] });
  // "Toda vez que alguém fica bravo e fala "Mano, sério?"…"
  U(q(22), [['Zeca', E.ZECA, -1.8, Z, 'empe', 'bravo', { ox: 1.8, oz: Z, fala: true }], ['Nora', E.NORA, 1.8, Z, 'aponta', 'nervoso', { ox: -1.8, oz: Z }]],
    { tipo: 'corpo', ang: 0, alt: 3, mira: 0.8 },
    { placas: [['MANO, SÉRIO?', { em: 0, h: 2.2, larg: 3.6, alt: 1.3, borda: '#ffffff', t0: q(22, 'mano') }]] });
  // "…o Mano recebe." - na piscina, +R$1
  U(q(22, 'recebe') - 0.3, [['Mano', E.MANO, 0, Z, 'vitoria', 'rindo']], { tipo: 'medio', ang: -12, alt: 3, mira: 0.95 },
    { placas: [['+R$1', { larg: 2, alt: 1.1, t0: q(22, 'recebe') }]] });
  // "Ele tem uma piscina de ouro, com água de ouro."
  U(q(23), [['Mano', E.MANO, 0, Z + 0.5, { RightShoulder: [10, 0, 100], LeftShoulder: [10, 0, -100] }, 'rindo', { y: -1.6 }]], (at, u, T) => {
    piscinaOuro([0, Y - 0.2, Z], T); fx.notas([0, Y, Z], T, { raio: 4, alt: 8, n: 30 });
    return [V(lerp(6, 4, u), 7, Z + 12), V(0, 1.5, Z), 50];
  }, { placas: [['PISCINA DE OURO', { em: [0, 6.5, Z - 2], larg: 5, alt: 1.3, borda: '#ffe03a', t0: q(23, 'piscina') }]] });
  U(q(23, 'agua'), [['Mano', E.MANO, 0, Z + 0.5, { RightShoulder: [10, 0, 100], LeftShoulder: [10, 0, -100] }, 'orgulhoso', { y: -1.6 }]], (at, u, T) => {
    piscinaOuro([0, Y - 0.2, Z], T);
    return [V(2.5, 3.2, Z + 9.5), V(0, 1.2, Z), 48];
  });
  // "Ano passado, uma família deu o nome de Pizza pro bebê."
  U(q(24), [['PaiPizza', E.PAIPIZZA, -1.8, Z, 'acena', 'feliz'], ['MaePizza', E.MAEPIZZA, 1.8, Z, 'empe', 'feliz'], ['Bebe', E.BEBE, 0, Z + 1.5, 'acena', 'rindo']], (at, u, T) => {
    return C.enquadra(at.slice(0, 2), 'corpo', { ang: 6, alt: 3, mira: 0.7 });
  }, { placas: [['PIZZA', { em: [0, 4.2, Z + 1.5], larg: 2.6, alt: 1.2, borda: '#ff9f43', t0: q(24, 'pizza') }]] });
  // "Agora, toda vez que alguém pede uma pizza,"
  U(q(25), [['Zeca', E.ZECA, 0, Z, 'mostra', 'falando', { fala: true }]], (at, u, T) => {
    C.obj('Pizza', [2.2, Y, Z + 0.5], { ang: 200, esc: 0.6 });
    return C.enquadra(at, 'medio', { ang: 16, alt: 3, mira: 0.9, lado: 0.8 });
  }, { placas: [['UMA PIZZA!', { h: 2, larg: 3, alt: 1.2, borda: '#ff9f43', t0: q(25, 'pede') }]] });
  // "…o bebê ganha um real."
  U(q(25, 'bebe') - 0.2, [['Bebe', E.BEBE, 0, Z, 'vitoria', 'rindo']], () => [V(0.6, 2.2, Z + 6), V(0, 1.3, Z), 42],
    { placas: [['+R$1', { em: [0, 2.9, Z], larg: 1.8, alt: 1, t0: q(25, 'real') - 0.25 }]] });
  // "Ele tem uma casa." / "Ele tem dois anos."
  U(q(26), [['Bebe', E.BEBE, 0, Z, 'maosNaCintura', 'orgulhoso']], (at, u, T) => { C.obj('CasaB', [0, Y, Z - 9], { id: 'm2' }); return [V(lerp(4, 3, u), 4, Z + 14), V(0, 5, Z - 4), 55]; },
    { placas: [['CASA DO PIZZA', { em: [0, 16.5, Z - 9], larg: 5, alt: 1.3, borda: '#ff9f43', t0: q(26) + 0.1 }]] });
  U(q(27), [['Bebe', E.BEBE, 0, Z, { RightShoulder: [90, 0, 30] }, 'esperto']], () => [V(0, 1.8, Z + 4.5), V(0, 1.4, Z), 42],
    { placas: [['2 ANOS', { em: [0, 3.3, Z], larg: 1.8, alt: 0.8, borda: '#43f08a', t0: q(27, 'anos') }]] });
  // "E eu?" - o Buduguinha aponta para si
  U(q(28), [['Budu', B, 0, Z, { RightShoulder: [60, 0, -40] }, 'curioso']], { tipo: 'quase', ang: 8, alt: 3.5, mira: 0.95 });
  // "Meu nome é Ignácio."
  U(q(29), [['Budu', B, 0, Z, 'maosNaCintura', 'orgulhoso']], { tipo: 'medio', ang: -10, alt: 3, mira: 0.95 },
    { placas: [['IGNÁCIO', { larg: 3.6, alt: 1.3, borda: '#43f08a', t0: q(29, 'ignacio') }]] });
  // "Ninguém fala Ignácio, é comprido demais."
  U(q(30), [['Budu', B, 0, Z, 'empe', 'triste'], ['Zeca', E.ZECA, -3, Z + 1.5, 'empe', 'tedio', { ox: 0, oz: Z }], ['Nora', E.NORA, 3, Z + 1.5, 'empe', 'tedio', { ox: 0, oz: Z }]],
    { tipo: 'corpo', alvo: 0, ang: 0, alt: 3, mira: 0.8, dist: 14 },
    { placas: [['I-G-N-Á-C-I-O', { em: 0, h: 2, larg: 5.4, alt: 1.2, borda: '#ff5050', tilt: -4, t0: q(30, 'comprido') }]] });
  // "Todo mundo me chama de Nacinho."
  U(q(31) + 0.05, [['Zeca', E.ZECA, -2, Z, 'acena', 'falando', { fala: true }], ['Nora', E.NORA, 2, Z, 'acena', 'falando', { fala: true }]], { tipo: 'corpo', ang: 0, alt: 3, mira: 0.8 },
    { placas: [['NACINHO!', { em: [0, 7.4, Z], larg: 3.6, alt: 1.3, borda: '#ffffff', t0: q(31, 'nacinho') }]] });
  // "E apelido não conta." / "Nem um centavo."
  U(q(32), [['Budu', B, 0, Z, 'empe', 'nervoso']], { tipo: 'medio', ang: 12, alt: 3, mira: 0.95 },
    { placas: [['+R$0', { larg: 2.2, alt: 1.2, borda: '#ff5050', t0: q(32, 'conta') }]] });
  U(q(33), [['Budu', B, 0, Z, 'decepcionado', 'triste']], { tipo: 'quase', ang: -8, alt: 3.5, mira: 0.95 });
  // "Meu cofrinho tá tão vazio que faz eco."
  U(q(34), [['Budu', B, 0, Z, { RightShoulder: [60, 0, -15], LeftShoulder: [60, 0, 15] }, 'triste']], (at, u, T) => {
    cofrinho([0, Y + 2.6, Z + 1.3], Math.PI, 1.1);
    return [V(0.8, 4, Z + 7), V(0, 3.4, Z), 45];
  }, { placas: [['eco... eco...', { em: [0, 6.6, Z + 1.3], larg: 3.4, alt: 1, borda: '#9fa8b8', t0: q(34, 'eco') }]] });
  // "Minha melhor amiga, a Nora, fala meu nome completo toda manhã,"
  U(q(35), [['Nora', E.NORA, 0, Z, 'acena', 'feliz']], { tipo: 'medio', ang: 10, alt: 3, mira: 0.95 },
    { placas: [['NORA', { larg: 2.6, alt: 1.2, borda: '#ff5fb4', t0: q(35, 'nora') }]] });
  U(q(35, 'fala'), [['Nora', E.NORA, -1.8, Z, 'acena', 'falando', { ox: 1.8, oz: Z, fala: true }], ['Budu', B, 1.8, Z, 'empe', 'feliz', { ox: -1.8, oz: Z }]],
    { tipo: 'corpo', ang: 0, alt: 3, mira: 0.8 },
    { placas: [['IGNÁCIO!', { em: 0, h: 2.1, larg: 3.2, alt: 1.2, borda: '#ffffff', t0: q(35, 'nome') }]] });
  // "…só pra me manter vivo."
  U(q(35, 'so'), [['Budu', B, 0, Z, 'vitoria', 'rindo']], { tipo: 'medio', ang: -12, alt: 3, mira: 0.95 },
    { placas: [['+R$1', { larg: 2, alt: 1.1, t0: q(35, 'vivo') }]] });
  // "Um real por dia." / "Essa é a minha renda inteira."
  U(q(36), [['Budu', B, 0, Z, { RightShoulder: [90, 0, 0] }, 'neutro']], { tipo: 'corpo', ang: 14, alt: 3, mira: 0.8 },
    { placas: [['R$1 POR DIA', { h: 2, larg: 3.6, alt: 1.2, borda: '#43f08a', t0: q(36) + 0.1 }]] });
  U(q(37), [['Budu', B, 0, Z, { RightShoulder: [30, 0, 45], LeftShoulder: [30, 0, -45] }, 'tedio']], { tipo: 'medio', ang: 0, alt: 3, mira: 0.95 },
    { placas: [['RENDA TOTAL: R$1', { larg: 4.4, alt: 1.2, borda: '#9fa8b8', t0: q(37, 'renda') }]] });
  // "Uma curiosidade que ninguém liga:"
  U(q(38), [['Budu', B, 0, Z, 'pensa', 'curioso']], { tipo: 'corpo', ang: -20, alt: 3, mira: 0.8 },
    { placas: [['CURIOSIDADE', { h: 2, larg: 4, alt: 1.2, borda: '#2e86de', t0: q(38, 'curiosidade') }]] });
  // "quando uma multidão fala um nome junto, cada voz conta."
  U(q(38, 'quando'), [['Budu', B, 0, Z + 3, 'empe', 'feliz']], (at, u, T) => {
    povo('fala', { centro: [0, Z], raio: 9, n: 10, buraco: 1, olhaPara: [0, Z + 3], T, semente: 4 });
    return [V(lerp(-3, 3, u), 10, Z + 18), V(0, 2, Z), 55];
  }, { placas: [['CADA VOZ = R$1', { em: [0, 9, Z - 2], larg: 4.4, alt: 1.3, borda: '#ffe03a', t0: q(38, 'cada') }]] });
  // "O Max fez isso uma vez num jogo de futebol." - estádio
  const [ex, ez] = EST;
  U(q(39), [], (at, u, T) => { estadio(T); torcida('mudo', { T }); return [V(ex + lerp(-30, -20, u), 28, ez + 40), V(ex, 6, ez - 40), 60]; },
    { placas: [['JOGO DE FUTEBOL', { em: [ex, 20, ez - 40], larg: 7, alt: 1.6, borda: '#43f08a', t0: q(39, 'futebol') }]] });
  // "Mil pessoas gritaram "Max"."
  U(q(40), [['Max', E.MAX, ex, ez - 30, 'vitoria', 'rindo']], (at, u, T) => {
    estadio(T); torcida('grita', { T });
    return [V(ex + 4, 5, ez - 14), V(ex, 8, ez - 50), 62];
  }, { placas: [['MAX! MAX! MAX!', { em: [ex, 21, ez - 66], larg: 9, alt: 2.2, borda: '#ffe03a', t0: q(40, 'max') }]] });
  // "Ele comprou o estádio."
  U(q(41), [['Max', E.MAX, ex, ez - 30, 'maosNaCintura', 'orgulhoso']], (at, u, T) => {
    estadio(T); torcida('festa', { T }); fx.notas([ex, Y, ez - 30], T, { raio: 6, alt: 12, n: 60 });
    return [V(ex + lerp(8, 5, u), 4, ez - 20), V(ex, 5, ez - 34), 55];
  }, { placas: [['ESTÁDIO DO MAX', { em: [ex, 9, ez - 32], larg: 5.4, alt: 1.4, borda: '#ffe03a', t0: q(41, 'estadio') }]] });
}
