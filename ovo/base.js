// Base do Budu: casa de blocos com 3 portas (cadeado em cada), telhado que some e o quarto escuro por dentro
import { novoToon } from '/motor/tinta.js';
import { LUZ } from '/motor/mundo.js';
LUZ.quartobreu = [21, 40, 0.35, [40, 46, 96], [52, 62, 130], 0, [8, 12, 34], [16, 20, 48], 28];
export function criaBase(C, O) {
  const { THREE } = C, { W } = O.K, { malha, bloco } = W, cena = C.fx.cena, B = {}, G = B.g = new THREE.Group(); cena.add(G); G.position.set(-24, 0, 55); const M = (g, m, p, pos, rot = [0, 0, 0]) => malha(g, m, p, pos, rot);
  const pa = novoToon('#f7e3b4'), az = novoToon('#2f6df0'), am = novoToon('#ffd21f'), mad = novoToon('#a3602f'), esc = novoToon('#1c1a2a'), te = novoToon('#e2523a'), ouro = novoToon('#f2b53a');
  const L = 22, P = 13, H = 9; M(bloco(L + 1.4, 0.6, P + 1.4, 0.2), az, G, [0, 0.3, 0]); M(bloco(0.9, H, P, 0.15), pa, G, [-L / 2, H / 2 + 0.4, 0]); M(bloco(0.9, H, P, 0.15), pa, G, [L / 2, H / 2 + 0.4, 0]); M(bloco(L, H, 0.9, 0.15), pa, G, [0, H / 2 + 0.4, -P / 2]); M(bloco(L, 2, 0.95, 0.15), pa, G, [0, H - 0.6, P / 2]); for (const x of [-10.3, -3.5, 3.5, 10.3]) M(bloco(2.4, H, 0.95, 0.15), pa, G, [x, H / 2 + 0.4, P / 2]); M(bloco(L + 1.2, 0.7, 1.5, 0.2), az, G, [0, H + 0.6, P / 2]);
  B.portas = [-6.9, 0, 6.9].map(x => { const g = new THREE.Group(); g.position.set(x - 2.2, 0.6, P / 2); G.add(g); M(bloco(4.4, 6.9, 0.5, 0.15), mad, g, [2.2, 3.45, 0]); for (const y of [1.6, 4.9]) M(bloco(4, 0.55, 0.65, 0.1), ouro, g, [2.2, y, 0]); const c = new THREE.Group(); c.position.set(2.2, 2.3, 0.6); c.scale.setScalar(1.25); g.add(c); M(bloco(1.5, 1.3, 0.6, 0.2, 4), ouro, c, [0, 0.65, 0]); M(new THREE.TorusGeometry(0.46, 0.13, 10, 22, Math.PI), novoToon('#c9d3e4'), c, [0, 1.3, 0]); M(bloco(0.2, 0.5, 0.1, 0.04), esc, c, [0, 0.65, 0.31]); g.userData.cad = c; return g; });
  const tl = B.telhado = new THREE.Group(); G.add(tl); for (const l of [-1, 1]) for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) M(bloco(2.72, 0.45, 2.3, 0.14), te, tl, [-L / 2 - 0.3 + i * 2.83, H + 1.1 + (4 - j) * 0.95, l * (0.9 + j * 1.6)], [l * 0.55, 0, 0]); M(bloco(L + 3, 0.8, 1.2, 0.3), az, tl, [0, H + 5.6, 0]); for (const l of [-1, 1]) for (let i = 0; i < 4; i++) M(bloco(0.8, 1.15, 11 - i * 2.9, 0.1), pa, tl, [l * L / 2, H + 1 + i * 1.1, 0]);
  B.porta = (a, cad = true) => B.portas.forEach((p, i) => { p.rotation.y = -(a[i] ?? 0); p.userData.cad.visible = cad && !(a[i] > 0.02); });
  // quarto por dentro (x = 620)
  const Q = B.quarto = new THREE.Group(); Q.position.set(620, 0, 0); cena.add(Q); const pr = novoToon('#6a78b8'), ch = novoToon('#7d4a2c'); for (let i = 0; i < 12; i++) M(bloco(2.6, 0.5, 26, 0.06), ch, Q, [-15 + i * 2.65, -0.25, 2]); M(bloco(32, 16, 0.6, 0.1), pr, Q, [0, 8, -9]); for (const l of [-1, 1]) M(bloco(0.6, 16, 24, 0.1), pr, Q, [l * 15.5, 8, 2]); M(bloco(32, 0.6, 24, 0.1), pr, Q, [0, 16, 2]);
  { const p = new THREE.Group(); p.position.set(0, 0, -8.5); Q.add(p); M(bloco(6, 9, 0.5, 0.15), mad, p, [0, 4.5, 0]); for (const y of [2, 6.6]) M(bloco(5.6, 0.7, 0.7, 0.1), ouro, p, [0, y, 0]); for (const y of [3.3, 5.2]) M(bloco(7.4, 0.8, 0.8, 0.15), novoToon('#8d97ad'), p, [0, y, 0.3]); } B.luz = new THREE.PointLight('#ffd9a0', 0, 40, 1.1); B.luz.position.set(625, 11, 6); cena.add(B.luz);
  B.inicio = () => { G.visible = true; Q.visible = false; B.telhado.visible = true; B.luz.intensity = 0; B.porta([0, 0, 0], false); };
  B.dentro = (claro) => { G.visible = false; Q.visible = true; C.luz('quartobreu'); B.luz.intensity = claro; };
  return B;
}
