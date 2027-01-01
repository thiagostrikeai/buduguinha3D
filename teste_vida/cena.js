// teste_vida: boca com áudio, expressão, tecido, corpo com peso e bichinhos. "vida": false no projeto.json mostra como era antes
import { monta } from '/vizinhos/trancaforte/elenco.js';
import { anima } from '/vizinhos/motor_hd/anima.js';
import { criaVida } from '/vizinhos/motor_hd/vida.js';
export default async function (C) {
  const K = await monta(C), { V, CAM, suave, sai, clamp, lerp } = C, W = K.W, F = (x, z) => K.chao(x, z), N = C.VIDA, VD = N ? criaVida(C, { altura: F }) : null, X = -2, Z = 8;
  const base = (T, p = [X, Z]) => { K.inicio(T, 0); C.luz('trancaforte'); W.grama(0, 1); VD?.quadro(T, p); };
  const P = (t0, fn) => C.plano(t0, (u, T) => { base(T); return fn(u, T, T - t0); }, { livre: true });
  const corre = (T, f = 14.5) => { const s = Math.sin(T * f); return { RightHip: [s * 58, 0, 0], LeftHip: [-s * 58, 0, 0], RightShoulder: [-s * 60, 0, 6], LeftShoulder: [s * 60, 0, -6], Waist: [-8, s * 7, 0] }; };
  const gesto = (T, L) => N ? anima.sobreposta((t) => anima.poses(t, L), T) : anima.poses(T, L.map(([t, p]) => [t, p, 'suave', 0.25]));
  // 1. pergunta desconfiada, depois a proposta com sorriso
  P(0, (u, T) => { const e = T < 0.95 ? 'neutro' : 'esperto'; K.budu(X, Z, 190, {}, N ? e : 'falando', gesto(T, [[-9, { RightShoulder: [8, 0, 4], LeftShoulder: [6, 0, -4] }], [0.85, { RightShoulder: [74, 0, -22], LeftShoulder: [6, 0, -6], Waist: [0, 8, 3], Neck: [2, 6, 9] }]]), { y: F(X, Z), fala: true }); return CAM.dolly(u, [0.4, 5.4, 18.4], [0, 5.2, 16.8], [-1.7, 4.4, Z], { fov: 36 }); });
  P(1.9, (u, T) => { const e = T < 2.55 ? 'feliz' : T < 3.65 ? 'determinado' : 'esperto'; K.budu(X, Z, 172, {}, N ? e : 'falando', gesto(T, [[-9, { RightShoulder: [40, 0, 20], LeftShoulder: [40, 0, -20], Neck: [-3, 0, 0] }], [2.5, { RightShoulder: [88, 0, 8], LeftShoulder: [10, 0, -8], Waist: [-6, -10, 0], Neck: [4, 0, 0] }], [3.55, { RightShoulder: [96, 0, -30], LeftShoulder: [16, 0, -10], Waist: [-3, 12, 0], Neck: [0, -6, -7] }]]), { y: F(X, Z), fala: true }); return CAM.dolly(u, [-3.6, 5.6, 15.4], [-3.0, 5.5, 14.4], [-2, 5.0, Z], { fov: 36 }); });
  // 2. grito
  P(4.6, (u, T) => { K.budu(X, Z, 180, {}, N ? 'gritando' : 'falando', gesto(T, [[-9, { RightShoulder: [30, 0, 10], LeftShoulder: [30, 0, -10] }], [4.62, { RightShoulder: [30, 0, 10], LeftShoulder: [30, 0, -10], Waist: [12, 0, 0] }], [4.95, { RightShoulder: [148, 0, 26], LeftShoulder: [148, 0, -26], Waist: [-14, 0, 0], Neck: [-10, 0, 0] }], [5.9, { RightShoulder: [170, 0, 34], LeftShoulder: [120, 0, -40], Waist: [-10, 8, 4], Neck: [-10, 0, 6] }]]), { y: F(X, Z), fala: true }); return CAM.dolly(u, [-1.4, 4.4, 19.5], [-1.7, 4.4, 17.2], [X, 4.7, Z], { fov: 42 }); });
  // 3. arranca, corre e freia
  P(6.65, (u, T, t) => { const z0 = -6, d = 17; let z, o; if (N) { const c = anima.corrida(T, 6.65, 1.2, d, { f: 2.4 }); z = z0 + c.pos; o = [anima.sobreposta((q) => anima.corrida(q, 6.65, 1.2, d, { f: 2.4 }).extra, T), { y: F(X, z) + c.y, estica: c.estica, voo: 0.25 + 0.75 * c.corre, vento: 0.5 }]; if (t > 1.45) W.poeira(X, F(X, z) + 0.2, z + 1, t - 1.45, 0.75, 12, 2); if (t > 0.26) W.poeira(X, F(X, z0) + 0.2, z0, t - 0.26, 0.6, 10, 3); }
    else { z = z0 + d * clamp((t - 0.2) / 1.2); const c = t > 0.2 && t < 1.4; o = [c ? corre(T) : {}, { y: F(X, z) + (c ? Math.abs(Math.cos(T * 14.5)) * 0.4 : 0), voo: c ? 1.1 : 0.3 }]; } K.budu(X, z, 180, {}, t < 1.5 ? 'determinado' : 'feliz', o[0], o[1]); return { pos: V(6.4, 4.4, z * 0.8 + 13), alvo: V(X + 0.6, 3.4, z), fov: 44 }; });
  // 4. pulo com espada
  P(9.05, (u, T, t) => { C.tres({ principal: [16, 14] }); const tc = 9.05 + 1.2, Tb = N ? C.paradaImpacto(T, tc, 0.1, 0.25) : T; let o; if (N) { const p = anima.pulo(Tb, 9.35, 0.65, 3.4, 0.26); o = [anima.somaPose(anima.sobreposta((q) => anima.golpe(q + 0.05, tc, { prep: 0.5 }), Tb, 0.6), p.k > 0 ? { Waist: [-16 * p.k, 0, 0] } : null), { y: F(X, Z) + p.y, estica: p.estica, voo: 0.3 + (p.y > 0.1 ? 0.6 : 0), vento: 0.6 }]; }
    else { const y = Math.max(0, 1 - ((T - 9.93) / 0.32) ** 2) * 3.4, k = T < tc ? suave((T - 9.3) / 0.4) * 165 : 165 - 130 * sai((T - tc) / 0.14); o = [{ RightShoulder: [k, 0, -8], LeftShoulder: [k, 0, 8] }, { y: F(X, Z) + y, voo: 0.6 }]; }
    const a = K.budu(X, Z, 200, {}, T < tc ? 'determinado' : N && T > tc + 0.55 ? 'feliz' : 'bravo', o[0], o[1]); if (a.b) { const s = a.b.bD.rotation.x + a.b.torso.rotation.x; K.naMao('espada', a, 1, [s + Math.PI * 0.62, a.b.raiz.rotation.y, 0], 1); }
    if (T > tc) { C.tremor(tc, 0.5); W.poeira(X + 0.8, F(X, Z) + 0.2, Z + 2.6, (T - tc) * 1.7, 0.45, 14, 5); } return { pos: V(3.6 - t * 0.4, 3.2, 20.5 - t * 0.7), alvo: V(X + 0.3, 4.6, Z), fov: 44, roll: N ? -0.03 : 0 }; });
}
