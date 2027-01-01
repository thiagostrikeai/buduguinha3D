// o "edit": 14 batidas do MONTAGEM (0,6525 s cada = 9,14 s) + batida final. Cortes de 2 e de 1 batida, cravados na música.
export const BAT = 0.6525, COMP = [2, 2, 1, 1, 2, 1, 1, 2, 1, 1], INI = COMP.map((_, i) => COMP.slice(0, i).reduce((a, b) => a + b, 0)), DUR = 14 * BAT;
export function edit(X, t0, { fim = 1.2, rio, mundo } = {}) {
  const { V, C, G, base, suave, sai, clamp, lerp, plano, D } = X, pi = Math.PI, S = (b, n = 1) => Math.sin(b * pi * n);
  // passos de dança: b = batida (número quebrado)
  const quica = (b) => Math.abs(S(b)) , P = {
    passinho: (b) => ({ e: { RightHip: [34 * S(b, 2), 0, 6], LeftHip: [-34 * S(b, 2), 0, -6], RightShoulder: [-46 * S(b, 2) + 12, 0, 16], LeftShoulder: [46 * S(b, 2) + 12, 0, -16], Waist: [6, 8 * S(b, 2), 5 * S(b)], Neck: [-6 + 8 * quica(b), 0, 6 * S(b)] }, y: 0.42 * Math.abs(S(b, 2)), a: 14 * S(b) }),
    alto: (b) => ({ e: { RightShoulder: [158 + 14 * S(b, 2), 0, 14 + 22 * S(b)], LeftShoulder: [158 - 14 * S(b, 2), 0, -14 + 22 * S(b)], RightHip: [10, 0, 10 + 8 * S(b)], LeftHip: [-6, 0, -10 + 8 * S(b)], Waist: [0, 0, 13 * S(b)], Neck: [-8, 0, -12 * S(b)] }, y: 0.55 * quica(b), a: 0 }),
    ombro: (b) => ({ e: { RightShoulder: [74 + 26 * S(b, 2), 0, -26], LeftShoulder: [74 - 26 * S(b, 2), 0, 26], RightHip: [8 * S(b), 0, 12], LeftHip: [-8 * S(b), 0, -12], Waist: [8 * quica(b), 16 * S(b, 2), 0], Neck: [10 * S(b, 2), -12 * S(b), 0] }, y: 0.28 * quica(b), a: 22 * S(b, 0.5) }),
    lado: (b) => ({ e: { RightShoulder: [30, 0, 58 + 30 * S(b)], LeftShoulder: [30, 0, -58 + 30 * S(b)], RightHip: [0, 0, 16 + 14 * S(b)], LeftHip: [0, 0, -16 + 14 * S(b)], Waist: [-4, 0, 18 * S(b)], Neck: [0, 0, -14 * S(b)] }, y: 0.3 * quica(b), a: 0, x: 0.7 * S(b) }),
    giro: (b) => { const k = suave(clamp((b % 2) / 0.95)); return { e: { RightShoulder: [90, 0, 60 * (1 - k) + 10], LeftShoulder: [90, 0, -60 * (1 - k) - 10], RightHip: [26 * (1 - k), 0, 4], LeftHip: [-10, 0, -4], Waist: [0, 0, 0], Neck: [0, 0, 0] }, y: 0.7 * Math.sin(k * pi), a: 720 * k }; },
    dedo: (b) => ({ e: { RightShoulder: [166 + 5 * S(b, 2), 0, 6 + 11 * S(b, 2)], LeftShoulder: [-22, 0, -42], RightHip: [6, 0, 8], LeftHip: [-6, 0, -8], Waist: [-3, 0, 6 * S(b)], Neck: [-4, 0, 9 * S(b)] }, y: 0.12 * quica(b), a: 0, m: 1.25 }),
    pose: (b) => { const k = C.RITMO.chega(clamp(b / 0.35)); return { e: { RightShoulder: [lerp(60, 168, k), 0, lerp(40, 14, k)], LeftShoulder: [lerp(60, -18, k), 0, lerp(-40, -46, k)], RightHip: [16 * k, 0, 14], LeftHip: [-8 * k, 0, -14], Waist: [-8 * k, 0, 5 * k], Neck: [-8 * k, 0, 8 * k] }, y: 0.5 * Math.sin(clamp(b / 0.5) * pi), a: 0, m: 1.25 }; } };
  // [passo, rosto, câmera: giro, altura, distância, altura do alvo, fov, inclinação]
  const L = [['passinho', 'feliz', [-24, 2.6, 15, 3.6, 46]], ['alto', 'rindo', [16, 1.2, 12, 4.6, 52]], ['lado', 'feliz', [0, 4.6, 9.5, 4.7, 44]], ['giro', 'feliz', [34, 3.2, 15, 3.6, 46]], ['ombro', 'feliz', [-14, 4.4, 9, 4.6, 46]], ['passinho', 'rindo', [10, 0.9, 12, 2.6, 54]], ['dedo', 'rindo', [-8, 4.6, 11.5, 5.6, 44]], ['alto', 'rindo', [-40, 8.5, 17, 3.6, 48]], ['giro', 'feliz', [0, 2.2, 13, 3.8, 50]], ['ombro', 'feliz', [22, 4.6, 10, 4.5, 46]]];
  const faz = (i, T, b, [passo, rosto, [ang, h, d, ya, fov]]) => { const q = P[passo](b), f = b % 1, bate = Math.exp(-f * 5.5), t = T - t0; mundo?.(T, t, b, i);
    G.budu.ator({ ...C.pes(q.x || 0, 0, 180 + q.a), pulo: q.y }, {}, rosto, { ...base, ...q.e }, { nivel: 0, vento: 0.5 + 0.5 * bate, luzes: [0, 1, 2, 3].map((k) => (Math.floor(b * 2) % 4 === k ? 1.4 : 0.15)), piscar: passo !== 'dedo' }); if (q.m) X.mindinho(true, q.m);
    const an = (ang + (i % 2 ? -1 : 1) * 16 * (b / 2) ) * pi / 180, chega = 1 + 0.42 * Math.exp(-b * 8), z = d * chega * (1 - 0.07 * bate); if (b < 0.09) { C.fx.flash = 0.42 * (1 - b / 0.09); C.fx.corFlash = ['#ffffff', '#ffd23a', '#ff4fa0', '#3ad0ff'][i % 4]; }
    return { pos: V(Math.sin(an) * z, h + 0.12 * bate, Math.cos(an) * z), alvo: V((q.x || 0) * 0.5, ya, 0), fov: fov - 3.5 * bate, roll: 0.05 * S(b, 0.5) * (i % 2 ? 1 : -1) }; };
  L.forEach((l, i) => plano(t0 + INI[i] * BAT, (u, T) => faz(i, T, (T - t0) / BAT - INI[i], l), { rio, abre: 1 }));
  plano(t0 + DUR, (u, T) => faz(10, T, (T - t0) / BAT - 14, ['pose', 'rindo', [-6, 2.0, 12.5, 4.6, 50]]), { rio, abre: 1 });
}
