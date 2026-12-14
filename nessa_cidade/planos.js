// planos.js: atalho para escrever plano por plano em uma linha.
// U(t0, elenco, camera, opções)
//   elenco: [[nome, roupa, x, z, pose, rosto, { ox, oz, y, fala, sumir, sumirCorpo, soCabeca, extra, inclina, pulo }], ...]
//           (o ator olha para (ox, oz); sem ox/oz olha para +Z, onde fica a câmera). pose/rosto podem ser funções de T.
//   camera: { tipo, ang, alt, mira, dist, lado, alvo } (C.enquadra) ou função (atores, u, T) => [pos, alvo, fov] (plano livre)
//   opções: { placas: [[texto, { em: índice do ator | [x,y,z], h, t0, larg, alt, borda, tilt }], ...], antes(u, T), depois(atores, u, T, cam), luz }
export function atalho(C, K) {
  const { olha } = C; const { R, Y, P, placa, cabeca } = K;
  const val = (v, T) => (typeof v === 'function' ? v(T) : v);
  return (t0, elenco, cam, o = {}) => P(t0, (u, T) => {
    if (o.luz) C.luz(o.luz);
    o.antes?.(u, T);
    const at = elenco.map(([nome, roupa, x, z, pose, rosto, e = {}]) => R.ator(nome,
      { ...olha(x, z, e.ox ?? x, e.oz ?? z + 40, Y + (e.y || 0)), pulo: val(e.pulo, T) || 0, inclina: e.inclina || 0 },
      val(pose, T), val(rosto, T), val(e.extra, T) || null,
      { ...roupa, fala: val(e.fala, T), escala: roupa.escala, sumir: val(e.sumir, T), sumirCorpo: val(e.sumirCorpo, T), soCabeca: val(e.soCabeca, T) }));
    let c = typeof cam === 'function' ? cam(at, u, T) : C.enquadra(cam.alvo != null ? [].concat(cam.alvo).map(i => at[i]) : at, cam.tipo || 'corpo', cam);
    for (const [txt, p = {}] of o.placas || []) {
      if (p.t0 != null && T < p.t0 - 0.001 && !p.antes) continue;
      const pos = Array.isArray(p.em) ? p.em : cabeca(at[p.em ?? 0], p.h ?? 1.9);
      placa(c, pos, val(txt, T), p);
    }
    o.depois?.(at, u, T, c);
    return c;
  }, { livre: typeof cam === 'function' });
}
