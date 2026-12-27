// edit.js: câmera de edit, que "dança" na batida. O boneco quase não se mexe: quem dança é a lente.
// Medido num short de referência (117 bpm): corte ou pulso a cada MEIA batida; depois do corte o quadro chega de 15 a 35% fora do lugar e assenta em 4 quadros;
// no pulso a imagem cresce de 12 a 24% em UM quadro e volta em 5 ou 6; entre uma batida e outra a câmera fica parada.
// Uso:  const ED = criaEdit(C, { t0: 2.1333, bpm: 112.5 });
//       ED.plano(0, 1, (u, T, b) => { ...cena...; return { pos, alvo, fov }; }, { entra: 'soco', giro: 3, pulsa: [0.5], forca: 0.2, tinta: true });
//   1º e 2º números = batida em que começa e quanto dura (use múltiplos de 0.5)   ·   entra: 'soco' (chega de longe para perto), 'recua' (de perto para longe), 'seco'
//   giro = graus que a imagem chega torta   ·   pulsa = batidas do pulso, contadas do começo do plano   ·   tinta = 3 quadros em preto e branco no impacto (no máximo 1 a cada 4 batidas)
const G = Math.PI / 180;
export const zoomFov = (fov, z) => 2 * Math.atan(Math.tan(fov * G / 2) / z) / G;
export function criaEdit(C, { t0 = 0, bpm = 112.5 } = {}) {
  const q = 60 / bpm, S = { q, t0, em: (b) => t0 + b * q, batida: (T) => (T - t0) / q };
  S.plano = (b0, dur, fn, { entra = 'soco', giro = 0, pulsa = [], forca = 0.18, chega = 0.34, tinta = false, foco = null } = {}) => C.plano(t0 + b0 * q, (u, T) => {
    const r = fn(u, T, (T - t0) / q - b0), dt = Math.max(0, T - t0 - b0 * q), e = Math.exp(-dt / 0.042), z0 = entra === 'soco' ? 1 / (1 + chega) : entra === 'recua' ? 1 + chega : 1;
    let z = 1 + (z0 - 1) * e, k = entra === 'seco' ? 0 : e; pulsa.forEach((p, i) => { const d = T - t0 - (b0 + p) * q; if (d > -0.004) { const w = Math.exp(-Math.max(0, d) / 0.068); z *= 1 + forca * w; k = Math.max(k, w * 0.45); } });
    const centro = foco || r.alvo; if (C.cinema) C.cinema({ ...(k > 0.06 ? { corre: [centro, Math.min(0.9, k * 0.9)] } : {}), ...(tinta && dt < 0.095 ? { tinta: [centro, 1] } : {}) });
    return { livre: true, tripe: true, ...r, fov: zoomFov(r.fov || 40, z), roll: (r.roll || 0) + giro * G * e };
  }, { livre: true });
  return S;
}
