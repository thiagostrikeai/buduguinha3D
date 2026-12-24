import { monta } from '/vizinhos/ovo/elenco.js';
import { criaJogo } from '/vizinhos/ovo/mundo_jogo.js';
export default async function (C) {
  const O = await monta(C), J = criaJogo(C, O), { V } = C, { K } = O, D = O.dragao; let i = 0; const q = (fn) => C.plano(i++, () => { O.inicio(0.5); J.liga(); return fn(); }, { livre: true });
  const senta = { RightHip: [88, 0, 14], LeftHip: [88, 0, -14], RightShoulder: [26, 0, 8], LeftShoulder: [26, 0, -8], RightElbow: [12, 0, 0], LeftElbow: [12, 0, 0], Neck: [-10, 0, 0] };
  const festa = { bracos: [[2.6, 0, 0.5], [2.6, 0, 0.5]], asas: 0.7 };
  // capa: ele virou pet, gritando na caminha, dragões comemorando atrás
  const cena1 = (r, e) => () => { J.raios.position.set(0, 12, -98); J.raios.scale.setScalar(1.35); O.item('cama', [0, 0, 45], [0, 0, 0], 1.12); O.meia(0, 45.3, 180, {}, r, { ...senta, ...e }, { y: -0.9 }); O.item('plaquinha', [0, 1.2, 49], [-0.18, 0, 0.03], 1.25); D('coral', -3.5, 41, 170, 'ri', { s: 1.6, ...festa }); D('azul', 3.5, 41, 190, 'brilho', { s: 1.6, ...festa }); return [V(0, 5.2, 63.5), V(0, 6.4, 38), 47]; };
  q(cena1({ m: 27 }, { RightShoulder: [118, 0, 22], RightElbow: [66, 0, 0], LeftShoulder: [118, 0, -22], LeftElbow: [66, 0, 0] })); q(cena1({ m: 28 }, { RightShoulder: [118, 0, 22], RightElbow: [66, 0, 0], LeftShoulder: [118, 0, -22], LeftElbow: [66, 0, 0] })); q(cena1({ m: 18 }, {}));
}
