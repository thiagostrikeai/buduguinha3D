// Cena 5 (falas 29-35): o último grito, HINOKAMI KAGURA de verdade, o Rei foge de chinelo de novo, e a placa da padaria.
export default async function (C) {
  const { plano, ator, olha, V, lerp, suave, sai, passa, mistura, q, fx } = C;
  const Y = 0.3;
  const snap = ([p, a, f], u, k = 1.25) => [p, a, f * lerp(k, 1, passa(Math.min(1, u * 7)))];
  const onda = (T, f = 1) => 0.5 + 0.5 * Math.sin(T * f);
  const UNI = { camisa: '#1b1b24', calca: '#1b1b24', mangaLonga: true, sapato: '#221c18', faixa: '#ecebe4', semLuva: true, semEstampa: true };
  const BUDU_E = { ...UNI, base: 'Buduguinha', haori: { cor: '#15171a', cor2: '#2f9e5b', padrao: 'ondas' }, espada: 'mao' };
  const BUDU_F = { ...BUDU_E, espada: { onde: 'mao', cor: '#3a2a26', brilho: '#ffa020' } };     // a espada que pegou fogo
  const REI = { base: 'Pai', semEnfeites: true, escala: 1.25, pele: '#ece4de', olhos6: true, chifres: true, semLuva: true, semEstampa: true,
    camisa: '#4a1f7a', calca: '#3a175f', mangaLonga: true, sapato: '#ff6fb0', faixa: '#f2efe8',
    haori: { cor: '#5a2794', cor2: '#120a18', padrao: 'trincas' }, espada: { onde: 'mao', cor: '#3a0a1a', cabo: '#2a0a3a', brilho: '#ff1030' },
    trocaCabelo: '319354652', corCabelo: '#0e0b12' };
  const PAI = { base: 'Pai', semEnfeites: true, semLuva: true, semEstampa: true, camisa: '#2a221e', calca: '#2a221e', mangaLonga: true, sapato: '#1a1614',
    faixa: '#ecebe4', hakama: '#3a2c22', haori: { cor: '#7a2a1a', cor2: '#ffb030', padrao: 'chamas' }, espada: { onde: 'mao', cor: '#3a2a26', brilho: '#ff7a18' } };
  const LENDA = { base: 'Pai', semEnfeites: true, escala: 1.1, semLuva: true, semEstampa: true,
    camisa: '#c99a5e', calca: '#141418', mangaLonga: true, sapato: '#f2efe8', faixa: '#f4f2ec', hakama: '#141418',
    haori: { cor: '#a4232e', forro: '#e8d9c4', comprido: true }, espada: { onde: 'mao', cor: '#2a2c34', brilho: '#ff8a20' },
    trocaCabelo: '319354652', pontasCabelo: ['#120d10', '#a01e1e', 'baixo'] };
  const budu = (pes, pose, rosto) => ator('BuduEsp', pes, pose, rosto, null, false, BUDU_E);
  const buduF = (pes, pose, rosto) => ator('BuduFogo', pes, pose, rosto, null, false, BUDU_F);
  const rei = (pes, pose, rosto) => ator('ReiDemonio', pes, pose, rosto, null, false, REI);
  const BP = [0, 16], REI_P = [0, -18];
  const lua = () => fx.sol([60, 70, -220], { tam: 14, cor: '#ff2030', nucleo: '#ff6050', forca: 0.9 });
  const deitado = (x, z, ang) => ({ x, z, y: Y + 0.45, ang, inclina: -1.5 });
  const caidos = () => { for (let i = 0; i < 14; i++) { const a = i * 0.9, r = 6 + (i % 4) * 3; ator('Caido' + i, deitado(Math.cos(a) * r, 6 + Math.sin(a) * r * 0.7, a), 'caido', 'tonto', null, false, {}); } };
  const pesB = olha(BP[0], BP[1], 0, -18, Y), pesR = olha(REI_P[0], REI_P[1], 0, 60, Y);

  // ---------- 29. "Aí eu decidi gritar aquilo uma última vez." ----------
  plano(q(29, 'Ai'), (u, T) => {                               // fecha os olhos, respira
    C.luz('noite'); lua(); caidos();
    const b = budu(pesB, mistura('guarda', 'decepcionado', 0.3), u < 0.5 ? 'triste' : 'serio');
    return snap(C.enquadra(b, 'quase', { ang: 15 }), u);
  });
  plano(q(29, 'aquilo'), (u, T) => {                           // lembrança: o pai dançando na neve, brilho dourado
    C.luz('ouro'); fx.chaoNeve([0, Y, -60], { raio: 30 }); fx.neve([40, 2, -60], T, { raio: 12 });
    const p = ator('PaiMemoria', olha(40, -60, 40 + Math.sin(T * 4) * 10, -60 + Math.cos(T * 4) * 10, Y), mistura('ergue', 'corta', onda(T, 7)), 'feliz', null, false, PAI);
    fx.fogo(p.ponto('RightHand', [0, 0, -1.6]).toArray(), T, { tam: 1 }); fx.aura(p, T, { cor: '#ffc040', forca: 0.25 });
    return [V(40 + 15 * Math.sin(u), 5, -60 + 15 * Math.cos(u)), V(40, 3, -60), 50];
  }, { livre: true });
  plano(q(29, 'vez'), (u, T) => {                              // de volta: a guarda firme, o vento sopra
    C.luz('noite'); lua(); caidos();
    const b = budu(pesB, 'guarda', 'bravo');
    fx.aura(b, T, { cor: '#ffb030', forca: 0.12 * u });
    return snap(C.enquadra(b, 'corpo', { ang: 30 }), u);
  });

  // ---------- 30. "O mais alto que eu consegui na minha vida:" ----------
  plano(q(30, 'O'), (u, T) => {                                // de baixo, aberto: ele contra o Rei, a cidade assistindo
    C.luz('noite'); lua(); caidos();
    const b = budu(pesB, mistura('guarda', 'ergue', passa(u)), 'bravo');
    rei(pesR, 'bracosCruzados', 'tedio');
    fx.aura(b, T, { cor: '#ffb030', forca: 0.2 });
    return [V(-6, 1.4, BP[1] + 14), V(0, 6, 0), 56];
  }, { livre: true });
  plano(q(30, 'consegui'), (u, T) => {                         // close: a luz dourada sobe do chão
    C.luz('fogo'); lua();
    const b = budu(pesB, 'ergue', 'bravo');
    fx.aura(b, T, { cor: '#ffb030', forca: 0.25 + u * 0.2 }); fx.estrelas && fx.faiscas(b, T, { cor: '#ffc040', n: 5, raio: 1.6 });
    return snap(C.enquadra(b, 'quase', { ang: -10 }), u, 1.4);
  });

  // ---------- 31. "HINOKAMI... KAGURAAAA!" ----------
  plano(q(31, 'HINOKAMI'), (u, T) => {                         // HINOKAMI... o grito, o chão treme
    C.luz('fogo'); lua(); C.tremor(q(31, 'HINOKAMI') + 0.2, 0.25);
    const b = budu(pesB, 'ergue', 'gritando');
    fx.aura(b, T, { cor: '#ffb030', forca: 0.45 });
    return snap(C.enquadra(b, 'close', { ang: 5 }), u, 1.6);
  });
  plano(q(31, 'KAGURAAAA'), (u, T) => {                        // KAGURAAAA! o golpe do sol, céu em chamas de ouro
    const t0 = q(31, 'KAGURAAAA'), dt = T - t0; C.luz('fogo'); C.tremor(t0 + 0.15, 0.7);
    const b = buduF(pesB, mistura('ergue', 'corta', sai(Math.min(1, dt / 0.2))), 'gritando');
    fx.corteFogo(b.ponto('RightHand').toArray(), 0, Math.min(1, dt / 1.0), { alcance: 70, cor: '#ffb020' });
    fx.ceuFogo([0, 20, -60], T, { alt: 120, larg: 34, cor: '#ffb020', forca: Math.min(0.55, dt * 1.2) });
    fx.sol([0, 40, -160], { tam: 14, forca: Math.min(0.6, dt) });
    rei(pesR, 'sustoP', 'medo'); caidos();
    return [V(lerp(-10, -14, u), 3, BP[1] + 16), V(0, 12, -10), 64];
  }, { livre: true });

  // ---------- 32. "E dessa vez... a minha espada pegou fogo." ----------
  plano(q(32, 'E'), (u, T) => {                                // close na lâmina acendendo
    C.luz('ouro'); fx.sol([0, 40, -160], { tam: 18 });
    const b = buduF(pesB, 'guarda', 'serio');
    const m = b.ponto('RightHand', [0, 0, -1.4]);
    fx.fogo(m.toArray(), T, { tam: 0.3 + u * 1.2 });
    return snap([V(m.x + 2.2, m.y + 0.4, m.z + 2.6), m, 40], u, 1.4);
  }, { livre: true });
  plano(q(32, 'espada'), (u, T) => {                           // pose de herói com a espada em chamas, fogo girando
    C.luz('ouro'); fx.sol([0, 40, -160], { tam: 18 }); caidos();
    const b = buduF(pesB, 'ergue', 'orgulhoso');
    fx.fogo(b.ponto('RightHand', [0, 0, -1.8]).toArray(), T, { tam: 1.6 });
    fx.aguaGira(b.ponto('UpperTorso').toArray(), T * 1.5, { raio: 2.4, cor: '#ff8a20', cor2: '#ffd040', gotas: '#ffe0a0' });
    const a = lerp(-0.4, 0.4, suave(u));
    return [V(Math.sin(a) * 12, 3, BP[1] + Math.cos(a) * 12), V(0, 4, BP[1]), 52];
  }, { livre: true });

  // ---------- 33. "Fogo do sol. Igual na lenda." ----------
  plano(q(33, 'Fogo'), (u, T) => {                             // o sol nasce atrás dele: silhueta dourada
    C.luz('ouro'); fx.sol([0, 30 + u * 10, -160], { tam: 22 });
    const b = buduF(olha(BP[0], BP[1], 0, -160, Y), 'ergue', 'orgulhoso');
    fx.fogo(b.ponto('RightHand', [0, 0, -1.8]).toArray(), T, { tam: 1.6 });
    return [V(1, 1.4, BP[1] + 13), V(0, 12, -60), 56];
  }, { livre: true });
  plano(q(33, 'Igual'), (u, T) => {                            // a lenda aparece ao lado, na mesma pose
    C.luz('ouro'); fx.sol([0, 40, -160], { tam: 22 });
    const b = buduF(pesB, 'ergue', 'orgulhoso');
    const l = ator('Lenda', olha(BP[0] + 3.4, BP[1] + 1.5, 3.4, -18, Y), 'ergue', 'orgulhoso', null, false, LENDA);
    fx.aura(l, T, { cor: '#ffc040', forca: 0.3 }); fx.fogo(b.ponto('RightHand', [0, 0, -1.8]).toArray(), T, { tam: 1.4 });
    return snap([V(1.7, 4, BP[1] + 20), V(1.7, 4.4, BP[1]), 50], u);
  }, { livre: true });

  // ---------- 34. "O Rei dos Demônios olhou pra mim... e fugiu. De chinelo. De novo." ----------
  plano(q(34, 'O'), (u, T) => {                                // os 6 olhos arregalados
    C.luz('ouro');
    const r = rei(pesR, 'sustoP', 'medo');
    return snap(C.enquadra(r, 'quase', { ang: 0 }), u, 1.4);
  });
  plano(q(34, 'e'), (u, T) => {                                // e foge correndo pela praça
    const t0 = q(34, 'e'), dt = T - t0; C.luz('ouro'); caidos();
    const x = -dt * 20;
    rei(olha(x, REI_P[1], x - 20, REI_P[1], Y), mistura('corre', 'corre2', onda(T, 26)), 'medo');
    buduF(pesB, 'guarda', 'esperto');
    return [V(8, 6, BP[1] + 10), V(x * 0.5, 3, REI_P[1] + 4), 58];
  }, { livre: true });
  plano(q(34, 'chinelo') - 0.15, (u, T) => {                   // o chinelo rosa girando no chão, de novo
    C.luz('ouro');
    fx.chinelo([0.5, Y + Math.max(0, 0.9 - u * 3) * Math.abs(Math.sin(u * 14)), REI_P[1] + 1], u * 9, { tam: 1.1, tomba: Math.max(0, 0.6 - u * 2) * Math.sin(u * 20) });
    rei(olha(-30 - u * 10, REI_P[1], -60, REI_P[1], Y), mistura('corre', 'corre2', onda(T, 26)), 'medo');
    return snap([V(3, 1.2, REI_P[1] + 6), V(0, 0.6, REI_P[1] + 1), 40], u, 1.5);
  }, { livre: true });
  plano(q(34, 'novo') - 0.15, (u, T) => {                      // "De novo." ele olha para a câmera
    C.luz('ouro');
    const b = buduF(olha(BP[0], BP[1], 0, 60, Y), 'maosNaCintura', 'tedio');
    return snap(C.enquadra(b, 'medio', { ang: 0 }), u, 1.4);
  });

  // ---------- 35. "No dia seguinte, a padaria pendurou uma placa: 'Aqui o pão é cortado pelo herói.'" ----------
  const PAD_P = [36, Y, 6];
  const TXT = 'AQUI O PÃO É\nCORTADO PELO\nHERÓI';
  plano(q(35, 'No'), (u, T) => {                               // manhã seguinte, a padaria, gente na fila
    C.luz('dia'); fx.balcao(PAD_P, Math.PI / 2);
    ator('Padeiro', olha(PAD_P[0] + 2.6, PAD_P[2] - 2.5, 0, PAD_P[2] - 2.5, Y), 'acena', 'feliz', null, false, { base: 'Padeiro', semLuva: true });
    C.povo('festa', { centro: [PAD_P[0] - 9, PAD_P[2]], raio: 5, n: 8, buraco: 1, y: Y, olhaPara: [PAD_P[0], PAD_P[2]], semente: 71 });
    return snap([V(PAD_P[0] - 24, 9, PAD_P[2] + 10), V(PAD_P[0] + 2, 4, PAD_P[2]), 50], u);
  }, { livre: true });
  plano(q(35, 'pendurou'), (u, T) => {                         // a placa sendo pendurada, balançando
    C.luz('dia'); fx.balcao(PAD_P, Math.PI / 2);
    fx.placa([PAD_P[0] + 1.5, 8.4, PAD_P[2]], -Math.PI / 2, TXT, { larg: 7, alt: 3.4, balanca: Math.sin(T * 3) * 0.06 * (1 - u) });
    return snap([V(PAD_P[0] - 9, 7.6, PAD_P[2]), V(PAD_P[0] + 1.5, 8.2, PAD_P[2]), 46], u, 1.4);
  }, { livre: true });
  plano(q(35, 'Aqui'), (u, T) => {                             // ele corta o pão com a espada de fogo, todo mundo vibra
    const t0 = q(35, 'Aqui'), dt = T - t0; C.luz('dia');
    fx.balcao(PAD_P, Math.PI / 2, { cortado: Math.min(1, Math.max(0, (dt - 0.5) / 0.3)) });
    fx.placa([PAD_P[0] + 1.5, 8.4, PAD_P[2]], -Math.PI / 2, TXT, { larg: 7, alt: 3.4 });
    const b = buduF(olha(PAD_P[0] + 2.6, PAD_P[2] + 1.5, 0, PAD_P[2] + 1.5, Y), dt < 0.5 ? mistura('guarda', 'ergue', passa(dt / 0.5)) : mistura('ergue', 'corta', sai(Math.min(1, (dt - 0.5) / 0.18))), 'orgulhoso');
    fx.fogo(b.ponto('RightHand', [0, 0, -1.6]).toArray(), T, { tam: 0.8 });
    ator('Padeiro', olha(PAD_P[0] + 2.6, PAD_P[2] - 2.5, 0, PAD_P[2] - 2.5, Y), 'vitoria', 'rindo', null, false, { base: 'Padeiro', semLuva: true });
    C.povo('festa', { centro: [PAD_P[0] - 9, PAD_P[2]], raio: 5, n: 8, buraco: 1, y: Y, olhaPara: [PAD_P[0], PAD_P[2]], semente: 71 });
    return [V(PAD_P[0] - 9, 9.5, PAD_P[2] - 10), V(PAD_P[0] + 2, 4.6, PAD_P[2] + 0.5), 50];
  }, { livre: true });
  plano(q(35, 'pelo'), (u, T) => {                             // final: sorriso de herói embaixo da placa
    C.luz('dia');
    fx.balcao(PAD_P, Math.PI / 2, { cortado: 1 });
    fx.placa([PAD_P[0] + 1.5, 8.4, PAD_P[2]], -Math.PI / 2, TXT, { larg: 7, alt: 3.4 });
    const b = buduF(olha(PAD_P[0] + 2.6, PAD_P[2] + 1.5, 0, PAD_P[2] + 1.5, Y), 'vitoria', 'feliz');
    return [V(lerp(PAD_P[0] - 9, PAD_P[0] - 10.5, u), 7, PAD_P[2] + 1.2), V(PAD_P[0] + 2, 6.4, PAD_P[2] + 0.6), 50];
  }, { livre: true });
}
