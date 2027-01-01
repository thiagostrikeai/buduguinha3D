// ficha do Sem-Fim: chegada na rua (escala), rosto e relógio, ataque
import { criaHeroi } from '/vizinhos/motor_hd/heroi.js';
import { criaRua } from '/vizinhos/motor_hd/rua.js';
import { criaPoder } from '/vizinhos/motor_hd/poder.js';
import { criaSemFim } from '/vizinhos/motor_hd/semfim.js';
export default async function (C) {
  const { V } = C, H = await criaHeroi(C, { niveis: true }), S = criaRua(C), E = criaPoder(C, S), F = criaSemFim(C, { x: 1, z: -92, esc: 7.6 });
  H.ambiente({ ceu: '#2c3a5c', chao: '#1a2026', forca: 0.9, luzes: [['#ffb35c', 6, [-9, 3, -4], 7], ['#a070ff', 7, [0, 8, -9], 9], ['#9fd4ff', 4, [2, 10, 5], 8]] });
  const plano = (t0, fn) => C.plano(t0, (u, T) => { C.luz('noite'); S.quadro(T, { varais: 1 }); E.quadro(T); S.U.uChuva.value = 0.6; const r = fn(u, T); E.fecha(r.pos); return { tripe: true, ...r }; }, { livre: true });
  plano(0, (u, T) => { F.quadro(T, { bracoD: [160, -20, 8, 2], bracoE: [150, -24, 16, 14], cabeca: [14, -4, 4], boca: 0.45 }); H.ator(C.pes(-1.6, 0, 8), {}, 'susto', { RightShoulder: [-8, 0, 14], LeftShoulder: [-10, 0, -16], Neck: [-26, 0, 0], RightHip: [10, 0, 3], LeftHip: [-12, 0, -3] }, { nivel: 0, vento: 0.9 }); S.poder(V(2, 9, -16), 1.2, '#9a63ff'); E.fumaca(V(1, 0, -80), 1.1, { n: 40, raio: 26, tam: 8, sobe: 7, dur: 2.4, cor: '#b9a8d8' }); return { pos: V(0.6, 1.5, 12.5), alvo: V(0.9, 18, -40), fov: 66 }; });
  plano(1, (u, T) => { H.ator(C.pes(0, 60, 0), {}, 'neutro', {}, { nivel: 0 }); F.quadro(T, { bracoD: [160, -20, 10, 6], bracoE: [156, -26, 14, 18], cabeca: [10, 8, -5], boca: 0.75 }); return { pos: V(-9, 40, 6), alvo: V(1.5, 57, -92), fov: 58 }; });
  plano(2, (u, T) => { F.quadro(T, { bracoD: [116, -14, 14, 10], bracoE: [158, -22, 10, 4], cabeca: [22, -10, 8], boca: 1, raiva: 1, tronco: [15, -10, 0] }); H.ator(C.pes(-1.0, 0, 6), {}, 'determinado', { RightShoulder: [150, 0, 18], LeftShoulder: [140, 0, -22], RightHip: [22, 0, 6], LeftHip: [-20, 0, -6], Neck: [-26, 0, 0] }, { nivel: 0, vento: 1 }); S.poder(V(1, 9, -14), 1.3, '#ff3f55'); return { pos: V(1.2, 1.3, 13), alvo: V(0.6, 18, -40), fov: 62, roll: 0.1 }; });
}
