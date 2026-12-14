// Quadros-chave de "Nessa cidade, se alguém fala seu nome, você ganha 1 real" no estilo R6 (bonecos de blocos)
// Cabelos reais do pacote, camisa amarela oficial no Buduguinha, rostos de meme escolhidos, luz de fim de tarde.
import { criaR6 } from './r6.js';
export default async function (C) {
  const { plano, olha, V, lerp, passa, rampa, fx, mistura } = C;
  C.chao({ cor: [96, 160, 80] });
  await C.cenario('cidade_luvas');
  const R = await criaR6(C);
  await Promise.all([
    R.molde('terno', '/projeto/roupas/terno.jpg', { peleNoBranco: { y0: 480 } }),
    R.molde('moletom', '/projeto/roupas/moletom.jpg', { peleNoBranco: { y0: 355 } }),
    R.molde('corrente', '/projeto/roupas/corrente.jpg', { peleNoBranco: { y0: 484 } }),
    R.molde('musculo', '/projeto/roupas/musculo.jpg', { pele: '#d98e57' }),
  ]);
  const Y = 0.25, LUZ = 'solbaixo';
  const BUDU = { doador: 'Buduguinha', camisa: 'budu', calca: '#141418' };
  const ZECA = { doador: 'Zeca', camisa: 'moletom', calca: '#26262c' };
  const LIA = { doador: 'Lia', camisa: 'corrente', calca: '#1c1c22' };
  const MAX = { doador: 'Beto', camisa: 'terno', calca: '#141416', corCabelo: '#e3b45e' };
  const PROF = { doador: 'Senhor', calca: 'musculo', pele: '#d98e57' };
  const OK = { doador: 'Mae', camisa: '#2f9a4a', calca: '#1e1e24', mangaCurta: true };
  const placa = (cam, pos, txt, o = {}) => {
    const u = o.t0 != null ? rampa(o.t0, o.t0 + 0.25) : 1;
    fx.placaNeon(pos, Math.atan2(cam[0].x - pos[0], cam[0].z - pos[2]), txt, { ...o, pop: o.t0 != null ? passa(u) : 1 });
    return cam;
  };
  const leg = (txt) => C.texto(txt, { y: 0.7, tam: 110 });
  const cabeca = (a, h = 2.6) => a.ponto('Head', [0, h, 0]).toArray();
  const P = (t0, fn, o) => plano(t0, (u, T) => { R.inicio(); C.luz(LUZ); return fn(u, T); }, o);

  // 0:00 "nessa cidade" - aberto, três amigos, chuva de notas
  P(0, (u, T) => {
    leg('cidade');
    const b = R.ator('Budu', olha(0, 14, 0, 40, Y), mistura('acena', 'vitoria', 0.5 + 0.5 * Math.sin(T * 6)), 'rindo', null, BUDU);
    R.ator('Zeca', olha(-3.4, 13, 0, 40, Y), 'vitoria', 'feliz', null, ZECA);
    R.ator('Lia', olha(3.4, 13, 0, 40, Y), 'acena', 'rindo', null, LIA);
    fx.notas([0, Y, 14], T, { raio: 5.5, alt: 12, n: 90 });
    return C.enquadra(b, 'aberto', { ang: 6, alt: 4, mira: 0.9 });
  });
  // 0:01 "um real" - corpo, +R$1 pula em cima da cabeça
  P(1, (u, T) => {
    leg('real');
    const b = R.ator('Budu', olha(0, 14, 0, 40, Y), 'acena', T > 1.3 ? 'rindo' : 'feliz', null, BUDU);
    R.ator('Lia', olha(3.2, 13.4, 0, 14, Y), mistura('empe', 'acena', 0.3), 'feliz', null, LIA);
    const cam = C.enquadra([b], 'corpo', { ang: 12, lado: 1.2, alt: 2.2, mira: 0.8 });
    return placa(cam, cabeca(b, 1.9), '+R$1', { larg: 2.2, alt: 1.3, t0: 1.15 });
  });
  // 0:02 "dois reais" - de baixo, braços abertos, placa grande inclinada, rosto troca no plim
  P(2, (u, T) => {
    leg('dois');
    const b = R.ator('Budu', olha(0, 14, 0, 40, Y), { RightShoulder: [150, 0, 40], LeftShoulder: [150, 0, -40] }, T > 2.45 ? 'rindo' : 'susto', { Neck: [-8, 0, 0] }, BUDU);
    fx.notas([0, Y, 14], T, { raio: 3, alt: 9, n: 40 });
    fx.pilhaNotas([0, Y, 15.5], { raio: 2, n: 50 });
    const cam = [V(-1.4, 4.2, 23), V(0, 5.4, 14), 52];
    return placa(cam, [0.3, 8.4, 14.2], '+R$2', { larg: 4.6, alt: 2.6, tilt: -7, t0: 2.0 });
  }, { livre: true });
  // 0:03 "rico" - aberto de cima, pilha de notas
  P(3, (u, T) => {
    leg('rico');
    const b = R.ator('Budu', olha(0, 14, 0, 40, Y), 'vitoria', 'rindo', null, BUDU);
    fx.pilhaNotas([0, Y, 14], { raio: 3.2, n: 110, semente: 3 });
    fx.notas([0, Y, 14], T, { raio: 5, alt: 10, n: 50 });
    const cam = [V(lerp(5, 4, u), 17, lerp(31, 29, u)), V(0, 3, 13), 55];
    return placa(cam, cabeca(b, 2.2), '+R$1000\n+R$2', { larg: 3, alt: 2, borda: '#ffe03a' });
  }, { livre: true });
  // 0:04 "o max" - médio, o metido com a placa MAX
  P(4, (u, T) => {
    leg('max');
    const m = R.ator('Max', olha(0, 14, 0, 40, Y), { RightShoulder: [20, 0, 30], LeftShoulder: [20, 0, -30] }, T > 4.4 ? 'esperto' : 'orgulhoso', { Neck: [-6, 10, 0] }, MAX);
    fx.pilhaNotas([2.6, Y, 14.5], { raio: 1.8, n: 50, semente: 5 }); fx.pilhaNotas([-2.6, Y, 14.2], { raio: 1.5, n: 40, semente: 7 });
    const cam = C.enquadra(m, 'medio', { ang: -14, alt: 3, mira: 0.95 });
    return placa(cam, cabeca(m, 1.8), 'MAX', { larg: 3.6, alt: 1.6, borda: '#ffe03a', tilt: 4, t0: 4.05 });
  });
  // 0:05 "max, senta!" - bronca do professor, +R$1 empilhando
  P(5, (u, T) => {
    leg('max, senta!');
    const p = R.ator('Prof', olha(-2.4, 14.2, 1.6, 15, Y), 'aponta', 'bravo', { Neck: [0, -15, 0] }, { ...PROF, fala: true });
    const m = R.ator('Max', olha(1.6, 14.5, -2, 40, Y), { RightShoulder: [12, 0, 22], LeftShoulder: [12, 0, -22] }, 'esperto', { Neck: [0, 12, 0] }, MAX);
    const n = T < 5.35 ? 1 : T < 5.7 ? 2 : 3;
    const cam = C.enquadra([p, m], 'corpo', { ang: 8, alt: 3, mira: 0.8 });
    return placa(cam, cabeca(m, 2.4 + n * 0.25), Array(n).fill('+R$1').join('\n'), { larg: 1.9, alt: 0.9 * n, t0: 5 + [0, 0.35, 0.7][n - 1] });
  });
  // 0:06 "bicicleta de ouro"
  P(6, (u, T) => {
    leg('ouro');
    const m = R.ator('Max', olha(-1.2, 14, 0, 40, Y), 'mostra', 'rindo', null, MAX);
    const bike = C.obj('Bicicleta', [2.2, Y, 14], { ang: 70, esc: 1.2 });
    bike.traverse(o => { if (o.isMesh && !o.userData.ouro) { o.material = o.material.clone(); o.material.color.set('#ffd23a'); o.material.vertexColors = false; o.material.emissive?.set('#a06a00'); o.material.metalness = 0.6; o.material.roughness = 0.3; o.material.map = null; o.material.needsUpdate = true; o.userData.ouro = 1; } });
    const cam = C.enquadra([m], 'corpo', { ang: 16, lado: 1.4, alt: 2.5, mira: 0.8 });
    return placa(cam, [0.4, 8.4, 14], 'BICICLETA\nDE OURO', { larg: 4.6, alt: 2, borda: '#ffe03a', tilt: -5, t0: 6.05 });
  });
  // 0:07 "uma moça chamada ok"
  P(7, (u, T) => {
    leg('ok');
    const o = R.ator('Ok', olha(0, 14, 0, 40, Y), T > 7.4 ? 'vitoria' : 'acena', T > 7.4 ? 'rindo' : 'feliz', null, OK);
    const cam = C.enquadra(o, 'medio', { ang: 10, alt: 3, mira: 0.95 });
    return placa(cam, cabeca(o, 2.2), T > 7.4 ? '+R$1\nOK' : 'OK', { larg: 3, alt: T > 7.4 ? 2 : 1.4, borda: '#ff5fb4', t0: T > 7.4 ? 7.4 : 7.05 });
  });
  // 0:08 desfile: as roupas de molde lado a lado
  P(8, (u, T) => {
    leg('roupas');
    const z = R.ator('Zeca', olha(-4.8, 14, -4.8, 40, Y), 'empe', 'esperto', null, ZECA);
    R.ator('Lia', olha(-1.6, 14, -1.6, 40, Y), { RightShoulder: [0, 0, 25], LeftShoulder: [0, 0, -25] }, 'feliz', null, LIA);
    R.ator('Max', olha(1.6, 14, 1.6, 40, Y), 'empe', 'orgulhoso', null, MAX);
    R.ator('Prof', olha(4.8, 14, 4.8, 40, Y), { RightShoulder: [0, 0, 160], LeftShoulder: [0, 0, -160] }, 'gritando', null, PROF);
    return [V(0, 4.4, 32.5), V(0, 3.2, 14), 62];
  }, { livre: true });
}
