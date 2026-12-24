import { monta } from '/vizinhos/estatua/elenco.js';
import { criaCidade } from '/vizinhos/estatua/cidade.js';
import { PO } from '/vizinhos/estatua/poses.js';
export default async function (C) {
  const E = await monta(C), J = criaCidade(C, E), { V } = C; let i = 0; const q = (fn) => C.plano(i++, () => { E.inicio(0.5); J.liga(); E.estatua(J.px, J.pz, 180, PO.estatua, 'dormindo', null, { y: J.topo }); return fn(); }, { livre: true });
  const vila = () => { E.goleiro(-31, 21.5, 176, PO.defesa, 'determinado', null, { y: 2.6, pedra: 1 }); E.item('bola', [-26.5, 6.4, 23]); E.padeiro(-9.5, 3, 160, PO.cabide, { m: 18 }, null, { pedra: 1 }); E.moca(10, -4, 200, PO.corre, 'susto', null, { pedra: 1, y: 0.25 }); };
  q(() => { vila(); const a = E.ryan(-3.4, 26, 172, PO.megafone, { m: 28 }, null, {}); E.naBoca(a); E.budu(3.6, 28.5, 190, PO.corre, { m: 18 }, null, { y: 0.1, pedra: 0.62 }); const b = E.pai(10.5, 36, 205, PO.danca, 'rindo', null, {}); E.item('carrinho', [-15.5, 0, 17], [0, 0.45, 0], 1); return [V(1, 13, 62), V(0, 8.6, 0), 52]; });
  q(() => { vila(); const a = E.ryan(-3.0, 31, 172, PO.megafone, { m: 28 }, null, {}); E.naBoca(a); E.budu(3.0, 34, 190, PO.corre, { m: 18 }, null, { y: 0.1, pedra: 0.62 }); return [V(0.6, 9.4, 60), V(0, 9.2, 0), 58]; });
  // fotos das fichas (assunto à direita, nome à esquerda)
  q(() => { vila(); E.budu(2.4, 30, 186, PO.corre, { m: 18 }, null, { y: 0.1, pedra: 0.6 }); return [V(-1.2, 5.6, 46), V(-2.6, 5.2, 10), 40]; });
  q(() => { vila(); E.pai(2.6, 29, 184, PO.danca, 'rindo'); return [V(-1.2, 6.2, 48), V(-2.8, 5.8, 10), 40]; });
  q(() => { vila(); const a = E.ryan(0.6, 31, 178, PO.megafone, { m: 28 }); E.naBoca(a); E.item('carrinho', [6.6, 0, 26], [0, -0.35, 0]); return [V(-1.0, 6.4, 50), V(-2.4, 6.0, 10), 42]; });
  q(() => { E.goleiro(-30, 21.5, 170, PO.defesa, 'determinado', null, { y: 2.6, pedra: 1 }); E.item('bola', [-26, 6.4, 23]); E.padeiro(9.6, 6, 188, PO.cabide, { m: 18 }, null, { pedra: 1 }); E.moca(-6, 8, 170, PO.corre, 'susto', null, { pedra: 1 }); return [V(-5, 8.5, 32), V(-5.6, 9.6, -14), 46]; });
}
