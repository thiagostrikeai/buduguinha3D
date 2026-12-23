import { monta } from '/vizinhos/ovo/elenco.js';
export default async function (C) {
  const O = await monta(C), { K } = O, { V, THREE } = C, X = -1500; let i = 0; globalThis.PLANOS_NOMES = [];
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(900, 500), new THREE.MeshBasicMaterial({ color: '#fbd9ab', fog: false, toneMapped: false })); fundo.position.set(X, 100, -70); fundo.layers.set(1); C.fx.cena.add(fundo);
  const P = { frente: [180, 'empe', 'feliz'], lado: [90, 'empe', 'feliz'],
    corre: [122, { RightShoulder: [-46, 0, 6], RightElbow: [82, 0, 0], LeftShoulder: [52, 0, -6], LeftElbow: [86, 0, 0], RightHip: [66, 0, 0], RightKnee: [-78, 0, 0], LeftHip: [-30, 0, 0], LeftKnee: [-52, 0, 0], Waist: [-10, 0, 0], Neck: [6, 20, 0] }, 'determinado', 0.35],
    cintura: [168, { RightShoulder: [22, 0, 42], RightElbow: [96, 0, -30], LeftShoulder: [22, 0, -42], LeftElbow: [96, 0, 30], RightHip: [0, 0, 7], LeftHip: [0, 0, -7] }, 'esperto'],
    acena: [172, { RightShoulder: [150, 0, 42], RightElbow: [30, 0, 0], LeftShoulder: [10, 0, -10], LeftElbow: [25, 0, 0] }, 'rindo'],
    agacha: [128, { RightHip: [82, 0, 6], RightKnee: [-112, 0, 0], LeftHip: [52, 0, -6], LeftKnee: [-104, 0, 0], RightShoulder: [58, 0, 0], RightElbow: [48, 0, 0], LeftShoulder: [44, 0, 0], LeftElbow: [58, 0, 0], Waist: [-14, 0, 0], Neck: [8, 26, 0] }, 'esperto', -0.72] };
  for (const [n, f, h, d] of [['budu', O.budu, 6.3, 19], ['pai', O.pai, 7.7, 23]]) for (const k in P) { PLANOS_NOMES.push(n + '_' + k); C.plano(i++, () => { O.inicio(0.4); C.luz('casadia'); K.W.grama(); K.W.ceu.visible = false; C.fx.cena.background = new THREE.Color('#f3e3c6'); const [a, p, r, y = 0] = P[k]; f(X, 0, a, p === 'empe' ? 'empe' : {}, r, p === 'empe' ? null : p, { y: 0.02 + y * (n === 'pai' ? 1.22 : 1) }); return [V(X, h * 0.62, d), V(X, h * 0.47, 0), 24]; }, { livre: true }); }
}
