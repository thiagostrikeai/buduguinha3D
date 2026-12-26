// um plano por movimento de camera.js, no mundo do Trancaforte
import { monta } from '/vizinhos/trancaforte/elenco.js';
export default async function (C) {
  const K = await monta(C), { V, CAM, W: _ } = C, W = K.W, M = K.meme; const F = (x, z, y = 0) => K.chao(x, z) + y;
  const corre = (T, f = 14) => { const s = Math.sin(T * f); return { RightHip: [s * 58, 0, 0], LeftHip: [-s * 58, 0, 0], RightShoulder: [-s * 60, 0, 6], LeftShoulder: [s * 60, 0, -6], Waist: [-8, s * 7, 0] }; };
  const P = (i, nome, fn) => C.plano(i, (u, T) => { K.inicio(T, 0); C.luz('trancaforte'); W.grama(0, 1); const r = fn(u, T, T - i); C.hud((g, L, A, UI) => K.txt(g, nome, L / 2, A * 0.9, 64 * UI, '#ffe6b0', '#1a0a14')); return r; }, { livre: true });
  const X = -2, Z = 8, parado = (rosto = 'feliz', ang = 180) => K.budu(X, Z, ang, 'empe', rosto, null, { ...M, y: F(X, Z) });
  const onde = (T) => V(-2, F(-2, 0), (T % 1) * 9), corredor = (T) => { const p = onde(T); K.budu(p.x, p.z, 180, {}, 'gritando', corre(T), { ...M, y: F(p.x, p.z) + Math.abs(Math.cos(T * 14)) * 0.35, voo: 1 }); };
  P(0, 'DOLLY IN', (u) => { parado(); return CAM.dolly(u, [0, 5, 26], [-1, 4.8, 17], [X, 4, Z]); });
  P(1, 'DOLLY OUT (REVELA)', (u) => { parado('susto'); return CAM.dolly(u, [-1.4, 5, 15], [5, 9, 34], [X, 4.6, Z], { alvoFim: [0, 8, -6], fov: 50 }); });
  P(2, 'TILT DO HERÓI', (u) => { parado('determinado'); return CAM.pan(u, [-1, 1.4, 17], [X, 0.6, Z], [X, 6, Z], { fov: 40, ritmo: 'chega' }); });
  P(3, 'LATERAL', (u, T) => { corredor(T); return CAM.lateral(T, (t) => V(-2, F(-2, 0), (t - 3) * 9), { dist: 13, alt: 3.4 }); });
  P(4, 'SEGUE POR TRÁS', (u, T) => { corredor(T); return CAM.segue(T, (t) => V(-2, F(-2, 0), (t - 4) * 9), [0, 0, 1], { dist: 10 }); });
  P(5, 'LIDERA DE FRENTE', (u, T) => { corredor(T); return CAM.lidera(T, (t) => V(-2, F(-2, 0), (t - 5) * 9), [0, 0, 1]); });
  P(6, 'ÓRBITA 180', (u) => { parado('esperto'); return CAM.orbita(u, [X, F(X, Z), Z], { raio: 12, alt: 4.4, de: -80, ate: 100, mira: 3.6 }); });
  P(7, 'GRUA SOBE', (u) => { parado('susto'); return CAM.grua(u, [-1, 3, 22], 20, [X, 4, Z], { alvoFim: [X, 4, 0] }); });
  P(8, 'DRONE FPV', (u) => { parado('gritando'); return CAM.drone(u, [[-20, 20, 44], [-8, 9, 34], [4, 4.6, 22], [1, 4.4, 10], [-8, 6, -6], [-6, 12, -24]]); });
  P(9, 'MUDANÇA DE FOCO', (u, T) => { parado('bravo'); K.sapo(2.2, 17, 200, 'empe', { m: 26 }, null, { y: F(2.2, 17) }); return CAM.foco(T, 9.35, [0.6, 5, 26], [0.2, 4.4, 10], [2.2, 4, 17], [X, 4, Z]); });
  P(10, 'CHICOTE', (u, T) => { parado('feliz'); K.sapo(14, 8, 180, 'empe', { m: 82 }, null, { y: F(14, 8) }); return CAM.chicote(T, 10.35, [6, 5, 22], [X, 4.2, Z], [14, 4, 8]); });
  P(11, 'BULLET TIME', (u, T) => { const t = 11.3; K.budu(X, Z, 180, {}, { m: 28 }, { RightShoulder: [150, 0, 30], LeftShoulder: [150, 0, -30], RightHip: [50, 0, 10], LeftHip: [-40, 0, -10] }, { ...M, y: F(X, Z) + 3, voo: 1.4 }); return CAM.orbita(u, [X, F(X, Z) + 3, Z], { raio: 11, alt: 2, de: -90, ate: 90, mira: 3, fov: 46 }); });
  P(12, 'VERTIGEM', (u) => { parado('susto'); return CAM.vertigem(u, [X, F(X, Z) + 4.4, Z], [0.15, 0.05, 1], 22, 8, 24); });
}
