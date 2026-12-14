// Quadros-chave de "Nessa cidade, se alguém fala seu nome, você ganha 1 real" (referência: In this Town...)
// Um plano por segundo, cada um recria um quadro-chave da referência com o Buduguinha de herói.
export default async function (C) {
  const { plano, ator, olha, V, lerp, sai, passa, rampa, fx, mistura } = C;
  C.chao({ cor: [96, 160, 80] });
  await C.cenario('cidade_luvas');
  const Y = 0.25, B = 'Buduguinha', MAX = 'Enzo';
  const SL = { semLuva: true };
  const max = { camisa: '#2357d8', calca: '#16161c', mangaLonga: true, semLuva: true };
  // placa neon sobre um ponto, virada para a câmera, com pulo de entrada
  const placa = (cam, pos, txt, o = {}) => {
    const u = o.t0 != null ? rampa(o.t0, o.t0 + 0.25) : 1;
    fx.placaNeon(pos, Math.atan2(cam[0].x - pos[0], cam[0].z - pos[2]), txt, { ...o, pop: o.t0 != null ? passa(u) : 1 });
    return cam;
  };
  const leg = (txt) => C.texto(txt, { y: 0.7, tam: 96, fonte: 'Montserrat' });
  const cabeca = (a, h = 2.6) => a.ponto('Head', [0, h, 0]).toArray();

  // 0:00 "Nessa CIDADE" - plano aberto, três amigos, chuva de notas
  plano(0, (u, T) => {
    C.luz('dia'); leg('CIDADE');
    const b = ator(B, olha(0, 14, 0, 40, Y), mistura('acena', 'vitoria', 0.5 + 0.5 * Math.sin(T * 6)), 'rindo', null, false, SL);
    ator('Zeca', olha(-3.4, 13, 0, 40, Y), 'vitoria', 'feliz', null, false, SL);
    ator('Lia', olha(3.4, 13, 0, 40, Y), 'acena', 'rindo', null, false, SL);
    fx.notas([0, Y, 14], T, { raio: 5.5, alt: 12, n: 90 });
    return C.enquadra(b, 'aberto', { ang: 6 });
  });
  // 0:01 "você ganha um REAL" - corpo, +R$1 pula em cima da cabeça
  plano(1, (u, T) => {
    C.luz('dia'); leg('REAL');
    const b = ator(B, olha(0, 14, 0, 40, Y), 'acena', T > 1.3 ? 'rindo' : 'feliz', null, false, SL);
    ator('Lia', olha(3.2, 13.4, 0, 14, Y), 'maosNaCintura', 'feliz', null, false, SL);
    const cam = C.enquadra([b], 'corpo', { ang: 12, lado: 1.2 });
    return placa(cam, cabeca(b, 2.4), '+R$1', { larg: 2.2, alt: 1.3, t0: 1.15 });
  });
  // 0:02 "DOIS reais" - quase close de baixo, braços abertos, placa grande inclinada, troca de rosto no plim
  plano(2, (u, T) => {
    C.luz('dia'); leg('DOIS');
    const b = ator(B, olha(0, 14, 0, 40, Y), 'vitoria', T > 2.45 ? 'rindo' : 'susto', { Neck: [-8, 0, 0] });
    fx.notas([0, Y, 14], T, { raio: 3, alt: 9, n: 40 });
    fx.pilhaNotas([0, Y, 15.5], { raio: 2, n: 50 });
    const cam = [V(-1.4, 4.4, 24), V(0, 5.8, 14), 52];
    return placa(cam, [0.3, 8.6, 14.2], '+R$2', { larg: 4.6, alt: 2.6, tilt: -7, t0: 2.0 });
  }, { livre: true });
  // 0:03 "você tá RICO" - aberto de cima, pilha de notas e +R$1000 empilhado
  plano(3, (u, T) => {
    C.luz('dia'); leg('RICO');
    const b = ator(B, olha(0, 14, 0, 40, Y), 'vitoria', 'rindo');
    fx.pilhaNotas([0, Y, 14], { raio: 3.2, n: 110, semente: 3 });
    fx.notas([0, Y, 14], T, { raio: 5, alt: 10, n: 50 });
    const cam = [V(lerp(5, 4, u), 17, lerp(31, 29, u)), V(0, 3, 13), 55];
    return placa(cam, cabeca(b, 2.6), '+R$1000\n+R$2', { larg: 3, alt: 2, borda: '#ffe03a' });
  }, { livre: true });
  // 0:04 "o MAX é o mais rico" - médio, o metido com a placa MAX
  plano(4, (u, T) => {
    C.luz('dia'); leg('MAX');
    const m = ator(MAX, olha(0, 14, 0, 40, Y), 'maosNaCintura', T > 4.4 ? 'esperto' : 'orgulhoso', { Neck: [-6, 10, 0] }, false, max);
    fx.pilhaNotas([2.6, Y, 14.5], { raio: 1.8, n: 50, semente: 5 }); fx.pilhaNotas([-2.6, Y, 14.2], { raio: 1.5, n: 40, semente: 7 });
    const cam = C.enquadra(m, 'medio', { ang: -14 });
    return placa(cam, cabeca(m, 2.2), 'MAX', { larg: 3.6, alt: 1.6, borda: '#ffe03a', tilt: 4, t0: 4.05 });
  });
  // 0:05 "Max, senta! Max, para!" - o professor bronqueia e o Max empilha +R$1
  plano(5, (u, T) => {
    C.luz('dia'); leg('MAX, SENTA!');
    const p = ator('Senhor', olha(-2.8, 13, 1.6, 15, Y), 'aponta', 'bravo', { Neck: [0, -15, 0] }, true, SL);
    const m = ator(MAX, olha(1.6, 14.5, -2, 40, Y), 'bracosCruzados', 'esperto', { Neck: [0, 12, 0] }, false, max);
    const n = T < 5.35 ? 1 : T < 5.7 ? 2 : 3;
    const cam = C.enquadra([p, m], 'corpo', { ang: 8 });
    return placa(cam, cabeca(m, 2.9 + n * 0.25), Array(n).fill('+R$1').join('\n'), { larg: 1.9, alt: 0.9 * n, t0: 5 + [0, 0.35, 0.7][n - 1] });
  });
  // 0:06 "comprou uma bicicleta de OURO" - corpo, bicicleta dourada
  plano(6, (u, T) => {
    C.luz('dia'); leg('OURO');
    const m = ator(MAX, olha(-1.2, 14, 0, 40, Y), 'mostra', 'rindo', null, false, max);
    const bike = C.obj('Bicicleta', [2.2, Y, 14], { ang: 70, esc: 1.2 });
    bike.traverse(o => { if (o.isMesh && !o.userData.ouro) { o.material = o.material.clone(); o.material.color.set('#ffd23a'); o.material.vertexColors = false; o.material.emissive?.set('#a06a00'); o.material.metalness = 0.6; o.material.roughness = 0.3; o.material.map = null; o.material.needsUpdate = true; o.userData.ouro = 1; } });
    const cam = C.enquadra([m], 'corpo', { ang: 16, lado: 1.4 });
    return placa(cam, [0.4, 8.6, 14], 'BICICLETA\nDE OURO', { larg: 4.6, alt: 2, borda: '#ffe03a', tilt: -5, t0: 6.05 });
  });
  // 0:07 "uma moça chamada OK" - médio, ela ri, +R$1 OK
  plano(7, (u, T) => {
    C.luz('dia'); leg('OK');
    const o = ator('Mae', olha(0, 14, 0, 40, Y), T > 7.4 ? 'vitoria' : 'acena', T > 7.4 ? 'rindo' : 'feliz', null, false, { camisa: '#e0438f', semLuva: true });
    const cam = C.enquadra(o, 'medio', { ang: 10 });
    return placa(cam, cabeca(o, 2.6), T > 7.4 ? '+R$1\nOK' : 'OK', { larg: 3, alt: T > 7.4 ? 2 : 1.4, borda: '#ff5fb4', t0: T > 7.4 ? 7.4 : 7.05 });
  });
}
