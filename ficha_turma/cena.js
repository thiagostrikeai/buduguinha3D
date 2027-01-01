// ficha da turma: 1 pessoa por segundo (corpo); 5 = foto de todos
import { criaTurma } from '/vizinhos/motor_hd/turma.js';
export default async function (C) {
  const { THREE, V } = C, G = await criaTurma(C), fundo = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#8fb7c9', roughness: 0.9 })); fundo.receiveShadow = true; C.cena.add(fundo); G.H0.ambiente({ forca: 0.55 });
  const Q = [[G.arthur, 'rindo'], [G.joana, 'esperto'], [G.ryan, 'feliz'], [G.lara, 'esperto'], [G.pai, 'feliz']], base = { RightShoulder: [6, 0, 8], LeftShoulder: [-4, 0, -8], RightHip: [3, 0, 3], LeftHip: [-3, 0, -3] };
  Q.forEach(([H, r], i) => C.plano(i, (u, T) => { C.luz('trancaforte'); G.R.inicio(); H.ator(C.pes(0, 0, 180 - 16), {}, r, base, { piscar: false, olhar: [0, 0], vento: 0.2 }); const k = i === 4 ? 1.18 : 1; return { pos: V(0, 3.9 * k, 17 * k), alvo: V(0, 3.4 * k, 0), fov: 30, tripe: true }; }, { livre: true }));
  C.plano(5, (u, T) => { C.luz('trancaforte'); G.R.inicio(); G.arthur.ator(C.pes(0, 0, 164), {}, 'determinado', { ...base, RightShoulder: [4, 0, 16], LeftShoulder: [4, 0, -16] }, { nivel: 5, piscar: false, olhar: [0, 0], vento: 0.8 }); return { pos: V(0, 3.6, 19), alvo: V(0, 3.5, 0), fov: 30, tripe: true }; }, { livre: true });
}
