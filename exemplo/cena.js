// Teste: os primeiros 12,9 s do Luvas Parte 2 refeitos no motor three.js (voz Adam original)
export default async function (C) {
  const { plano, ator, olha, V, lerp, suave, sai, passa, rampa, q, fx, mistura, anda } = C;
  C.chao({ cor: [96, 160, 80] });
  await C.cenario('cidade_luvas');
  const Y = 0.25, VO = 'Vovo', B = 'Buduguinha';
  const vo = { camisa: '#7a4a2a', calca: '#3a3a44', mangaLonga: true };

  // "Ontem," - drone entrando na cidade (lugar novo: até 3 s)
  plano(0, (u, T) => {
    C.luz('ouro');
    return [V(lerp(-40, -10, sai(u)), lerp(95, 42, sai(u)), lerp(150, 70, sai(u))), V(0, lerp(10, 14, u), -20), 58];
  }, { livre: true });
  // "o meu vô voltou pra casa" - o vô desce voando na praça, o povo em festa
  plano(q(1, 'voltou'), (u, T) => {
    C.luz('ouro');
    const k = sai(rampa(q(1, 'voltou'), q(1, 'casa') + 0.3));
    const v = ator(VO, olha(0, 12, 0, 40, Y + lerp(14, 0, k)), k < 1 ? 'voa' : 'vitoria', 'rindo', null, false, vo);
    C.povo('festa', { centro: [0, 12], raio: 13, n: 12, buraco: 5, y: Y, olhaPara: [0, 12] });
    if (k > 0.95) C.fx.anel([0, Y + 0.2, 12], rampa(q(1, 'casa') + 0.3, q(1, 'casa') + 1), { raio: 9, cor: '#ffd890' });
    return C.enquadra(v, 'aberto', { ang: 8, mira: 0.7 });
  });
  C.tremor(q(1, 'casa') + 0.3, 0.25);
  // "depois de dez anos" - o neto corre e abraça
  plano(q(1, 'depois'), (u, T) => {
    C.luz('ouro');
    const v = ator(VO, olha(0, 12, 0, 40, Y), 'vitoria', 'rindo', null, false, vo);
    ator(B, olha(lerp(4.5, 2.6, sai(u)), 14.5, 0, 12, Y), mistura('corre', 'acena', sai(u)), 'rindo', u < 0.6 ? anda(T, 30, 12) : null);
    C.povo('aplaude', { centro: [0, 12], raio: 14, n: 12, buraco: 6, y: Y, olhaPara: [0, 12] });
    return C.enquadra([v], 'corpo', { ang: 28, lado: -1.2 });
  });
  // "segurando uma pedra gigante" - lembrança: o vô no céu segurando a pedra
  plano(q(1, 'segurando'), (u, T) => {
    C.luz('fim');
    ator(VO, olha(0, -20, 0, 20, 80 + Math.sin(T * 2) * 0.3), 'carrega', 'bravo', { Neck: [18, 0, 0] }, false, vo);
    C.malha('pedra', [0, 86.5, -20], { esc: 0.14, ang: T * 6 });
    fx.estrelas([0, 84, -20], T, { raio: 6, n: 40 });
    return [V(lerp(7, 5, u), lerp(74, 75, u), lerp(-4, -6, u)), V(0, 84, -20), 52];
  }, { livre: true });
  plano(q(1, 'pedra'), (u, T) => {
    C.luz('fim');
    ator(VO, olha(0, -20, 0, 20, 80), 'carrega', 'gritando', { Neck: [20, 0, 0], RightKnee: [-20, 0, 0] }, false, vo);
    C.malha('pedra', [0, 86.5, -20], { esc: 0.14, ang: T * 6 });
    fx.aura(C.ator(VO, olha(0, -20, 0, 20, 80), 'carrega', 'gritando', null, false, vo), T, { cor: '#8a50ff', forca: 0.6 });
    return [V(-14, 66, 30), V(0, 84, -20), 56];
  });
  C.tremor(q(1, 'pedra'), 0.3);
  // "E como vocês sabem" - Buduguinha fala com quem assiste
  plano(q(2, 'E'), (u, T) => {
    C.luz('dia');
    const b = ator(B, olha(0, 16, 0, 40, Y), T > q(2, 'sabem') ? 'mostra' : 'maosNaCintura', 'esperto', null, false);
    ator(VO, olha(-3.2, 13.5, 0, 40, Y), 'bracosCruzados', 'feliz', null, false, vo);
    return C.enquadra(b, 'medio', { ang: -6 });
  });
  // "nesta cidade" - a cidade inteira
  plano(q(2, 'nesta'), (u, T) => {
    C.luz('dia');
    C.povo('festa', { centro: [0, 10], raio: 16, n: 16, buraco: 3, y: Y, olhaPara: [0, 40], semente: 2 });
    return [V(lerp(30, 24, u), 26, lerp(62, 56, u)), V(0, 8, -10), 60];
  }, { livre: true });
  // "todo mundo ganha" - os amigos com as luvas
  plano(q(2, 'todo'), (u, T) => {
    C.luz('dia');
    const amigos = [['Zeca', -4.5, 'fogo'], ['Lia', -1.5, 'agua'], ['Duda', 1.5, 'raio'], ['Enzo', 4.5, 'terra']];
    const as = amigos.map(([n, x], i) => ator(n, olha(x, 14, x * 0.4, 40, Y), T > q(2, 'ganha') + i * 0.12 ? 'mostra' : 'empe', T > q(2, 'ganha') ? 'feliz' : 'curioso'));
    if (T > q(2, 'ganha')) {
      fx.fogo(as[0].ponto('LeftHand', [0, -0.6, 0]).toArray(), T, { tam: 0.5 });
      fx.estrelas(as[1].ponto('LeftHand').toArray(), T, { raio: 0.8, n: 10, cor: '#7ad8ff' });
      fx.raio(as[2].ponto('LeftHand', [0, 2.5, 0]).toArray(), as[2].ponto('LeftHand').toArray(), T, { grosso: 0.06 });
      fx.estrelas(as[3].ponto('LeftHand').toArray(), T, { raio: 0.8, n: 10, cor: '#c8a060' });
    }
    return C.enquadra(as, 'corpo', { ang: 0 });
  });
  // "uma luva" - inserto da luva de galáxia girando
  plano(q(2, 'uma'), (u, T) => {
    C.luz('magica');
    C.malha('luvaGalaxia', [0, 62.2, 30], { esc: 0.5 * passa(rampa(q(2, 'uma'), q(2, 'uma') + 0.35)), ang: T * 90 });
    fx.estrelas([0, 65, 30], T, { raio: 4, n: 50 });
    C.texto('LUVA!', { y: 0.2, tam: 190, cor: '#ffe03a' });
    return [V(0, 65.5, 39), V(0, 65, 30), 50];
  }, { livre: true });
  // "aos dez anos" - duas crianças comemorando
  plano(q(2, 'aos'), (u, T) => {
    C.luz('dia');
    const a = ator('Lia', olha(-1.6, 15, 1, 40, Y + Math.abs(Math.sin(T * 7)) * 0.5), 'vitoria', 'rindo');
    const b = ator('Zeca', olha(1.6, 15, -1, 40, Y), 'acena', 'feliz');
    return C.enquadra([a, b], 'medio', { ang: 4 });
  });
  // "A minha" - Buduguinha mostra a luva
  plano(q(3, 'A'), (u, T) => {
    C.luz('dia');
    const b = ator(B, olha(0, 16, 0, 40, Y), { LeftShoulder: [100, 0, -10], LeftElbow: [40, 0, 0] }, 'orgulhoso', null, false);
    fx.estrelas(b.ponto('LeftHand').toArray(), T, { raio: 1.4, n: 18, cor: '#c890ff' });
    return C.enquadra(b, 'quase', { ang: -20, mira: 0.7 });
  });
  // "e a dele" - o vô mostra a dele
  plano(q(3, 'e'), (u, T) => {
    C.luz('dia');
    const v = ator(VO, olha(-3, 15, 0, 40, Y), { RightShoulder: [100, 0, 10], RightElbow: [40, 0, 0] }, 'esperto', null, false, vo);
    fx.estrelas(v.ponto('RightHand').toArray(), T, { raio: 1.4, n: 18, cor: '#c890ff' });
    return C.enquadra(v, 'medio', { ang: 18 });
  });
  // "são de galáxia" - as duas luvas juntas, estrelas
  plano(q(3, 'são'), (u, T) => {
    C.luz('magica');
    const b = ator(B, olha(1.3, 15, -1, 15, Y), { LeftShoulder: [95, 0, -20] }, 'rindo');
    const v = ator(VO, olha(-1.3, 15, 1, 15, Y), { RightShoulder: [95, 0, 20] }, 'rindo', null, false, vo);
    fx.aura(b, T, { cor: '#9a50ff', forca: 0.4 }); fx.aura(v, T, { cor: '#9a50ff', forca: 0.4 });
    fx.estrelas([0, 4.5, 15], T, { raio: 3, n: 60 });
    return C.enquadra([b, v], 'corpo', { ang: 0, mira: 0.62 });
  });
}
