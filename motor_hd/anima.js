// anima.js: movimento com peso para o boneco R6. Tudo é função do tempo (o mesmo T dá sempre a mesma pose).
// Sinais: ombro e quadril + = para a frente; Waist - = inclina para a frente; Neck + = olha para baixo.
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, s3 = (u) => { u = lim(u); return u * u * (3 - 2 * u); };
// mola: vai de 0 a 1, passa do ponto e assenta. f = velocidade (Hz), z = freio (0.2 balança muito, 0.6 quase nada)
export const mola = (t, f = 2.4, z = 0.34) => { if (t <= 0) return 0; const w = 6.2832 * f, d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t)); };
export const misturaPose = (a, b, k) => { const r = {}; for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) { const p = a[n] || [0, 0, 0], q = b[n] || [0, 0, 0]; r[n] = p.map((x, i) => mix(x, q[i], k)); } return r; };
export const somaPose = (...L) => { const r = {}; for (const p of L) for (const n in p || {}) r[n] = (r[n] || [0, 0, 0]).map((x, i) => x + p[n][i]); return r; };
// ação sobreposta: cada parte lê a pose um pouco atrasada (quadril puxa, tronco vai, cabeça e braços chegam depois)
const ATRASO = { RightHip: 0, LeftHip: 0, Waist: 0.025, RightShoulder: 0.055, LeftShoulder: 0.07, Neck: 0.085, JoelhoD: 0.02, JoelhoE: 0.02, CotoveloD: 0.09, CotoveloE: 0.1, PontaD: 0.04, PontaE: 0.04 };
export const sobreposta = (fn, T, k = 1) => { const r = {}; for (const n in ATRASO) { const p = fn(T - ATRASO[n] * k); if (p[n]) r[n] = p[n]; } return r; };
// sequência de poses: [[t, pose, 'mola' | 'bate' | 'suave', duração]]
export function poses(T, L) { let p = L[0][1]; for (let i = 1; i < L.length; i++) { const [t, q, modo = 'mola', d = 0.3] = L[i]; if (T <= t) break; const u = (T - t) / d; p = misturaPose(p, q, modo === 'bate' ? lim(u) ** 2.2 : modo === 'suave' ? s3(u) : mola((T - t) * 0.3 / d)); } return p; }
// passo de corrida com peso: contato, afundada, impulso e voo
export function passo(T, f = 2.3, k = 1) { const a = T * f * 6.2832, s = Math.sin(a), c = Math.cos(a);
  return { extra: { RightHip: [s * 54 * k + 6, 0, 0], LeftHip: [-s * 54 * k + 6, 0, 0], RightShoulder: [-Math.sin(a - 0.35) * 62 * k + 8, 0, 9], LeftShoulder: [Math.sin(a - 0.35) * 62 * k + 8, 0, -9], Waist: [-13 * k + Math.cos(2 * a) * 3, s * 11 * k, s * 2.5], Neck: [-5 * k - Math.cos(2 * a - 0.6) * 1.2, -s * 10 * k, -s * 1.5] }, y: Math.pow(Math.abs(c), 0.8) * 0.5 * k, estica: (Math.abs(c) - 0.55) * 0.1 * k }; }
// corrida inteira: agacha e puxa para trás -> arranca -> corre -> freia derrapando -> passa do ponto e assenta. devolve também a posição (0 a dist)
export function corrida(T, t0, dur, dist, { f = 2.3, prep = 0.26, freio = 0.3 } = {}) { const t = T - t0, a = t0 + prep, b = a + dur, x = lim((T - a) / dur), pos = dist * (x < 0.16 ? x * x / 0.16 * 0.5 : x - 0.08) / 0.92;
  const prepK = s3(t / prep) * (1 - s3((T - a) / 0.12)), cor = s3((T - a + 0.02) / 0.12) * (1 - s3((T - b) / 0.1)), par = T > b - 0.04 ? T - b + 0.04 : -1, fr = par > 0 ? Math.exp(-par * 5) * Math.cos(par * 13) : 0, p = passo(T - a, f, cor);
  const agacha = { Waist: [-20, 0, 0], RightHip: [26, 0, 0], LeftHip: [-20, 0, 0], RightShoulder: [-48, 0, 10], LeftShoulder: [42, 0, -10], Neck: [-14, 0, 0] }, freia = { Waist: [24, 0, 0], RightHip: [34, 0, 4], LeftHip: [10, 0, -4], RightShoulder: [48, 0, 34], LeftShoulder: [40, 0, -34], Neck: [10, 0, 0] };
  const esc = (q, k) => misturaPose({}, q, k); return { pos: pos - 0.35 * prepK + (par > 0 ? 0.55 * (1 - Math.exp(-par * 9)) : 0), y: p.y - 0.0 * prepK, estica: p.estica - 0.13 * prepK - 0.09 * fr, extra: somaPose(p.extra && esc(p.extra, cor), esc(agacha, prepK), esc(freia, fr)), corre: cor }; }
// pulo: agacha, estica no ar, amassa na queda
export function pulo(T, t0, dur = 0.55, alt = 3, prep = 0.22) { const a = t0 + prep, u = (T - a) / dur, q = T - a - dur; const k = s3((T - t0) / prep) * (1 - s3((T - a) / 0.06)); return { y: u > 0 && u < 1 ? 4 * alt * u * (1 - u) : 0, estica: -0.18 * k + (u > 0 && u < 1 ? 0.13 * (1 - 2 * u) ** 2 : 0) - (q > 0 ? 0.2 * Math.exp(-q * 9) * Math.cos(q * 20) : 0), k, u, q }; }
// golpe de cima: levanta (antecipação) -> segura -> desce em 2 a 3 quadros -> passa do ponto. tc = instante do contato
export function golpe(T, tc, { prep = 0.42, desce = 0.085 } = {}) { const nada = { RightShoulder: [14, 0, 6], LeftShoulder: [10, 0, -6] };
  return poses(T, [[-1e9, nada], [tc - desce - prep, { RightShoulder: [196, 0, -10], LeftShoulder: [190, 0, 10], Waist: [24, 14, 0], Neck: [-6, -8, 0], RightHip: [-24, 0, 6], LeftHip: [22, 0, -6] }, 'suave', prep * 0.8], [tc - desce, { RightShoulder: [34, 0, -12], LeftShoulder: [30, 0, 12], Waist: [-23, -12, 0], Neck: [-22, 6, 0], RightHip: [42, 0, 6], LeftHip: [-30, 0, -6] }, 'bate', desce], [tc + 0.5, { RightShoulder: [26, 0, 2], LeftShoulder: [8, 0, -8], Waist: [-8, 0, 0], RightHip: [16, 0, 4], LeftHip: [-14, 0, -4], Neck: [0, 0, 0] }, 'mola', 0.5]]); }
export const anima = { mola, poses, passo, corrida, pulo, golpe, sobreposta, somaPose, misturaPose };
