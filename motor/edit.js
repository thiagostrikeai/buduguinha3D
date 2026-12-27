// edit.js: câmera de edit, que "dança" na batida. O boneco quase não se mexe: quem dança é a lente.
// Medido num short de referência (117 bpm): corte ou pulso a cada MEIA batida; depois do corte o quadro chega de 15 a 35% fora do lugar e assenta em 4 quadros;
// no pulso a imagem cresce de 12 a 24% em UM quadro e volta em 5 ou 6; entre uma batida e outra a câmera fica parada.
// Uso:  const ED = criaEdit(C, { t0: 2.1333, bpm: 112.5 });
//       ED.plano(0, 1, (u, T, b) => { ...cena...; return { pos, alvo, fov }; }, { entra: 'soco', giro: 3, pulsa: [0.5], forca: 0.2, tinta: true });
//   1º e 2º números = batida em que começa e quanto dura (use múltiplos de 0.5)   ·   entra: 'soco' (chega de longe para perto), 'recua' (de perto para longe), 'seco'
//   dança = graus que a imagem tomba a cada pulso, alternando o lado   ·   riscos = linhas de velocidade na entrada   ·   olhos = ator do herói, para acender o olho com rastro de luz
//   giro = graus que a imagem chega torta   ·   pulsa = batidas do pulso, contadas do começo do plano   ·   tinta = 3 quadros em preto e branco no impacto (no máximo 1 a cada 4 batidas)
const G = Math.PI / 180;
export const zoomFov = (fov, z) => 2 * Math.atan(Math.tan(fov * G / 2) / z) / G;
const hz = (n) => { const q = Math.sin(n * 127.1 + 3.7) * 43758.5453; return q - Math.floor(q); };
// olho aceso: brilho, risco fino na horizontal e rastro que sobe para fora. olhos = função que devolve [ponto do olho D, ponto do olho E] em V
function brilhoOlhos(C, olhos, T, f) { C.hud((g, w, h, UI, cam) => { const P = olhos(); if (!P) return; const p = P.map((v) => { const q = v.clone().project(cam); return [(q.x + 1) / 2 * w, (1 - q.y) / 2 * h]; }).sort((a, b) => a[0] - b[0]), d = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), ang = Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]); if (d < 10) return; g.globalCompositeOperation = 'lighter'; const v = f * (0.85 + 0.15 * Math.sin(T * 31));
  p.forEach(([x, y], i) => { const l = i ? 1 : -1; g.save(); g.translate(x, y); g.rotate(ang); let q = g.createRadialGradient(0, 0, 0, 0, 0, d * 0.62); q.addColorStop(0, `rgba(255,190,60,${0.42 * v})`); q.addColorStop(1, 'rgba(255,140,20,0)'); g.fillStyle = q; g.fillRect(-d, -d, d * 2, d * 2);
    q = g.createLinearGradient(-d * 1.5, 0, d * 1.5, 0); q.addColorStop(0, 'rgba(255,190,80,0)'); q.addColorStop(0.5, `rgba(255,232,170,${0.75 * v})`); q.addColorStop(1, 'rgba(255,190,80,0)'); g.fillStyle = q; g.fillRect(-d * 1.5, -d * 0.012, d * 3, d * 0.024);
    const o = Math.sin(T * 13 + i) * 0.05; q = g.createLinearGradient(l * d * 0.2, 0, l * d * 0.62, -d * 0.78); q.addColorStop(0, `rgba(255,214,110,${0.85 * v})`); q.addColorStop(1, 'rgba(255,150,30,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(l * d * 0.20, d * 0.06); g.quadraticCurveTo(l * d * (0.46 + o), -d * 0.10, l * d * (0.58 + o), -d * 0.80); g.quadraticCurveTo(l * d * (0.36 + o), -d * 0.22, l * d * 0.14, -d * 0.07); g.fill(); g.restore(); }); }); }
export function criaEdit(C, { t0 = 0, bpm = 112.5 } = {}) {
  const q = 60 / bpm, S = { q, t0, em: (b) => t0 + b * q, batida: (T) => (T - t0) / q };
  S.plano = (b0, dur, fn, { entra = 'soco', giro = 0, pulsa = [], forca = 0.18, chega = 0.34, tinta = false, foco = null, danca = 0, riscos = true, olhos = null } = {}) => C.plano(t0 + b0 * q, (u, T) => {
    const r = fn(u, T, (T - t0) / q - b0), dt = Math.max(0, T - t0 - b0 * q), e = Math.exp(-dt / 0.042), z0 = entra === 'soco' ? 1 / (1 + chega) : entra === 'recua' ? 1 + chega : 1;
    let tomba = 0, z = 1 + (z0 - 1) * e, k = entra === 'seco' ? 0 : e; pulsa.forEach((p, i) => { const d = T - t0 - (b0 + p) * q; if (d > -0.004) { const w = Math.exp(-Math.max(0, d) / 0.068); z *= 1 + forca * w; tomba += danca * (i % 2 ? -1 : 1) * w; k = Math.max(k, w * 0.45); } });
    const centro = foco || r.alvo; if (C.cinema) C.cinema({ ...(k > 0.06 ? { corre: [centro, Math.min(0.9, k * 0.9)] } : {}), ...(tinta && dt < 0.095 ? { tinta: [centro, 1] } : {}) });
    if (riscos && k > 0.1 && !(tinta && dt < 0.095) && C.hud) C.hud((g, w, h) => { const n = 34, s0 = Math.floor(T * 30); g.fillStyle = `rgba(255,244,220,${Math.min(0.5, k * 0.55)})`; for (let i = 0; i < n; i++) { const a = (i + hz(i + s0) * 0.9) / n * 6.283, r0 = (0.50 + hz(i * 3 + s0) * 0.22) * h, r1 = h * 0.85, l = 0.0035 + hz(i * 7 + s0) * 0.006, cx = w / 2, cy = h / 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a - l) * r1, cy + Math.sin(a - l) * r1); g.lineTo(cx + Math.cos(a + l) * r1, cy + Math.sin(a + l) * r1); g.fill(); } });
    if (olhos && C.hud) brilhoOlhos(C, olhos, T, tinta && dt < 0.095 ? 0.6 : 1);
    return { livre: true, tripe: true, ...r, fov: zoomFov(r.fov || 40, z), roll: (r.roll || 0) + (giro * e + tomba) * G };
  }, { livre: true });
  return S;
}
