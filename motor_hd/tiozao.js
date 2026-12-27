// tiozao.js: o careca da rua, do episódio do mosquito. Cara comum de bigode, camiseta amarela lisa, bermuda e chinelo, com sono. Forte demais e nem percebe.
// Uso: const Z = await criaTiozao(C, { R: H.R });  Z.ator(pes, pose, 'paciencia', extra, { olhar, piscar, fala })  ·  Z.mao('D' | 'E')
//   const S = criaSacola(C); S.poe(ponto, { balanco: graus, ang })   (o ponto é a mão; a sacola pende dele)
import { criaHeroi } from './heroi.js';
export async function criaTiozao(C, op = {}) {
  const { THREE, V } = C, R = op.R, T = R.TPL, PELE = '#cf8f62'; let pano;
  { const k = 4, c = R.canvas(T.W * k, T.H * k), g = c.getContext('2d'); g.scale(k, k); g.fillStyle = '#f7bd1c'; g.fillRect(0, 0, T.W, T.H);
    for (const b of [T.bDir, T.bEsq]) { for (const f of ['f', 'b', 'l', 'r']) { const [x, y, w, h] = b[f]; g.fillStyle = '#dd9f0c'; g.fillRect(x, y + 62, w, 3); g.fillStyle = PELE; g.fillRect(x, y + 70, w, h - 70); } const [x, y, w, h] = b.d; g.fillStyle = PELE; g.fillRect(x, y, w, h); }
    { const [x, y, w, h] = T.torso.f; g.strokeStyle = '#c98d08'; g.lineWidth = 1.6; g.strokeRect(x + w * 0.60, y + h * 0.27, w * 0.23, h * 0.22); g.beginPath(); g.moveTo(x + w * 0.60, y + h * 0.32); g.lineTo(x + w * 0.83, y + h * 0.32); g.stroke(); }
    const m = R.moldeCanvas('tiozao', R.tecidoRico(c, { bracoAte: 70 / 128, linha: 'rgba(255,255,255,.3)' })); m.roughness = 0.85; m.clearcoat = 0; m.normalScale.set(0.25, 0.25); pano = m; }
  const marca = (g, fx, fy, PX) => { g.lineCap = 'round'; g.strokeStyle = 'rgba(92,44,30,.42)'; g.lineWidth = 0.013 * PX;
    for (const l of [-1, 1]) { g.beginPath(); g.moveTo(fx(l * 0.17), fy(-0.235)); g.quadraticCurveTo(fx(l * 0.28), fy(-0.285), fx(l * 0.40), fy(-0.225)); g.stroke(); }
    g.strokeStyle = 'rgba(92,44,30,.35)'; g.lineWidth = 0.011 * PX; for (const y of [0.42, 0.50]) { g.beginPath(); g.moveTo(fx(-0.2), fy(y)); g.quadraticCurveTo(fx(0), fy(y + 0.03), fx(0.2), fy(y)); g.stroke(); } };
  const extra = (b, k) => { const { poe, caixa, fatias, fis, M, lerp } = k; b.cab.userData.cabelo.visible = false;
    const pele = fis({ color: PELE, roughness: 0.55, sheen: 0.3 }), pelo = fis({ color: '#2b1c17', roughness: 0.75 }), jeans = fis({ color: '#46536b', roughness: 0.9 }), barra = fis({ color: '#8f9db6', roughness: 0.9 }), sola = fis({ color: '#2a5f9e', roughness: 0.6 }), tira = fis({ color: '#f1f1ee', roughness: 0.5 }), am = fis({ color: '#f7bd1c', roughness: 0.85 });
    // tira calça comprida, tênis e munhequeira do herói
    for (const j of [b.pD, b.pE]) for (const q of [...j.children]) q.visible = false;
    for (const j of [b.bD, b.bE]) for (const q of j.children) if (q.material === M.preto || q.material === M.laranja) q.visible = false;
    for (const [j, l] of [[b.pD, 1], [b.pE, -1]]) { poe(caixa(1.12, 1.08, 1.1, 0.14), jeans, j, [l * 0.04, -0.5, 0]); poe(caixa(1.17, 0.13, 1.15, 0.05), barra, j, [l * 0.04, -1.0, 0]); poe(caixa(0.76, 0.95, 0.76, 0.2), pele, j, [l * 0.02, -1.38, 0]);
      const t = new THREE.Group(); t.position.set(l * 0.04, -2, 0); t.rotation.y = -l * 0.12; j.add(t); poe(fatias(20, (k) => [0, 0.06, 0.40 + 0.07 * Math.sin(k * 2.8) - (k > 0.88 ? (k - 0.88) * 1.4 : 0), 0.06, 4], 0.5, -0.86), sola, t); poe(fatias(20, (k) => [0, 0.21 - k * 0.02, 0.33 + 0.06 * Math.sin(k * 2.8) - (k > 0.86 ? (k - 0.86) * 1.2 : 0), lerp(0.17, 0.09, k), 2.6], 0.42, -0.62), pele, t);
      for (let i = 0; i < 5; i++) poe(new THREE.SphereGeometry(i ? 0.075 : 0.1, 14, 10), pele, t, [-l * 0.27 + l * i * 0.135, 0.17, -0.70 + Math.abs(i - 1) * 0.022], [0, 0, 0], [1, 0.85, 1.35]);
      for (const q of [-1, 1]) poe(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(-l * 0.13, 0.24, -0.6), V(q * 0.26, 0.44, -0.4), V(q * 0.37, 0.12, 0.02)), 16, 0.042, 8), tira, t); }
    // barriguinha e barra solta da camiseta
    { const g = new THREE.PlaneGeometry(1.9, 1.9, 34, 34).rotateY(Math.PI), q = g.attributes.position, uv = g.attributes.uv, [fx, fy, fw, fh] = T.torso.f; for (let i = 0; i < q.count; i++) { const x = q.getX(i) / 0.95, y = q.getY(i) / 0.95, a = Math.max(0, 1 - ((y + 0.42) / (y > -0.42 ? 0.95 : 0.75)) ** 2); q.setZ(i, -0.27 * Math.max(0, 1 - x * x) * a * a); uv.setXY(i, (fx + fw * (0.025 + 0.95 * uv.getX(i))) / T.W, 1 - (fy + fh * (0.025 + 0.95 * (1 - uv.getY(i)))) / T.H); } g.computeVertexNormals(); poe(g, pano, b.torso, [0, 0, -0.508]); } poe(caixa(2.1, 0.2, 1.12, 0.08), am, b.torso, [0, -0.95, 0]);
    // orelhas, nariz e bigode grosso, em tufos que seguem a curva do rosto
    for (const l of [-1, 1]) { poe(new THREE.SphereGeometry(0.15, 18, 14), pele, b.cab, [l * 0.70, -0.04, 0.02], [0, 0, 0], [0.5, 1.15, 0.85]);
      for (let i = 0; i < 9; i++) { const a = l * (0.03 + i * 0.047), r = 0.70, tam = 0.115 - i * 0.004; poe(new THREE.CapsuleGeometry(0.036, tam, 4, 8), pelo, b.cab, [Math.sin(a) * r, -0.335 - i * i * 0.0011, -Math.cos(a) * r], [0.12, -a, l * (0.12 + i * 0.085)]); } }
    poe(new THREE.SphereGeometry(0.075, 18, 14), pele, b.cab, [0, -0.225, -0.70], [0, 0, 0], [1.15, 0.9, 0.9]); };
  const Z = await criaHeroi(C, { fone: false, xadrez: false, logo: false, nome: 'Tiozao', camisa: 'tiozao', barra: '#dd9f0c', escala: 1.14, pele: PELE, cabelo: ({ mecha, V }) => mecha(V(0, 0.6, 0), V(0, 1, 0), 0.05, 0.02, {}), coresCabelo: ['#2b1c17', '#2b1c17', '#2b1c17', '#2b1c17'], corSob: '#2b1c17', corOlho: ['#8a5a34', '#3c2214'], marca, gola: '#dd9f0c', ...op, extra });
  Z.mao = (lado = 'D') => { const b = Z.nos.b; b.raiz.updateMatrixWorld(true); return V(0, -1.5, 0).applyMatrix4(b['b' + lado].matrixWorld); };
  return Z;
}
// sacola de mercado com pão saindo por cima
export function criaSacola(C) { const { THREE, V } = C, G = new THREE.Group(); C.cena.add(G); const fis = (o) => new THREE.MeshPhysicalMaterial({ roughness: 0.5, ...o }), poe = (g, m, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => { const k = new THREE.Mesh(g, m); k.position.set(...p); k.rotation.set(...r); k.scale.set(...s); k.castShadow = k.receiveShadow = true; G.add(k); return k; };
  const pl = fis({ color: '#b9c4cb', roughness: 0.5, clearcoat: 0.15, side: 2 }), pao = fis({ color: '#b5854e', roughness: 0.7 }), corte = fis({ color: '#f2cf94', roughness: 0.8 });
  const g = new THREE.SphereGeometry(1, 40, 28), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), q = (y + 1) / 2, r = 1 - 0.38 * q * q, d = 1 + 0.045 * Math.sin(a * 9 + y * 4) * (0.4 + q) + 0.03 * Math.sin(a * 17 - y * 6); p.setXYZ(i, x * 0.62 * r * d, Math.max(-0.9, y) * 0.68, z * 0.42 * r * d); } g.computeVertexNormals(); poe(g, pl, [0, -1.25, 0]);
  for (const l of [-1, 1]) poe(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(l * 0.30, -0.85, 0), V(l * 0.22, -0.45, 0.02), V(0.02 * l, 0.0, 0)]), 18, 0.05, 8), pl);
  for (const [x, z, r, h] of [[-0.17, 0.05, 0.26, 0.8], [0.02, -0.05, 0.04, 0.72], [0.17, 0.04, -0.22, 0.6]]) { poe(new THREE.CapsuleGeometry(0.115, h, 8, 16), pao, [x, -0.72, z], [0.1, 0, r]); for (let i = 0; i < 3; i++) poe(new THREE.SphereGeometry(0.05, 10, 8), corte, [x - Math.sin(r) * i * 0.13, -0.72 + i * 0.13, z - 0.095], [0, 0, 0.7], [1.5, 0.45, 0.6]); }
  G.visible = false; return { G, some() { G.visible = false; }, poe(m, { balanco = 0, ang = 0, esc = 1 } = {}) { G.visible = true; G.position.copy(m); G.rotation.set(0, ang * Math.PI / 180, balanco * Math.PI / 180); G.scale.setScalar(esc); } }; }
