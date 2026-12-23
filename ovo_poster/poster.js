import { monta } from '/vizinhos/ovo/elenco.js';
export default async function (C) {
  const O = await monta(C), { K } = O, { V } = C, { W } = K, h = (x, z) => W.altura(x, z);
  let i = 0; const q = (fn) => C.plano(i++, () => { O.inicio(0.4); C.luz('trancaforte'); W.grama(0, 1); K.postes.forEach(p => p.visible = false); K.ponteG.visible = K.jaulaG.visible = K.placa2.visible = false; return fn(); }, { livre: true });
  const D = (c, x, z, a, j, o = {}) => O.dragao(c, x, z, a, j, { ...o, y: h(x, z) + 0.12 + (o.y || 0) });
  q(() => { const x = 0, z = 12; O.budu(x, z, 176, {}, 'esperto', { RightShoulder: [58, 0, 4], LeftShoulder: [58, 0, -4], RightHip: [20, 0, 6], LeftHip: [-16, 0, -6], Neck: [4, 6, 3] }, { y: h(x, z) + 0.1 }); O.ovo('coral', x, h(x, z) + 2.75, z + 1.75, 0.8, 'ovo', [0, 0.6, 0.12]); return [V(x - 0.6, h(x, z) + 3.3, z + 14), V(x - 3.6, h(x, z) + 3.3, z), 40]; });
  q(() => { const x = 0, z = 12; D('coral', x, z, 172, 'brilho', { bracos: [[2.6, 0, 0.5], [1.5, 0, -0.1]], asas: 0.45, s: 1.25 }); D('azul', x - 3.4, z - 3.0, 196, 'esperto', { asas: 0.1 }); D('roxo', x + 4.4, z - 3.6, 160, 'ri', { asas: 0.5 }); O.ovo('verde', x + 1.45, h(x, z) + 1.0, z + 1.9, 0.62, 'ovo', [0, 0, -0.25]); return [V(x - 0.8, h(x, z) + 2.3, z + 13), V(x - 3.3, h(x, z) + 2.5, z), 40]; });
  q(() => { const x = 0, z = 12; O.pai(x, z, 178, {}, 'rindo', { RightShoulder: [12, 0, 36], LeftShoulder: [12, 0, -36], RightHip: [0, 0, 10], LeftHip: [0, 0, -10], Neck: [6, 0, 0] }, { y: h(x, z) + 0.1 }); return [V(x - 1.0, h(x, z) + 3.8, z + 17), V(x - 4.2, h(x, z) + 3.9, z), 40]; });
}
