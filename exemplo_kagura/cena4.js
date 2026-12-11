// Cena 4 (falas 21-28): o Rei dos Demônios chega, os nove Hashiras caem, a cidade cai, só sobra o Buduguinha.
// Planos mais abertos (projeto.json "afasta": 1.35) para mostrar mais da cidade em volta.
export default async function (C) {
  const { plano, ator, olha, V, lerp, suave, sai, passa, mistura, q, fx } = C;
  const Y = 0.3;
  const snap = ([p, a, f], u, k = 1.25) => [p, a, f * lerp(k, 1, passa(Math.min(1, u * 7)))];
  const onda = (T, f = 1) => 0.5 + 0.5 * Math.sin(T * f);
  const UNI = { camisa: '#1b1b24', calca: '#1b1b24', mangaLonga: true, sapato: '#221c18', faixa: '#ecebe4', semLuva: true, semEstampa: true };
  const BUDU_E = { ...UNI, base: 'Buduguinha', haori: { cor: '#15171a', cor2: '#2f9e5b', padrao: 'ondas' }, espada: 'mao' };
  const REI = { base: 'Pai', semEnfeites: true, escala: 1.25, pele: '#ece4de', olhos6: true, chifres: true, semLuva: true, semEstampa: true,
    camisa: '#4a1f7a', calca: '#3a175f', mangaLonga: true, sapato: '#ff6fb0', faixa: '#f2efe8',
    haori: { cor: '#5a2794', cor2: '#120a18', padrao: 'trincas' }, espada: { onde: 'mao', cor: '#3a0a1a', cabo: '#2a0a3a', brilho: '#ff1030' },
    trocaCabelo: '319354652', corCabelo: '#0e0b12' };
  const budu = (pes, pose, rosto) => ator('BuduEsp', pes, pose, rosto, null, false, BUDU_E);
  const rei = (pes, pose, rosto) => ator('ReiDemonio', pes, pose, rosto, null, false, REI);
  const REI_P = [0, -18];

  // os nove Hashiras: bases e haoris diferentes, em fila na frente do Rei
  const H9 = [['Duda', '#b8370c', '#ffcf40', 'chamas'], ['Zeca', '#f3c22c', '#ff6f12', 'raio'], ['Beto', '#6b5440', '#3a2c20', 'liso'], ['Bruno', '#2a6fd0', '#bfe6ff', 'ondas'],
    ['Davi', '#7a2a8a', '#f0c0ff', 'liso'], ['Ivo', '#2a8a5a', '#d0ffe0', 'chamas'], ['Enzo', '#d04a7a', '#ffe0ec', 'ondas'], ['Caio', '#e0e0e8', '#5a5a70', 'raio'], ['Senhor', '#8a6a2a', '#ffe6a0', 'liso']];
  const hashiras = (T, cai = -1, pose = 'guarda', rosto = 'bravo') => H9.forEach(([b, c, c2, pd], i) => {
    const x = -12 + i * 3, z = -4 + Math.abs(i - 4) * 0.8;
    const caido = cai >= 0 && T >= cai + i * 0.09;
    ator('H' + i, caido ? deitado(x, z - 0.5, Math.PI) : olha(x, z, REI_P[0], REI_P[1], Y), caido ? 'caido' : pose, caido ? 'tonto' : rosto, null, false,
      { ...UNI, base: b, escala: b === 'Beto' ? 1.1 : 1, haori: { cor: c, cor2: c2, padrao: pd }, espada: 'mao' });
  });
  const lua = () => fx.sol([60, 70, -220], { tam: 14, cor: '#ff2030', nucleo: '#ff6050', forca: 0.9 });
  const deitado = (x, z, ang) => ({ x, z, y: Y + 0.45, ang, inclina: -1.5 });   // de costas no chão

  // ---------- 21. "Até que uma noite, o Rei dos Demônios chegou na cidade." ----------
  plano(q(21, 'Ate'), (u, T) => {                              // drone noturno: lua vermelha sobre a vila
    C.luz('noite'); lua();
    return [V(lerp(-70, -50, suave(u)), lerp(60, 48, u), lerp(110, 90, u)), V(0, 6, -30), 58];
  }, { livre: true });
  plano(q(21, 'o'), (u, T) => {                                // o Rei atravessa o torii, o povo foge
    C.luz('noite'); lua();
    const z = lerp(-34, -26, u);
    rei(olha(0, z, 0, 60, Y), mistura('anda', 'anda2', onda(T, 6)), 'maligno');
    C.povo('foge', { centro: [0, z], raio: 16, n: 14, buraco: 6, y: Y, olhaPara: [0, z], semente: 31 });
    return snap([V(10, 6, 14), V(0, 6, -28), 54], u);
  }, { livre: true });
  plano(q(21, 'chegou'), (u, T) => {                           // de baixo: o Rei chega na praça, 6 olhos brilhando
    C.luz('noite'); lua();
    const r = rei(olha(REI_P[0], REI_P[1], 0, 60, Y), 'empe', 'maligno');
    fx.aura(r, T, { cor: '#ff1030', forca: 0.18 });
    return snap([V(3, 1, REI_P[1] + 16), V(0, 8, REI_P[1]), 54], u);
  }, { livre: true });

  // ---------- 22. "Os nove Hashiras ficaram na frente dele." ----------
  plano(q(22, 'Os'), (u, T) => {                               // a fila dos nove, vista por trás, o Rei ao fundo
    C.luz('noite'); lua(); hashiras(T);
    rei(olha(REI_P[0], REI_P[1], 0, 60, Y), 'bracosCruzados', 'maligno');
    const a = lerp(-0.25, 0.25, suave(u));
    return snap([V(Math.sin(a) * 26, 7, 14 + Math.cos(a) * 12), V(0, 3.5, -10), 52], u);
  }, { livre: true });
  plano(q(22, 'frente'), (u, T) => {                           // contracampo: o olhar do Rei para os nove
    C.luz('noite'); lua(); hashiras(T, -1, 'guarda', 'bravo');
    rei(olha(REI_P[0], REI_P[1], 0, 60, Y), 'bracosCruzados', 'maligno');
    return [V(4, 9, REI_P[1] - 6), V(0, 2.5, -2), 56];
  }, { livre: true });

  // ---------- 23. "Um por um... caíram." ----------
  const t23 = q(23, 'Um');
  plano(t23, (u, T) => {                                       // o primeiro ataca, o Rei corta com um gesto
    const dt = T - t23; C.luz('noite'); lua(); hashiras(T, t23 + 0.35, 'ergue', 'gritando');
    const r = rei(olha(REI_P[0], REI_P[1], 0, 60, Y), mistura('empe', 'corta', sai(Math.min(1, dt / 0.2))), 'maligno');
    fx.corteFogo(r.ponto('RightHand').toArray(), Math.PI, Math.min(1, dt / 0.6), { alcance: 22, sobe: 0.05, paleta: 'sangue' });
    C.tremor(t23 + 0.3, 0.3);
    return [V(-22, 8, 12), V(0, 2.5, -9), 54];
  }, { livre: true });
  plano(q(23, 'cairam'), (u, T) => {                           // aberto de cima: os nove no chão
    C.luz('noite'); lua(); hashiras(T, 0);
    rei(olha(REI_P[0], REI_P[1], 0, 60, Y), 'bracosCruzados', 'maligno');
    return [V(0, lerp(26, 30, u), 18), V(0, 0, -8), 52];
  }, { livre: true });

  // ---------- 24. "Depois, todos os outros respiradores da cidade caíram também." ----------
  plano(q(24, 'Depois'), (u, T) => {                           // a cidade inteira corre para cima dele
    C.luz('noite'); lua(); hashiras(T, 0);
    rei(olha(REI_P[0], REI_P[1], 0, 60, Y), 'empe', 'maligno');
    C.povo('festa', { centro: [0, 12 - u * 8], raio: 14, n: 18, buraco: 4, y: Y, olhaPara: [0, -18], semente: 41 });
    return snap([V(18, 8, 26), V(0, 3, -4), 56], u);
  }, { livre: true });
  plano(q(24, 'respiradores'), (u, T) => {                     // onda de choque vermelha: todo mundo vai ao chão
    const t0 = q(24, 'respiradores'), dt = T - t0; C.luz('noite'); lua(); hashiras(T, 0); C.tremor(t0 + 0.05, 0.6);
    rei(olha(REI_P[0], REI_P[1], 0, 60, Y), 'poder', 'gritando');
    fx.anel([REI_P[0], 1, REI_P[1]], Math.min(1, dt / 0.7), { cor: '#ff1030', raio: 60 });
    fx.anel([REI_P[0], 2.5, REI_P[1]], Math.min(1, dt / 0.9), { cor: '#ff6080', raio: 50 });
    C.povo(dt < 0.25 ? 'susto' : 'mudo', { centro: [0, 6], raio: 14, n: 18, buraco: 4, y: Y, olhaPara: [0, -18], semente: 41 });
    return [V(-26, 18, 24), V(0, 0, -6), 60];
  }, { livre: true });
  plano(q(24, 'cairam'), (u, T) => {                           // silêncio depois: corpos no chão, lua vermelha
    C.luz('noite'); lua(); hashiras(T, 0);
    rei(olha(REI_P[0], REI_P[1], 0, 60, Y), 'bracosCruzados', 'maligno');
    for (let i = 0; i < 14; i++) { const a = i * 0.9, r = 6 + (i % 4) * 3; ator('Caido' + i, deitado(Math.cos(a) * r, 6 + Math.sin(a) * r * 0.7, a), 'caido', 'tonto', null, false, { base: ['Mae', 'Vizinho', 'Rosa', 'Ivo', 'Davi', 'Nina', 'Vovo'][i % 7], semLuva: true }); }
    return [V(lerp(14, 8, u), 4.5, 30), V(0, 1.5, 0), 50];
  }, { livre: true });

  // ---------- 25. "A cidade inteira olhou pro último que ficou em pé. Eu." ----------
  const BP = [0, 16];
  const caidos = () => { for (let i = 0; i < 14; i++) { const a = i * 0.9, r = 6 + (i % 4) * 3; ator('Caido' + i, deitado(Math.cos(a) * r, 6 + Math.sin(a) * r * 0.7, a), 'caido', 'tonto', null, false, {}); } };
  plano(q(25, 'A'), (u, T) => {                                // rostos no chão e nas janelas virando para ele
    C.luz('noite'); lua(); caidos(); hashiras(T, 0);
    C.povo('susto', { centro: [-44, 6], raio: 4, n: 4, buraco: 0, y: 7.9, olhaPara: [0, 16], semente: 51 });
    return snap([V(-30, 7, 10), V(-44, 9, 6), 50], u);
  }, { livre: true });
  plano(q(25, 'olhou'), (u, T) => {                            // aberto: ele sozinho de pé no meio de todo mundo caído
    C.luz('noite'); lua(); caidos(); hashiras(T, 0);
    budu(olha(BP[0], BP[1], 0, -18, Y), 'guarda', 'nervoso');
    rei(olha(REI_P[0], REI_P[1], 0, 60, Y), 'bracosCruzados', 'maligno');
    return [V(lerp(-6, 6, suave(u)), lerp(34, 26, u), 40), V(0, 0, 4), 54];
  }, { livre: true });
  plano(q(25, 'Eu'), (u, T) => {                               // "Eu." — empurra a câmera nele, tremendo
    C.luz('noite'); lua(); caidos();
    const b = budu(olha(BP[0], BP[1], 0, -18, Y), 'guarda', 'nervoso');
    const [p, a, f] = C.enquadra(b, 'medio', { ang: 15 });
    return [p.clone().lerp(a, u * 0.2), a, f];
  });

  // ---------- 26. "Ele riu: 'A respiração mais fraca? Sério?'" ----------
  plano(q(26, 'Ele'), (u, T) => {                              // o Rei gargalha
    C.luz('noite'); lua();
    const r = rei(olha(REI_P[0], REI_P[1], 0, 60, Y), 'maosNaCintura', 'rindo');
    return snap(C.enquadra(r, 'quase', { ang: 10 }), u, 1.4);
  });
  plano(q(26, 'respiracao'), (u, T) => {                       // aponta para ele: o Buduguinha pequeno em primeiro plano
    C.luz('noite'); lua(); caidos();
    rei(olha(REI_P[0], REI_P[1], 0, 60, Y), 'aponta', 'rindo');
    budu(olha(BP[0], BP[1], 0, -18, Y), 'guarda', 'nervoso');
    return [V(3.5, 3.6, BP[1] + 6), V(0, 7, REI_P[1]), 50];
  }, { livre: true });

  // ---------- 27. "Dei o meu melhor golpe... e ele nem piscou." ----------
  const t27 = q(27, 'Dei');
  plano(t27, (u, T) => {                                       // o melhor golpe de água
    const dt = T - t27; C.luz('noite'); lua(); caidos();
    const k = Math.min(1, dt / 0.45);
    const b = budu(olha(BP[0], BP[1], 0, -18, Y), k < 1 ? mistura('guarda', 'ergue', passa(k)) : mistura('ergue', 'corta', sai(Math.min(1, (dt - 0.45) / 0.18))), 'gritando');
    if (dt > 0.45) fx.corteFogo(b.ponto('RightHand').toArray(), 0, Math.min(1, (dt - 0.45) / 0.8), { alcance: 26, sobe: 0.08, paleta: 'agua' });
    fx.aguaGira(b.ponto('RightHand').toArray(), T, { raio: 0.9, forca: 0.8 });
    return snap(C.enquadra(b, 'corpo', { ang: 130 }), u);
  });
  plano(q(27, 'e'), (u, T) => {                                // a água bate no rosto dele... e nada
    C.luz('noite'); lua();
    const r = rei(olha(REI_P[0], REI_P[1], 0, 60, Y), 'bracosCruzados', 'tedio');
    if (u < 0.5) fx.aguaGira(r.ponto('Head', [0, 0, -0.9]).toArray(), T, { raio: 0.5 + u, forca: 1 - u * 2 });   // respingo pequeno no rosto
    return snap(C.enquadra(r, 'quase', { ang: 0 }), u, 1.5);
  });

  // ---------- 28. "A cidade inteira prendeu a respiração. Literalmente." ----------
  plano(q(28, 'A'), (u, T) => {                                // todo mundo de olho, tenso
    C.luz('noite'); lua(); caidos();
    C.povo('susto', { centro: [0, 30], raio: 10, n: 14, buraco: 3, y: Y, olhaPara: [0, 0], semente: 61 });
    budu(olha(BP[0], BP[1], 0, -18, Y), 'guarda', 'nervoso');
    rei(olha(REI_P[0], REI_P[1], 0, 60, Y), 'bracosCruzados', 'tedio');
    return [V(16, 10, 44), V(0, 3, 6), 52];
  }, { livre: true });
  plano(q(28, 'Literalmente'), (u, T) => {                     // close cômico: o vovô de bochecha cheia, segurando o ar
    C.luz('noite'); lua();
    const v = ator('Vizinho', olha(-6, 32, 0, 0, Y), 'sustoP', 'nervoso', null, false, { semLuva: true });   // o mesmo vizinho da varanda, segurando o ar
    return snap(C.enquadra(v, 'quase', { ang: 20 }), u, 1.5);
  });
}
