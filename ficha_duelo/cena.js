// quadro de estilo da abertura de "O Pedaço Maior": fogo azul contra gelo
import { criaFamilia } from '/vizinhos/motor_hd/familia.js';
import { criaRua } from '/vizinhos/motor_hd/rua.js';
import { criaPoder } from '/vizinhos/motor_hd/poder.js';
export default async function (C) {
  const { THREE, V } = C, G = await criaFamilia(C), S = criaRua(C), E = criaPoder(C, S);
  G.budu.ambiente({ ceu: '#2c4a5c', chao: '#1a2026', forca: 0.8, luzes: [['#4ab4ff', 7, [-9, 5, -4], 7], ['#ffb35c', 5, [9, 3, 6], 7], ['#9fd4ff', 4, [2, 10, 5], 8], ['#fff2dc', 4, [4, 8, 9], 6]] });
  const gelo = new THREE.MeshPhysicalMaterial({ color: '#8fd2ff', roughness: 0.1, clearcoat: 1, emissive: '#1c62a8', emissiveIntensity: 0.4 }), hz = (n) => { const q = Math.sin(n * 91.3 + 4.1) * 43758.5; return q - Math.floor(q); };
  for (let i = 0; i < 20; i++) { const h = 3 + hz(i) * 5, m = new THREE.Mesh(new THREE.ConeGeometry(0.4 + hz(i + 40) * 0.5, h, 6), gelo); m.position.set(1.1 + hz(i + 9) * 4.4, h * 0.4, -1.6 - hz(i + 20) * 3.4); m.rotation.set(0, hz(i) * 6, 0.25 + hz(i + 3) * 0.4); m.castShadow = true; C.cena.add(m); }
  C.plano(0, (u, T) => { C.luz('noite'); G.inicio(); S.quadro(T, { varais: 0 }); E.quadro(T); S.sombraPredios(false); const meio = V(-0.1, 3.3, 1.6);
    G.irmao.ator(C.pes(-2.3, -1.6, 142), {}, 'bravo', { RightShoulder: [20, 0, 46], LeftShoulder: [64, 0, 8], Waist: [-14, 0, 0], Neck: [4, 14, 0], RightHip: [34, 0, 4], LeftHip: [-28, 0, -4] }, { piscar: false, vento: 1 });
    G.budu.ator(C.pes(2.2, 1.4, 222), {}, 'determinado', { RightShoulder: [84, 0, -4], LeftShoulder: [24, 0, -40], Waist: [-10, 0, 0], Neck: [4, -14, 0], RightHip: [-28, 0, 4], LeftHip: [32, 0, -4] }, { piscar: false, vento: 1 });
    S.poder(meio, 1.1, '#48b0ff'); E.bola(meio, 1.7, 0.75); E.brasas(meio, T, { n: 60, raio: 2.6, sobe: 6, forca: 0.9 });
    G.chama([-3.0, 5.6, -7], 17, 'azul', 1, 0.95); G.chama([-7.4, 5, -10], 17, 'azul', 0.95, 0.9); G.chama([1.2, 4.2, -11], 14, 'azul', 0.9, 0.9); G.chama(G.mao(G.irmao, 'D'), 3.2, 'azul'); G.chama(G.mao(G.budu, 'E'), 2.6, 'laranja');
    E.fumaca(V(0, 0, -5), 0.9, { n: 18, raio: 8, dur: 2.4, tam: 1.6, sobe: 2, forca: 0.3 }); const pos = V(0.2, 1.7, 20); E.fecha(pos); return { pos, alvo: V(0, 4.3, 0), fov: 48, tripe: true }; }, { livre: true });
}
