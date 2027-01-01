// ficha do Olho: corpo inteiro na rua, rosto, mão com garras, lado
import { criaHerois } from '/vizinhos/motor_hd/herois.js';
import { criaRua } from '/vizinhos/motor_hd/rua.js';
import { criaPoder } from '/vizinhos/motor_hd/poder.js';
import { criaOlho } from '/vizinhos/motor_hd/olho.js';
export default async function (C) {
  const { V } = C, G = await criaHerois(C), S = criaRua(C), E = criaPoder(C, S), F = criaOlho(C, { z: -95 });
  G.budu.ambiente({ ceu: '#5a3a3c', chao: '#1a2026', forca: 0.9, luzes: [['#ffb35c', 6, [-9, 3, -4], 7], ['#ff7040', 7, [0, 8, -9], 9], ['#9fd4ff', 4, [2, 10, 5], 8]] });
  const plano = (t0, fn) => C.plano(t0, (u, T) => { C.luz('noite'); G.inicio(); S.quadro(T, { varais: 0 }); E.quadro(T); S.U.uChuva.value = 0.4; const r = fn(u, T); E.fecha(r.pos); return { tripe: true, ...r }; }, { livre: true });
  plano(0, (u, T) => { G.budu.ator(C.pes(-1.5, 0, 0), {}, 'susto', { RightShoulder: [-8, 0, 14], LeftShoulder: [-10, 0, -16] }, { vento: 0.8 }); F.quadro(T, { olha: V(-1.5, 5, 0), maoD: V(34, 62, -52), dedosD: V(0.1, 1, 0.2), palmaD: V(-0.2, -0.2, 1), maoE: V(-34, 40, -48), dedosE: V(-0.1, 1, 0.3) }); S.poder(V(0, 12, -26), 1.4, '#ff7a28'); E.fumaca(V(0, 0, -70), 1.0, { n: 40, raio: 30, tam: 9, sobe: 9, dur: 2.4, cor: '#a08a80' }); return { pos: V(1.2, 2.2, 21), alvo: V(0, 34, -60), fov: 66 }; });
  plano(1, (u, T) => { F.quadro(T, { olha: V(4, 55, 10), boca: 1, raiva: 0.9 }); return { pos: V(-14, 58, 20), alvo: V(0, 61, -80), fov: 46 }; });
  plano(2, (u, T) => { F.quadro(T, { olha: V(0, 4, 0), maoD: V(8, 30, -30), palmaD: V(-0.1, -0.5, 1), dedosD: V(-0.1, 0.8, 0.5), fechaD: 0.45, raiva: 0.8 }); return { pos: V(-2, 30, 28), alvo: V(4, 46, -30), fov: 60 }; });
  plano(3, (u, T) => { F.quadro(T, { olha: V(20, 60, 60), boca: 0.8 }); return { pos: V(86, 70, 10), alvo: V(0, 56, -92), fov: 56 }; });
}
