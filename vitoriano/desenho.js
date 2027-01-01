// desenho.js: tudo o que é pintado em tela 2D (rostos, bordados, coletes)
import { tela, clamp, lerp, TAU } from './base.js';
const PX = 5120; // pixels por metro no rosto (tela 1024 = 0,20 m)
// ---- rosto. E: { iris:[escuro, meio, claro], pele, rubor, cil, sob, olhoW, olhoH, y, x }  expr: { ab, olhar:[x,y], sob:[altura, giro], boca, }
export function pintaRosto(g, L, A, E, X = {}) {
  const y0 = (m) => A - m * PX, cx = L / 2; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = E.pele; g.fillRect(0, 0, L, A);
  // sombra do cabelo na testa e sob o queixo
  let q = g.createLinearGradient(0, y0(.175), 0, y0(.128)); q.addColorStop(0, E.peleS); q.addColorStop(.75, E.peleS); q.addColorStop(1, E.pele + '00'); g.fillStyle = q; if (!E.semTesta) g.fillRect(0, 0, L, y0(.128)); g.globalAlpha = 1;
  for (const s of [-1, 1]) { const x = cx + s * .055 * PX, y = y0(.068); q = g.createRadialGradient(x, y, 4, x, y, 100); q.addColorStop(0, E.rubor); q.addColorStop(1, E.rubor.slice(0, 7) + '00'); g.fillStyle = q; g.save(); g.translate(x, y); g.scale(1, .6); g.translate(-x, -y); g.fillRect(x - 120, y - 120, 240, 240); g.restore(); }
  const W = E.olhoW * PX, H = E.olhoH * PX, ab = X.ab ?? 1, [ox, oy] = X.olhar || [0, 0], ap = X.aperta ?? 0;
  for (const s of [-1, 1]) {
    g.save(); g.translate(cx + s * E.x * PX, y0(E.y)); g.scale(s, 1);
    const top = -H * .5 * ab - (ab < .15 ? -H * .18 : 0), bot = H * .5 - ap * H * .16, xi = -W * .5, xo = W * .5, yi = H * .16, yo = -H * .04 + E.caido * H;
    const forma = () => { g.beginPath(); g.moveTo(xi, yi); g.bezierCurveTo(xi + W * .10, lerp(yi, top * 1.18, ab), W * .18, top * 1.30, xo, yo); g.bezierCurveTo(xo - W * .02, H * .30, W * .22, bot * 1.05, -W * .02, bot); g.bezierCurveTo(-W * .25, bot, xi + W * .08, H * .34, xi, yi); g.closePath(); };
    if (ab > .12) {
      g.save(); forma(); g.fillStyle = '#fdf9f6'; g.fill(); g.clip();
      const ix = ox * s * W * .16 - W * .01, iy = oy * H * .12 + H * .02, rx = W * E.irisR, ry = H * .50; q = g.createLinearGradient(0, iy - ry, 0, iy + ry); q.addColorStop(0, E.iris[0]); q.addColorStop(.45, E.iris[1]); q.addColorStop(1, E.iris[2]);
      g.fillStyle = E.iris[0]; g.beginPath(); g.ellipse(ix, iy, rx, ry, 0, 0, TAU); g.fill(); g.fillStyle = q; g.beginPath(); g.ellipse(ix, iy, rx * .90, ry * .92, 0, 0, TAU); g.fill();
      g.save(); g.beginPath(); g.ellipse(ix, iy, rx * .9, ry * .92, 0, 0, TAU); g.clip(); g.fillStyle = E.iris[3]; g.globalAlpha = .85; g.beginPath(); g.ellipse(ix, iy + ry * .92, rx * .72, ry * .52, 0, 0, TAU); g.fill(); g.globalAlpha = .5; g.strokeStyle = E.iris[3]; g.lineWidth = 3; for (let k = 0; k < 15; k++) { const a = .25 + k / 14 * 2.65; g.beginPath(); g.moveTo(ix + Math.cos(a) * rx * .45, iy + Math.sin(a) * ry * .45); g.lineTo(ix + Math.cos(a) * rx * .82, iy + Math.sin(a) * ry * .82); g.stroke(); } g.restore();
      g.fillStyle = E.iris[4]; g.beginPath(); g.ellipse(ix, iy - ry * .02, rx * .36, ry * .40, 0, 0, TAU); g.fill();
      q = g.createLinearGradient(0, top * 1.2, 0, top * 1.2 + H * .42); q.addColorStop(0, '#6a4a70cc'); q.addColorStop(.5, '#7a5a8870'); q.addColorStop(1, '#7a5a8800'); g.fillStyle = q; g.fillRect(-W, top * 1.3, W * 2, H * .5);
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(ix - s * rx * .38, iy - ry * .42, rx * .27, ry * .20, -.3 * s, 0, TAU); g.fill(); g.globalAlpha = .9; g.beginPath(); g.ellipse(ix + s * rx * .42, iy + ry * .42, rx * .12, ry * .10, 0, 0, TAU); g.fill(); g.restore();
    }
    // cílio de cima: traço grosso que afina e sai para fora
    g.fillStyle = E.cil; const e = E.cilW * H, T = (k) => ab > .12 ? k : k; g.beginPath(); g.moveTo(xi - W * .02, yi + e * .2); g.bezierCurveTo(xi + W * .10, lerp(yi, top * 1.18, ab) - e * .5, W * .18, top * 1.30 - e * .95, xo + W * .10, yo - e * .55 - E.asa * H); g.bezierCurveTo(xo + W * .07, yo - e * .1, xo + W * .03, yo + e * .5, xo - W * .015, yo + H * .11); g.bezierCurveTo(xo - W * .01, yo + e * .1, W * .17, top * 1.30 + e * .45, xi + W * .13, lerp(yi, top * 1.15, ab * .8) + e * .35); g.closePath(); g.fill();
    if (E.cilios) { for (const [a, b] of [[.40, .10], [.27, .06]]) { g.beginPath(); g.moveTo(W * a, top * (1.02 - a * .9)); g.quadraticCurveTo(W * (a + .10), top * (1.06 - a * .7), W * (a + .20), top * (1.22 - a * .55) - b * H * .3); g.quadraticCurveTo(W * (a + .14), top * (.9 - a * .7), W * (a + .08), top * (.72 - a * .75)); g.fill(); } }
    g.strokeStyle = E.cil + 'b0'; g.lineCap = 'round'; g.lineWidth = 4; if (ab > .12) { g.beginPath(); g.moveTo(xo - W * .06, H * .22); g.quadraticCurveTo(W * .28, bot * 1.0, W * .05, bot * 1.03); g.stroke(); g.strokeStyle = E.dobra; g.lineWidth = 5; g.beginPath(); g.moveTo(xi + W * .16, top * .95 - e); g.quadraticCurveTo(W * .1, top * 1.42 - e, xo - W * .04, yo + top * .55 - e * .4); g.stroke(); }
    // sobrancelha
    const [sh, sg] = X.sob || [0, 0]; g.save(); g.translate(0, -H * .5 - E.sobA * PX - sh * 30); g.rotate(-sg); g.fillStyle = E.sob; g.beginPath(); g.moveTo(-W * .44, E.sobW * .5 + 8); g.quadraticCurveTo(-W * .05, -E.sobW * 1.4, W * .58, -E.sobW * .1 + 4); g.quadraticCurveTo(-W * .02, -E.sobW * .1, -W * .42, E.sobW * 1.5 + 8); g.closePath(); g.fill(); g.restore(); g.restore();
  }
  // nariz: um risquinho de sombra
  g.fillStyle = E.nariz; g.beginPath(); g.ellipse(cx + 8, y0(.0605), 13, 5, .15, 0, TAU); g.fill();
  // boca
  const by = y0(E.bocaY), b = X.boca || 'neutra'; g.lineCap = 'round'; g.strokeStyle = E.boca; g.lineWidth = 6;
  if (b === 'neutra') { g.beginPath(); g.moveTo(cx - 34, by); g.quadraticCurveTo(cx, by + 5, cx + 34, by - 1); g.stroke(); }
  if (b === 'sorriso') { g.beginPath(); g.moveTo(cx - 42, by - 6); g.quadraticCurveTo(cx - 4, by + 15, cx + 46, by - 14); g.stroke(); }
  if (b === 'cerrada') { g.fillStyle = '#fffaf5'; g.beginPath(); g.moveTo(cx - 50, by - 4); g.quadraticCurveTo(cx, by - 16, cx + 50, by - 8); g.quadraticCurveTo(cx + 34, by + 22, cx, by + 22); g.quadraticCurveTo(cx - 36, by + 20, cx - 50, by - 4); g.fill(); g.lineWidth = 5; g.stroke(); g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx - 44, by + 4); g.lineTo(cx + 44, by + 2); g.stroke(); }
  if (b === 'fala') { g.fillStyle = '#7a2230'; g.beginPath(); g.ellipse(cx, by + 6, 30, 17, 0, 0, TAU); g.fill(); g.fillStyle = '#fffaf5'; g.fillRect(cx - 20, by - 9, 40, 8); g.lineWidth = 4; g.beginPath(); g.ellipse(cx, by + 6, 30, 17, 0, 0, TAU); g.stroke(); }
  if (b === 'grito') { g.fillStyle = '#7a2230'; g.beginPath(); g.moveTo(cx - 46, by - 16); g.quadraticCurveTo(cx, by - 28, cx + 46, by - 16); g.quadraticCurveTo(cx + 40, by + 46, cx, by + 48); g.quadraticCurveTo(cx - 40, by + 46, cx - 46, by - 16); g.fill(); g.save(); g.clip(); g.fillStyle = '#fffaf5'; g.fillRect(cx - 60, by - 30, 120, 18); g.fillStyle = '#e0707a'; g.beginPath(); g.ellipse(cx, by + 42, 32, 20, 0, 0, TAU); g.fill(); g.restore(); g.lineWidth = 4; g.stroke(); }
  q = g.createLinearGradient(0, by + 20, 0, by + 34); g.fillStyle = E.peleS + '90'; g.beginPath(); g.ellipse(cx, by + 30, 22, 4, 0, 0, TAU); g.fill();
}
export const rostoTela = (E, X) => tela(1024, 1224, (g, l, a) => pintaRosto(g, l, a, E, X));
// ---- arabesco: caule com caracóis e folhas (bordado)
export function caracol(g, x, y, r, a0, s = 1, voltas = 1.35, w = 6) { g.beginPath(); const n = 40; for (let i = 0; i <= n; i++) { const t = i / n, R = r * (1 - t * .86), a = a0 + s * t * voltas * TAU; const px = x + Math.cos(a) * R, py = y + Math.sin(a) * R; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.lineWidth = w; g.stroke(); g.beginPath(); g.arc(x + Math.cos(a0 + s * voltas * TAU) * r * .1, y + Math.sin(a0 + s * voltas * TAU) * r * .1, w * 1.0, 0, TAU); g.fill(); }
export function folha(g, x, y, l, a, w = .32) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .45, -l * w, l, 0); g.quadraticCurveTo(l * .45, l * w, 0, 0); g.fill(); g.restore(); }
export function ramo(g, k = 1) { // desenho base 200 de largura x 260 de altura, centro embaixo
  g.lineCap = 'round'; caracol(g, 46 * k, -60 * k, 40 * k, Math.PI, 1, 1.3, 7 * k); caracol(g, -46 * k, -60 * k, 40 * k, 0, -1, 1.3, 7 * k); caracol(g, 28 * k, -140 * k, 27 * k, Math.PI, 1, 1.2, 5.5 * k); caracol(g, -28 * k, -140 * k, 27 * k, 0, -1, 1.2, 5.5 * k);
  folha(g, 0, -20 * k, 60 * k, -Math.PI / 2, .22); folha(g, 0, -150 * k, 78 * k, -Math.PI / 2, .2); for (const s of [-1, 1]) { folha(g, s * 12 * k, -28 * k, 66 * k, s > 0 ? -.35 : Math.PI + .35, .22); folha(g, s * 10 * k, -178 * k, 42 * k, s > 0 ? -.8 : Math.PI + .8, .24); } g.beginPath(); g.arc(0, -98 * k, 7 * k, 0, TAU); g.fill();
}
// barra bordada (repetida em volta): faixa de ouro + ramos. ocupa a parte de baixo da tela
export function barra(g, L, A, o) { // o: base, faixa, ouro, ouroS, n, alt
  g.fillStyle = o.base; g.fillRect(0, 0, L, A); if (o.grad) { const q = g.createLinearGradient(0, A * .15, 0, A); q.addColorStop(0, o.base); q.addColorStop(1, o.grad); g.fillStyle = q; g.fillRect(0, 0, L, A); }
  if (o.listra) { g.fillStyle = o.listra; for (let i = 0; i < o.nl; i++) g.fillRect((i + .5) * L / o.nl - 2, 0, 4, A); }
  const h = o.alt * A; if (o.faixa) { g.fillStyle = o.faixa; g.fillRect(0, A - h, L, h); }
  for (const [dx, dy, c] of [[3, 4, o.ouroS], [0, 0, o.ouro]]) { g.strokeStyle = g.fillStyle = c; const n = o.n, k = (L / n) / 200 * .92; for (let i = 0; i < n; i++) { g.save(); g.translate((i + .5) * L / n + dx, A - h * .16 + dy); ramo(g, k * (o.k || 1)); g.restore(); folha(g, i * L / n + dx, A - h * .2 + dy, h * .45 * (o.k || 1), -Math.PI / 2, .16); } }
  g.fillStyle = o.ouroS; g.fillRect(0, A - h * .15, L, h * .15); g.fillStyle = o.ouro; g.fillRect(0, A - h * .15, L, h * .09); if (o.faixa) { g.fillStyle = o.ouro; g.fillRect(0, A - h, L, h * .05); }
}
