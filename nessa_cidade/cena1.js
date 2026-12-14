// Cena 1 (0 a 31 s): a regra da cidade, o Max e os milionários de nome esquisito
import { prepara } from './comum.js';
export default async function (C) {
  const { olha, V, lerp, sai, rampa, mistura, fx, q } = C;
  const { R, E, W, Y, P, placa, cabeca, povo, pilhaReais, papagaio, bikeOuro } = await prepara(C);
  const Z = 14;   // fila dos atores na praça (olhando para +Z, câmera em z maior, torre do relógio atrás)

  // "Nessa cidade," - aberto da praça, gente em festa, chuva de notas
  P(0, (u, T) => {
    const b = R.ator('Budu', olha(0, Z, 0, 40, Y), mistura('acena', 'vitoria', 0.5 + 0.5 * Math.sin(T * 6)), 'rindo', null, E.BUDU);
    povo('festa', { centro: [0, Z + 1], raio: 9, n: 8, buraco: 3.5, T });
    fx.notas([0, Y, Z], T, { raio: 8, alt: 14, n: 110 });
    return C.enquadra(b, 'aberto', { ang: 6, alt: 5, mira: 1.1, dist: 24 });
  });
  // "quando alguém fala o seu nome," - a Nora chama o Budu
  P(q(1, 'quando'), (u, T) => {
    const b = R.ator('Budu', olha(1.6, Z, -1.6, Z, Y), 'empe', 'curioso', null, E.BUDU);
    const n = R.ator('Nora', olha(-1.6, Z - 0.4, 1.6, Z, Y), 'acena', 'falando', null, { ...E.NORA, fala: true });
    return C.enquadra([b, n], 'corpo', { ang: 10, alt: 2.6, mira: 0.8 });
  });
  // "você ganha um real." - +R$1 pula na cabeça
  P(q(1, 'voce'), (u, T) => {
    const b = R.ator('Budu', olha(0, Z, 0, 40, Y), T > W(1, 11) ? 'acena' : 'empe', T > W(1, 11) ? 'rindo' : 'feliz', null, E.BUDU);
    const cam = C.enquadra(b, 'medio', { ang: 14, lado: 0.8, alt: 3, mira: 0.95 });
    return placa(cam, cabeca(b, 1.9), '+R$1', { larg: 2.2, alt: 1.3, t0: W(1, 11) });
  });
  // "Falou duas vezes?" - Nora e Zeca falam, +R$1 empilha
  P(q(2), (u, T) => {
    const b = R.ator('Budu', olha(0, Z, 0, 40, Y), 'empe', 'feliz', null, E.BUDU);
    R.ator('Nora', olha(-2.8, Z - 0.6, 0, Z, Y), 'aponta', 'falando', null, { ...E.NORA, fala: true });
    R.ator('Zeca', olha(2.8, Z - 0.6, 0, Z, Y), 'aponta', 'falando', null, { ...E.ZECA, fala: true });
    const { n, t0 } = pilhaReais([q(2), q(2, 'vezes')], T);
    const cam = C.enquadra(b, 'corpo', { ang: 0, alt: 3, mira: 0.8, dist: 14 });
    return placa(cam, cabeca(b, 1.9 + n * 0.25), Array(n).fill('+R$1').join('\n'), { larg: 2, alt: 0.9 * n, t0 });
  });
  // "Dois reais." - de baixo, braços abertos, placa grande, rosto troca no plim
  P(q(3), (u, T) => {
    const k = T > q(3, 'reais');
    R.ator('Budu', olha(0, Z, 0, 40, Y), { RightShoulder: [150, 0, 40], LeftShoulder: [150, 0, -40] }, k ? 'rindo' : 'susto', { Neck: [-8, 0, 0] }, E.BUDU);
    fx.notas([0, Y, Z], T, { raio: 3, alt: 9, n: 40 });
    const cam = [V(-1.4, lerp(4.4, 4.2, u), lerp(23, 22, u)), V(0, 5.4, Z), 52];
    return placa(cam, [0.3, 8.4, Z + 0.2], '+R$2', { larg: 4.6, alt: 2.6, tilt: -7, t0: q(3) + 0.05 });
  }, { livre: true });
  // "Falou mil vezes?" - o povo inteiro fala o nome
  P(q(4), (u, T) => {
    const b = R.ator('Budu', olha(0, Z, 0, 40, Y), 'empe', 'susto', null, E.BUDU);
    povo('fala', { centro: [0, Z + 1], raio: 10, n: 10, buraco: 3.5, olhaPara: [0, Z], T, semente: 2 });
    return C.enquadra(b, 'aberto', { ang: -12, alt: 11, mira: 0.4, dist: 20 });
  });
  // "Você tá rico." - de cima, pilha de notas e +R$1000
  P(q(5), (u, T) => {
    const b = R.ator('Budu', olha(0, Z, 0, 40, Y), 'vitoria', 'rindo', null, E.BUDU);
    fx.pilhaNotas([0, Y, Z], { raio: 3.2, n: 120, semente: 3 });
    fx.notas([0, Y, Z], T, { raio: 5, alt: 10, n: 50 });
    const cam = [V(lerp(5, 4, u), 17, lerp(31, 29, u)), V(0, 3, Z - 1), 55];
    return placa(cam, cabeca(b, 2.2), '+R$1000', { larg: 3, alt: 1.3, borda: '#ffe03a', t0: q(5) + 0.05 });
  }, { livre: true });
  // "Mas se ninguém falar seu nome por um dia inteiro…" - Budu sozinho na praça vazia
  P(q(6), (u, T) => {
    const b = R.ator('Budu', olha(0, Z, 0, 40, Y), 'empe', T > q(6, 'dia') ? 'triste' : 'nervoso', { Neck: [-10, 0, 0] }, E.BUDU);
    const cam = C.enquadra(b, 'aberto', { ang: 30, alt: 4, mira: 0.8, dist: 20 });
    return placa(cam, [0, 9, Z - 2], 'NINGUÉM FALOU\nSEU NOME', { larg: 4.4, alt: 2, borda: '#ff5050', t0: q(6, 'ninguem') });
  });
  // "você começa a sumir." - as pernas ficam transparentes
  P(q(6, 'comeca') - 0.2, (u, T) => {
    const k = sai(rampa(q(6, 'comeca'), q(7, 'pes') + 0.3)) * 0.72;
    R.ator('Budu', olha(0, Z, 0, 40, Y), 'sustoP', 'susto', { Neck: [25, 0, 0] }, { ...E.BUDU, sumir: k });
    return [V(2.4, 3.6, Z + 9), V(0, 2.4, Z), 48];
  }, { livre: true });
  // "Pelos pés." - inserto nos pés sumindo
  P(q(7), (u, T) => {
    const k = 0.72 + 0.1 * sai(u);
    R.ator('Budu', olha(0, Z, 0, 40, Y), 'sustoP', 'susto', { Neck: [30, 0, 0] }, { ...E.BUDU, sumir: k });
    return [V(1.2, 1.8, Z + 6), V(0, 1.4, Z), 45];
  }, { livre: true });
  // "O Max é o garoto mais rico da minha escola." - o metido com placa MAX e notas no chão
  P(q(8), (u, T) => {
    const m = R.ator('Max', olha(0, Z, 0, 40, Y), { RightShoulder: [20, 0, 30], LeftShoulder: [20, 0, -30] }, 'orgulhoso', { Neck: [-6, 10, 0] }, E.MAX);
    fx.pilhaNotas([2.6, Y, Z + 0.5], { raio: 1.8, n: 50, semente: 5 }); fx.pilhaNotas([-2.6, Y, Z + 0.2], { raio: 1.5, n: 40, semente: 7 });
    const cam = C.enquadra(m, 'medio', { ang: -14, alt: 3, mira: 0.95 });
    return placa(cam, cabeca(m, 1.8), 'MAX', { larg: 3.6, alt: 1.6, borda: '#ffe03a', tilt: 4, t0: q(8, 'max') });
  });
  // "da minha escola." - o Max e os colegas olhando para ele
  P(q(8, 'escola') - 0.25, (u, T) => {
    const m = R.ator('Max', olha(0, Z, 0, 40, Y), 'bracosCruzados', 'esperto', null, E.MAX);
    R.ator('Budu', olha(-3, Z + 1.5, 0, Z, Y), 'empe', 'tedio', null, E.BUDU);
    R.ator('Nora', olha(3, Z + 1.5, 0, Z, Y), 'empe', 'desconfiado', null, E.NORA);
    return C.enquadra([m], 'corpo', { ang: 0, alt: 3.5, mira: 0.8, dist: 15 });
  });
  // "O nome dele é curto e fácil." - placa M A X
  P(q(9), (u, T) => {
    const m = R.ator('Max', olha(0, Z, 0, 40, Y), 'maosNaCintura', 'esperto', null, E.MAX);
    const cam = C.enquadra(m, 'corpo', { ang: 22, alt: 3, mira: 0.85 });
    return placa(cam, cabeca(m, 2), 'M • A • X', { larg: 4, alt: 1.4, borda: '#43f08a', t0: q(9, 'curto') });
  });
  // "Os professores gritam o dia inteiro:" - professor aponta e grita
  P(q(10), (u, T) => {
    const p = R.ator('Prof', olha(-1.2, Z, 2.5, Z + 6, Y), 'aponta', 'gritando', { Neck: [0, -10, 0] }, { ...E.PROF, fala: true });
    R.ator('Max', olha(2.8, Z - 2, -1.2, Z, Y), 'empe', 'esperto', null, E.MAX);
    return [V(0.4, 3.8, Z + 9), V(0, 3.4, Z - 0.5), 50];
  }, { livre: true });
  // "Max, senta!" / "Max, para com isso!" / "Max, isso é o alarme de incêndio!" - cada grito empilha +R$1
  const gritos = [W(10, 6), W(11, 0), W(12, 0)];
  P(gritos[0] - 0.15, (u, T) => {
    const m = R.ator('Max', olha(0, Z, -2, 40, Y), 'maosNaCintura', 'esperto', null, E.MAX);
    const { n, t0 } = pilhaReais(gritos, T);
    const cam = C.enquadra(m, 'medio', { ang: -10, alt: 3, mira: 0.95 });
    return placa(cam, cabeca(m, 1.9 + n * 0.25), Array(n).fill('+R$1').join('\n'), { larg: 2, alt: 0.9 * n, t0 });
  });
  P(gritos[1] - 0.1, (u, T) => {
    const p = R.ator('Prof', olha(-2.2, Z, 1.6, Z + 1.2, Y), mistura('aponta', 'sustoP', 0.3), 'bravo', null, { ...E.PROF, fala: true });
    const m = R.ator('Max', olha(1.6, Z + 1.2, -2.2, Z, Y), 'bracosCruzados', 'esperto', null, E.MAX);
    const { n, t0 } = pilhaReais(gritos, T);
    const cam = C.enquadra([p, m], 'corpo', { ang: 8, alt: 3, mira: 0.8 });
    return placa(cam, cabeca(m, 1.9 + n * 0.25), Array(n).fill('+R$1').join('\n'), { larg: 2, alt: 0.9 * n, t0 });
  });
  P(gritos[2] - 0.1, (u, T) => {
    const p = R.ator('Prof', olha(-2.2, Z, 1.6, Z + 1.2, Y), 'sustoP', 'gritando', null, { ...E.PROF, fala: true });
    const m = R.ator('Max', olha(1.6, Z + 1.2, -2.2, Z, Y), 'empe', 'rindo', null, E.MAX);
    const { n, t0 } = pilhaReais(gritos, T);
    if (T > q(12, 'alarme')) fx.clarao(0.18 * (0.5 + 0.5 * Math.sin(T * 25)), '#ff2020');
    const cam = C.enquadra([p, m], 'corpo', { ang: -16, alt: 3, mira: 0.8 });
    return placa(cam, cabeca(m, 1.9 + n * 0.25), Array(n).fill('+R$1').join('\n'), { larg: 2, alt: 0.9 * n, t0 });
  });
  // "Plim, plim, plim." - a cada plim: zoom leve, a placa cresce e o rosto muda
  const plins = [W(13, 0), W(13, 1), W(13, 2)];
  const rostos = ['feliz', 'rindo', 'esperto'];
  plins.forEach((t, i) => P(t, (u, T) => {
    const m = R.ator('Max', olha(0, Z, 0, 40, Y), mistura('maosNaCintura', 'vitoria', i / 2), rostos[i], null, E.MAX);
    const d = 9 - i * 1.6, cam = [V(0.6, 5.2, Z + d), V(0, 5 + i * 0.25, Z), 48 - i * 4];
    return placa(cam, cabeca(m, 1.8), `+R$${i + 1}`, { larg: 2.4 + i * 0.6, alt: 1.3 + i * 0.3, borda: ['#43f08a', '#ffe03a', '#ff5fb4'][i], tilt: [-4, 4, -6][i], t0: t });
  }, { livre: true }));
  // "Ele comprou uma bicicleta de ouro…"
  P(q(14), (u, T) => {
    const m = R.ator('Max', olha(-1.2, Z, 0, 40, Y), 'mostra', 'rindo', null, E.MAX);
    bikeOuro([2.2, Y, Z], 70);
    const cam = C.enquadra([m], 'corpo', { ang: 16, lado: 1.4, alt: 2.5, mira: 0.8 });
    return placa(cam, [0.4, 8.4, Z], 'BICICLETA\nDE OURO', { larg: 4.6, alt: 2, borda: '#ffe03a', tilt: -5, t0: q(14, 'bicicleta') });
  });
  // "…e depois outra bicicleta de ouro," - duas bicicletas
  P(q(14, 'depois'), (u, T) => {
    const m = R.ator('Max', olha(0, Z, 0, 40, Y), 'maosNaCintura', 'orgulhoso', null, E.MAX);
    bikeOuro([-2.6, Y, Z + 0.4], 80, 'a'); bikeOuro([2.6, Y, Z + 0.4], 100, 'b');
    const cam = C.enquadra([m], 'aberto', { ang: -8, alt: 4, mira: 0.7, dist: 15 });
    return placa(cam, [0, 8.6, Z], 'x2', { larg: 2, alt: 1.3, borda: '#ffe03a', t0: q(14, 'outra') });
  });
  // "só pro outro pé." - um pé em cada bicicleta
  P(q(14, 'so') - 0.1, (u, T) => {
    R.ator('Max', { ...olha(0, Z, 0, 40, Y + 1.0) }, { RightHip: [0, 0, 28], LeftHip: [0, 0, -28], RightShoulder: [0, 0, 70], LeftShoulder: [0, 0, -70] }, 'rindo', null, E.MAX);
    bikeOuro([-1.9, Y, Z], 0, 'a'); bikeOuro([1.9, Y, Z], 0, 'b');
    return [V(0.8, 3.2, Z + 12), V(0, 2.8, Z), 50];
  }, { livre: true });
  // "Ele tem até um papagaio que só fala "Max"."
  P(q(15), (u, T) => {
    const m = R.ator('Max', olha(0, Z, 0, 40, Y), 'mostra', 'orgulhoso', null, E.MAX);
    const mao = [1.5, Y + 4.05, Z + 0.4];   // no ombro do Max (lado esquerdo da tela)
    papagaio(mao, 0, T, T > q(15, 'fala'), 1.6);
    const cam = C.enquadra(m, 'medio', { ang: 18, lado: 0.8, alt: 3, mira: 0.9 });
    return T > q(15, 'max') - 0.1 ? placa(cam, [mao[0] + 0.6, mao[1] + 1.8, mao[2]], 'MAX! MAX!', { larg: 2.6, alt: 1.1, borda: '#2ecc40', t0: q(15, 'max') - 0.1 }) : cam;
  });
  // "Ele ganha dinheiro dormindo." - dorme no sofá e o papagaio não para
  P(q(16), (u, T) => {
    fx.pilhaNotas([0, Y, Z], { raio: 3, n: 110, semente: 9 });
    const m = R.ator('Max', { x: 0, z: Z + 2.5, y: Y + 0.55, ang: Math.PI, inclina: 1.5 }, 'empe', 'dormindo', { Neck: [0, 0, 8] }, E.MAX);
    papagaio([2.4, Y, Z + 2], 0.5, T, true, 1.6);
    const ts = [q(16) + 0.15, q(16, 'dinheiro'), q(16, 'dormindo')]; const { n, t0 } = pilhaReais(ts, T);
    const cam = [V(1.2, 10.5, Z + 4.5), V(0, 1, Z), 52];
    return placa(cam, [0, 4 + n * 0.45, Z - 1], Array(n).fill('+R$1').join('\n'), { larg: 2, alt: 0.9 * n, t0 });
  }, { livre: true });
  // "Mas os milionários de verdade têm nomes esquisitos." - placa grande na praça
  P(q(17), (u, T) => {
    const b = R.ator('Budu', olha(0, Z, 0, 40, Y), 'pensa', 'curioso', null, E.BUDU);
    const cam = C.enquadra(b, 'aberto', { ang: -24, alt: 3, mira: 1.2, dist: 18 });
    return placa(cam, [0, 9.5, Z - 3], 'MILIONÁRIOS\nDE VERDADE', { larg: 5, alt: 2.2, borda: '#ffe03a', tilt: -4, t0: q(17, 'milionarios') });
  });
  // "Tem uma moça que se chama Ok."
  P(q(18), (u, T) => {
    const o = R.ator('Ok', olha(0, Z, 0, 40, Y), 'acena', 'feliz', null, E.OK);
    const cam = C.enquadra(o, 'medio', { ang: 10, alt: 3, mira: 0.95 });
    return placa(cam, cabeca(o, 1.9), 'OK', { larg: 2.4, alt: 1.4, borda: '#ff5fb4', t0: q(18, 'ok') });
  });
  // "Toda vez que alguém fala "ok"," - dois figurantes conversando, ela ao fundo
  P(q(19), (u, T) => {
    R.ator('Zeca', olha(-1.6, Z + 2, 1.6, Z + 2, Y), 'empe', 'falando', null, { ...E.ZECA, fala: true });
    R.ator('Nora', olha(1.6, Z + 2, -1.6, Z + 2, Y), 'empe', 'feliz', null, E.NORA);
    const o = R.ator('Ok', olha(0, Z - 3, 0, 40, Y), T > q(19, 'ok') ? 'vitoria' : 'empe', T > q(19, 'ok') ? 'rindo' : 'neutro', null, E.OK);
    const cam = [V(0, 3.6, Z + 12), V(0, 3, Z), 50];
    return T > q(19, 'ok') ? placa(cam, cabeca(o, 1.9), '+R$1', { larg: 1.8, alt: 1, t0: q(19, 'ok') }) : cam;
  });
  // "ela ganha um real." - a Ok ri, +R$1 OK
  P(q(19, 'ela'), (u, T) => {
    const o = R.ator('Ok', olha(0, Z, 0, 40, Y), 'vitoria', 'rindo', null, E.OK);
    const cam = C.enquadra(o, 'medio', { ang: -12, alt: 3, mira: 0.95 });
    return placa(cam, cabeca(o, 2.1), '+R$1\nOK', { larg: 2.8, alt: 2, borda: '#ff5fb4', t0: q(19, 'ela') });
  });
  // fim do trecho 1 (a cena 2 continua em q(20))
  P(q(20), (u, T) => {
    const o = R.ator('Ok', olha(0, Z, 0, 40, Y), 'vitoria', 'rindo', null, E.OK);
    return C.enquadra(o, 'aberto', { ang: 0, alt: 4 });
  });
}
