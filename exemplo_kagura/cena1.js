// Cena 1 (falas 1-7): a cidade, os poderes (fogo, trovão, pedra, água) e a criancinha na piscina.
export default async function (C) {
  const { plano, ator, olha, V, lerp, suave, sai, passa, mistura, q, fx, T: _ } = C;
  await C.cenario('vila_feudal');
  const Y = 0.3;
  // snap zoom na entrada do plano: começa com a lente mais aberta e "estala" para o quadro
  const snap = ([p, a, f], u, k = 1.35) => [p, a, f * lerp(k, 1, passa(Math.min(1, u * 7)))];
  const UNI = { camisa: '#1b1b24', calca: '#1b1b24', mangaLonga: true, sapato: '#221c18', faixa: '#ecebe4', semLuva: true, semEstampa: true };
  const BUDU = { ...UNI, haori: { cor: '#15171a', cor2: '#2f9e5b', padrao: 'ondas' }, espada: 'cintura' };
  const FOGO = { ...UNI, base: 'Duda', corCabelo: '#b3261a', haori: { cor: '#b8370c', cor2: '#ffcf40', padrao: 'chamas' }, espada: { onde: 'mao', cor: '#3a2a26', brilho: '#ff5a10' } };
  const RAIO = { ...UNI, haori: { cor: '#f3c22c', cor2: '#ff6f12', padrao: 'raio' }, espada: 'cintura', polainas: '#ecebe4' };
  const PEDRA = { ...UNI, base: 'Beto', escala: 1.15, haori: { cor: '#6b5440', cor2: '#3a2c20', padrao: 'liso' }, hakama: '#2a2420', espada: { onde: 'mao', cor: '#4a4a52' } };
  const KID = { camisa: '#6fd0ff', calca: '#2a64c8', semLuva: true, semEstampa: true };

  // ---------- 1. "Nessa cidade, o jeito que você respira decide o seu poder." ----------
  plano(0, (u) => {                                         // drone descendo sobre a vila até o torii
    C.luz('dia');
    return [V(lerp(-40, -12, suave(u)), lerp(70, 26, suave(u)), lerp(120, 60, suave(u))), V(0, lerp(8, 12, u), -50), 58];
  }, { livre: true });
  plano(q(1, 'respira'), (u, T) => {                         // os quatro respiradores lado a lado, câmera afastada com arco leve
    C.luz('dia');
    ator('Fogo', olha(-4.8, 12, -4.8, 60, Y), 'guarda', 'orgulhoso', null, false, FOGO);
    ator('Zeca', olha(-1.6, 12.4, -1.6, 60, Y), 'maosNaCintura', 'esperto', null, false, RAIO);
    ator('Pedra', olha(1.7, 12, 1.7, 60, Y), 'bracosCruzados', 'bravo', null, false, PEDRA);
    ator('Buduguinha', olha(4.9, 12.4, 4.9, 60, Y), 'empe', 'feliz', null, false, BUDU);
    C.povo('mudo', { centro: [0, -4], raio: 8, n: 12, buraco: 0, y: Y, olhaPara: [0, 12], semente: 4 });
    const a = lerp(-0.22, 0.22, suave(u));                   // arco de ~25° em volta do grupo
    return snap([V(Math.sin(a) * 25, 3.2, 12 + Math.cos(a) * 25), V(0, 3.4, 12), 48], u, 1.2);
  }, { livre: true });

  // ---------- 2. "Quem respira fogo bota fogo até no céu." ----------
  plano(q(2, 'Quem'), (u, T) => {                            // guarda, chamas na lâmina
    C.luz('ouro');
    const f = ator('Fogo', olha(0, 14, 0, -60, Y), 'guarda', 'bravo', null, false, FOGO);
    fx.fogo(f.ponto('RightHand', [0, 0, -1.6]).toArray(), T, { tam: 0.6 });
    return snap(C.enquadra(f, 'medio', { ang: 25 }), u);
  });
  plano(q(2, 'fogo'), (u, T) => {                            // ergue a espada (antecipação), câmera baixa
    C.luz('ouro');
    const f = ator('Fogo', olha(0, 14, 0, -60, Y), mistura('guarda', 'ergue', passa(Math.min(1, u * 2))), 'gritando', null, false, FOGO);
    fx.fogo(f.ponto('RightHand', [0, 0, -1.6]).toArray(), T, { tam: 0.9 });
    return snap([V(3.5, 1.2, 22), V(0, 6, 12), 55], u);
  }, { livre: true });
  plano(q(2, 'bota'), (u, T) => {                            // O GOLPE: a lua de fogo sai da espada e sobe
    const t0 = q(2, 'bota'), k = Math.min(1, (T - t0) / 0.18);
    C.luz(T > t0 + 0.25 ? 'fogo' : 'ouro'); C.tremor(t0 + 0.12, 0.35);
    const f = ator('Fogo', olha(0, 14, 0, -60, Y), mistura('ergue', 'corta', sai(k)), 'gritando', null, false, FOGO);
    fx.corteFogo(f.ponto('RightHand').toArray(), Math.PI, Math.min(1, (T - t0) / 1.1), { alcance: 80 });
    return [V(-7, 2.6, 30), V(0, 10, 2), 62];
  }, { livre: true });
  plano(q(2, 'ate'), (u, T) => {                             // céu pegando fogo sobre o pagode
    C.luz('fogo');
    const f = ator('Fogo', olha(0, 14, 0, -60, Y), 'corta', 'orgulhoso', null, false, FOGO);
    fx.ceuFogo([0, 30, -70], T, { alt: 120, larg: 26 }); fx.ceuFogo([-40, 20, -90], T + 3, { alt: 90, larg: 18, forca: 0.7 }); fx.ceuFogo([45, 20, -95], T + 6, { alt: 90, larg: 18, forca: 0.7 });
    return [V(lerp(3, 0, u), 1.4, 24), V(0, lerp(14, 22, suave(u)), -40), 64];
  }, { livre: true });

  // ---------- 3. "Respiração do trovão? O cara corre mais rápido que raio." ----------
  plano(q(3, 'Respiracao'), (u, T) => {                      // largada, raios saindo do corpo
    C.luz('tarde');
    const r = ator('Zeca', olha(-6, 10, 20, 10, Y), mistura('empe', 'largada', sai(Math.min(1, u * 2.5))), 'esperto', null, false, RAIO);
    fx.faiscas(r, T, { n: 9, raio: 2.2 });
    return snap(C.enquadra(r, 'corpo', { ang: -35 }), u);
  });
  plano(q(3, 'O'), (u, T) => {                               // close: o olho brilha
    C.luz('tarde');
    const r = ator('Zeca', olha(-6, 10, 20, 10, Y), 'largada', 'bravo', null, false, RAIO);
    fx.faiscas(r, T, { n: 6, raio: 1.6 });
    return snap(C.enquadra(r, 'quase', { ang: -20 }), u, 1.5);
  });
  plano(q(3, 'corre'), (u, T) => {                           // câmera acompanha de lado: ele dispara e vira risco de luz
    const t0 = q(3, 'corre'), dt = T - t0; C.luz('tarde'); C.tremor(t0, 0.2);
    const x = -34 + dt * 70;                                  // 70 studs/s
    if (dt < 0.32) {
      const r = ator('Zeca', olha(x, 0.5, x + 10, 0.5, Y), mistura('corre', 'corre2', 0.5 + 0.5 * Math.sin(T * 30)), 'bravo', null, false, RAIO);
      fx.faiscas(r, T, { n: 6, raio: 1.8 });
    }
    fx.rastroRaio([-36, 2.4, 0.5], [x + (dt < 0.32 ? -0.8 : 6), 2.4, 0.5], 1, T, { cauda: 1, grosso: dt < 0.32 ? 0.18 : 0.3 });
    fx.clarao(Math.max(0, 0.25 - dt * 0.8), '#fff0a0');
    const cx = Math.min(x, -34 + 0.32 * 70) - 1.5;             // a câmera corre junto e depois fica para trás
    return [V(cx, 2.8, 13), V(cx + 3, 2.4, 0.5), 56];
  }, { livre: true });
  plano(q(3, 'rapido'), (u, T) => {                          // de frente na rua: o raio passa rente à câmera e some
    const t0 = q(3, 'rapido'), dt = T - t0; C.luz('tarde');
    fx.rastroRaio([-70, 2.6, -3], [30, 2.2, -1.5], Math.min(1, dt / 0.42), T, { grosso: 0.3, cauda: 0.7 });
    C.tremor(t0 + 0.3, 0.3);
    return [V(14, 2.4, 6), V(-20, 3, -1), 58];
  }, { livre: true });

  // ---------- 4. "Respiração da pedra racha montanha no meio. Tipo bolo." ----------
  const ROCHA = [128, 7, 0];
  plano(q(4, 'Respiracao'), (u, T) => {                      // o grandão da pedra encara a montanha de pedra
    C.luz('dia');
    const p = ator('Pedra', olha(110, 0, 140, 0, Y), 'guarda', 'bravo', null, false, PEDRA);
    fx.rocha(ROCHA, 0, { tam: 26, dir: Math.PI / 2 });
    return snap([V(96, 3, 12), V(120, 7, -1), 58], u);
  }, { livre: true });
  plano(q(4, 'pedra'), (u, T) => {                           // ergue a espada
    C.luz('dia');
    const p = ator('Pedra', olha(110, 0, 140, 0, Y), mistura('guarda', 'ergue', passa(Math.min(1, u * 2))), 'gritando', null, false, PEDRA);
    fx.rocha(ROCHA, 0, { tam: 26, dir: Math.PI / 2 });
    return snap(C.enquadra(p, 'medio', { ang: 50 }), u);
  });
  plano(q(4, 'racha'), (u, T) => {                           // corta: a montanha abre ao meio
    const t0 = q(4, 'racha'); C.luz('dia'); C.tremor(t0 + 0.1, 0.5);
    const p = ator('Pedra', olha(110, 0, 140, 0, Y), mistura('ergue', 'corta', sai(Math.min(1, (T - t0) / 0.18))), 'gritando', null, false, PEDRA);
    fx.rocha(ROCHA, Math.min(1, (T - t0) / 1.3), { tam: 26, dir: Math.PI / 2 });
    return [V(lerp(90, 86, u), 4, 22), V(124, 9, -2), 62];
  }, { livre: true });
  plano(q(4, 'Tipo'), (u, T) => {                            // "Tipo bolo": metades abertas e ele todo orgulhoso
    C.luz('dia');
    const p = ator('Pedra', olha(110, 0, 0, 30, Y), 'maosNaCintura', 'orgulhoso', null, false, PEDRA);
    fx.rocha(ROCHA, 1, { tam: 26, dir: Math.PI / 2 });
    return snap([V(96, 6, 26), V(122, 7, -2), 56], u);
  }, { livre: true });

  // ---------- 5-6. "E eu? Respiração da água. A respiração mais básica do mundo inteiro." ----------
  plano(q(5, 'E'), (u, T) => {                               // pose heroica, a água começa a girar
    C.luz('dia');
    const b = ator('Buduguinha', olha(0, 12, 0, 60, Y), mistura('empe', 'agua', sai(Math.min(1, u * 2))), 'esperto', null, false, BUDU);
    const m = b.ponto('RightHand').add(b.ponto('LeftHand')).multiplyScalar(0.5);
    fx.aguaGira([m.x, m.y - 0.7, m.z - 0.6], T, { raio: 0.5 + u * 0.7, forca: Math.min(1, u * 2) });
    return snap([V(0, 2, 22), V(0, 5, 12), 56], u);
  }, { livre: true });
  plano(q(5, 'da'), (u, T) => {                              // quase close, orgulho, água forte
    C.luz('dia');
    const b = ator('Buduguinha', olha(0, 12, 0, 60, Y), 'agua', 'orgulhoso', null, false, BUDU);
    const m = b.ponto('RightHand').add(b.ponto('LeftHand')).multiplyScalar(0.5);
    fx.aguaGira([m.x, m.y - 0.7, m.z - 0.6], T, { raio: 1.2 });
    return snap(C.enquadra(b, 'quase', { ang: 20 }), u);
  });
  plano(q(6, 'A'), (u, T) => {                               // "mais básica": a água murcha, ele desanima
    C.luz('dia');
    const k = Math.min(1, u * 1.6);
    const b = ator('Buduguinha', olha(0, 12, 0, 60, Y), mistura('agua', 'decepcionado', suave(k)), k > 0.4 ? 'triste' : 'nervoso', null, false, BUDU);
    const m = b.ponto('RightHand').add(b.ponto('LeftHand')).multiplyScalar(0.5);
    fx.aguaGira([m.x, m.y - k * 0.8, m.z - 0.6], T, { raio: 1.2 * (1 - k * 0.8), forca: 1 - k * 0.7 });
    return C.enquadra(b, 'medio', { ang: 10 });
  });
  plano(q(6, 'do'), (u, T) => {                              // aberto: sozinho na praça, ombro caído
    C.luz('dia');
    const b = ator('Buduguinha', olha(0, 12, 0, 60, Y), 'decepcionado', 'triste', null, false, BUDU);
    return [V(lerp(-3, 3, u), 7, 32), V(0, 4, 10), 50];
  }, { livre: true });

  // ---------- 7. "Ensinam pra criancinha... na aula de natação." ----------
  const PIS = [-14, Y, 16];
  plano(q(7, 'Ensinam'), (u, T) => {                         // corte seco: criancinha de boia fazendo A MESMA COISA
    C.luz('dia');
    fx.piscina(PIS, { raio: 2.6 });
    const k = ator('Kid', olha(PIS[0], PIS[2], PIS[0], 60, PIS[1] + 0.2), 'agua', 'rindo', null, false, { ...KID, base: 'BrunoKid' });
    fx.boias(k);
    const m = k.ponto('RightHand').add(k.ponto('LeftHand')).multiplyScalar(0.5);
    fx.aguaGira([m.x, m.y - 0.45, m.z - 0.5], T, { raio: 0.7 });
    return snap([V(-14, 4.2, 23.5), V(-14, 2.6, 16), 50], u, 1.5);
  }, { livre: true });
  plano(q(7, 'aula'), (u, T) => {                            // os dois no quadro: criança feliz, Buduguinha arrasado atrás
    C.luz('dia');
    fx.piscina(PIS, { raio: 2.6 });
    const k = ator('Kid', olha(PIS[0], PIS[2], PIS[0], 60, PIS[1] + 0.2), 'agua', 'rindo', null, false, { ...KID, base: 'BrunoKid' });
    fx.boias(k);
    const m = k.ponto('RightHand').add(k.ponto('LeftHand')).multiplyScalar(0.5);
    fx.aguaGira([m.x, m.y - 0.45, m.z - 0.5], T, { raio: 0.75 });
    const b = ator('Buduguinha', olha(-10.5, 11.5, -14, 16, Y), 'decepcionado', 'tedio', null, false, BUDU);
    return [V(-13, 3.4, 24), V(-12.5, 3.2, 13), 52];
  }, { livre: true });
}
