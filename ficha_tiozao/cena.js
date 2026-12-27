// ficha do careca da rua: 0-3 giro, 4-9 expressões, 10 mata-mosquito, 11 sacola, 12 lado a lado com o Soberbo
import { criaSoberbo, criaCopo } from '/vizinhos/motor_hd/soberbo.js';
import { criaTiozao, criaSacola } from '/vizinhos/motor_hd/tiozao.js';
export default async function (C) {
  const { THREE, V } = C, H = await criaSoberbo(C), Z = await criaTiozao(C, { R: H.R }), copo = criaCopo(C), S = criaSacola(C);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#a9b7bd', roughness: 0.95 })), d = new THREE.Mesh(new THREE.SphereGeometry(280, 32, 20), new THREE.MeshBasicMaterial({ color: '#c9d6da', side: 1, fog: false })); f.receiveShadow = true; C.cena.add(f, d);
  H.ambiente({ ceu: '#eaf2f5', chao: '#77807f', forca: 0.6 });
  const P = (t, fn) => C.plano(t, (u, T) => { C.luz('trancaforte'); H.R.inicio(); copo.some(); S.some(); return { tripe: true, ...fn(u, T) }; }, { livre: true });
  const PARADO = { RightShoulder: [4, 0, 9], LeftShoulder: [-4, 0, -8], RightHip: [2, 0, 5], LeftHip: [-2, 0, -5], Neck: [5, 0, 0] }, sac = (a = 0) => S.poe(Z.mao('D'), { ang: a });
  [0, 40, 90, 180].forEach((a, i) => P(i, () => { Z.ator(C.pes(0, 0, 180 - a), {}, 'paciencia', PARADO, { piscar: false, olhar: [0, 0] }); sac(-a); return { pos: V(0, 3.8, 19), alvo: V(0, 3.2, 0), fov: 33 }; }));
  [['paciencia', [0, 0]], ['calmo', [0, 0]], ['desprezo', [0.5, 0.4]], ['atento', [0.6, 0.3]], ['serio', [0, 0]], ['sorrisinho', [0, 0]]].forEach(([e, o], i) => P(4 + i, () => { Z.ator(C.pes(0, 0, 172), {}, e, { Neck: [4, 0, 0] }, { piscar: false, olhar: o }); return { pos: V(0, 5.6, 10), alvo: V(0, 5.45, 0), fov: 22 }; }));
  P(10, () => { Z.ator(C.pes(0, 0, 150), {}, 'atento', { RightShoulder: [6, 0, 10], LeftShoulder: [118, 0, -34], Waist: [0, -14, 0], Neck: [-6, 18, 0], RightHip: [10, 0, 6], LeftHip: [-14, 0, -7] }, { piscar: false, olhar: [0.6, 0.5] }); sac(-30); return { pos: V(0, 2.4, 18), alvo: V(0, 3.7, 0), fov: 32 }; });
  P(11, () => { S.poe(V(0, 2, 0)); return { pos: V(0, 1.6, 7), alvo: V(0, 1.1, 0), fov: 24 }; });
  P(12, () => { Z.ator(C.pes(2.5, 0, 188), {}, 'paciencia', PARADO, { piscar: false, olhar: [0, 0] }); sac(10); H.ator(C.pes(-2.7, 0, 172), {}, 'soberbo', { RightShoulder: [46, 0, 6], LeftShoulder: [-6, 0, -5], RightHip: [2, 0, 4], LeftHip: [-2, 0, -4], Neck: [6, 0, 0] }, { piscar: false, olhar: [0, 0], vento: 0.3 }); copo.poe(H.mao('D').add(V(0, -0.25, 0))); return { pos: V(0, 2.6, 27), alvo: V(0, 3.4, 0), fov: 43 }; });
}
