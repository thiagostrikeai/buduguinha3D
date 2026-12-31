// floresta.js: mata da corrida e da emboscada, em volta da origem. Só aparece quando floresta(T) é chamado no quadro. Corredor livre: |x| < 2.3
import * as THREE from 'three'; import { V, TAU, lerp, clamp, ss, mist, sorte, sup, tubo, bola, anime, Corpo } from './base.js';
import { Z } from './sb.js'; import { chao } from './cenario.js'; import { antes } from './luta.js';
const G = new THREE.Group(); Z.cena.add(G); G.visible = false; antes.push(() => { G.visible = false; });
{ const C = new Corpo({ idx: { x: 0 } }), r = sorte(77), poe = (g, c, m = 'cor', o = {}) => C.poe(g, m, c, 'x', o);
  for (let i = 0; i < 64; i++) { const s = i % 2 ? 1 : -1, z = lerp(7, -20, i / 64) + (r() - .5), d = 2.7 + (r() ** 1.3) * 7.5, x = s * d, y = chao(x, z), h = 6 + r() * 4, R = .17 + r() * .16, tx = (r() - .5) * .8;
    poe(tubo([V(x, y - .5, z), V(x + tx * .3, y + h * .3, z), V(x + tx, y + h * .75, z)], (t) => R * (1.5 - t * .9 + .7 * Math.exp(-t * 14)), 9, 12), (p) => mist('#4a3020', '#8a5c38', .5 + .5 * Math.sin(p.y * 6 + p.x * 9)));
    for (let k = 0; k < 3; k++) { const a = r() * TAU; poe(tubo([V(x + tx * .5, y + h * (.42 + k * .1), z), V(x + tx * .5 + Math.cos(a) * 1.1, y + h * (.55 + k * .1), z + Math.sin(a) * 1.1)], (t) => .07 * (1 - t * .6), 6, 5), '#5c3c26'); }
    const c = mist('#1c5a34', '#4c9a3c', r()); for (let k = 0; k < 5; k++) { const a = k * 1.9 + r(), q = k ? 1.0 : 0; poe(bola(V(x + tx + Math.cos(a) * q, y + h * (.72 + .08 * k) , z + Math.sin(a) * q), V(1.5 - k * .12, 1.05, 1.5 - k * .12), 11, 8), (p) => mist(c, '#b4e060', ss(.62, 1.15, (p.y - y) / h) * .7)); } }
  for (let i = 0; i < 60; i++) { const s = i % 2 ? 1 : -1, z = lerp(6, -14, i / 60), x = s * (2.35 + r() * 1.7), y = chao(x, z), k = .42 + r() * .38, c = mist('#1a5030', '#3c8a38', r()); for (let j = 0; j < 4; j++) { const a = j * 1.7; poe(bola(V(x + Math.cos(a) * k * .6, y + k * (.45 + .2 * (j % 2)), z + Math.sin(a) * k * .6), V(k * .72, k * .62, k * .72), 9, 7), (p) => mist(c, '#90cc50', ss(.3, 1.3, (p.y - y) / k) * .6)); } }
  for (let i = 0; i < 90; i++) { const s = i % 2 ? 1 : -1, z = lerp(6, -14, r()), x = s * (1.3 + r() * 2.2), y = chao(x, z); for (let j = 0; j < 5; j++) { const a = j / 5 * TAU + r(), L = .32 + r() * .22; poe(sup((u, v) => { const w = (u - .5) * .09 * Math.sin(v * 2.9 + .15), d = L * v; return V(x + Math.cos(a) * d - Math.sin(a) * w, y + L * Math.sin(v * 2.0) * .9, z + Math.sin(a) * d + Math.cos(a) * w); }, 2, 6), mist('#2a7a34', '#8ad048', r()), 'cor', { traco: 0 }); } }
  C.monta({ cor: { m: anime('pano', { a: .05, b: .3 }) } }, G, null); }
// recua: empurra a mata para trás e abre uma clareira (cenas com o dragão)
export const floresta = (recua = 0) => { G.visible = true; G.position.z = -recua; };
