// O CARECA E O MOSQUITO: nessa cidade, só uma coisa tira esse careca do sério. O tapa fura a cidade; o peteleco abre o céu; silêncio; edit.
import { criaTurma } from '/vizinhos/motor_hd/turma.js';
import { criaSoberbo, criaCopo } from '/vizinhos/motor_hd/soberbo.js';
import { criaTiozao, criaSacola } from '/vizinhos/motor_hd/tiozao.js';
import { criaCidade, criaMosquito } from '/vizinhos/motor_hd/cidade.js';
import { criaEdit } from '/motor/edit.js';
export default async function (C) {
  const { THREE, V, CAM } = C, G = await criaTurma(C, { criancas: 4 }), H = await criaSoberbo(C, { R: G.R }), K = await criaTiozao(C, { R: G.R }), copo = criaCopo(C), S = criaSacola(C), M = criaMosquito(C), W = criaCidade(C), { hz, lerp } = W, lim = (x) => Math.max(0, Math.min(1, x)), sv = (x) => { x = lim(x); return x * x * (3 - 2 * x); };
  H.ambiente({ ceu: '#d9b7c0', chao: '#6a5060', forca: 0.6, luzes: [['#ffb668', 8, [2, 3, -9], 8], ['#fff0dc', 4, [6, 7, 7], 8]] });
  // ---------- gota e dedo do peteleco ----------
  const extra = [], por = (g, m) => { const k = new THREE.Mesh(g, m); k.castShadow = true; k.visible = false; C.cena.add(k); extra.push(k); return k; }, fis = (o) => new THREE.MeshPhysicalMaterial({ roughness: 0.4, ...o });
  const gotaP = []; for (let i = 0; i <= 40; i++) { const t = (1 - i / 40) * Math.PI; gotaP.push(new THREE.Vector2(0.42 * Math.sin(t) * Math.pow(Math.sin(t / 2), 1.5), 0.5 * Math.cos(t))); } const gota = por(new THREE.LatheGeometry(gotaP, 40), fis({ color: '#8a2be2', roughness: 0.03, clearcoat: 1, emissive: '#5a12b0', emissiveIntensity: 0.7 })), brilho = por(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
  const dedo = por(new THREE.CapsuleGeometry(0.13, 0.5, 8, 18), fis({ color: '#f0b98f', roughness: 0.55 }));
  const rastro = por(new THREE.CapsuleGeometry(0.028, 0.95, 6, 12), fis({ color: '#7a24d8', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.7 }));
  const poeGota = (p, s, rot = 0) => { gota.visible = brilho.visible = true; gota.position.copy(p); gota.scale.setScalar(s); gota.rotation.set(0, 0, rot); brilho.position.copy(p).add(V(0.13 * s, 0.0, 0.32 * s)); brilho.scale.setScalar(s * 1.1); };
  // ---------- plano ----------
  const plano = (t, fn) => C.plano(t, (u, T) => { C.luz('trancaforte'); G.R.inicio(); copo.some(); S.some(); M.some(); extra.forEach(e => { e.visible = false; }); return fn(u, T); }, { livre: true });
  const PE = { RightHip: [2, 0, 5], LeftHip: [-2, 0, -5] }, COPO = { RightShoulder: [46, 0, 6], LeftShoulder: [-5, 0, -6], ...PE, Neck: [6, 0, 0] }, SOLTO = { RightShoulder: [4, 0, 9], LeftShoulder: [-4, 0, -8], ...PE, Neck: [5, 0, 0] };
  const anda = (T, f = 1.1, k = 1) => { const s = Math.sin(T * f * 6.283); return { RightHip: [26 * s * k, 0, 4], LeftHip: [-26 * s * k, 0, -4], RightShoulder: [-14 * s * k, 0, 8], LeftShoulder: [22 * s * k, 0, -8], Neck: [5, 0, 0] }; };
  const heroi = (x, z, a, e = 'soberbo', p = COPO, o = {}, y = 0) => H.ator(C.pes(x, z, a, y), {}, e, p, { piscar: false, olhar: [0, 0], vento: 0.35, ...o }), careca = (x, z, a, e = 'paciencia', p = SOLTO, o = {}, y = 0) => { K.ator(C.pes(x, z, a, y), {}, e, p, { piscar: false, olhar: [0, 0], ...o }); };
  const copoMao = (o = {}) => copo.poe(H.mao('D').add(V(0, -0.3, 0)), o), sacola = (a = 0, b = 0) => S.poe(K.mao('D'), { ang: a, balanco: b }), cabeca = (Q, p = [0, 0, -0.7]) => { const b = Q.nos.b; b.raiz.updateMatrixWorld(true); return V(...p).applyMatrix4(b.cab.matrixWorld); };
  const gente = (T, L, t0 = 0) => L.forEach(([q, x, z, a, v = 0.8], i) => q.ator(C.pes(x, z - Math.cos(a * Math.PI / 180) * 2.6 * (T - t0), a), {}, 'neutro', anda(T + i * 0.37, v), { piscar: true, vento: 0.2 }));
  const POVO = [[G.joana, 5.2, -8, 10], [G.arthur, -5, -13, 190], [G.pai, 6.4, -20, 175], [G.crianca[0], -3.8, 14, 170], [G.crianca[1], 4.6, 20, 5], [G.crianca[2], -7, -2, 185], [G.crianca[3], 1.4, -22, 8]];
  // ---------- os dois buracos ----------
  const F1 = { r: 13.5, y: 13, z: -9, abre: 0.01, dente: 1.2 }, F2 = { r: 30, y: 12, z: -6, abre: 0.075, dente: 4, alto: 0.12 }, um = (T, o = {}) => W.quadro(T, { varal: false, furo: F1, ...o }), dois = (T, o = {}) => W.quadro(T, { varal: false, furo: F2, ceu: 1, dia: 0.75, luz: 2.7, ...o }), sol = (k = 0.8) => C.cinema({ sol: [W.sol, k] });
  const po1 = (T, a = 0.5, n = 70) => W.fumaca(Array.from({ length: n }, (_, i) => { const g = hz(i) * 6.283, z = -14 - hz(i + 3) * 60, r = 9 + hz(i + 5) * 6; return [Math.cos(g) * r, Math.max(1, 10 + Math.sin(g) * r), z, 2.5 + hz(i + 7) * 4.5, a * (0.3 + 0.7 * hz(i + 9))]; }));
  const po2 = (T, a = 0.5, n = 150) => W.fumaca(Array.from({ length: n }, (_, i) => { const l = i % 2 ? 1 : -1, z = -14 - hz(i + 3) ** 1.5 * 330; return [l * (24 + hz(i) * 12), hz(i + 5) * 22 - 5, z, 4 + hz(i + 7) * 9, a * (0.25 + 0.75 * hz(i + 9))]; }), '#d8cfd0', '#6a6480');
  const cacos = (T, o, n = 170) => W.pedras((i) => { const [x, y, z, dx, dy, dz, s] = o; return [x + (hz(i) - 0.5) * dx, Math.max(0.1, y + (hz(i + 2) - 0.5) * dy + Math.sin(T + i) * 0.1), z - hz(i + 4) * dz, s * (0.25 + hz(i + 6) ** 2 * 1.2)]; }, n);

  // ================= 1. A CIDADE =================
  const t = [0, 3.8, 5.3, 6.6, 8.6, 10.2, 11.7, 13.9, 15.4, 17.0, 20.2, 23, 24.4, 25.8, 27.4, 30.9, 33.3, 34.9, 36.7, 38.3, 39.5, 42.7, 44.9, 47.9, 51.1];
  // 1 drone desce até as costas dele
  plano(t[0], (u, T) => { W.quadro(T); gente(T, POVO); careca(0, 11 - T * 2.6, 0, 'paciencia', anda(T, 0.8)); sacola(); const k = sv(u); return { pos: V(lerp(7, 2.4, k), lerp(25, 6.6, k), lerp(44, 17, k)), alvo: V(0, lerp(12, 7.4, k), -20), fov: 52, desfoco: 0.7 }; });
  // 2 lateral nos tênis
  plano(t[1], (u, T) => { W.quadro(T); gente(T, POVO, t[1]); const z = 3 - (T - t[1]) * 2.6; careca(0, z, 0, 'paciencia', anda(T, 0.8)); sacola(0, 6 * Math.sin(T * 5)); return { pos: V(8.6, 0.8, z - 2.6), alvo: V(0, 1.9, z - 0.1), fov: 38, foco: 8.0, desfoco: 2.4 }; });
  // 3 de frente, com sono
  plano(t[2], (u, T) => { W.quadro(T); gente(T, [[G.joana, 3.9, -12, 185], [G.arthur, -3.4, -9, 5], [G.pai, -5.2, -17, 178], [G.crianca[3], 2.2, -18, 180]], t[2]); const z = -2 + (T - t[2]) * 2.6; careca(0.2, z, 178, 'paciencia', anda(T, 0.8, 0.8)); sacola(); return { pos: V(lerp(-1.5, -1.0, u), lerp(4.7, 5.1, u), z + lerp(12, 10, u)), alvo: V(0.1, 5.0, z), fov: 34, foco: lerp(11.4, 9.4, u), desfoco: 2.4 }; });
  // 4 o esbarrão
  plano(t[3], (u, T) => { W.quadro(T); const d = T - t[3], q = sv((d - 0.72) / 0.16), an = Math.max(0, 0.72 - d) * 2.4, vo = q * Math.exp(-Math.max(0, d - 0.88) * 1.6), pas = anda(T, 0.8, 1 - q); careca(1.35 + an + 0.25 * vo, 0.3, 112, q > 0.3 ? 'atento' : 'paciencia', { ...pas, Waist: [0, -14 * vo, 5 * vo], Neck: [6, 22 * q, 0] }, { olhar: [0.4, 0.3] }); sacola(0, 24 * vo * Math.cos(d * 7)); heroi(-1.45 - an - 0.12 * vo, -0.1, -112, 'soberbo', { ...COPO, RightHip: pas.RightHip, LeftHip: pas.LeftHip, Waist: [0, 10 * vo, -4 * vo], Neck: [6, -26 * q, 0] }, { vento: 0.8 }); copoMao({ onda: vo * Math.cos(d * 16) }); { const g = d - 0.78; if (g > 0 && g < 0.75) { const p = H.mao('D'); poeGota(p.add(V(0.35 + 0.5 * g, 1.3 + 3.4 * g - 5.4 * g * g, 0.3)), 0.28, -0.6 + g * 3); } } C.tremor(t[3] + 0.78, 0.4); return { ...CAM.orbita(u, V(0, 0, 0), { raio: 14.5, alt: 3.0, de: -16, ate: 8, mira: 3.7, fov: 36 }), desfoco: 2 }; });

  // ================= 2. TROCA DE FOCO 1: um na frente à esquerda, outro atrás à direita =================
  const troca1 = (T) => { W.quadro(T); const b = T > t[5]; careca(-0.62, 3.2, 162, b ? 'desprezo' : 'paciencia', { ...SOLTO, Neck: [6, -12, 0] }, { olhar: [-0.7, 0.1] }); sacola(); heroi(1.5, -4.2, 200, 'soberbo', { ...COPO, Neck: [6, 10, 0] }, { olhar: [0.5, 0], vento: 0.5 }); copoMao(); return CAM.foco(T, t[5], V(0, 5.5, 11.2), V(0.05, 4.75, 0), V(1.5, 4.7, -3.6), V(-0.85, 5.3, 3.9), { dur: 0.45, fov: 36 }); };
  plano(t[4], (u, T) => ({ ...troca1(T), desfoco: 3 })); plano(t[5], (u, T) => ({ ...troca1(T), desfoco: 3 }));
  // 6 o mosquito passa entre os dois
  plano(t[6], (u, T) => { W.quadro(T); careca(1.6, -3, 158, 'atento', SOLTO, { olhar: [0.7, 0.2] }); heroi(-1.8, -3, 202, 'soberbo', COPO, { olhar: [-0.7, 0.1] }); copoMao(); const p = V(lerp(-0.5, 0.35, u), 4.85 + 0.1 * Math.sin(T * 9), 6.6); M.poe(p, { esc: 0.40, ang: 205 }); return { ...CAM.foco(T, t[6] + 0.25, V(0, 4.7, 10), V(0, 4.7, 0), V(0, 4.7, -1), V(0, 4.7, 6.6), { dur: 0.3, fov: 34 }), desfoco: 2.6 }; });
  // 7 a pálpebra treme
  plano(t[7], (u, T) => { W.quadro(T); careca(0, 0, 176, 'serio', { ...SOLTO, Neck: [6, 0, 0] }, { olhar: [lerp(-0.7, 0.6, u), 0] }); M.poe(V(lerp(-0.7, 0.95, u), 5.75 + 0.1 * Math.sin(T * 11), 3.6), { esc: 0.30, ang: 120 }); return { ...CAM.dolly(u, V(0, 5.3, 8.6), V(0, 5.45, 7.4), V(0, 5.45, 0), { fov: 24 }), foco: lerp(7.9, 6.7, u), desfoco: 2.6 }; });
  // 8 o tapa
  plano(t[8], (u, T) => { W.quadro(T); const k = sv((u - 0.35) / 0.3); careca(0.4, 0, 168, 'serio', { RightShoulder: [6, 0, 12], LeftShoulder: [lerp(150, 84, k), 0, lerp(-46, 22, k)], Waist: [6 * k, lerp(-20, 26, k), 0], Neck: [6, lerp(16, -16, k), 0], RightHip: [10, 0, 8], LeftHip: [-14, 0, -8] }, { olhar: [0, 0] }); sacola(0, -30 * k); M.poe(V(0.2, 4.3, 4.6), { esc: 0.24, ang: 150 }); if (k > 0.2) C.cinema({ corre: [V(0, 5, 2), 0.4 * k] }); return { pos: V(2.0, 2.3, 8.8), alvo: V(0.75, 4.2, 0), fov: 52, roll: -0.09, desfoco: 2 }; });

  // ================= 3. O PRIMEIRO BURACO =================
  // 9 aberto, mudo
  plano(t[9], (u, T) => { const d = T - t[9]; um(T, { furo: { ...F1, r: 13.5 * sv(d / 0.20) + 0.01 } }); po1(T, 0.15 + 0.4 * sv((d - 1) / 0.25)); if (d > 1) C.cinema({ onda: [V(0, 12, -45), 0.05 + (d - 1) * 0.9, Math.max(0, 1 - (d - 1) / 1.1)] }); C.tremor(t[9] + 1.0, 1.1); cacos(T, [0, 9, -12, 24, 20, 60, 0.7]); careca(1.9, 1.5, 4, 'paciencia', { ...SOLTO, LeftShoulder: [lerp(84, -4, sv((u - 0.55) / 0.3)), 0, lerp(26, -8, sv((u - 0.55) / 0.3))], Waist: [0, 14 * (1 - sv((u - 0.55) / 0.3)), 0] }); sacola(); heroi(-2.1, 2, -6, 'soberbo', COPO, { vento: 0.3 + 0.9 * sv((T - t[9] - 1) / 0.2) }); copoMao(); if (T - t[9] < 1 || T - t[9] > 2.1) sol(0.9); return { ...CAM.dolly(u, V(0, 5.4, 18), V(0, 7.4, 27), V(0, 9.6, -20), { fov: 56 }), desfoco: 0.6 }; });
  // 10 drone por dentro dos prédios
  plano(t[10], (u, T) => { um(T); po1(T, 0.22, 40); W.pedras((i) => [(hz(i) - 0.5) * 18, 2 + hz(i + 1) * 16, -40 - hz(i + 2) * 150 , 0.15 + hz(i + 3) ** 2 * 0.8], 150); sol(1); C.cinema({ sol: [W.sol, 1], corre: [V(6, 14, -200), 0.35] }); return { pos: V(Math.sin(u * 3) * 1.5, lerp(9, 11, u), lerp(-20, -150, u * u)), alvo: V(2, 13, -260), fov: 74, roll: lerp(-0.12, 0.16, u), desfoco: 0.5 }; });
  // 11-12 TROCA DE FOCO 2: olhando para eles, com o sol do buraco na cara
  const troca2 = (T) => { um(T, { luz: 1.75, hemi: 0.8 }); heroi(0.8, 0.2, 14, 'calmo', { RightShoulder: [88, 0, -20], LeftShoulder: [-5, 0, -6], ...PE, Neck: [4, -4, 0] }, { vento: 0.7 }, 0); const b = T > t[12]; const m = cabeca(H, [-0.52, -2.33, -1.0]); copo.poe(m, { ang: 0 }); careca(-1.6, 7.2, -10, 'paciencia', { ...SOLTO, LeftShoulder: [60, 0, -12] }, { olhar: [0, 0] }); sacola(); return CAM.foco(T, t[12], V(0, 5.3, -7.6), V(-0.05, 4.7, 4), V(-1.5, 5.3, 6.4), V(0.85, 4.6, -0.4), { dur: 0.45, fov: 37 }); };
  plano(t[11], (u, T) => ({ ...troca2(T), desfoco: 3 })); plano(t[12], (u, T) => ({ ...troca2(T), desfoco: 3 }));
  // 13 ele volta de dentro da poeira
  plano(t[13], (u, T) => { um(T); po1(T, 0.5, 80); M.poe(V(lerp(1.4, -0.35, sv(u)), lerp(6.2, 5.0, sv(u)) + 0.1 * Math.sin(T * 10), lerp(2, 6.4, sv(u))), { esc: 0.6, ang: 196 }); sol(0.7); return { pos: V(0, 4.6, 10), alvo: V(0, 6.0, 0), fov: 38, foco: 10 - lerp(2, 6.4, sv(u)), desfoco: 2.6 }; });
  // 14 a única fala do careca
  plano(t[14], (u, T) => { um(T); sol(0.5); careca(-0.5, 1, 170, 'paciencia', { ...SOLTO, Neck: [9, -8, 0] }, { olhar: [0, T > 30.4 ? 0.1 : 0.5], fala: T > 27.75 && T < 30.72 }); sacola(); heroi(1.95, -6, 190, 'soberbo'); copoMao(); return { ...CAM.dolly(u, V(0.3, 4.9, 12), V(0.2, 5.1, 9.8), V(0.1, 4.95, 0), { fov: 32 }), foco: lerp(11, 8.8, u), desfoco: 2.8 }; });

  // ================= 4. "NUNCA?..." =================
  // 16 careca borrado na frente, à esquerda; ele nítido atrás, à direita
  plano(t[15], (u, T) => { um(T); sol(0.35); careca(-0.62, 3.2, 162, 'paciencia', { ...SOLTO, Neck: [9, -8, 0] }, { olhar: [0, 0.4] }); const f = T > t[15] + 0.95 && T < t[15] + 1.62; heroi(1.5, -4.2, 196, f ? 'desprezo' : 'soberbo', { ...COPO, Neck: [4, 8, 0] }, { olhar: [0.5, 0], vento: 0.4, fala: f }); copoMao(); return { ...CAM.foco(T, t[15] + 0.1, V(0, 5.5, 11.2), V(0.15, 4.75, 0), V(-0.62, 5.3, 3.9), V(1.5, 4.7, -3.6), { dur: 0.4, fov: 34 }), desfoco: 3 }; });
  // 17 a gota escorre pelo copo
  const COPOX = V(0, 3.0, 5.4), fundo4 = (T) => { um(T); sol(0.4); heroi(0.3, -0.8, 182, 'soberbo', { ...COPO, RightShoulder: [80, 0, -14], Neck: [6, 0, 0] }, { vento: 0.3 }); copo.poe(COPOX); };
  plano(t[16], (u, T) => { fundo4(T); const y = lerp(1.12, 0.10, u * u * 0.6 + u * 0.4), r = 0.352 + 0.10 * y; poeGota(COPOX.clone().add(V(0.05, y, r + 0.02)), 0.24); const k = V(0.05, (y + 1.16) / 2 + 0.05, 0.352 + 0.10 * (y + 1.16) / 2 + 0.005).add(COPOX); rastro.visible = true; rastro.position.copy(k); rastro.scale.set(1, Math.max(0.02, 1.16 - y), 1); rastro.rotation.x = 0.1; return { pos: V(0.35, 3.75, 8.6), alvo: V(0.05, lerp(3.95, 3.45, u), 5.4), fov: 32, foco: 2.85, desfoco: 2.6 }; });
  // 18 a câmera cai junto com ela
  plano(t[17], (u, T) => { fundo4(T); const y = lerp(1.98, -0.25, Math.pow(u, 1.8)); poeGota(V(0.05, y + 1.0, lerp(5.78, 5.8, u)), lerp(0.24, 0.44, sv(u / 0.45))); return { pos: V(0.25, y + 1.15, 8.4), alvo: V(0.05, y + 1.05, 5.8), fov: 32, foco: 2.6, desfoco: 3 }; });
  // 19 alinhou: dedo, gota e mosquito na mesma linha
  const ladoY = 3.62, mira = (T, k = 0) => { heroi(0, 1.6, 0, 'poderOlho', { RightShoulder: [30, 0, 10], LeftShoulder: [90, 0, 0], ...PE, Waist: [0, 0, 0], Neck: [6, 0, 0] }, { vento: 0.6 }); const m = H.mao('E'); dedo.visible = true; dedo.scale.setScalar(1.25); dedo.position.set(m.x, m.y + 0.14, m.z - 0.12 - 0.22 * k); dedo.rotation.set(lerp(0.15, -1.35, k), 0, 0); return m; };
  plano(t[18], (u, T) => { um(T); const m = mira(T), y = m.y + 0.42, s = sv(u / 0.5); poeGota(V(m.x, lerp(y + 2.2, y, s), m.z - 0.78), 0.62); brilho.visible = false; M.poe(V(m.x, y + 0.03 * Math.sin(T * 9), m.z - 1.62), { esc: 0.34, ang: 205 }); return { pos: V(m.x + 6.2, lerp(y + 1.6, y + 0.1, s), m.z - 0.86), alvo: V(m.x, lerp(y + 1.6, y + 0.05, s), m.z - 0.86), fov: 36, foco: 6.2, tripe: true, desfoco: 3 }; });
  // 20 o peteleco, visto por trás do mosquito
  plano(t[19], (u, T) => { um(T, { luz: 1.9 }); const k = sv((u - 0.35) / 0.2), m = mira(T, k), y = m.y + 0.42; const k2 = Math.pow(lim((u - 0.5) / 0.5), 2), p = V(m.x + 0.12 * k2, y + 0.56 * k2, m.z - 0.95 - 0.55 * k - 0.95 * k2); poeGota(p, 0.5 + 0.10 * k); brilho.visible = false; gota.rotation.x = -0.8 * k; M.poe(V(m.x + 0.12, y + 0.62, m.z - 2.5), { esc: 0.26, ang: 180 }); C.cinema({ corre: [p, 0.55 * k], onda: [p, 0.08 + 0.3 * k, k * (1 - 0.7 * k2)] }); return { pos: V(m.x + 0.1, y - 0.35, m.z - 5.6), alvo: V(m.x + 0.75, y + 0.35, 1), fov: 50, roll: 0.06, foco: 3.6, desfoco: 2 }; });

  // ================= 5. O CÉU RACHA AO MEIO =================
  plano(t[20], (u, T) => { const a = sv(u / 0.55); dois(T, { ceu: lerp(0.12, 1, a), dia: lerp(0.2, 0.75, a) }); po2(T, 0.5); cacos(T, [0, 26, -20, 80, 60, 160, 1.6], 260); heroi(-1.9, 2.5, -5, 'soberbo', { ...COPO, LeftShoulder: [88, 0, 0] }, { vento: 1.5 }); copoMao(); careca(1.9, 2.5, 6, 'atento'); sacola(0, 20); C.tremor(t[20] + 0.05, 1.6); C.tremor(t[20] + 0.9, 0.8); { const d = T - t[20], w = Math.exp(-d / 0.09); if (w > 0.02) C.hud((g, w0, h0) => { g.fillStyle = `rgba(255,250,235,${w * 0.92})`; g.fillRect(0, 0, w0, h0); }); if (d < 1.1) C.cinema({ onda: [V(0, 12, -45), 0.05 + d * 1.1, 1.2 * (1 - d / 1.1)] }); } return { ...CAM.dolly(u, V(0, 3.6, 13), V(0, 3.0, 22), V(0, 15, -30), { fov: 68 }), desfoco: 0.3 }; });
  // 22 drone: até o horizonte
  plano(t[21], (u, T) => { dois(T); po2(T, 0.42); heroi(-1.9, 0, 0); copoMao(); careca(1.9, 0, 0); sacola(); const k = sv(u); return { pos: V(lerp(4, 14, k), lerp(24, 74, k), lerp(26, 62, k)), alvo: V(0, lerp(8, 10, k), lerp(-40, -90, k)), fov: 62, desfoco: 0.3 }; });
  // 23 CORTE SECO: o globo
  plano(t[22], (u, T) => { W.quadro(T, { varal: false, espaco: 1 }); const o = W.globo(lerp(0.12, 1, sv(u / 0.6)), T); return { pos: o.clone().add(V(0, 20, lerp(360, 450, u))), alvo: o.clone(), fov: 46, desfoco: 0, tripe: true }; });

  // 24 silêncio: tripé
  plano(t[23], (u, T) => { dois(T); po2(T, 0.2, 90); const q = lerp(-0.8, 0.8, sv((T - t[23] - 1.35) / 0.16)) * (1 - sv((T - t[23] - 2.5) / 0.2)); heroi(-1.95, 0, 180, 'soberbo', COPO, { olhar: [q * 0.8, -0.1], vento: 0.15 }); copoMao(); careca(1.95, 0, 180, 'atento', SOLTO, { olhar: [q, -0.1] }); sacola(); return { pos: V(0, 3.4, 17), alvo: V(0, 5.6, 0), fov: 40, tripe: true, desfoco: 1.2 }; });
  // 25 ele olha para o menino
  plano(t[24], (u, T) => { dois(T); careca(-0.62, 3.4, 164, 'atento', { ...SOLTO, Neck: [4, lerp(8, -12, sv(u * 1.6)), 0] }, { olhar: [lerp(0, -0.8, sv(u * 1.6)), 0] }); heroi(1.5, -4, 190, 'calmo', COPO, { vento: 0.3 }); copoMao(); return { pos: V(0, 5.5, 11.4), alvo: V(0.05, 4.75, 0), fov: 36, foco: 7.6, tripe: true, desfoco: 3 }; });

  // ================= 6. EDIT =================
  const ED = criaEdit(C, { t0: 52.9, bpm: 117.39 }), pl = (b, d, fn, o) => ED.plano(b, d, (u, T) => { G.R.inicio(); copo.some(); S.some(); M.some(); extra.forEach(e => { e.visible = false; }); C.luz('trancaforte'); dois(T); return { desfoco: 1.4, ...fn(u, T) }; }, o);
  const CALMO = { RightShoulder: [-3, 0, 7], LeftShoulder: [-3, 0, -7], ...PE, Neck: [7, 0, 0] }, olhos = () => [cabeca(H, [0.27, -0.03, -0.68]), cabeca(H, [-0.27, -0.03, -0.68])], PO = { vento: 1.1, poder: 0.2 };
  const sobem = (T, a, n = 90) => W.pedras((i) => { const g = hz(i + 5) * 6.283, R = 2.6 + hz(i + 7) ** 1.5 * a, k = (hz(i) + T * (0.10 + hz(i + 3) * 0.16)) % 1; const cx = Math.cos(g) * R; return [cx + (Math.sin(g) > 0 && Math.abs(cx) < 2.6 ? (cx < 0 ? -2.6 : 2.6) : 0), k * 9, Math.min(Math.sin(g) * R, 2.6), (0.05 + hz(i + 9) ** 2 * 0.26) * Math.min(1, k * 8, (1 - k) * 5)]; }, n), BAIXO = { ...CALMO, Neck: [30, 0, 0], RightHip: [2, 0, 8], LeftHip: [-3, 0, -8] }, desce = { ...PO, olhar: [0, 0.75] };
  const chao = (T, x = 0) => { heroi(0, 0, 180 + x * 4, 'poderOlho', BAIXO, desce); sobem(T, 9); return { pos: V(x, 0.45, 5.6), alvo: V(x * 0.2, 3.8, 0), fov: 66 }; }, teto = (T, roll = 0.2) => { heroi(0, 0, 180, 'poderOlho', { ...CALMO, Neck: [-50, 0, 0] }, { ...PO, olhar: [0, -0.35] }); sobem(T, 9); return { pos: V(0.2, 11.6, 7.2), alvo: V(0, 4, 0.1), fov: 36, roll }; };
  const olho = (T) => { heroi(0, 0, 180, 'poderOlho', CALMO, PO); return { pos: V(0, 4.75, 8), alvo: V(0, 4.78, 0), fov: 15 }; }, pes = (T) => { heroi(0, 0, 196, 'soberbo', { ...CALMO, RightHip: [14, 0, 5], LeftHip: [-14, 0, -6] }, PO); sobem(T, 9); return { pos: V(1.6, 0.35, 5.2), alvo: V(0, 1.55, 0), fov: 48 }; }, queixo = (T) => { heroi(0, 0, 184, 'poderOlho', { ...BAIXO, Neck: [27, 0, 0] }, desce); sobem(T, 9); return { pos: V(0.8, 1.9, 4.4), alvo: V(0, 4.55, 0), fov: 46 }; }, rosto = (T, a = 176, x = 0.4) => { heroi(0, 0, a, 'poderOlho', CALMO, PO); sobem(T, 9); return { pos: V(x, 4.7, 9.4), alvo: V(0, 4.7, 0), fov: 28 }; };
  const OL = { olhos }, BT = 60 / 117.39;
  pl(0, 0.75, (u, T) => chao(T), { chega: 0.5, tinta: true, foco: V(0, 4.6, 0), ...OL });
  pl(0.75, 0.75, (u, T) => teto(T), { entra: 'recua', chega: 0.5, giro: -10, ...OL });
  pl(1.5, 0.5, (u, T) => olho(T), { chega: 0.6, ...OL });
  pl(2, 0.5, (u, T) => pes(T), { giro: 4 });
  pl(2.5, 0.5, (u, T) => queixo(T), { giro: -4, ...OL });
  pl(3, 1, (u, T) => rosto(T), { pulsa: [0.25, 0.5, 0.75], forca: 0.13, danca: 2.4, giro: 3, ...OL });
  pl(4, 1.5, (u, T) => { careca(-0.62, 3.4, 162, 'atento', { ...SOLTO, Neck: [4, -12, 0] }, { olhar: [-0.8, 0] }); heroi(1.5, -4, 188, 'soberbo', CALMO, { vento: 1 }); return { pos: V(0, 5.5, 11.4), alvo: V(0.05, 4.75, 0), fov: 36, foco: T > 52.9 + 4.75 * BT ? 14.8 : 7.6, desfoco: 3 }; }, { entra: 'recua', pulsa: [0.75], tinta: true, foco: V(0, 5, 0) });
  pl(5.5, 1, (u, T) => { W.quadro(T, { varal: false, espaco: 1 }); const o = W.globo(1, T); return { pos: o.clone().add(V(0, 20, 430)), alvo: o.clone(), fov: 44, desfoco: 0 }; }, { chega: 0.6, pulsa: [0.5], riscos: false });
  pl(6.5, 0.5, (u, T) => olho(T), { chega: 0.6, ...OL });
  pl(7, 1, (u, T) => rosto(T, 190, -0.8), { giro: -4, pulsa: [0.5], forca: 0.18, danca: -3, ...OL });
  pl(8, 4.4, (u, T) => { heroi(0, 0, 180, 'soberbo', COPO, { vento: 1.2 }); copoMao(); cacos(T, [0, 12, -8, 50, 30, 60, 0.9], 160); return { pos: V(0, 1.6, lerp(12, 16, u)), alvo: V(0, 8.6, -10), fov: 60, desfoco: 0.5 }; }, { entra: 'recua', chega: 0.6, pulsa: [0.75, 1.5, 2, 3], tinta: true, foco: V(0, 4, 0) });
}
