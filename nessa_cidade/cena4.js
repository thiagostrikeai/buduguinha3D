// Cena 4 (146 s ao fim): o caminhão de sorvete no estádio, o coro "Geraldo" e o final
import { prepara } from './comum.js';
import { atalho } from './planos.js';
export default async function (C) {
  const K = await prepara(C); const { R, E, Y, W, placa, cabeca, povo, cx, estadio, torcida, caminhao, contador, piscinaOuro, EST } = K;
  const { q, V, lerp, sai, rampa, fx, mistura } = C; const U = atalho(C, K); const Z = 14;
  const B = E.BUDU, PAI = E.PAI; const [ex, ez] = EST;
  const TX = ex - 2, TZ = ez - 30;   // caminhão no meio do campo
  const est = (T, modo = 'mudo', o = {}) => { estadio(T); torcida(modo, { T, olhaPara: o.olha || [TX, TZ] }); };
  const cam = (T) => caminhao([TX, Y, TZ]);
  const teto = Y + 5.8;   // altura do teto do caminhão (onde Nora e Budu sobem)

  // "Então eu peguei a chave do caminhão de sorvete."
  U(q(86), [['Budu', B, -4.5, Z + 3, { RightShoulder: [120, 0, 10] }, 'esperto']], (at, u, T) => {
    caminhao([1, Y, Z - 3]); return [V(lerp(-8, -6, u), 4.5, Z + 15), V(-1, 3.5, Z), 55];
  }, { placas: [['CHAVE!', { em: 0, h: 2, larg: 2.8, alt: 1.1, borda: '#ffe03a', t0: q(86, 'chave') }]] });
  // "A Nora sentou no teto."
  U(q(87), [['Nora', E.NORA, 1.5, Z - 3, 'acena', 'rindo', { y: 5.6 }]], (at, u, T) => { caminhao([1, Y, Z - 3]); return [V(lerp(-7, -5, u), 5, Z + 14), V(1, 5, Z - 3), 55]; });
  // "A cabeça do pai foi no porta-copo."
  U(q(88), [['Pai', PAI, 5.4, Z - 0.6, 'empe', 'feliz', { soCabeca: true, y: -1.2 }]], (at, u, T) => {
    caminhao([1, Y, Z - 3]); cx('#bdc3c7', 5.4, Y + 2.7, Z - 0.6, 1.3, 0.35, 1.3);
    return [V(6.5, 4.2, Z + 6), V(5.4, 3.4, Z - 0.6), 42];
  }, { placas: [['PORTA-COPO', { em: [5.4, 5.8, Z - 0.6], larg: 3, alt: 0.9, borda: '#9fa8b8', t0: q(88, 'portacopo') }]] });
  // "A gente entrou direto no campo e ligou a musiquinha."
  U(q(89), [], (at, u, T) => {
    est(T, 'vira'); const z = TZ + lerp(30, 0, sai(u)); caminhao([TX, Y, z]);
    R.ator('Nora', C.olha(TX, z, TX, z + 40, teto), 'vitoria', 'rindo', null, E.NORA);
    return [V(ex + 14, 5, ez + 8), V(TX, 3, z), 55];
  });
  // "Plim, plim, plim." - a cada plim a torcida vira e a câmera chega mais perto
  [W(90, 0), W(90, 1), W(90, 2)].forEach((t, i) => U(t, [], (at, u, T) => {
    est(T, i === 2 ? 'susto' : 'vira'); cam(T);
    return [V(ex + 2 - i * 2, 5 + i, ez - 34 + i * 4 - 8), V(ex - 6 + i * 6, 6 + i * 1.5, ez - 64), 60 - i * 8];
  }, { placas: [[['PLIM!', 'PLIM!', 'PLIM!'][i], { em: [ex - 6 + i * 6, 14 + i, ez - 56], larg: 3 + i * 0.6, alt: 1.4 + i * 0.2, borda: ['#43f08a', '#ffe03a', '#ff5fb4'][i], tilt: [-5, 4, -6][i], t0: t }]] }));
  // "Mil cabeças se viraram."
  U(q(91), [], (at, u, T) => { est(T, 'susto'); cam(T); return [V(TX + 3, 6.5, TZ - 4), V(ex, 9, ez - 64), 58]; });
  // "Peguei o microfone: "Quem quer sorvete de graça?""
  U(q(92), [['Budu', B, TX + 1.4, TZ, 'vitoria', T => (T > q(92, 'quem') ? 'gritando' : 'esperto'), { y: 5.6, fala: T => T > q(92, 'quem') }], ['Nora', E.NORA, TX - 1.6, TZ, 'acena', 'rindo', { y: 5.6 }]],
    (at, u, T) => { est(T, 'vira'); cam(T); return [V(TX + 3, 6.5, TZ + 13), V(TX, 8.6, TZ), 50]; },
    { placas: [['QUEM QUER SORVETE\nDE GRAÇA?', { em: 0, h: 2.1, larg: 5, alt: 1.9, borda: '#ff7eb6', t0: q(92, 'quem') }]] });
  // "Mil pessoas gritaram: "EU!""
  U(q(93), [], (at, u, T) => { est(T, 'grita'); return [V(ex + 2, 6, ez - 36), V(ex, 10, ez - 64), 58]; },
    { placas: [['EU!!!', { em: [ex, 19, ez - 64], larg: 6, alt: 2.6, borda: '#ffe03a', t0: q(93, 'eu') }]] });
  // "Então fala o nome do moço do sorvete!" / "O nome dele é Geraldo!"
  U(q(94), [['Budu', B, TX + 1.4, TZ, 'aponta', 'gritando', { y: 5.6, fala: true, ox: TX - 3, oz: TZ + 30 }]], (at, u, T) => { est(T, 'vira'); cam(T); return [V(TX + 5, 8, TZ + 9), V(TX + 1, 8.4, TZ), 48]; },
    { placas: [['FALA O NOME DO\nMOÇO DO SORVETE!', { em: 0, h: 2.1, larg: 5, alt: 1.9, borda: '#ffffff', t0: q(94, 'fala') }]] });
  U(q(95), [['Budu', B, TX + 1.4, TZ, { RightShoulder: [90, 0, 60] }, 'gritando', { y: 5.6, fala: true }], ['Pai', PAI, TX - 1.4, TZ, 'empe', 'nervoso', { soCabeca: true, y: 5.4 }]],
    (at, u, T) => { est(T, 'vira'); cam(T); return [V(TX, 8.2, TZ + 9), V(TX, 8.4, TZ), 46]; },
    { placas: [['GERALDO!', { em: 0, h: 2.1, larg: 3.4, alt: 1.3, borda: '#43f08a', t0: q(95, 'geraldo') }]] });
  // "O estádio inteiro ficou em silêncio."
  U(q(96), [], (at, u, T) => { est(T, 'mudo'); cam(T); return [V(ex + lerp(-20, -14, u), 24, ez + 20), V(ex, 4, ez - 40), 60]; },
    { placas: [['...', { em: [ex, 18, ez - 64], larg: 3, alt: 1.4, borda: '#9fa8b8', t0: q(96, 'silencio') }]] });
  // "Aí uma criança falou: "Geraldo."" / "Depois dez crianças."
  U(q(97), [['Kid', { doador: 'BrunoKid', camisa: '#f9ca24', calca: '#222', escala: 0.7 }, ex + 3, ez - 49, 'acena', 'falando', { fala: true, y: 0 }]],
    (at, u, T) => { est(T, 'mudo'); return [V(ex + 4, 3, ez - 41), V(ex + 3, 2.6, ez - 49), 42]; },
    { placas: [['Geraldo.', { em: 0, h: 1.6, larg: 2.6, alt: 1, borda: '#ffffff', t0: q(97, 'geraldo') }]] });
  U(q(98), [], (at, u, T) => { est(T, 'mudo'); povo('fala', { centro: [ex, ez - 45], raio: 7, n: 10, buraco: 1, olhaPara: [TX, TZ], T, semente: 3 }); return [V(ex + 3, 6, ez - 30), V(ex, 3, ez - 46), 55]; },
    { placas: [['10 CRIANÇAS', { em: [ex, 9, ez - 48], larg: 3.6, alt: 1.2, borda: '#43f08a', t0: q(98, 'dez') }]] });
  // "Depois a torcida inteira: "GERALDO! GERALDO! GERALDO!"" - cada grito: zoom e placa maior
  U(q(99), [], (at, u, T) => { est(T, 'festa'); return [V(ex + lerp(-10, -6, u), 8, ez - 30), V(ex, 10, ez - 64), 60]; });
  [W(99, 3), q(100), q(101)].forEach((t, i) => U(t, [], (at, u, T) => {
    est(T, 'grita'); return [V(ex + [6, -6, 0][i], 6 + i * 2, ez - 34 - i * 6), V(ex + [-4, 4, 0][i], 9 + i, ez - 64), 58 - i * 7];
  }, { placas: [['GERALDO!', { em: [ex + [-4, 4, 0][i], 17 + i, ez - 58], larg: 5 + i * 1.4, alt: 1.8 + i * 0.4, borda: ['#43f08a', '#ffe03a', '#ff5fb4'][i], tilt: [-5, 5, -3][i], t0: t }]] }));
  // "Choveu dinheiro do céu, igual neve."
  U(q(102), [['Budu', B, TX + 1.4, TZ, 'vitoria', 'rindo', { y: 5.6 }], ['Nora', E.NORA, TX - 1.6, TZ, 'vitoria', 'rindo', { y: 5.6 }]], (at, u, T) => {
    est(T, 'festa'); cam(T); fx.notas([TX, Y, TZ], T, { raio: 14, alt: 22, n: 220, tam: 0.7 });
    return [V(TX + lerp(10, 6, u), 9, TZ + 18), V(TX, 7, TZ), 55];
  });
  // "O contador enlouqueceu: quinhentos… oitocentos… novecentos e noventa e nove."
  const num = (T) => (T < q(103, 'oitocentos') ? 500 : T < q(103, 'novecentos') ? 800 : 999);
  U(q(103), [['Pai', PAI, TX - 1.4, TZ, 'empe', 'susto', { soCabeca: true, y: 5.4 }]], (at, u, T) => {
    est(T, 'grita'); cam(T); fx.notas([TX, Y, TZ], T, { raio: 8, alt: 16, n: 120 });
    return [V(TX - 1, 8.4, TZ + 7), V(TX - 1.4, 8.2, TZ), 44];
  }, { depois: (at, u, T) => contador(num(T)) });
  U(q(103, 'novecentos'), [], (at, u, T) => { est(T, 'grita'); cam(T); fx.notas([TX, Y, TZ], T, { raio: 12, alt: 18, n: 150 }); return [V(TX + 10, 4, TZ + 14), V(TX, 6, TZ), 55]; },
    { depois: (at, u, T) => contador(num(T)) });
  // "Era 23h59."
  U(q(104), [], (at, u, T) => { est(T, 'festa'); return [V(ex + 20, 14, ez - 50), V(ex + 22, 18, ez - 72), 40]; },
    { placas: [['23:59', { em: [ex + 22, 18.6, ez - 70], larg: 5, alt: 2.4, borda: '#ff5050', t0: q(104) }]], depois: () => contador(999) });
  // "O Max pegou o outro microfone e gritou: "MAX!""
  U(q(105), [['Max', E.MAX, ex + 10, ez - 40, 'vitoria', T => (T > q(105, 'max', 0.6) ? 'gritando' : 'maligno'), { ox: TX, oz: TZ, fala: T => T > q(105, 'gritou') }]],
    { tipo: 'medio', ang: 20, alt: 3, mira: 0.95 }, { placas: [['MAX!', { larg: 2.6, alt: 1.3, borda: '#ffe03a', t0: q(105, 'gritou') + 0.2 }]] });
  // "Mas a própria mãe do Max gritou de volta: "GERALDO!""
  U(q(106), [['MaeMax', E.MAEMAX, ex - 8, ez - 40, 'aponta', T => (T > q(106, 'geraldo') ? 'gritando' : 'bravo'), { ox: ex + 10, oz: ez - 40, fala: T => T > q(106, 'geraldo') }], ['Max', E.MAX, ex - 4.5, ez - 41, 'sustoP', 'susto', { ox: ex - 8, oz: ez - 40 }]],
    { tipo: 'corpo', ang: 0, alt: 3, mira: 0.85 }, { placas: [['GERALDO!', { em: 0, h: 2.1, larg: 3.4, alt: 1.3, borda: '#43f08a', t0: q(106, 'geraldo') }]] });
  // "Mil."
  U(q(107), [['Pai', PAI, TX - 1.4, TZ, 'empe', 'susto', { soCabeca: true, y: 5.4 }]], (at, u, T) => {
    est(T, 'festa'); cam(T); fx.clarao(0.5 * (1 - sai(rampa(q(107), q(107) + 0.4))), '#ffffff');
    return [V(TX - 1, 8.2, TZ + 6), V(TX - 1.4, 8, TZ), 40];
  }, { placas: [['1000!', { em: [TX - 1.4, 10.6, TZ], larg: 3.4, alt: 1.6, borda: '#ffe03a', t0: q(107) }]], depois: () => contador(1000) });
  // "O corpo do pai voltou." / "Primeiro a barriga, depois os joelhos, depois os pés."
  const volta = (T) => sai(rampa(q(108), q(109, 'pes') + 0.3));
  U(q(108), [['Pai', PAI, TX, TZ + 6, 'vitoria', 'rindo', { sumir: T => 1 - volta(T) * 0.6, sumirCorpo: T => 1 - sai(rampa(q(108), q(109, 'barriga') + 0.3)) }]],
    (at, u, T) => { est(T, 'festa'); cam(T); return [V(TX + 3, 4, TZ + 15), V(TX, 3, TZ + 6), 50]; });
  U(q(109, 'depois'), [['Pai', PAI, TX, TZ + 6, 'vitoria', 'rindo', { sumir: T => 1 - volta(T) }]],
    (at, u, T) => { est(T, 'festa'); return [V(TX - 1, 3.2, TZ + 16), V(TX, 2.4, TZ + 6), 48]; });
  // "Ele tava em pé numa pilha de mil reais, de meia."
  U(q(110), [['Pai', PAI, TX, TZ + 6, 'vitoria', 'rindo', { y: 1 }]], (at, u, T) => {
    est(T, 'festa'); fx.pilhaNotas([TX, Y, TZ + 6], { raio: 3.4, n: 160, semente: 4 });
    return [V(TX + lerp(5, 3, u), 5, TZ + 16), V(TX, 3.5, TZ + 6), 52];
  }, { placas: [['R$1000', { h: 2, larg: 3.2, alt: 1.3, borda: '#ffe03a', t0: q(110, 'mil') }]] });
  // "Ele pagou sorvete pro estádio inteiro."
  U(q(111), [['Pai', PAI, TX + 4, TZ + 6, 'acena', 'rindo']], (at, u, T) => { est(T, 'festa'); cam(T); return [V(TX + lerp(14, 10, u), 7, TZ + 20), V(TX, 4, TZ), 55]; },
    { placas: [['SORVETE GRÁTIS!', { em: [TX, 11, TZ], larg: 5.4, alt: 1.4, borda: '#ff7eb6', t0: q(111, 'sorvete') }]] });
  // "O Max teve que pagar a própria casquinha."
  U(q(112), [['Max', E.MAX, ex + 10, ez - 40, 'decepcionado', 'triste']], { tipo: 'medio', ang: -14, alt: 3, mira: 0.95 },
    { placas: [['-R$5', { larg: 2.2, alt: 1.2, borda: '#ff5050', t0: q(112, 'casquinha') }]] });
  // "Ele gritou: "Mano, sério?""
  U(q(113), [['Max', E.MAX, ex + 10, ez - 40, 'sustoP', 'bravo', { fala: true }]], { tipo: 'quase', ang: 8, alt: 3.5, mira: 0.95 },
    { placas: [['MANO, SÉRIO?', { larg: 3.8, alt: 1.3, borda: '#ffffff', t0: q(113, 'mano') }]] });
  // "Em algum lugar, o Mano ganhou mais um real." - volta para a piscina de ouro
  U(q(114), [['Mano', E.MANO, 0, Z + 0.5, { RightShoulder: [10, 0, 100], LeftShoulder: [10, 0, -100] }, 'rindo', { y: -1.6 }]], (at, u, T) => {
    piscinaOuro([0, Y - 0.2, Z], T); return [V(lerp(6, 3, u), 6, Z + lerp(12, 9, u)), V(0, 1.5, Z), 50];
  }, { placas: [['+R$1', { em: [0, 6, Z], larg: 2.2, alt: 1.2, borda: '#43f08a', t0: q(114, 'real') - 0.3 }]] });
}
