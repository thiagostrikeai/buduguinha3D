// ficha do Buduguinha Soberbo e do Bigornão: 0-3 giro (4 vistas), 4-11 expressões, 12-15 poses, 16-18 Bigornão, 19-23 caras do Bigornão, 24 copo, 25 tamanho
import { criaSoberbo, criaCopo } from '/vizinhos/motor_hd/soberbo.js';
import { criaBigornao } from '/vizinhos/motor_hd/bigornao.js';
export default async function (C) {
  const { THREE, V } = C, H = await criaSoberbo(C), copo = criaCopo(C), B = criaBigornao(C);
  const cor = new THREE.Color('#cfae7c'), f = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: cor, roughness: 0.95 })), d = new THREE.Mesh(new THREE.SphereGeometry(280, 32, 20), new THREE.MeshBasicMaterial({ color: '#e9cf9f', side: 1, fog: false })); f.receiveShadow = true; C.cena.add(f, d);
  H.ambiente({ ceu: '#ffe3b8', chao: '#8a6a4a', forca: 0.6 });
  const com = () => { C.luz('trancaforte'); H.R.inicio(); copo.some(); B.some(); }, P = (t, fn) => C.plano(t, (u, T) => { com(); return { tripe: true, ...fn(u, T) }; }, { livre: true });
  const PARADO = { RightShoulder: [46, 0, 6], LeftShoulder: [-6, 0, -5], RightHip: [2, 0, 4], LeftHip: [-2, 0, -4], Neck: [6, 0, 0] };
  const segura = (o = {}) => { const m = H.mao('D'); copo.poe(m.add(V(0, -0.25, 0)), o); };
  [0, 40, 90, 180].forEach((a, i) => P(i, () => { H.ator(C.pes(0, 0, 180 - a), {}, 'soberbo', PARADO, { piscar: false, olhar: [0, 0], vento: 0.15 }); segura(); return { pos: V(0, 3.6, 17.5), alvo: V(0, 3.0, 0), fov: 33 }; }));
  [['soberbo', [0, 0]], ['desprezo', [0, 0.25]], ['paciencia', [0.4, 0]], ['calmo', [0, 0]], ['sorrisinho', [0, 0]], ['serio', [0, 0]], ['atento', [0, 0.1]], ['poderOlho', [0, 0]]].forEach(([e, o], i) => P(4 + i, () => { H.ator(C.pes(0, 0, 180 - 10), {}, e, { Neck: [7, 0, e === 'desprezo' ? 5 : 0] }, { piscar: false, olhar: o, vento: 0.1, poder: e === 'poderOlho' ? 0.5 : 0 }); return { pos: V(0, 4.9, 9), alvo: V(0, 4.8, 0), fov: 22 }; }));
  P(12, () => { H.ator(C.pes(0, 0, 200), {}, 'soberbo', PARADO, { piscar: false, olhar: [0, 0], vento: 0.9 }); segura(); return { pos: V(0, 1.6, 15), alvo: V(0, 3.3, 0), fov: 30 }; });
  P(13, () => { H.ator(C.pes(0, 0, 150), {}, 'desprezo', { RightShoulder: [10, 0, 8], LeftShoulder: [-4, 0, -6], Waist: [0, 0, 0], Neck: [12, 26, 0], RightHip: [2, 0, 4], LeftHip: [-2, 0, -4] }, { piscar: false, olhar: [-0.8, 0], vento: 0.5 }); return { pos: V(0, 2.4, 15), alvo: V(0, 3.2, 0), fov: 30 }; });
  P(14, () => { H.ator(C.pes(0, 0, 168), {}, 'poderOlho', { RightShoulder: [44, 0, 14], LeftShoulder: [112, 0, -30], Waist: [8, 16, 0], Neck: [8, -10, 0], RightHip: [26, 0, 6], LeftHip: [-28, 0, -6] }, { piscar: false, olhar: [0, 0], vento: 1 }); segura(); return { pos: V(0, 2.0, 15), alvo: V(0, 3.4, 0), fov: 33 }; });
  const VB = [[16, 180, 0], [17, 140, 0], [18, 0, 0]]; for (const [t, a] of VB) P(t, () => { B.quadro({ ang: a, humor: 'orgulho', boca: 0.15, bracoD: [6, 16, 26], bracoE: [6, 16, 26] }); return { pos: V(0, 6.8, 34), alvo: V(0, 6.6, 0), fov: 38 }; });
  [['ri', 0.9, [0, 0]], ['orgulho', 0.15, [0, -0.3]], ['bravo', 0.35, [0, 0]], ['duvida', 0.12, [0.5, -0.5]], ['medo', 0.75, [0, -0.6]]].forEach(([h, b, o], i) => P(19 + i, () => { B.quadro({ ang: 172, humor: h, boca: b, olhar: o }); return { pos: V(0.3, 9.8, 16), alvo: V(0.3, 10.2, 0), fov: 30 }; }));
  P(24, () => { copo.poe(V(0, 0, 0)); return { pos: V(0, 2.2, 6), alvo: V(0.1, 1.0, 0), fov: 26 }; });
  P(25, () => { B.quadro({ pos: [3, 0, -8], esc: 2.4, ang: 190, humor: 'ri', boca: 0.8, bracoD: [10, 34, 60], bracoE: [10, 34, 60] }); H.ator(C.pes(-5.5, 5, 186), {}, 'soberbo', PARADO, { piscar: false, olhar: [0, 0], vento: 0.3 }); segura(); return { pos: V(-2, 8, 58), alvo: V(0.5, 14.5, 0), fov: 46 }; });
}
