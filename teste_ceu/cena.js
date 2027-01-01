// prova do céu animado com dois sóis, e a abertura nova (todos rindo do Buduguinha)
import { comum } from '/vizinhos/armaduras/comum.js';
export default async function (C) { const X = await comum(C), { V, G, base, plano } = X;
  const cena = (T, z = 1) => { G.arthur.ator(C.pes(2.2, -5, 182), {}, 'rindo', { ...base, RightShoulder: [84, 0, 10], LeftShoulder: [40, 0, 20], Neck: [16, 0, 0] }, { escala: 2.2 }); G.joana.ator(C.pes(-4.0, -0.6, 160), {}, 'rindo', { ...base, RightShoulder: [84, 0, -10], Waist: [10, 0, 0] }); G.lara.ator(C.pes(4.0, -0.4, 200), {}, 'rindo', { ...base, LeftShoulder: [80, 0, 10], RightShoulder: [40, 0, -30] }); G.ryan.ator(C.pes(-2.0, -3, 170), {}, 'rindo', { ...base, RightShoulder: [40, 0, -26], LeftShoulder: [40, 0, 26] }); G.budu.ator(C.pes(0, 5, 180), {}, 'triste', { ...base, Neck: [14, 0, 4], Waist: [-5, 0, 0] }, { nivel: 0 }); };
  plano(0, (u, T) => { cena(T); return { pos: V(0, 3.4, 30), alvo: V(0, 13, 0), fov: 64 }; });
  plano(1, (u, T) => { G.budu.ator(C.pes(0, 5, 0), {}, 'triste', { ...base, Neck: [-20, 0, 0] }, { nivel: 0 }); return { pos: V(1, 3, 22), alvo: V(0, 21, -20), fov: 74 }; });
  plano(2, (u, T) => { cena(T); return { pos: V(0, 3.4, 30), alvo: V(0, 13, 0), fov: 64 }; }, { luz: 'ouro' });
  plano(3, (u, T) => { G.budu.ator(C.pes(0, 5, 0), {}, 'triste', { ...base, Neck: [-20, 0, 0] }, { nivel: 0 }); return { pos: V(1, 3, 22), alvo: V(0, 21, -20), fov: 74 }; }, { luz: 'noite' }); }
