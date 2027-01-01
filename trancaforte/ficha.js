// character sheet: cada segundo é um quadro com fundo liso
import { monta } from './elenco.js';
export default async function (C) {
  const K = await monta(C), { V, pes } = C, { R, W } = K, X = -1500; let i = 0; globalThis.FICHA = [];
  const q = (nome, fn) => { FICHA.push(nome); C.plano(i++, (u, T) => { K.inicio(T); C.luz('casadia'); W.grama(); W.ceu.visible = false; C.fx.cena.background = new C.THREE.Color('#f3e3c6'); return fn(T); }, { livre: true }); };
  const corpo = (h = 6.6, d = 20) => [V(X, h * 0.62, d), V(X, h * 0.47, 0), 24];
  const budu = (a, r, p = 'empe', e = null, o = {}) => K.budu(X, 0, a, p, r, e, { y: 0, vivo: 0, ...o });
  for (const [n, a] of [['frente', 180], ['34', 145], ['lado', 90], ['costas', 0]]) q('budu_' + n, () => { budu(a, 'feliz', 'empe', null, { voo: 0.12, vento: 0.3 }); return corpo(); });
  q('budu_casa', () => { K.casa(X - 1200, 0, 160, 'empe', 'esperto', null, { vivo: 0 }); return corpo(); });
  const rosto = (n, r, o) => q('rosto_' + n, () => { budu(172, r, 'empe', null, { voo: 0.12, piscar: false, ...o }); return [V(X, 5.2, 9), V(X, 4.75, 0), 22]; });
  rosto('feliz', 'feliz'); rosto('esperto', 'esperto'); rosto('susto', 'gritando'); for (const m of [138, 121, 140, 69]) rosto('m' + m, { m }, K.meme);
  for (const [n, a] of [['frente', 180], ['34', 145], ['costas', 0]]) q('pai_' + n, () => { K.pai(X - 1200, 0, a, 'empe', 'feliz', null, { vivo: 0, y: 0 }); return corpo(8); });
  for (const [n, a] of [['frente', 180], ['34', 145], ['costas', 0]]) q('menino_' + n, () => { K.menino(X, 0, a, 'empe', 'triste', null, { vivo: 0, y: 0 }); return corpo(8); });
  for (const [n, a] of [['frente', 180], ['34', 145], ['lado', 90], ['costas', 0]]) q('sapo_' + n, () => { K.sapo(X, 0, a, 'empe', { m: 82 }, null, { vivo: 0, y: 0 }); return corpo(); });
  for (const m of [124, 69, 138, 74]) q('sapo_m' + m, () => { K.sapo(X, 0, 172, 'empe', { m }, null, { y: 0, vivo: 0 }); return [V(X, 5.3, 10.5), V(X, 4.8, 0), 24]; });
  for (const [n, a] of [['frente', 0], ['34', 0.6]]) q('cofrao_' + n, () => { W.cofrao({ x: X, z: 0, ang: a, fase: 0, amp: 0, abre: 0.7 }).position.y = 0; return [V(X, 20, 95), V(X, 17.5, 0), 27]; });
  for (const [n, y, s, r, dx = 0] of [['almofada', 1, 1, [0.9, -0.3, 0]], ['espada', 0.3, 0.52, [0, 0.4, 0.6], 0.75], ['cartucho', 1.1, 1, [0, 0.3, 0]], ['chave', -0.25, 0.75, [0, 0.3, 0.3], 0.4], ['controle', 1, 0.8, [0.7, 0, 0]], ['apito', 1, 1.2, [0, 0.4, 0]], ['meia', 0.8, 1.2, [0, 0.8, 0]]]) q('item_' + n, () => { K.item(n, V(X + dx, y, 0), r, s); return [V(X, 1.6, 10), V(X, 1, 0), 24]; });
}
