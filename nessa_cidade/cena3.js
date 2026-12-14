// Cena 3 (68 a 146 s): o pai Geraldo, o sumiço, as tentativas e o problema
import { prepara } from './comum.js';
import { atalho } from './planos.js';
export default async function (C) {
  const K = await prepara(C); const { R, E, Y, placa, cabeca, povo, cx, casa, estadio, torcida, caminhao, meias, contador, CASA, EST } = K;
  const { q, V, lerp, sai, rampa, fx, mistura } = C; const U = atalho(C, K); const Z = 14;
  const B = E.BUDU, PAI = E.PAI; const [hx, hz] = CASA; const [ex, ez] = EST;
  const pernas = (k) => ({ sumir: k });

  // "O nome do meu pai é Geraldo."
  U(q(42), [['Pai', PAI, 0, Z, 'acena', 'feliz']], { tipo: 'medio', ang: 10, alt: 3, mira: 0.95 },
    { placas: [['GERALDO', { larg: 3.4, alt: 1.3, borda: '#43f08a', t0: q(42, 'geraldo') }]] });
  // "Mas ninguém chama ele de Geraldo."
  U(q(43), [['Pai', PAI, 0, Z, 'empe', 'triste']], { tipo: 'corpo', ang: -16, alt: 3, mira: 0.8 },
    { placas: [['GERALDO = R$0', { h: 2, larg: 4.2, alt: 1.2, borda: '#ff5050', t0: q(43, 'ninguem') }]] });
  // "Eu chamo de pai." / "Minha mãe chama de amor." / "Minha avó chama de queridinho."
  U(q(44), [['Budu', B, -1.7, Z, 'acena', 'feliz', { ox: 1.7, oz: Z, fala: true }], ['Pai', PAI, 1.7, Z, 'empe', 'feliz', { ox: -1.7, oz: Z }]],
    { tipo: 'corpo', ang: 0, alt: 3, mira: 0.8 }, { placas: [['PAI!', { em: 0, h: 2, larg: 1.8, alt: 1, borda: '#ffffff', t0: q(44, 'pai') }]] });
  U(q(45), [['Mae', E.MAE, -1.6, Z, { RightShoulder: [80, 0, -20], LeftShoulder: [80, 0, 20] }, 'feliz', { ox: 1.6, oz: Z, fala: true }], ['Pai', PAI, 1.6, Z, 'empe', 'rindo', { ox: -1.6, oz: Z }]],
    { tipo: 'corpo', ang: 10, alt: 3, mira: 0.8 }, { placas: [['AMOR ♥', { em: 0, h: 2, larg: 2.4, alt: 1, borda: '#ff5fb4', t0: q(45, 'amor') }]] });
  U(q(46), [['Vo', E.VO, -1.6, Z, 'acena', 'feliz', { ox: 1.6, oz: Z, fala: true }], ['Pai', PAI, 1.6, Z, 'empe', 'nervoso', { ox: -1.6, oz: Z }]],
    { tipo: 'corpo', ang: -10, alt: 3, mira: 0.8 }, { placas: [['QUERIDINHO', { em: 0, h: 2, larg: 3.4, alt: 1, borda: '#a29bfe', t0: q(46, 'queridinho') }]] });
  // "E a cidade inteira chama de "o moço do sorvete","
  U(q(47), [['Pai', PAI, 0, Z + 2, 'acena', 'rindo']], (at, u, T) => {
    povo('festa', { centro: [0, Z + 1], raio: 9, n: 9, buraco: 3, olhaPara: [0, Z + 2], T, semente: 6 });
    return [V(lerp(-4, 4, u), 7, Z + 20), V(0, 3, Z), 55];
  }, { placas: [['MOÇO DO SORVETE!', { em: [0, 9.5, Z - 1], larg: 5.6, alt: 1.4, borda: '#ff7eb6', t0: q(47, 'moco') }]] });
  // "…porque ele dirige o caminhão de sorvete."
  U(q(47, 'porque'), [['Pai', PAI, -4.5, Z + 3, 'acena', 'rindo']], (at, u, T) => {
    caminhao([1, Y, Z - 3]);
    return [V(lerp(-8, -5, u), 4.5, Z + 17), V(0, 3.5, Z), 55];
  }, { placas: [['SORVETE', { em: [0, 10.4, Z - 3], larg: 3.6, alt: 1.2, borda: '#ff7eb6', t0: q(47, 'caminhao') }]] });
  // "No sábado de manhã, os pés dele sumiram." - na casa
  U(q(48), [['Pai', PAI, hx, hz, 'empe', T => (T > q(48, 'pes') ? 'susto' : 'neutro'), { sumir: T => sai(rampa(q(48, 'pes'), q(48, 'sumiram') + 0.3)) * 0.8 }]], (at, u, T) => {
    casa(T); return [V(hx + 3, 4.2, hz + 13), V(hx, 3, hz), 52];
  }, { placas: [['SÁBADO', { em: [hx - 5, 7.2, hz - 6], larg: 3, alt: 1, borda: '#ffe03a', t0: q(48) + 0.1 }]] });
  // "Simplesmente sumiram." - inserto nos pés
  U(q(49), [['Pai', PAI, hx, hz, 'sustoP', 'susto', { sumir: 0.85 }]], (at, u, T) => { casa(T); return [V(hx + 2, 2.6, hz + 9), V(hx, 2.2, hz), 45]; });
  // "As meias dele ficavam andando sozinhas pela cozinha."
  U(q(50), [], (at, u, T) => { casa(T); meias(hx + lerp(-3, 4, u), hz - 2, T); return [V(hx + 1, 2.4, hz + 7), V(hx + lerp(-2, 3, u), 0.8, hz - 2), 45]; },
    { placas: [['MEIAS SOZINHAS', { em: [hx + 5, 5.5, hz - 4], larg: 4.2, alt: 1.1, borda: '#ffffff', t0: q(50, 'meias') }]] });
  // "Na hora do almoço, os joelhos já estavam transparentes."
  U(q(51), [['Pai', PAI, hx + 2, hz - 3, 'bracosCruzados', 'nervoso', { sumir: 0.95 }]], (at, u, T) => { casa(T); return [V(hx + 1, 3.6, hz + 9), V(hx + 2, 2.6, hz - 3), 50]; },
    { placas: [['ALMOÇO', { em: [hx - 4, 7, hz - 6], larg: 2.8, alt: 1, borda: '#ffe03a', t0: q(51) + 0.1 }]] });
  // "Na janta, dava pra ver a TV através da barriga dele."
  U(q(52), [['Pai', PAI, hx - 4.5, hz - 5.6, 'empe', 'tedio', { sumir: 0.95, sumirCorpo: 0.7 }], ['Budu', B, hx + 3, hz + 1, 'empe', 'curioso', { ox: hx - 4.5, oz: hz - 5 }]],
    (at, u, T) => { casa(T); return [V(hx - 1, 4.2, hz + 9), V(hx - 3.5, 3.4, hz - 5.6), 50]; },
    { placas: [['JANTA', { em: [hx + 3, 7, hz - 6], larg: 2.6, alt: 1, borda: '#ffe03a', t0: q(52) + 0.1 }]] });
  // "E a regra é simples: depois que você começa a sumir, uma voz só não adianta."
  U(q(53), [['Budu', B, 0, Z, { RightShoulder: [100, 0, 20] }, 'esperto']], { tipo: 'medio', ang: 12, alt: 3, mira: 0.95 },
    { placas: [['A REGRA', { larg: 3, alt: 1.2, borda: '#ff5050', t0: q(53, 'regra') }]] });
  U(q(53, 'uma'), [['Nora', E.NORA, 0, Z, 'acena', 'falando', { fala: true }]], { tipo: 'medio', ang: -10, alt: 3, mira: 0.95 },
    { placas: [['1 VOZ = NÃO ADIANTA', { larg: 4.8, alt: 1.2, borda: '#9fa8b8', t0: q(53, 'voz') }]] });
  // "Mil pessoas precisam falar seu nome antes da meia-noite."
  U(q(54), [['Budu', B, 0, Z + 4, 'empe', 'nervoso']], (at, u, T) => { C.obj('Relogio', [0, Y, Z - 10], { esc: 0.8 }); return [V(lerp(2, 0, u), 4, Z + 16), V(0, 8, Z - 6), 58]; },
    { placas: [['1000 VOZES', { em: [-5, 9, Z - 6], larg: 3.6, alt: 1.2, borda: '#ffe03a', t0: q(54, 'mil') }], ['ATÉ 00:00', { em: [5, 9, Z - 6], larg: 3.4, alt: 1.2, borda: '#ff5050', t0: q(54, 'meianoite') }]] });
  // "Senão você some pra sempre."
  U(q(55), [['Pai', PAI, hx, hz, 'sustoP', 'susto', { sumir: 0.95, sumirCorpo: 0.8 }]], (at, u, T) => { casa(T); return [V(hx, 4, hz + 6 - u), V(hx, 3.8, hz), 45]; });
  // "Então eu fiz um plano."
  U(q(56), [['Budu', B, 0, Z, 'pensa', 'esperto']], { tipo: 'quase', ang: 15, alt: 3.5, mira: 0.95 },
    { placas: [['PLANO', { larg: 2.6, alt: 1.1, borda: '#43f08a', t0: q(56, 'plano') }]] });
  // "Corri pro parque e gritei: "Todo mundo fala Geraldo!""
  U(q(57), [['Budu', B, 0, Z, T => mistura('corre', 'corre2', 0.5 + 0.5 * Math.sin(T * 26)), 'gritando']], (at, u, T) => [V(lerp(-6, 6, u), 3, Z + 9), V(0, 2.6, Z), 52]);
  U(q(57, 'gritei'), [['Budu', B, 0, Z, 'vitoria', 'gritando', { fala: true }]], (at, u, T) => {
    povo('mudo', { centro: [0, Z + 1], raio: 9, n: 7, buraco: 4, olhaPara: [0, Z], T, semente: 7 });
    return C.enquadra(at, 'aberto', { ang: 0, alt: 5, mira: 0.9, dist: 18 });
  }, { placas: [['TODO MUNDO FALA GERALDO!', { h: 2.4, larg: 6.4, alt: 1.3, borda: '#ffffff', t0: q(57, 'todo') }]] });
  // "Um moço olhou pra mim e falou: "Quem?""
  U(q(58), [['Moco', E.MOCO, 0, Z, 'empe', T => (T > q(58, 'quem') ? 'desconfiado' : 'neutro'), { fala: T => T > q(58, 'quem') }]], { tipo: 'medio', ang: -12, alt: 3, mira: 0.95 },
    { placas: [['QUEM?', { larg: 2.4, alt: 1.1, borda: '#ffffff', t0: q(58, 'quem') }]] });
  // "Contador do Geraldo: um."
  U(q(59), [['Budu', B, 0, Z, 'decepcionado', 'tedio']], { tipo: 'corpo', ang: 20, alt: 3, mira: 0.8 }, { depois: () => contador(1) });
  // "A Nora fez uma placa: "Fale Geraldo, salve uma vida.""
  U(q(60), [['Nora', E.NORA, 0, Z, { RightShoulder: [160, 0, 15], LeftShoulder: [160, 0, -15] }, 'feliz']], { tipo: 'corpo', ang: 8, alt: 3, mira: 0.85 },
    { placas: [['FALE GERALDO,\nSALVE UMA VIDA', { h: 1.6, larg: 4.4, alt: 2, borda: '#43f08a', t0: q(60, 'placa') }]] });
  // "Doze pessoas falaram." / "Depois pediram um real."
  U(q(61), [['Nora', E.NORA, 0, Z + 3, { RightShoulder: [160, 0, 15], LeftShoulder: [160, 0, -15] }, 'rindo']], (at, u, T) => {
    povo('fala', { centro: [0, Z], raio: 8, n: 10, buraco: 1, olhaPara: [0, Z + 3], T, semente: 8 });
    return [V(0, 9, Z + 18), V(0, 2, Z), 55];
  }, { placas: [['12 PESSOAS', { em: [0, 8.5, Z - 3], larg: 3.6, alt: 1.2, borda: '#43f08a', t0: q(61, 'doze') }]] });
  U(q(62), [['Fig8_1', { doador: 'Caio', camisa: '#6ab04c', calca: '#222' }, -1.6, Z, { RightShoulder: [80, 0, 0] }, 'esperto', { fala: true }], ['Fig8_2', { doador: 'Rosa', camisa: '#e056fd', calca: '#222' }, 1.6, Z, { LeftShoulder: [80, 0, 0] }, 'esperto']],
    { tipo: 'corpo', ang: 0, alt: 3, mira: 0.8 }, { placas: [['CADÊ MEU R$1?', { em: [0, 7.4, Z], larg: 4, alt: 1.2, borda: '#ffe03a', t0: q(62, 'real') - 0.3 }]] });
  U(q(63), [['Budu', B, 0, Z, { RightShoulder: [30, 0, 45], LeftShoulder: [30, 0, -45] }, 'tedio']], { tipo: 'medio', ang: -14, alt: 3, mira: 0.95 }, { depois: () => contador(13) });
  // "Minha mãe mandou mensagem pra cidade inteira: "Falem Geraldo hoje à noite.""
  U(q(64), [['Mae', E.MAE, 0, Z, { RightShoulder: [70, 0, -20] }, 'esperto']], (at, u, T) => {
    C.obj('Celular', at[0].ponto('Head', [-0.3, -2.4, -1.4]).toArray(), { ang: 180, esc: 1.2 });
    return C.enquadra(at, 'medio', { ang: 12, alt: 3, mira: 0.95 });
  }, { placas: [['FALEM GERALDO\nHOJE À NOITE', { larg: 4.2, alt: 1.8, borda: '#2e86de', t0: q(64, 'falem') }]] });
  // "Só que o corretor trocou pra Gerardo."
  U(q(65), [['Mae', E.MAE, 0, Z, { RightShoulder: [70, 0, -20] }, T => (T > q(65, 'gerardo') ? 'susto' : 'neutro')]], { tipo: 'quase', ang: -8, alt: 3.5, mira: 0.95 },
    { placas: [[T => (T > q(65, 'gerardo') ? 'GERARDO' : 'GERALDO'), { larg: 3.4, alt: 1.2, borda: '#ff5050', t0: q(65, 'corretor') }]] });
  // "Quatrocentas pessoas falaram Gerardo."
  U(q(66), [], (at, u, T) => { povo('fala', { centro: [0, Z], raio: 10, n: 10, buraco: 1, T, semente: 9 }); return [V(lerp(-4, 4, u), 10, Z + 18), V(0, 2, Z), 55]; },
    { placas: [['GERARDO! GERARDO!', { em: [0, 8.5, Z - 3], larg: 5.4, alt: 1.3, borda: '#ff5050', t0: q(66, 'gerardo') }]] });
  // "Um cara chamado Gerardo ganhou 400 reais."
  U(q(67), [['Gerardo', E.GERARDO, 0, Z, 'vitoria', 'rindo']], (at, u, T) => { fx.notas([0, Y, Z], T, { raio: 4, alt: 10, n: 60 }); return C.enquadra(at, 'medio', { ang: 10, alt: 3, mira: 0.95 }); },
    { placas: [['+R$400', { larg: 3, alt: 1.3, borda: '#ffe03a', t0: q(67, 'ganhou') }]] });
  // "Ele mandou um cartão de agradecimento pra gente."
  U(q(68), [['Budu', B, 0, Z, { RightShoulder: [70, 0, -15], LeftShoulder: [70, 0, 15] }, 'tedio']], (at, u, T) => {
    C.obj('Envelope', [0, Y + 2.6, Z + 1.3], { ang: 180, esc: 1.3 });
    return [V(0.8, 4, Z + 7), V(0, 3.4, Z), 45];
  }, { placas: [['OBRIGADO!\n- GERARDO', { em: [0, 6.4, Z + 1.3], larg: 3.4, alt: 1.6, borda: '#ff7eb6', t0: q(68, 'cartao') }]] });
  // "Na escola, a professora fez a turma inteira falar Geraldo."
  U(q(69), [['Profa', E.PROFA, 0, Z - 2, 'aponta', 'feliz', { fala: true }]], (at, u, T) => {
    povo('fala', { centro: [0, Z + 4], raio: 6, n: 8, buraco: 0.5, olhaPara: [0, Z - 2], T, semente: 3 });
    return [V(4, 6, Z + 14), V(0, 3, Z), 55];
  }, { placas: [['GERALDO!', { h: 2, larg: 3, alt: 1.1, borda: '#43f08a', t0: q(69, 'geraldo') }]] });
  U(q(70), [], (at, u, T) => { povo('fala', { centro: [0, Z], raio: 9, n: 10, buraco: 0.5, T, semente: 3 }); return [V(0, 11, Z + 17), V(0, 2, Z), 55]; },
    { placas: [['30 CRIANÇAS', { em: [0, 8.5, Z - 3], larg: 3.8, alt: 1.2, borda: '#43f08a', t0: q(70) + 0.05 }]] });
  // "Mas o Max levantou e gritou: "Max! Max! Max!"" - cada MAX: zoom e placa maior
  U(q(71), [['Max', E.MAX, 0, Z, 'vitoria', 'gritando', { fala: true }]], { tipo: 'corpo', ang: 10, alt: 3, mira: 0.85 });
  [K.W(71, 6), q(72), q(73)].forEach((t, i) => U(t, [['Max', E.MAX, 0, Z, mistura('vitoria', 'sustoP', i / 2), ['gritando', 'bravo', 'maligno'][i], { fala: true }]],
    () => [V(0.5, 5.2, Z + 9 - i * 1.8), V(0, 5 + i * 0.25, Z), 48 - i * 4],
    { placas: [['MAX!', { h: 1.8, larg: 2.2 + i * 0.7, alt: 1.2 + i * 0.3, borda: ['#ffe03a', '#ff5050', '#ff5fb4'][i], tilt: [-4, 5, -6][i], t0: t }]] }));
  // "Aí ninguém conseguiu ouvir." / "Contador do Geraldo: quarenta e três."
  U(q(74), [['Profa', E.PROFA, -2, Z, 'sustoP', 'nervoso'], ['Nora', E.NORA, 2, Z, 'empe', 'triste']], { tipo: 'corpo', ang: 0, alt: 3, mira: 0.8 });
  U(q(75), [['Budu', B, 0, Z, 'decepcionado', 'triste']], { tipo: 'corpo', ang: -18, alt: 3, mira: 0.8 }, { depois: () => contador(43) });
  // "Já eram nove da noite." - casa à noite
  U(q(76), [], (at, u, T) => { casa(T); return [V(hx + lerp(5, 3, u), 6, hz + 15), V(hx, 3, hz - 2), 55]; },
    { luz: 'noite', placas: [['21:00', { em: [hx, 7.5, hz - 7], larg: 2.6, alt: 1.1, borda: '#2e86de', t0: q(76, 'nove') }]] });
  // "O pai era só uma cabeça e um boné, flutuando em cima do sofá, comendo cereal."
  U(q(77), [['Pai', PAI, hx - 1, hz - 2.6, 'empe', 'tedio', { soCabeca: true, y: T => 1.2 + 0.15 * Math.sin(T * 2) }]], (at, u, T) => {
    casa(T, { sofa: true }); return [V(hx + 2, 5.4, hz + 10), V(hx - 1, 4.4, hz - 2.6), 48];
  }, { luz: 'noite' });
  U(q(77, 'comendo'), [['Pai', PAI, hx - 1, hz - 2.6, 'empe', 'feliz', { soCabeca: true, y: T => 1.2 + 0.15 * Math.sin(T * 2), fala: true }]], (at, u, T) => {
    casa(T, { sofa: true }); C.obj('TigelaCereal', [hx - 0.2, Y + 4.6, hz - 1.5], { esc: 0.8 });
    return [V(hx + 0.5, 6.2, hz + 5), V(hx - 0.8, 5.8, hz - 2.6), 42];
  }, { luz: 'noite' });
  // "E o cereal caía direto através dele."
  U(q(78), [['Pai', PAI, hx - 1, hz - 2.6, 'empe', 'nervoso', { soCabeca: true, y: 1.2 }]], (at, u, T) => {
    casa(T, { sofa: true }); for (let i = 0; i < 14; i++) { const v = (T * 0.9 + i * 0.137) % 1; cx(i % 2 ? '#f5c242' : '#e67e22', hx - 1 + Math.sin(i * 2.1) * 0.3, Y + 5.8 - v * 4.2, hz - 2.5 + Math.cos(i * 1.7) * 0.3, 0.16, 0.16, 0.16); }
    return [V(hx + 0.6, 5, hz + 6), V(hx - 1, 4, hz - 2.6), 45];
  }, { luz: 'noite' });
  // "Foi aí que eu entendi o problema."
  U(q(79), [['Budu', B, hx + 3, hz + 2, 'pensa', 'curioso']], (at, u, T) => { casa(T); return C.enquadra(at, 'quase', { ang: 15, alt: 3.5, mira: 0.95 }); }, { luz: 'noite' });
  // "A cidade inteira conhecia meu pai, via ele todo dia."
  U(q(80), [['Pai', PAI, -4.5, Z + 3, 'acena', 'rindo']], (at, u, T) => {
    caminhao([1, Y, Z - 3]); povo('festa', { centro: [0, Z + 2], raio: 10, n: 8, buraco: 5, olhaPara: [-4.5, Z + 3], T, semente: 2 });
    return [V(lerp(-6, -2, u), 6, Z + 20), V(0, 3, Z), 55];
  });
  // "Só não sabia que ele era o Geraldo."
  U(q(81), [['Fig2_1', { doador: 'Davi', camisa: '#ff7f3f', calca: '#2c3e50' }, -1.8, Z, 'pensa', 'curioso'], ['Fig2_2', { doador: 'Nina', camisa: '#e85d75', calca: '#2b3a67' }, 1.8, Z, 'empe', 'desconfiado']],
    { tipo: 'corpo', ang: 0, alt: 3, mira: 0.8 }, { placas: [['GERALDO???', { em: [0, 7.4, Z], larg: 3.6, alt: 1.2, borda: '#9fa8b8', t0: q(81, 'geraldo') }]] });
  // "Não dá pra gritar o nome de um desconhecido."
  U(q(82), [['Budu', B, 0, Z, { RightShoulder: [30, 0, 45], LeftShoulder: [30, 0, -45] }, 'nervoso']], { tipo: 'medio', ang: 10, alt: 3, mira: 0.95 },
    { placas: [['DESCONHECIDO', { larg: 4, alt: 1.1, borda: '#ff5050', t0: q(82, 'desconhecido') }]] });
  // "E hoje era o jogão de futebol." / "Mil pessoas no mesmo lugar."
  U(q(83), [], (at, u, T) => { estadio(T); torcida('festa', { T }); return [V(ex + lerp(30, 20, u), 30, ez + 40), V(ex, 6, ez - 40), 60]; },
    { placas: [['JOGÃO HOJE', { em: [ex, 22, ez - 40], larg: 6, alt: 1.6, borda: '#43f08a', t0: q(83, 'jogao') }]] });
  U(q(84), [], (at, u, T) => { estadio(T); torcida('festa', { T }); return [V(ex - 6, 6, ez - 30), V(ex, 9, ez - 64), 60]; },
    { placas: [['1000 PESSOAS', { em: [ex, 20, ez - 66], larg: 6.4, alt: 1.8, borda: '#ffe03a', t0: q(84, 'mil') }]] });
  // "Só que o Max já tinha reservado o show do intervalo inteiro: mil pessoas gritando "Max"."
  U(q(85), [['Max', E.MAX, ex, ez - 30, 'maosNaCintura', 'maligno']], (at, u, T) => { estadio(T); torcida('mudo', { T }); return [V(ex + 5, 4.5, ez - 20), V(ex, 4.5, ez - 32), 52]; },
    { placas: [['SHOW DO INTERVALO:\nMAX', { em: [ex, 9.6, ez - 32], larg: 5.6, alt: 2, borda: '#ffe03a', t0: q(85, 'show') }]] });
  U(q(85, 'mil'), [['Max', E.MAX, ex, ez - 30, 'vitoria', 'rindo']], (at, u, T) => { estadio(T); torcida('grita', { T }); return [V(ex + 4, 5, ez - 14), V(ex, 8, ez - 50), 62]; },
    { placas: [['MAX! MAX! MAX!', { em: [ex, 21, ez - 66], larg: 9, alt: 2.2, borda: '#ffe03a', t0: q(85, 'gritando') }]] });
}
