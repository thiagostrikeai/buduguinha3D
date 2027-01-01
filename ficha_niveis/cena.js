// os 6 níveis do herói, um plano por segundo (0 a 6)
import { criaHeroi } from '/vizinhos/motor_hd/heroi.js';
import { criaRua } from '/vizinhos/motor_hd/rua.js';
import { criaPoder } from '/vizinhos/motor_hd/poder.js';
export default async function (C) {
  const { V, THREE } = C, H = await criaHeroi(C, { niveis: true }), S = criaRua(C), E = criaPoder(C, S), COR = ['#58dcff', '#ff8a20', '#4fc4ff', '#ff2a18', '#ffc040', '#ffb648'];
  H.ambiente({ ceu: '#2c4a5c', chao: '#1a2026', forca: 0.95, luzes: [['#ffb35c', 7, [-9, 3, -4], 7], ['#ffb35c', 6, [9, 3, -6], 7], ['#9fd4ff', 5, [2, 10, 5], 8], ['#fff2dc', 5, [4, 8, 9], 7]] });
  const pedras = Array.from({ length: 16 }, (_, i) => { const h = (k) => { const q = Math.sin(i * 57.3 + k * 9.1) * 43758.5; return q - Math.floor(q); }, m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12 + h(1) * 0.26, 0), new THREE.MeshStandardMaterial({ color: '#4a4f58', roughness: 0.9 })), a = i / 16 * 6.283; m.position.set(Math.sign(Math.cos(a) + 0.01) * (1.9 + h(2) * 1.0), 0.4 + h(3) * 6.4, -1.6 - h(6) * 1.2); m.rotation.set(h(4) * 6, h(5) * 6, 0); m.castShadow = true; C.cena.add(m); return m; });
  const POSE = [
    { RightShoulder: [62, 0, 10], LeftShoulder: [-58, 0, -12], RightHip: [-40, 0, 2], LeftHip: [48, 0, -2], Waist: [-16, 10, 0], Neck: [-10, -8, 0] },
    { RightShoulder: [-14, 0, 17], LeftShoulder: [-14, 0, -17], RightHip: [-10, 0, 4], LeftHip: [22, 0, -4], Waist: [-4, 0, 0], Neck: [-4, 0, 0] },
    { RightShoulder: [4, 0, 16], LeftShoulder: [4, 0, -16], RightHip: [0, 0, 7], LeftHip: [0, 0, -7], Waist: [3, 0, 0] },
    { RightShoulder: [-24, 0, 26], LeftShoulder: [-24, 0, -26], RightHip: [8, 0, 7], LeftHip: [-8, 0, -7], Waist: [-10, 0, 0], Neck: [-6, 0, 0] },
    { RightShoulder: [-6, 0, 20], LeftShoulder: [14, 0, -16], RightHip: [0, 0, 8], LeftHip: [0, 0, -8], Waist: [4, 6, 0], Neck: [0, -4, 0] },
    { RightShoulder: [26, 0, 34], LeftShoulder: [-8, 0, -28], RightHip: [10, 0, 3], LeftHip: [-14, 0, -3], Waist: [2, 6, 0], Neck: [6, 0, 5] }];
  const ROSTO = ['determinado', 'feliz', 'esperto', 'bravo', 'esperto', 'esperto'], ANG = [205, 188, 196, 200, 160, 186], ALT = [0, 1.7, 0, 0, 0, 1.5];
  for (let i = 0; i < 6; i++) C.plano(i, (u, T) => { C.luz('noite'); S.quadro(T); E.quadro(T); C.tres({ principal: [24, 28], contraluz: [-145, 40], contra: 1.4 }); H.ator({ ...C.pes(0, 0, ANG[i]), pulo: ALT[i] }, {}, ROSTO[i], POSE[i], { nivel: i + 1, vento: [0.9, 0.7, 0.3, 0.5, 0.75, 0.7][i], piscar: false, olhar: [0, 0], poder: i === 5 ? 0.15 : 0 });
    const y = ALT[i], pr = [V(0, 0.6, 1.8), V(0, 0.8, 1), V(1.5, 4.4, 3), V(0.6, 5, 3.2), V(-2, 5, 3), V(0, 3, 3)][i]; S.poder(pr, [0.75, 0.9, 0.35, 0.7, 0.4, 0.4][i], COR[i]); pedras.forEach(m => { m.visible = i === 5; }); S.U.uChuva.value = i === 5 ? 0.35 : 0.55;
    if (i === 0) { E.faiscas(V(0.3, 0.3, 0.4), 0.16, { n: 40, vel: 9, tam: 0.04 }); S.onda(0, 0, 0.18, 1.2); E.agua(V(0, 0, 0.5), 0.16, { n: 50, vel: 8 }); } if (i === 1) { E.fumaca(V(0, 0, 0), 0.7, { n: 26, raio: 5.5, tam: 0.8, sobe: 0.8, dur: 1.5, cor: '#e8d8c4' }); S.onda(0, 0, 0.3, 1.6); }
    if (i === 3) E.brasas(V(0, 4.5, 0), T, { n: 26, raio: 2, sobe: 4, forca: 0.7 }); if (i === 4) E.brasas(V(0, 2, 0), T, { n: 40, raio: 3, sobe: 6, forca: 0.8 }); if (i === 5) { E.anel(0, 0, 0.32, 6); S.onda(0, 0, 0.3, 1.8); E.brasas(V(0, 2, 0), T, { n: 40, raio: 2.8, sobe: 6, forca: 0.9 }); }
    const pos = V(-0.6, 2.0 + y * 0.4, i === 1 ? 19 : 16); E.fecha(pos); return { pos, alvo: V(0, 3.35 + y * (i === 1 ? 0.55 : 0.72), 0), fov: 33, tripe: true }; }, { livre: true });
}
