// ficha das armaduras: 1 por segundo
import { criaArmaduras } from '/vizinhos/motor_hd/armaduras.js';
export default async function (C) {
  const { THREE, V } = C, G = await criaArmaduras(C), chao = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 })); chao.receiveShadow = true; C.cena.add(chao); G.H0.ambiente({ forca: 0.6 });
  const base = { RightShoulder: [6, 0, 12], LeftShoulder: [-4, 0, -12], RightHip: [3, 0, 4], LeftHip: [-3, 0, -4] }, L = [1, 1, 1, 1];
  const Q = [
    [G.joana, 'esperto', {}, '#f2b48c', 1.12], [G.lara, 'feliz', {}, '#a9def2', 1.12], [G.ryan, 'rindo', {}, '#f3df9a', 1.12], [G.arthur, 'feliz', { escala: 1.75 }, '#b9c9a0', 1.95],
    [G.budu, 'triste', { nivel: 0 }, '#c9cdd6', 1.0], [G.budu, 'determinado', { nivel: 5, claro: 1, vento: 0.7 }, '#a99be0', 1.16],
    [G.vo, 'feliz', { nivel: 0 }, '#d9c4e6', 1.12], [G.voh, 'feliz', { nivel: 0 }, '#e6d2ea', 1.0],
    [G.budu, 'nervoso', { nivel: 0, luzes: L }, '#c9cdd6', 1.0]];
  Q.forEach(([H, r, o, cor, k], i) => C.plano(i, (u, T) => { C.luz('trancaforte'); G.R.inicio(); chao.material.color.set(cor); const e = { ...base }; if (i === 8) Object.assign(e, { LeftShoulder: [152, 0, -14], Neck: [-8, 14, 0] }); if (i === 6) Object.assign(e, { RightShoulder: [150, 0, 14] }); H.ator(C.pes(0, 0, 180 - (i === 4 || i === 8 ? -14 : 16)), {}, r, e, { piscar: false, olhar: [0, 0], vento: 0.3, ...o }); return { pos: V(0, 4 * k, 17.5 * k), alvo: V(0, 3.3 * k, 0), fov: 30, tripe: true }; }, { livre: true }));
}
