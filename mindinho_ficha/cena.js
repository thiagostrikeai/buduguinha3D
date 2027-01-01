// prova de personagem e cenário
import { comum } from '/vizinhos/mindinho/comum.js';
export default async function (C) { const X = await comum(C), { V, G, D, RJ, base, plano, povo } = X, r = {}, L = RJ.LUGARES;
  const rel = { ...base };
  plano(0, () => ({ pos: V(0, 16, 40), alvo: V(4, 17, -60), fov: 62 }), { rio: { povo: L } });
  plano(1, () => ({ pos: V(-4, 9, -40), alvo: V(0, 14, 60), fov: 62 }), { rio: { povo: L } });
  plano(2, () => { G.heroi.ator(C.pes(0, -4, 180), {}, 'convencido', { ...rel, RightShoulder: [70, 0, 20], LeftShoulder: [-20, 0, -38], Neck: [-4, 0, 0] }, { copo: true, vento: 0.6 }); return { pos: V(0, 5, 14), alvo: V(0, 4.9, -4), fov: 40 }; }, { rio: { povo: [] } });
  plano(3, (u, T) => { D.bicho(V(0, 0, -8), 0, T, { boca: 0.25, luz: ['#7a2cff', '#ff3a9a'] }); return { pos: V(0, 7, 24), alvo: V(0, 7.4, -8), fov: 46 }; }, { rio: { povo: [], palco: 0, quebrado: 1 }, luz: 'monstro' });
  plano(4, (u, T) => { D.bicho(V(0, 0, -14), 0, T, { e: 1.7, boca: 1, ruge: 1, bracos: 'abre', luz: ['#ff4a1c', '#2fb4ff', '#ffe11a', '#3dff6e'], forca: 1 }); G.budu.ator(C.pes(0, 8, 0), {}, 'nervoso', base, { nivel: 0 }); return { pos: V(4, 3, 24), alvo: V(0, 11, -8), fov: 60 }; }, { rio: { povo: [], palco: 0, quebrado: 1 }, luz: 'monstro' });
  plano(5, () => { G.ryan.ator(C.pes(-2, 0, 170), {}, 'triste', rel, { drenada: true }); G.joana.ator(C.pes(2, 0, 190), {}, 'triste', rel, { drenada: true }); return { pos: V(0, 4.4, 14), alvo: V(0, 3.6, 0), fov: 44 }; }, { rio: { povo: [], palco: 0, quebrado: 1 }, luz: 'monstro' });
  plano(6, () => { G.budu.ator(C.pes(0, 0, 180), {}, 'determinado', { ...rel, RightShoulder: [92, 0, 0], Neck: [0, 0, 0] }, { nivel: 0 }); X.mindinho(true); const p = X.ponta(); return { pos: V(p.x - 4.2, p.y + 1.0, p.z + 1.6), alvo: V(p.x + 0.2, p.y + 0.1, p.z - 0.6), fov: 32 }; }, { rio: { povo: [], palco: 0, quebrado: 1, barraca: false }, luz: 'monstro' });
  plano(7, () => { G.budu.ator(C.pes(0, 0, 0), {}, 'normal', { ...rel, RightShoulder: [90, 0, 0] }, { nivel: 0 }); return { pos: V(3, 11, 21), alvo: V(0, 9, -40), fov: 66 }; }, { rio: { povo: [], palco: 0, quebrado: 1, rasgo: 1 }, luz: 'monstro', abre: 1 });
  plano(8, (u, T) => { G.lara.ator(C.pes(0, -17, 180), {}, 'feliz', { ...rel, RightShoulder: [150, 0, 10], LeftShoulder: [150, 0, -10] }, { vento: 0.8 }); return { pos: V(0, 4, 16), alvo: V(0, 10, -20), fov: 56 }; }, { rio: { povo: L.filter(([x, z]) => z < 9) } });
  plano(9, (u, T) => { G.heroi.ator(C.pes(0, 0, 180), {}, 'susto', { ...rel, RightShoulder: [60, 0, 10] }, { drenada: true }); return { pos: V(0, 5, 14), alvo: V(0, 4.9, 0), fov: 40 }; }, { rio: { povo: [], palco: 0, quebrado: 1 }, luz: 'monstro' });
  plano(10, () => { G.budu.ator(C.pes(-9, 4, 200), {}, 'feliz', { ...rel, RightShoulder: [40, 0, 20] }, { nivel: 0 }); return { pos: V(-8, 5.4, 20), alvo: V(-12, 6.4, -4), fov: 48 }; }, { rio: { povo: L.filter(([x]) => x > 0) } });
  plano(11, (u, T) => ({ pos: V(9, 3.2, -10), alvo: V(-3, 4.2, 14), fov: 52 }), { rio: { povo: L } });
}
