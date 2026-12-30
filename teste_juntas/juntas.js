// teste das juntas: pé, joelho e cintura vistos de lado, de costas e de frente, depois de dançar e trocar de chuteira
import { criaSelecao } from '/vizinhos/motor_hd/selecao.js';
import { criaJuntas } from '/vizinhos/motor_hd/juntas.js';
import { carregaDanca } from '/vizinhos/motor_hd/danca.js';
export default async function (C) {
  const { THREE, V } = C, F = await criaSelecao(C), J = criaJuntas(C), D = await carregaDanca(C, 'funk'), f = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#8fc7a4', roughness: 0.9 })); f.receiveShadow = true; C.cena.add(f); F.budu.ambiente({ forca: 0.55 });
  const L = [[90, {}, {}], [90, { RightHip: [54, 0, 0], LeftHip: [-54, 0, 0], Waist: [-14, 0, 0] }, { JD: 50, JE: 70, CD: 85, CE: 85 }], [120, { RightHip: [88, 0, 6], LeftHip: [88, 0, -6] }, { JD: 88, JE: 88, CD: 40, CE: 40 }], [0, {}, {}], [150, { RightHip: [98, 0, 0], LeftHip: [-14, 0, 0], Waist: [16, 20, 0] }, { JD: 6, JE: 12, PD: -30 }], ['g', { RightShoulder: [172, 0, 14], LeftShoulder: [168, 0, -10], Waist: [0, 0, -14], RightHip: [10, 0, 14], LeftHip: [-14, 0, -20] }, { rola: -42, JD: 14, JE: 60 }], ['d'], [90, { Waist: [-30, 0, 0], Neck: [10, 0, 0] }, {}]];
  // 8 a 12: sentado, joelho de perto em cinco ângulos
  for (const g of [180, 215, 250, 90, 145]) L.push([g, { RightHip: [86, 0, 6], LeftHip: [84, 0, -6], RightShoulder: [34, 0, 4], LeftShoulder: [34, 0, -4] }, { JD: 78, JE: 80, CD: 12, CE: 12 }]);
  L.forEach(([a, ex, jo], i) => C.plano(i, (u, T) => { C.luz('trancaforte'); F.R.inicio(); if (a === 'd') { F.chuteira(F.arthur, 'simples'); F.chuteira(F.arthur, null); D.ator(F.arthur, C.pes(0, 0, 120), 0.7, 'rindo', {}); } else { const H = a === 'g' ? F.goleiro : F.arthur; H.ator(C.pes(0, 0, a === 'g' ? 180 : a), {}, 'feliz', { RightShoulder: [6, 0, 8], LeftShoulder: [2, 0, -8], ...ex }, { piscar: false, vento: 0.1 }); J.pose(H.nos.b, jo); } if (i > 7) return { pos: V(1, 3.2, 10), alvo: V(0, 1.7, 0), fov: 24, tripe: true }; const p = i === 0 || i === 3; return { pos: V(2, p ? 2.2 : 3.4, p ? 9 : 14), alvo: V(0, p ? 1.5 : 2.9, 0), fov: p ? 26 : 34, tripe: true }; }, { livre: true }));
}
