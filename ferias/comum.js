// peças comuns de todas as partes do Férias Sem Fim (monta uma vez só)
import { criaTurma } from '/vizinhos/motor_hd/turma.js';
import { criaRua } from '/vizinhos/motor_hd/rua.js';
import { criaPoder } from '/vizinhos/motor_hd/poder.js';
import { criaCoisas } from '/vizinhos/motor_hd/coisas.js';
import { criaCenicos } from '/vizinhos/motor_hd/cenicos.js';
import { criaSemFim } from '/vizinhos/motor_hd/semfim.js';
import { anima } from '/vizinhos/motor_hd/anima.js';
export const comum = (C) => C.ferias ??= (async () => {
  const { V, CAM, suave, sai, clamp, lerp } = C, G = await criaTurma(C, { criancas: 6 }), S = criaRua(C), E = criaPoder(C, S), K = criaCoisas(C), K2 = criaCenicos(C), F = criaSemFim(C, { x: 1, z: -92, esc: 7.6 }), N = G.crianca, dedo = {}, limpa = [];
  const RAIO = '#58dcff', FOGO = '#ff8a20', LASER = '#ff2a18', OURO = '#ffc040', VERDE = '#7dffb0', ROXO = '#9a63ff', AZUL = '#3f9aff';
  G.H0.ambiente({ ceu: '#6a4a78', chao: '#3a2a26', forca: 0.95, luzes: [['#ffb35c', 7, [-9, 3, -4], 7], ['#ff9a6c', 6, [9, 3, -6], 7], ['#cbb4ff', 4, [2, 10, 5], 8], ['#fff2dc', 4, [4, 8, 9], 7]] });
  { const p0 = S.poder; S.poder = (p, f, c) => p0(p, f * 0.55, c); }
  const seq = (T, L) => anima.sobreposta((t) => anima.poses(t, L), T), base = { RightShoulder: [6, 0, 8], LeftShoulder: [2, 0, -8], RightHip: [4, 0, 4], LeftHip: [-4, 0, -4] };
  const plano = (t0, fn, { varais = 9, verao = 1, chuva = null } = {}) => C.plano(t0, (u, T) => { C.luz('noite'); G.R.inicio(); K.quadro(); K2.quadro(); F.some(); limpa.forEach(f => f()); if (dedo.g) dedo.g.visible = false; const v = typeof verao === 'function' ? verao(T) : verao; S.quadro(T, { verao: v, varais }); if (chuva !== null) S.U.uChuva.value = chuva; E.quadro(T); const r = fn(u, T, T - t0); E.fecha(r.pos); return r; }, { livre: true });
  const estalo = (T, tz, f0, f1) => lerp(f0, f1, C.RITMO.chega((T - tz) / 0.16));
  const correndo = (H, x, z, ang, T, fase = 0, rosto = 'rindo', f = 2.4, o = {}) => { const p = anima.passo(T + fase, f, 1); H.ator({ ...C.pes(x, z, ang), pulo: p.y + (o.y || 0) }, {}, rosto, p.extra, { estica: p.estica, vento: 0.7, ...o }); return p; };
  const pulando = (H, x, z, ang, T, fase = 0, rosto = 'rindo') => { const q = Math.abs(Math.sin((T + fase) * 5.4)), b = 130 + 40 * Math.sin((T + fase) * 10.8); H.ator({ ...C.pes(x, z, ang), pulo: q * 1.3 }, {}, rosto, { RightShoulder: [b, 0, 18], LeftShoulder: [b, 0, -18], RightHip: [10 * q, 0, 5], LeftHip: [-14 * q, 0, -5], Neck: [-6, 0, 0] }, { estica: 0.06 * q - 0.05 * (1 - q), vento: 0.5 }); };
  // sentado: y = altura do assento
  const sentado = (H, x, z, ang, y, rosto, extra = {}, o = {}) => H.ator({ ...C.pes(x, z, ang), pulo: y - 1.5 }, {}, rosto, { RightHip: [80, 0, 7], LeftHip: [84, 0, -7], Waist: [-6, 0, 0], RightShoulder: [46, 0, -8], LeftShoulder: [46, 0, 8], ...extra }, { vento: 0.2, ...o });
  // o canto dele na calçada: olha para a rua (+x)
  const KX = -11.6, KZ = 1.6, naCalcada = (T, rosto, extra = {}, o = {}) => (S.sombraPredios(false), S.sol(0.6), sentado)(G.H0, KX, KZ, o.ang ?? -90, 0.54, rosto, { RightHip: [62, 0, 7], LeftHip: [66, 0, -7], ...extra }, { nivel: 0, ...o });
  const abertura = (T, u) => { const b = Math.abs(Math.sin(T * 3.0)), lado = Math.cos(T * 3.0), bx = lado * 2.3;
    N[0].ator(C.pes(-3.4, -4, -130), {}, 'rindo', seq(T, [[-9, base], [0.0, { ...base, RightHip: [-34, 0, 4] }], [1.0, { ...base, RightHip: [62, 0, 4], LeftShoulder: [50, 0, -20], Waist: [8, 0, 0] }]])); N[1].ator(C.pes(3.4, -5, 130), {}, 'feliz', { ...base, RightShoulder: [30 + 30 * b, 0, 40], LeftShoulder: [30 + 30 * b, 0, -40], Waist: [-6, 0, 0] });
    K.bola(V(bx, 0.65 + 2.6 * (1 - Math.abs(lado)), -3.4), T * 9); correndo(N[2], 7.4 - T * 2.6, -13 + T * 1.5, 120, T); correndo(N[3], 10.6 - T * 2.6, -14 + T * 1.5, 120, T, 0.17, 'rindo'); pulando(N[4], -7.2, -13, 170, T); pulando(N[5], -4.2, -16, 185, T, 0.2);
    G.ryan.ator(C.pes(1.0, -19, 180), {}, 'rindo', { ...base, RightShoulder: [160 + 14 * Math.sin(T * 9), 0, 14] }); pulando(G.joana, 4.4, -22, 190, T, 0.1); return CAM.dolly(u, [-3.2, 9.0, 16], [0.5, 3.4, 7.5], [0, 3.0, -8], { alvoFim: [0.3, 3.9, -9], fov: 52 }); };
  const num = (T, L) => { let a = L[0], b = null; for (const q of L) if (T >= q[0]) a = q; return a[1]; };
  return { ...C, C, G, S, E, K, K2, F, N, H: G.H0, dedo, limpa, RAIO, FOGO, LASER, OURO, VERDE, ROXO, AZUL, seq, base, plano, estalo, correndo, pulando, sentado, naCalcada, KX, KZ, abertura, num, anima, w: (n, p) => C.q(n, p) };
})();
