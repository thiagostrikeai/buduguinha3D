// teste_cabelo: sacode TODOS os personagens com força (0 frente, 1 lado, 2 costas, 3 de cima). Rode sempre que mudar cabelo ou criar personagem:
// node scripts/grava.mjs teste_cabelo --folha 0.4,0.5,1.4,1.5,2.4,2.5,3.4,3.5 --quadros saida
// Passa se: nenhuma pele aparece acima da testa e o topo do cabelo tem a mesma forma em todos os quadros.
import { criaTurma } from '/vizinhos/motor_hd/turma.js';
export default async function (C) {
  const { THREE, V } = C, G = await criaTurma(C), chao = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#8fb7c9', roughness: 0.9 })); C.cena.add(chao); G.H0.ambiente({ forca: 0.55 });
  const L = [G.H0, G.arthur, G.joana, G.ryan, G.lara, G.pai, ...G.crianca];
  [180, 90, 0, 180].forEach((ang, i) => C.plano(i, (u, T) => { C.luz('trancaforte'); G.R.inicio(); const s = Math.sin(T * 15), c = Math.cos(T * 15);
    L.forEach((H, n) => { const x = (n % 3 - 1) * 4.1, y = Math.floor(n / 3) * 6.6; H.ator({ ...C.pes(x, -Math.floor(n / 3) * 0.01, ang), pulo: y + 0.35 * Math.abs(c) }, {}, 'feliz', { Waist: [s * 14, c * 16, s * 8], Neck: [c * 22, s * 25, c * 8], RightShoulder: [0, 0, 4], LeftShoulder: [0, 0, -4] }, { vento: 1, piscar: false, olhar: [0, 0], ...(n ? {} : { nivel: 6 }) }); });
    return { pos: V(0, i === 3 ? 34 : 13, i === 3 ? 38 : 50), alvo: V(0, 13, 0), fov: 31, tripe: true }; }, { livre: true }));
}
