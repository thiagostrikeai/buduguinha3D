// Cena 3 (falas 16-20): ele começa a gritar também. Escola, prova e padaria: nada acontece. A cidade ri.
export default async function (C) {
  const { plano, ator, olha, V, lerp, suave, sai, passa, mistura, q, fx } = C;
  const Y = 0.3;
  const snap = ([p, a, f], u, k = 1.3) => [p, a, f * lerp(k, 1, passa(Math.min(1, u * 7)))];
  const UNI = { camisa: '#1b1b24', calca: '#1b1b24', mangaLonga: true, sapato: '#221c18', faixa: '#ecebe4', semLuva: true, semEstampa: true };
  const BUDU = { ...UNI, haori: { cor: '#15171a', cor2: '#2f9e5b', padrao: 'ondas' }, espada: 'cintura' };
  const BUDU_E = { ...BUDU, espada: 'mao' };                      // mesmo visual, espada na mão (ator separado)
  const CHAMA = { ...UNI, base: 'BuduKid', corCabelo: '#c22a14', haori: { cor: '#b8370c', cor2: '#ffcf40', padrao: 'chamas' }, espada: { onde: 'mao', cor: '#3a2a26', brilho: '#ff5a10' } };
  const PAD = { base: 'Padeiro', semLuva: true };
  const KID = (base, camisa) => ({ base, semLuva: true, semEstampa: true, camisa, calca: '#3a3a44' });
  // o Buduguinha com espada: usa o nome 'BuduEsp' (as opções do ator ficam fixas na primeira vez que ele aparece)
  const budu = (pes, pose, rosto) => ator('BuduEsp', pes, pose, rosto, null, false, { ...BUDU_E, base: 'Buduguinha' });

  // ---------- 16. "Então eu comecei a gritar também." ----------
  // três planos encadeados: preparo (aberto, de baixo) -> ergue e grita (câmera girando em volta) -> o golpe inteiro de lado, num plano só
  const t16 = q(16, 'Entao'), t16b = q(16, 'a'), t16c = q(16, 'tambem');
  plano(t16, (u, T) => {                                       // aberto e de baixo: saca a espada, pés firmes, igual ao pai
    C.luz('dia');
    const k = Math.min(1, (T - t16) / 0.7);
    const b = budu(olha(0, 12, 0, 60, Y), mistura('empe', 'guarda', sai(k)), 'esperto');
    fx.aura(b, T, { cor: '#9fd8ff', forca: 0.08 });
    return snap([V(lerp(-6, -4, u), 1.2, 26), V(0, 4.2, 12), 46], u);
  }, { livre: true });
  plano(t16b, (u, T) => {                                      // a câmera gira em volta enquanto ele ergue a espada e solta o grito
    C.luz('dia');
    const k = passa(Math.min(1, (T - t16b) / 0.45));
    const b = budu(olha(0, 12, 0, 60, Y), mistura('guarda', 'ergue', k), k > 0.6 ? 'gritando' : 'bravo');
    const a = lerp(0.9, 0.2, suave(u));
    return [V(Math.sin(a) * 15, lerp(2.4, 3.4, u), 12 + Math.cos(a) * 15), V(0, 4, 12), 50];
  }, { livre: true });
  plano(t16c, (u, T) => {                                      // o golpe inteiro, de lado: desce a espada... e sai um respingo que pinga no chão
    const dt = T - t16c; C.luz('dia');
    const k = sai(Math.min(1, dt / 0.2));
    const b = budu(olha(0, 12, 0, 60, Y), dt < 0.5 ? mistura('ergue', 'corta', k) : mistura('corta', 'decepcionado', suave(Math.min(1, (dt - 0.5) / 0.3))), dt < 0.45 ? 'gritando' : 'nervoso');
    if (dt > 0.3) { const p = b.ponto('RightHand', [0, 0, -1.6]); fx.aguaGira([p.x, Math.max(Y + 0.3, p.y - (dt - 0.3) * 6), p.z], T, { raio: 0.25, forca: Math.max(0, 1 - (dt - 0.3) * 1.5) }); }
    return [V(11, 3.4, 13.5), V(0, 3.4, 11), 48];
  }, { livre: true });

  // ---------- 17. "Na escola: Hinokami Kagura! ... Nada aconteceu." ----------
  const ESC = [-16, Y, -16];
  const escola = (rostoKids = 'neutro') => {
    fx.lousa([ESC[0] - 4.5, ESC[1], ESC[2] - 1], 0, 'RESPIRAÇÃO\n1ª AULA');
    [['Aluno1', 'BrunoKid', '#f2c230', -3], ['Aluna', 'Lara', '#ff7aa8', 0], ['Aluno2', 'BuduKid', '#6fd0ff', 3]].forEach(([n, b, c, dx], i) =>
      ator(n, olha(ESC[0] + dx, ESC[2] + 8, ESC[0], ESC[2], Y), 'senta', rostoKids, null, false, KID(b, c)));
  };
  plano(q(17, 'Na'), (u, T) => {                               // a sala ao ar livre: lousa, alunos sentados
    C.luz('dia'); escola('feliz');
    budu(olha(ESC[0] + 1.5, ESC[2], ESC[0] + 1.5, 60, Y), 'empe', 'esperto');
    return snap([V(ESC[0], 5, ESC[2] + 20), V(ESC[0], 3, ESC[2]), 50], u);
  }, { livre: true });
  plano(q(17, 'Hinokami'), (u, T) => {                         // HINOKAMI KAGURA! na frente da turma
    C.luz('dia'); escola('susto');
    const b = budu(olha(ESC[0] + 1.5, ESC[2], ESC[0] + 1.5, 60, Y), mistura('guarda', 'ergue', passa(Math.min(1, u * 2.5))), 'gritando');
    return snap([V(ESC[0] + 3.5, 2.6, ESC[2] + 5.5), V(ESC[0] + 1.5, 4.2, ESC[2]), 50], u, 1.4);
  }, { livre: true });
  plano(q(17, 'Nada') - 0.07, (u, T) => {                      // ...nada. Silêncio. A turma encara.
    C.luz('dia'); escola('tedio');
    budu(olha(ESC[0] + 1.5, ESC[2], ESC[0] + 1.5, 60, Y), 'ergue', 'nervoso');
    return [V(ESC[0], lerp(4.6, 4.2, u), lerp(ESC[2] + 16, ESC[2] + 14, u)), V(ESC[0] + 0.5, 3, ESC[2]), 46];
  }, { livre: true });

  // ---------- 18. "Na prova dos espadachins: Hinokami Kagura! Um moleque da chama me jogou longe." ----------
  const RIN = [22, Y, -12];
  const ringue = () => { fx.ringue(RIN, { raio: 7 }); C.povo('aplaude', { centro: [RIN[0], RIN[2]], raio: 14, n: 12, buraco: 9.5, y: Y, olhaPara: [RIN[0], RIN[2]], semente: 11 }); };
  plano(q(18, 'Na'), (u, T) => {                               // o ringue, a plateia, os dois frente a frente
    C.luz('dia'); ringue();
    budu(olha(RIN[0] - 3, RIN[2], RIN[0] + 10, RIN[2], Y), 'guarda', 'esperto');
    ator('Chaminha', olha(RIN[0] + 3, RIN[2], RIN[0] - 10, RIN[2], Y), 'guarda', 'maligno', null, false, CHAMA);
    const a = lerp(-0.3, 0.2, suave(u));
    return snap([V(RIN[0] + Math.sin(a) * 18, 13, RIN[2] + Math.cos(a) * 18), V(RIN[0], 2, RIN[2]), 48], u);
  }, { livre: true });
  plano(q(18, 'Hinokami'), (u, T) => {                         // o grito
    C.luz('dia'); ringue();
    const b = budu(olha(RIN[0] - 3, RIN[2], RIN[0] + 10, RIN[2], Y), mistura('guarda', 'ergue', passa(Math.min(1, u * 2.5))), 'gritando');
    ator('Chaminha', olha(RIN[0] + 3, RIN[2], RIN[0] - 10, RIN[2], Y), 'guarda', 'maligno', null, false, CHAMA);
    return snap(C.enquadra(b, 'medio', { ang: 40 }), u);
  });
  plano(q(18, 'Um'), (u, T) => {                               // o moleque da chama, sorrisinho, espada pegando fogo
    C.luz('tarde'); ringue();
    const c = ator('Chaminha', olha(RIN[0] + 3, RIN[2], RIN[0] - 10, RIN[2], Y), mistura('guarda', 'ergue', passa(Math.min(1, u * 1.5))), 'maligno', null, false, CHAMA);
    fx.fogo(c.ponto('RightHand', [0, 0, -1.4]).toArray(), T, { tam: 0.9 });
    budu(olha(RIN[0] - 3, RIN[2], RIN[0] + 10, RIN[2], Y), 'ergue', 'nervoso');
    return snap(C.enquadra(c, 'medio', { ang: -40 }), u);
  });
  plano(q(18, 'me'), (u, T) => {                               // golpe de fogo e o Buduguinha voa para fora do ringue
    const t0 = q(18, 'me'), dt = T - t0; C.luz('tarde'); ringue(); C.tremor(t0 + 0.1, 0.4);
    const c = ator('Chaminha', olha(RIN[0] + 3, RIN[2], RIN[0] - 10, RIN[2], Y), mistura('ergue', 'corta', sai(Math.min(1, dt / 0.15))), 'rindo', null, false, CHAMA);
    fx.corteFogo(c.ponto('RightHand').toArray(), Math.PI / 2, Math.min(1, dt / 0.8), { alcance: 30, sobe: 0.05 });
    const k = Math.min(1, Math.max(0, (dt - 0.12) / 0.75));
    const x = RIN[0] - 3 - k * 16, y = Y + Math.sin(k * Math.PI) * 6;
    budu({ x, z: RIN[2], y, ang: Math.PI / 2 + k * 6 }, k < 1 ? 'pula' : 'caido', 'gritando');
    return [V(RIN[0] - 4, 14, RIN[2] + 22), V(RIN[0] - 8, 2.5, RIN[2]), 56];
  }, { livre: true });

  // ---------- 19. "Na padaria: Hinokami Kagura! ... Cortei o pão. Só isso." ----------
  const PAD_P = [36, Y, 6];
  plano(q(19, 'Na'), (u, T) => {                               // a padaria: balcão, pães, o padeiro
    C.luz('dia'); fx.balcao(PAD_P, Math.PI / 2);
    ator('Padeiro', olha(PAD_P[0] + 2.6, PAD_P[2] - 2.5, 0, PAD_P[2] - 2.5, Y), 'bracosCruzados', 'feliz', null, false, PAD);
    budu(olha(PAD_P[0] + 2.6, PAD_P[2] + 1.5, 0, PAD_P[2] + 1.5, Y), 'empe', 'esperto');
    return snap([V(PAD_P[0] - 14, 5, PAD_P[2] + 3), V(PAD_P[0] + 1, 3.5, PAD_P[2]), 50], u);
  }, { livre: true });
  plano(q(19, 'Hinokami'), (u, T) => {                         // o grito em cima dos pães, o padeiro leva um susto
    C.luz('dia'); fx.balcao(PAD_P, Math.PI / 2);
    ator('Padeiro', olha(PAD_P[0] + 2.6, PAD_P[2] - 2.5, 0, PAD_P[2] - 2.5, Y), 'sustoP', 'susto', null, false, PAD);
    const b = budu(olha(PAD_P[0] + 2.6, PAD_P[2] + 1.5, 0, PAD_P[2] + 1.5, Y), mistura('guarda', 'ergue', passa(Math.min(1, u * 2.5))), 'gritando');
    return snap(C.enquadra(b, 'medio', { ang: 20 }), u);
  });
  plano(q(19, 'Cortei'), (u, T) => {                           // plano único e aberto: ergue, desce a espada e o pão abre ao meio
    const t0 = q(19, 'Cortei'), dt = T - t0; C.luz('dia');
    const corte = 0.32;                                         // momento em que a lâmina passa no pão
    fx.balcao(PAD_P, Math.PI / 2, { cortado: Math.min(1, Math.max(0, (dt - corte) / 0.35)) });
    const pose = dt < corte ? mistura('guarda', 'ergue', passa(Math.min(1, dt / 0.22))) : mistura('ergue', 'corta', sai(Math.min(1, (dt - corte) / 0.15)));
    budu(olha(PAD_P[0] + 2.6, PAD_P[2] + 1.5, 0, PAD_P[2] + 1.5, Y), pose, dt < corte + 0.1 ? 'gritando' : 'neutro');
    ator('Padeiro', olha(PAD_P[0] + 2.6, PAD_P[2] - 2.5, PAD_P[0] + 2.6, PAD_P[2] + 10, Y), 'sustoP', dt < corte ? 'susto' : 'neutro', null, false, PAD);
    return [V(lerp(PAD_P[0] - 12, PAD_P[0] - 11, u), lerp(5.6, 5.2, u), PAD_P[2] + lerp(4, 3, u)), V(PAD_P[0] + 1.2, 3.6, PAD_P[2]), 48];
  }, { livre: true });
  plano(q(19, 'So'), (u, T) => {                               // "Só isso." padeiro sem reação, Buduguinha sem graça
    C.luz('dia'); fx.balcao(PAD_P, Math.PI / 2, { cortado: 1 });
    ator('Padeiro', olha(PAD_P[0] + 2.6, PAD_P[2] - 2.5, PAD_P[0] + 2.6, PAD_P[2] + 10, Y), 'bracosCruzados', 'tedio', null, false, PAD);
    budu(olha(PAD_P[0] + 2.6, PAD_P[2] + 1.5, 0, PAD_P[2] + 1.5, Y), 'decepcionado', 'nervoso');
    return [V(PAD_P[0] - 13, 5.2, PAD_P[2] - 0.5), V(PAD_P[0] + 2.4, 3.8, PAD_P[2] - 0.5), 46];
  }, { livre: true });

  // ---------- 20. "A cidade inteira riu. 'Só água, kkkkk.'" ----------
  plano(q(20, 'A'), (u, T) => {                                // a praça inteira gargalhando em volta dele
    C.luz('dia');
    budu(olha(0, 10, 0, 60, Y), 'decepcionado', 'triste');
    C.povo('ri', { centro: [0, 10], raio: 13, n: 18, buraco: 5, y: Y, olhaPara: [0, 10], semente: 21 });
    const a = lerp(0.5, -0.3, suave(u));
    return [V(Math.sin(a) * 24, lerp(14, 10, u), 10 + Math.cos(a) * 24), V(0, 2.5, 10), 50];
  }, { livre: true });
  plano(q(20, 'So'), (u, T) => {                               // close: nuvenzinha de chuva na cabeça dele
    C.luz('dia');
    const b = budu(olha(0, 10, 0, 60, Y), 'decepcionado', 'chorando');
    fx.nuvemChuva(b.ponto('Head', [0, 2.0, 0]).toArray(), T, { tam: 0.55 });
    C.povo('ri', { centro: [0, 10], raio: 13, n: 18, buraco: 5, y: Y, olhaPara: [0, 10], semente: 21 });
    return snap([V(0, 4.4, 19), V(0, 4.2, 10), 46], u, 1.4);
  }, { livre: true });
}
