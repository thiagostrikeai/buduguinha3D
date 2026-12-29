// danca_funk: o Buduguinha faz a coreografia do vídeo de referência, no compasso da mesma música.
import { criaHeroi } from '/vizinhos/motor_hd/heroi.js';
import { criaRua } from '/vizinhos/motor_hd/rua.js';
import { criaPoder } from '/vizinhos/motor_hd/poder.js';
import { carregaDanca } from '/vizinhos/motor_hd/danca.js';
export default async function (C) {
  const { V, suave, lerp, clamp } = C, H = await criaHeroi(C), S = criaRua(C), E = criaPoder(C, S), D = await carregaDanca(C, 'funk');
  H.ambiente({ ceu: '#6a4a78', chao: '#3a2a26', forca: 0.95, luzes: [['#ffb35c', 7, [-9, 3, -4], 7], ['#ff9a6c', 6, [9, 3, -6], 7], ['#cbb4ff', 4, [2, 10, 5], 8], ['#fff2dc', 4, [4, 8, 9], 7]] });
  // a música tem um ciclo de 1,519 s: em 4,2 s volta 2 ciclos (3,038 s) sem perder o compasso; a dança volta junto
  const A = 4.2, CI = 3.038, B = A + CI, CORTES = [A, A + 1.519, B];
  const plano = (t0, atraso, rosto, cam) => C.plano(t0, (u, T) => { C.luz('noite'); H.R.inicio(); S.quadro(T, { verao: 1, varais: 9 }); S.sombraPredios(false); E.quadro(T); C.tres({ principal: [18, 26] }); D.ator(H, C.pes(0, 0, 180), T - atraso, typeof rosto === 'function' ? rosto(T - atraso) : rosto, { vento: 0.3, piscar: true }); const r = cam(u, T, T - t0); { const c = CORTES.find(c => Math.abs(T - c) < 0.17); if (c !== undefined) { const antes = T < c && t0 < c, k = antes ? Math.pow(1 - (c - T) / 0.13, 2) * (c - T < 0.13 ? 1 : 0) : Math.exp(-(T - c) * 22), l = c === A ? 1 : -1; r.fov *= antes ? 1 - 0.38 * k : 1 + 0.35 * k; r.roll = (r.roll || 0) + l * (antes ? 0.3 : -0.3) * k; } } E.fecha(r.pos); return r; }, { livre: true });
  const snap = (T, tz, f0, f1, d = 0.13) => lerp(f0, f1, C.RITMO.chega((T - tz) / d)), cara = (t) => t > 1.62 && t < 2.15 ? 'esperto' : 'rindo';
  const orb = (g, r, y, mira, fov) => ({ pos: V(Math.sin(g * Math.PI / 180) * r, y, Math.cos(g * Math.PI / 180) * r), alvo: V(...mira), fov });
  plano(0, 0, cara, (u, T) => orb(lerp(-3, 4, u), lerp(18.5, 17, suave(u)), 4.6, [0, 3.0, 0], T < 2.1 ? snap(T, 1.7, 36, 30.5) : snap(T, 2.13, 30.5, 36)));
  plano(A, CI, cara, (u) => orb(lerp(-34, -10, suave(u)), 11.8, lerp(1.0, 1.5, u), [0, 3.3, 0], 52));
  plano(A + 1.519, CI, cara, (u) => orb(lerp(26, 12, suave(u)), lerp(12.5, 11.3, u), 4.9, [0, 3.5, 0], 42));
  plano(B, 2 * CI, cara, (u, T) => orb(lerp(23, -14, suave(u)), lerp(13.5, 18, suave(u)), lerp(2.2, 4.4, u), [0, 3.1, 0], 38));
}
