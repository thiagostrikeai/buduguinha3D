// ficha do personagem: gira o corpo (0 a 8 s) e depois mostra as expressões de perto (1 por segundo)
import { criaHeroi } from '/vizinhos/motor_hd/heroi.js';
export default async function (C) {
  const { THREE, V } = C, H = await criaHeroi(C), cena = C.fx.cena;
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#8fb7c9', roughness: 0.9 })); fundo.receiveShadow = true; cena.add(fundo);
  H.ambiente({ forca: 0.55 });
  const EXP = ['neutro', 'feliz', 'rindo', 'esperto', 'determinado', 'bravo', 'susto', 'gritando', 'triste', 'nervoso', 'piscando', 'tedio'];
  C.plano(0, (u, T) => { C.luz('trancaforte'); const ang = 180 + (T < 1 ? -18 : T * 45); H.ator(C.pes(0, 0, ang), {}, 'esperto', { RightShoulder: [6, 0, 7], LeftShoulder: [-4, 0, -7], RightHip: [3, 0, 3], LeftHip: [-3, 0, -3] }, { piscar: false, olhar: [0, 0], vento: 0.25 }); return { pos: V(0, 3.9, 17.5), alvo: V(0, 3.25, 0), fov: 30, tripe: true }; }, { livre: true });
  EXP.forEach((e, i) => C.plano(8 + i, (u, T) => { C.luz('trancaforte'); H.ator(C.pes(0, 0, 180 - 14), {}, e, { Neck: [0, 0, 4] }, { piscar: false, olhar: [0, 0], vento: 0.2 }); return { pos: V(0, 4.9, 9), alvo: V(0, 4.85, 0), fov: 24, tripe: true }; }, { livre: true }));
}
