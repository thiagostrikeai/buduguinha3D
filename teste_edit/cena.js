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
  // ---------- silêncio: todo mundo olhando a porta aberta ----------
  C.plano(0, (u, T) => { cena(T, 1); susto(); return { pos: V(lerp(-0.4, 0.2, u), 3.4, lerp(3.4, 2.6, u)), alvo: V(0.2, 4.6, 16), fov: 50 }; }, { livre: true });
  C.plano(1.0667, (u, T) => { cena(T, 1); heroi(180, T > 1.75 ? 'soberbo' : 'calmo', CALMO, { vento: 0.5 }); return { pos: V(0, 4.7, lerp(10.4, 9.6, u)), alvo: V(0, 4.65, 0), fov: 28, foco: undefined }; }, { livre: true });
  // ---------- edit ----------
  const ED = criaEdit(C, { t0: 2.13333, bpm: 112.5 }), pl = ED.plano, p3 = { olhar: [0, 0], poder: 0.25 };
  pl(0, 1, (u, T) => { cena(T); heroi(180, 'poderOlho', CALMO, p3); return { pos: V(0, 0.9, 13.5), alvo: V(0, 4.1, 0), fov: 44 }; }, { entra: 'soco', chega: 0.5, pulsa: [0.5], tinta: true, foco: V(0, 4.75, 0) });
  pl(1, 1, (u, T) => { cena(T); heroi(176, 'soberbo'); return Z(9.6, 4.7, 0.4, 4.7, 30); }, { entra: 'soco', giro: -3, pulsa: [0.5] });
  pl(2, 0.5, (u, T) => { cena(T); heroi(180, 'poderOlho', CALMO, p3); return Z(8, 4.75, 0, 4.78, 15); }, { entra: 'soco', chega: 0.6 });
  pl(2.5, 1, (u, T) => { cena(T); heroi(180); return { pos: V(3.4, 3.0, -11.5), alvo: V(0, 4.0, 0), fov: 46 }; }, { entra: 'recua', giro: 4, pulsa: [0.5], forca: 0.14 });
  pl(3.5, 0.5, (u, T) => { cena(T); heroi(186, 'soberbo', { ...CALMO, Neck: [34, 0, 0] }); return { pos: V(0.6, 19, 6.5), alvo: V(0, 2.4, 0), fov: 36, roll: 0.16 }; }, { entra: 'recua', giro: -12, chega: 0.5 });
  pl(4, 1, (u, T) => { cena(T); heroi(180); return { pos: V(0, 2.0, 44), alvo: V(0, 25, -20), fov: 62 }; }, { entra: 'recua', chega: 0.5, pulsa: [0.5], foco: V(0, 4, 0) });
  pl(5, 0.5, (u, T) => { cena(T); heroi(118, 'soberbo'); return { pos: V(-0.6, 4.4, 11), alvo: V(0.1, 4.55, 0), fov: 30 }; }, { entra: 'soco', giro: 3 });
  pl(5.5, 0.5, (u, T) => { cena(T); heroi(222, 'desprezo', CALMO, { olhar: [0.5, 0] }); return { pos: V(0.4, 3.6, 10.5), alvo: V(0, 4.6, 0), fov: 30 }; }, { entra: 'soco', giro: -4 });
  pl(6, 0.5, (u, T) => { cena(T); susto(); return { pos: V(-3.0, 4.6, 4.6), alvo: V(-3.3, 4.7, 13), fov: 30 }; }, { entra: 'soco', chega: 0.3 });
  pl(6.5, 0.5, (u, T) => { cena(T); susto(); return { pos: V(2.2, 4.3, 4.6), alvo: V(3.2, 4.7, 13), fov: 30 }; }, { entra: 'soco', chega: 0.3 });
  pl(7, 1, (u, T) => { cena(T); heroi(184, 'poderOlho', CALMO, p3); return Z(9.2, 4.3, -0.5, 4.7, 27); }, { entra: 'soco', giro: 4, pulsa: [0.5], forca: 0.24 });
  const mao = (b) => 1 - sv((b - 8.95) / 0.55);   // ele estende a mão e a porta fecha
  const b0 = (T) => (T - 2.13333) * 112.5 / 60;
  pl(8, 1, (u, T) => { cena(T); heroi(156, 'serio', { ...MAO, LeftShoulder: [lerp(20, 78, sv(u * 2.2)), 0, -8] }); return { pos: V(-2.2, 1.2, 13), alvo: V(0.4, 4.0, 0), fov: 42 }; }, { entra: 'soco', chega: 0.45, tinta: true, pulsa: [0.5], foco: V(0, 4.75, 0) });
  pl(9, 1, (u, T) => { cena(T, mao(b0(T)), 1); heroi(0, 'serio', { ...MAO, LeftShoulder: [100, 0, -36] }); return { pos: V(3.2, 2.6, 15.5), alvo: V(0, 16, -30), fov: 58 }; }, { entra: 'recua', chega: 0.4, pulsa: [0.5], forca: 0.26 });
  pl(10, 0.5, (u, T) => { cena(T, 0.03); heroi(180, 'poderOlho', CALMO, { olhar: [0, 0] }); return Z(8, 4.75, 0, 4.78, 14); }, { entra: 'soco', chega: 0.6 });
  pl(10.5, 0.5, (u, T) => { cena(T, 0.03); susto(); return { pos: V(0.1, 3.6, 3.4), alvo: V(0.1, 4.6, 16), fov: 40 }; }, { entra: 'recua', chega: 0.3, giro: 3 });
  pl(11, 1, (u, T) => { cena(T, 0.03); heroi(180, 'calmo'); return Z(10, 4.6, 0, 4.7, 30); }, { entra: 'soco', giro: -3, pulsa: [0.5] });
  pl(12, 2, (u, T) => { cena(T, 0.05); heroi(180, 'soberbo'); return { pos: V(0, 1.3, 19), alvo: V(0, 9.5, -10), fov: 54 }; }, { entra: 'recua', chega: 0.55, tinta: true, pulsa: [0.5, 1, 1.5], forca: 0.13, foco: V(0, 4.4, 0) });
  // ---------- calma ----------
  C.plano(ED.em(14), (u, T) => { cena(T, 0.03, 0.8); heroi(0, 'soberbo', CALMO, { vento: 0.35 }); return { pos: V(0, 3.2, lerp(17, 19, u)), alvo: V(0, 7.4, -20), fov: 50 }; }, { livre: true });
}
