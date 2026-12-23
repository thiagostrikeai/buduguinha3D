import { monta, CORES } from '/vizinhos/ovo/elenco.js';
export default async function (C) {
  const O = await monta(C), { K } = O, { V } = C, X = -1500, FUNDO = '#f3e3c6'; let i = 0; globalThis.PLANOS_NOMES = [];
  const { THREE } = C, fundo = new THREE.Mesh(new THREE.PlaneGeometry(900, 500), new THREE.MeshBasicMaterial({ color: '#fbd9ab', fog: false, toneMapped: false })); fundo.position.set(X, 100, -70); fundo.layers.set(1); C.fx.cena.add(fundo);
  const q = (nome, fn) => { PLANOS_NOMES.push(nome); C.plano(i++, () => { O.inicio(0.4); C.luz('casadia'); K.W.grama(); K.W.ceu.visible = false; C.fx.cena.background = new C.THREE.Color(FUNDO); return fn(); }, { livre: true }); };
  const corpo = (h = 6.4, d = 20, f = 24) => [V(X, h * 0.62, d), V(X, h * 0.47, 0), f], cara = (y = 4.75) => [V(X, y + 0.35, 9), V(X, y, 0), 22];
  const G4 = [['frente', 180], ['34', 145], ['lado', 90], ['costas', 0]];
  for (const [n, a] of G4) q('budu_' + n, () => { O.budu(X, 0, a, 'empe', 'feliz'); return corpo(); });
  const rb = (n, r) => q('budu_r_' + n, () => { O.budu(X, 0, 172, 'empe', r); return cara(); });
  rb('feliz', 'feliz'); rb('esperto', 'esperto'); rb('rindo', 'rindo'); rb('susto', { m: 18 }); rb('desconfiado', { m: 140 }); rb('grito', { m: 28 });
  q('budu_ladrao', () => { O.budu(X, 0, 118, {}, 'esperto', { RightShoulder: [62, 0, 6], LeftShoulder: [62, 0, -6], RightHip: [34, 0, 0], LeftHip: [-26, 0, 0], Waist: [-10, 0, 0], Neck: [0, 34, 0] }); O.ovo('coral', X + 1.72, 3.35, 0.15, 0.82, 'ovo', [0, 0.4, -0.15]); return [V(X, 4.2, 20), V(X + 0.3, 3, 0), 24]; });
  q('budu_meia', () => { O.meia(X, 0, 170, {}, 'nervoso', { RightShoulder: [14, 0, 16], LeftShoulder: [14, 0, -16] }); return corpo(); });
  q('budu_pet', () => { O.item('cama', [X, 0, 0]); O.meia(X, 0.35, 180, {}, 'neutro', { RightHip: [88, 0, 14], LeftHip: [88, 0, -14], RightShoulder: [26, 0, 4], LeftShoulder: [26, 0, -4] }, { y: -0.95 }); O.item('plaquinha', [X - 1.3, 0.72, 2.85], [-0.2, -0.12, 0], 0.72); O.item('potinho', [X + 2.75, 0, 2.5], [0, -0.1, 0], 0.72); return [V(X + 0.3, 5.4, 19), V(X + 0.3, 2.35, 0), 25]; });
  // dragão
  const dc = (d = 13) => [V(X, 2.5, d), V(X, 1.95, 0), 24];
  for (const [n, a] of G4) q('drag_' + n, () => { O.dragao('coral', X, 0, a, 'feliz', { rabo: n === 'lado' ? 0 : 0.24 }); const c = dc(n === 'lado' ? 17 : 14.5); if (n === 'lado') { c[0].x += 0.75; c[1].x += 0.75; } return c; });
  for (const j of ['feliz', 'fofo', 'esperto', 'susto', 'brilho', 'dorme']) q('drag_r_' + j, () => { O.dragao('coral', X, 0, 172, j); return [V(X, 2.9, 8.4), V(X, 2.65, 0), 22]; });
  q('drag_ovo1', () => { O.ovo('coral', X, 1.3, 0, 1); return [V(X, 2.1, 10), V(X, 1.5, 0), 24]; });
  q('drag_ovo2', () => { O.ovo('coral', X, 1.3, 0, 1, 'base'); O.ovo('coral', X, 1.56, 0, 1, 'tampa', [-0.12, 0, 0.16]); return [V(X, 2.1, 10), V(X, 1.5, 0), 24]; });
  q('drag_ovo3', () => { O.ovo('coral', X, 1.3, 0, 1.08, 'base'); O.dragao('coral', X, 0, 180, 'mamae', { y: 0.3, s: 0.8, bracos: [[2.2, 0, 0.3], [2.2, 0, 0.3]], asas: 0.3 }); return [V(X, 2.4, 12.5), V(X, 1.8, 0), 24]; });
  q('drag_rouba', () => { const d = O.dragao('coral', X, 0, 128, 'esperto', { bracos: [[1.6, 0, -0.1], [1.6, 0, -0.1]], pernas: [0.6, -0.6], cab: [0, 0.7, 0], asas: 0.5, rabo: 0.12 }); O.ovo('azul', X + 1.35, 1.45, 0.98, 0.5, 'ovo', [0, 0, -0.2]); return dc(14); });
  q('drag_tenis', () => { O.dragao('coral', X, 0, 180, 'ri', { bracos: [[2.9, 0, 0.35], [2.9, 0, 0.35]], asas: 0.6, chapeu: false }); O.item('tenis', [X, 3.72, 0.1], [0.05, 0.75, 0.08], 1.1); return dc(14.5); });
  q('drag_cores', () => { ['azul', 'verde', 'roxo', 'coral', 'rosa', 'amarelo', 'gelo', 'sombra'].forEach((c, k) => O.dragao(c, X - 11.2 + k * 3.2, 0, 180 + (3.5 - k) * 3, ['ri', 'feliz', 'fofo', 'brilho', 'esperto', 'ri', 'susto', 'esperto'][k], { rabo: 0.3, asas: 0.0, s: 0.92 })); return [V(X, 4.6, 43), V(X, 2, 0), 21]; });
  // Budugão
  for (const [n, a] of G4) q('pai_' + n, () => { O.pai(X, 0, a, 'empe', 'feliz'); return corpo(7.7, 24); });
  const rp = (n, r) => q('pai_r_' + n, () => { O.pai(X, 0, 172, 'empe', r); return [V(X, 6.1, 10.6), V(X, 5.75, 0), 22]; });
  rp('feliz', 'feliz'); rp('esperto', 'esperto'); rp('rindo', 'rindo'); rp('susto', { m: 18 }); rp('desconfiado', { m: 140 }); rp('grito', { m: 28 });
  q('pai_chega', () => { O.pai(X, 0, 172, {}, 'determinado', { RightShoulder: [12, 0, 34], LeftShoulder: [12, 0, -34], RightHip: [0, 0, 12], LeftHip: [0, 0, -12] }); return corpo(7.7, 24); });
  q('pai_olha', () => { O.pai(X, 0, 158, {}, { m: 140 }, { RightShoulder: [-28, 0, 10], LeftShoulder: [-28, 0, -10], Waist: [-20, 0, 0], Neck: [10, 10, 12] }); return corpo(7.7, 24); });
  q('pai_carteira', () => { const a = O.pai(X, 0, 172, {}, 'esperto', { RightShoulder: [52, 0, -14], LeftShoulder: [52, 0, 14], Neck: [-6, -6, -4] }); O.item('carteira', [X + 0.25, 3.0, 2.75], [-0.3, 0.1, 0], 0.95); return corpo(7.7, 24); });
  for (const [n, s, y = 0.2] of [['plaquinha', 0.95, 0.8], ['potinho', 0.95, 0.15], ['carteira', 0.95, 0.75], ['tenis', 1.15, 0.15], ['telha', 0.8, 0.3], ['cadeado', 1, 0.0]]) q('item_' + n, () => { O.item(n, [X, y, 0], [0.12, n === 'tenis' ? 2.2 : -0.35, 0], s); return [V(X, 1.9, 10), V(X, 0.95, 0), 20]; });
}
