// teste da câmera de edit: susto em silêncio -> virada -> 14 batidas de edit -> corte e calma
import { criaTurma } from '/vizinhos/motor_hd/turma.js';
import { criaSoberbo } from '/vizinhos/motor_hd/soberbo.js';
import { criaPorta } from '/vizinhos/motor_hd/porta.js';
import { criaEdit } from '/motor/edit.js';
export default async function (C) {
  const { THREE, V } = C, G = await criaTurma(C, { criancas: 0 }), H = await criaSoberbo(C, { R: G.R }), P = criaPorta(C), lerp = (a, b, k) => a + (b - a) * k, lim = (x) => Math.max(0, Math.min(1, x)), sv = (x) => { x = lim(x); return x * x * (3 - 2 * x); };
  H.ambiente({ ceu: '#4a5670', chao: '#1b2130', forca: 0.7, luzes: [['#ffae48', 7, [0, 5, -9], 8], ['#f4f0ea', 4, [7, 6, 7], 8], ['#aebbd8', 2.5, [-8, 4, 5], 7]] });
  const PE = { RightHip: [2, 0, 5], LeftHip: [-3, 0, -5] }, CALMO = { RightShoulder: [-3, 0, 7], LeftShoulder: [-3, 0, -7], ...PE, Neck: [7, 0, 0] }, MAO = { RightShoulder: [-3, 0, 7], LeftShoulder: [78, 0, -8], ...PE, Neck: [7, 0, 0] };
  const cena = (T, ab = 1, luz = 1) => { C.luz('noite'); G.R.inicio(); P.quadro(T, { abre: ab, luz }); }, heroi = (ang, e = 'soberbo', pose = CALMO, o = {}) => H.ator(C.pes(0, 0, ang), {}, e, pose, { piscar: false, olhar: [0, 0], vento: 1, ...o });
  const SUS = { RightShoulder: [58, 0, 34], LeftShoulder: [66, 0, -30], RightHip: [16, 0, 6], LeftHip: [-14, 0, -6], Waist: [9, 0, 0], Neck: [12, 0, 0] }, susto = (o = {}) => { const v = (g, x, z, a, r, p = SUS) => g.ator(C.pes(x, z, a), {}, r, p, { piscar: false, olhar: [0, 0.35], vento: 0.9 }); v(G.arthur, -3.4, 13.5, 10, 'susto'); v(G.joana, 0.1, 15, -2, 'susto', { ...SUS, RightShoulder: [120, 0, -34], LeftShoulder: [120, 0, 34] }); v(G.lara, 3.3, 13.2, -12, 'susto'); v(G.pai, -1.2, 18.5, 4, 'susto'); v(G.ryan, 4.9, 17.6, -14, 'nervoso'); };
  const Z = (d, y = 4.6, x = 0, ay = 4.6, fov = 32) => ({ pos: V(x, y, d), alvo: V(0, ay, 0), fov });
  const olhos = () => { const b = H.nos.b; b.raiz.updateMatrixWorld(true); return [1, -1].map((l) => V(l * 0.27, -0.03, -0.68).applyMatrix4(b.cab.matrixWorld)); };
  // pedrinhas que sobem em volta dele
  const NP = 70, ped = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: '#59606f', roughness: 0.9 }), NP), M4 = new THREE.Matrix4(), E3 = new THREE.Euler(), hz = (n) => { const q = Math.sin(n * 91.3 + 4.1) * 43758.5; return q - Math.floor(q); }; ped.frustumCulled = false; ped.castShadow = true; C.cena.add(ped);
  const pedras = (T, v = 1) => { ped.visible = v > 0; for (let i = 0; i < NP; i++) { const k = (hz(i) + T * (0.10 + hz(i + 3) * 0.16)) % 1, a = hz(i + 5) * 6.283, r = 1.7 + hz(i + 7) ** 1.6 * 9, s = (0.05 + hz(i + 9) ** 2 * 0.24) * Math.min(1, k * 8) * Math.min(1, (1 - k) * 5); M4.makeRotationFromEuler(E3.set(i + T * 2, i * 2 + T, 0)).scale(V(s, s, s)).setPosition(Math.cos(a) * r + (Math.sin(a) > 0 && Math.abs(Math.cos(a) * r) < 2.6 ? (Math.cos(a) < 0 ? -2.4 : 2.4) : 0), k * (2 + hz(i + 11) * 5), Math.min(Math.sin(a) * r, 2.6)); ped.setMatrixAt(i, M4); } ped.instanceMatrix.needsUpdate = true; };
  const CIMA = { ...CALMO, Neck: [-50, 0, 0], Waist: [7, 0, 0] }, BAIXO = { ...CALMO, Neck: [30, 0, 0], RightShoulder: [-6, 0, 12], LeftShoulder: [-6, 0, -12], RightHip: [2, 0, 8], LeftHip: [-3, 0, -8] };
  const Q = 46 / 90, T0 = 4 * Q, seq = (T, ab = 1, luz = 1, sombra = 1) => { cena(T, ab, luz); pedras(T); P.est.sol = 1.7 * sombra; };
  // ---------- silêncio ----------
  C.plano(0, (u, T) => { seq(T); ped.visible = false; susto(); return { pos: V(lerp(-0.4, 0.2, u), 3.4, lerp(3.4, 2.6, u)), alvo: V(0.2, 4.6, 16), fov: 50 }; }, { livre: true });
  C.plano(2 * Q, (u, T) => { seq(T); heroi(180, T > 3.4 * Q ? 'soberbo' : 'calmo', CALMO, { vento: 0.5 }); return { pos: V(0, 4.7, lerp(10.4, 9.6, u)), alvo: V(0, 4.65, 0), fov: 28 }; }, { livre: true });
  // ---------- edit ----------
  const ED = criaEdit(C, { t0: T0, bpm: 60 / Q }), pl = ED.plano, p3 = { olhar: [0, 0], poder: 0.25 }, desce = { olhar: [0, 0.75], poder: 0.2 }, sobe = { olhar: [0, -0.35], poder: 0.2 }, OL = { olhos };
  // ângulos
  const chao = (T, ab = 1, x = 0) => { seq(T, ab); heroi(180 + x * 4, 'poderOlho', BAIXO, desce); return { pos: V(x, 0.45, 5.6), alvo: V(x * 0.2, 3.7, 0), fov: 66 }; };          // câmera no chão, ele olha para baixo
  const queixo = (T, ab = 1, x = 0.8) => { seq(T, ab); heroi(184, 'poderOlho', { ...BAIXO, Neck: [27, 0, 0] }, desce); return { pos: V(x, 1.9, 4.4), alvo: V(0, 4.55, 0), fov: 46 }; };
  const teto = (T, ab = 1, roll = 0.2, d = 1) => { seq(T, ab); heroi(180, 'poderOlho', CIMA, sobe); return { pos: V(0.2 * d, 4.6 + 7.0 * d, 7.2 * d), alvo: V(0, 4.0, 0.1), fov: 36, roll }; };   // câmera no alto, ele olha para cima
  const pes = (T, ab = 1) => { seq(T, ab); heroi(196, 'soberbo', { ...CALMO, RightHip: [14, 0, 5], LeftHip: [-14, 0, -6] }); return { pos: V(1.6, 0.35, 5.2), alvo: V(0, 1.55, 0), fov: 48 }; };
  const olho = (T, ab = 1, sombra = 1) => { seq(T, ab, 1, sombra); heroi(180, 'poderOlho', CALMO, p3); return Z(8, 4.75, 0, 4.78, 15); };
  const rosto = (T, ab = 1, ang = 176, x = 0.4, y = 4.7, sombra = 1) => { seq(T, ab, 1, sombra); heroi(ang, 'poderOlho', CALMO, p3); return Z(9.4, y, x, 4.7, 28); };
  // 1ª frase: apresenta
  pl(0, 0.75, (u, T) => chao(T), { chega: 0.5, tinta: true, foco: V(0, 4.6, 0), ...OL });
  pl(0.75, 0.75, (u, T) => teto(T), { entra: 'recua', chega: 0.5, giro: -10, ...OL });
  pl(1.5, 0.5, (u, T) => olho(T, 1, 0.35), { chega: 0.6, ...OL });
  pl(2, 0.5, (u, T) => pes(T), { entra: 'soco', giro: 4 });
  pl(2.5, 0.5, (u, T) => queixo(T), { entra: 'soco', giro: -4, ...OL });
  pl(3, 1, (u, T) => rosto(T), { pulsa: [0.25, 0.5, 0.75], forca: 0.13, danca: 2.4, giro: 3, ...OL });
  // 2ª frase: tamanho e espanto
  pl(4, 1, (u, T) => { seq(T); heroi(180); return { pos: V(0, 2.0, 44), alvo: V(0, 25, -20), fov: 62 }; }, { entra: 'recua', chega: 0.5, pulsa: [0.75], tinta: true, foco: V(0, 4, 0) });
  pl(5, 0.5, (u, T) => { seq(T); heroi(118, 'soberbo'); return { pos: V(-0.6, 3.4, 11), alvo: V(0.1, 4.55, 0), fov: 30 }; }, { giro: 4 });
  pl(5.5, 0.5, (u, T) => { seq(T); heroi(226, 'desprezo', CALMO, { olhar: [0.5, 0] }); return { pos: V(0.4, 5.6, 10.5), alvo: V(0, 4.6, 0), fov: 30 }; }, { giro: -4 });
  pl(6, 0.5, (u, T) => { seq(T); susto(); return { pos: V(-3.0, 4.6, 4.6), alvo: V(-3.3, 4.7, 13), fov: 30 }; }, { chega: 0.3 });
  pl(6.5, 0.5, (u, T) => { seq(T); susto(); return { pos: V(2.2, 4.3, 4.6), alvo: V(3.2, 4.7, 13), fov: 30 }; }, { chega: 0.3 });
  pl(7, 1, (u, T) => teto(T, 1, -0.28, 0.72), { entra: 'soco', chega: 0.4, giro: 8, pulsa: [0.25, 0.5, 0.75], forca: 0.12, danca: 3, ...OL });
  // 3ª frase: ele estende a mão e a porta fecha
  pl(8, 0.75, (u, T) => { seq(T); heroi(156, 'serio', { ...MAO, LeftShoulder: [lerp(20, 78, sv(u * 2.2)), 0, -8] }); return { pos: V(-2.2, 0.8, 12), alvo: V(0.4, 3.9, 0), fov: 46 }; }, { chega: 0.45, tinta: true, foco: V(0, 4.75, 0) });
  const fecha = (T) => 0.03 + 0.97 * (1 - sv((T - T0 - 8.75 * Q) / (1.0 * Q)));
  pl(8.75, 1.25, (u, T) => { seq(T, fecha(T)); heroi(0, 'serio', { ...MAO, LeftShoulder: [100, 0, -36] }); return { pos: V(3.2, 2.2, 15.5), alvo: V(0, 16, -30), fov: 58 }; }, { entra: 'recua', chega: 0.4, pulsa: [0.75], forca: 0.28 });
  pl(10, 0.5, (u, T) => olho(T, 0.03, 0.3), { chega: 0.6, ...OL });
  pl(10.5, 0.5, (u, T) => { seq(T, 0.03); susto(); return { pos: V(0.1, 3.6, 3.4), alvo: V(0.1, 4.6, 16), fov: 40 }; }, { entra: 'recua', chega: 0.3, giro: 3 });
  pl(11, 1, (u, T) => { seq(T, 0.03); heroi(180, 'soberbo'); return { pos: V(0.4, 31, 9), alvo: V(0, 0, 0.6), fov: 34, roll: 0.35 - (T - T0 - 11 * Q) * 0.9 }; }, { entra: 'recua', chega: 0.6, giro: -14, pulsa: [0.5, 0.75], forca: 0.14 });
  // 4ª frase: a câmera dança em volta
  pl(12, 0.75, (u, T) => chao(T, 0.03, -1.2), { chega: 0.45, tinta: true, foco: V(0, 4.6, 0), ...OL });
  pl(12.75, 0.75, (u, T) => teto(T, 0.03, 0.3, 0.72), { entra: 'recua', giro: -9, chega: 0.45, ...OL });
  pl(13.5, 0.5, (u, T) => { seq(T, 0.03); heroi(0); return { pos: V(-2.6, 0.8, 11), alvo: V(0, 5.6, -4), fov: 50 }; }, { giro: 5 });
  pl(14, 0.5, (u, T) => rosto(T, 0.03, 214, 0.2, 3.4), { giro: 5, ...OL });
  pl(14.5, 0.5, (u, T) => rosto(T, 0.03, 146, -0.2, 6.2), { giro: -5, ...OL });
  pl(15, 1, (u, T) => queixo(T, 0.03, -0.9), { entra: 'soco', pulsa: [0.25, 0.5, 0.75], forca: 0.13, danca: -3, ...OL });
  // 5ª frase: fecha épico
  pl(16, 0.75, (u, T) => rosto(T, 0.03, 180, 0, 4.7, 0.25), { chega: 0.5, tinta: true, foco: V(0, 4.75, 0), ...OL });
  pl(16.75, 0.75, (u, T) => pes(T, 0.03), { entra: 'recua', giro: -4 });
  pl(17.5, 0.5, (u, T) => olho(T, 0.03), { chega: 0.6, ...OL });
  pl(18, 2, (u, T) => { seq(T, 0.05); heroi(180, 'soberbo', BAIXO, { olhar: [0, 0.4] }); return { pos: V(0, 0.7, 13.5), alvo: V(0, 7.6, -8), fov: 60 }; }, { entra: 'recua', chega: 0.55, pulsa: [0.75, 1, 1.5, 1.75], forca: 0.12, danca: 1.6, foco: V(0, 4.4, 0) });
  // ---------- calma ----------
  C.plano(ED.em(20), (u, T) => { cena(T, 0.03, 0.8); ped.visible = false; heroi(0, 'soberbo', CALMO, { vento: 0.35 }); return { pos: V(0, 3.2, lerp(17, 19, u)), alvo: V(0, 7.4, -20), fov: 50 }; }, { livre: true });
}
