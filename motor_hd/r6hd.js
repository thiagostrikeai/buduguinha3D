// r6hd.js: boneco R6 "HD" no padrão de qualidade dos shorts RoStoriez / "Your hair is your power".
// O que muda em relação ao r6.js:
//  - blocos com quinas arredondadas (normais suaves, sombra de contato nas bordas)
//  - cabeça maior e mais alta (cápsula de quinas bem redondas), pele com leve verniz (clearcoat)
//  - rostos DESENHADOS em código (olho preto com 2 brilhos, sobrancelha grossa, boca expressiva, gota de suor)
//  - tecido com dobras (normal map procedural), cinto preto com fivela prata, tênis branco com sola cinza
// Uso:  const R = await criaR6HD(C);  R.ator('Budu', pes, 'empe', 'feliz', extra, { doador: 'Buduguinha', camisa: 'budu' })
//       opções extras: careca: true, olhar: [x, y] (-1..1), piscar: false, cinto: false, tenis: false

const TPL = { W: 585, H: 559,
  torso: { f: [231, 74, 128, 128], b: [427, 74, 128, 128], r: [361, 74, 64, 128], l: [165, 74, 64, 128], u: [231, 8, 128, 64], d: [231, 204, 128, 64] },
  bDir: { f: [217, 355, 64, 128], b: [85, 355, 64, 128], r: [19, 355, 64, 128], l: [151, 355, 64, 128], u: [217, 289, 64, 64], d: [217, 485, 64, 64] },
  bEsq: { f: [308, 355, 64, 128], b: [440, 355, 64, 128], r: [374, 355, 64, 128], l: [506, 355, 64, 128], u: [308, 289, 64, 64], d: [308, 485, 64, 64] },
};
export const PELE_HD = '#efc6a0';
// cabeça: raio e meia-altura (o R6 clássico é 0.6 x 0.6; aqui mais alta e mais larga, como na referência)
const CR = 0.63, CH = 0.73, CQ = 0.37;
// rostos de meme do pack ALTIWYRE (padrão do Buduguinha): a 1ª é a principal, as outras são variantes vizinhas
export const ROSTO_MEME = {
  feliz: [2, 47, 48, 117, 127], falando: [11, 1, 20, 102, 113], chora: [77, 22, 21, 66], rindo: [59, 58, 95, 34, 10],
  neutro: [1, 14, 23, 91, 38], susto: [18, 19, 52, 74, 26], nervoso: [13, 15, 16, 20, 136], triste: [75, 115, 41, 108, 67],
  bravo: [62, 61, 92, 133, 134], gritando: [28, 27, 29, 104, 87], esperto: [81, 95, 82, 128, 129],
  orgulhoso: [103, 70, 86, 128], desconfiado: [140, 7, 30, 83, 93], maligno: [12, 5, 95, 130], curioso: [20, 91, 25, 100],
  tedio: [83, 8, 17, 6, 93], dormindo: [56, 106, 38, 51],
};
export const EXPRESSOES = ['neutro', 'feliz', 'rindo', 'falando', 'bravo', 'susto', 'piscando', 'esperto', 'triste', 'nervoso', 'chora', 'dormindo', 'gritando', 'determinado'];

export async function criaR6HD(C) {
  const THREE = C.THREE, cena = C.fx.cena, rad = (g) => g * Math.PI / 180;
  const img = (src) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const texDe = (cv, srgb = true) => { const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

  // ---------- tecido: normal map de dobras suaves ----------
  function normalTecido(semente = 1, forca = 2.2, dobras = 1) {
    const N = 256, H = new Float32Array(N * N), cv = canvas(N, N), g = cv.getContext('2d'), d = g.createImageData(N, N);
    const r = (k) => { const x = Math.sin(k * 127.1 + semente * 311.7) * 43758.5; return x - Math.floor(x); };
    const ondas = []; for (let i = 0; i < 7; i++) ondas.push([r(i) * 6.28, 1 + r(i + 20) * 2, r(i + 40) * 6.28, 0.4 + r(i + 60)]);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let h = 0; const u = x / N * 6.283, v = y / N * 6.283;
      for (const [a, f, ph, amp] of ondas) h += Math.sin((Math.cos(a) * u + Math.sin(a) * v) * Math.round(f) + ph) * amp;
      h = h * 0.12 * dobras + (r(x * 7 + y * 13) - 0.5) * 0.002;   // fio do tecido
      H[y * N + x] = h;
    }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const dx = H[y * N + (x + 1) % N] - H[y * N + (x - 1 + N) % N], dy = H[((y + 1) % N) * N + x] - H[((y - 1 + N) % N) * N + x];
      let nx = -dx * forca * 8, ny = -dy * forca * 8, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
      const i = (y * N + x) * 4; d.data[i] = (nx * 0.5 + 0.5) * 255; d.data[i + 1] = (ny * 0.5 + 0.5) * 255; d.data[i + 2] = (nz * 0.5 + 0.5) * 255; d.data[i + 3] = 255;
    }
    g.putImageData(d, 0, 0); const t = texDe(cv, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  const NT = { camisa: normalTecido(1, 2.4, 1.0), calca: normalTecido(7, 1.6, 0.7) };

  // ---------- camisa do Buduguinha (template oficial; branco vira pele) ----------
  const camisaBudu = await img('/assets/roupas/buduguinha_shirt.jpg');
  const cvC = canvas(TPL.W, TPL.H), gC = cvC.getContext('2d'); gC.drawImage(camisaBudu, 0, 0);
  { const dd = gC.getImageData(0, 0, TPL.W, TPL.H), p = dd.data, pe = new THREE.Color(PELE_HD).convertLinearToSRGB();
    for (let i = 0; i < p.length; i += 4) { const px = (i / 4) % TPL.W, py = Math.floor(i / 4 / TPL.W); if (!(py >= 440 || (py < 74 && px > 225 && px < 365))) continue; if (p[i] > 228 && p[i + 1] > 228 && p[i + 2] > 228) { p[i] = pe.r * 255; p[i + 1] = pe.g * 255; p[i + 2] = pe.b * 255; } }
    gC.putImageData(dd, 0, 0); }
  const matCamisaBudu = new THREE.MeshPhysicalMaterial({ map: texDe(cvC), normalMap: NT.camisa, normalScale: new THREE.Vector2(0.35, 0.35), roughness: 0.8, sheen: 0.6, sheenRoughness: 0.6, sheenColor: new THREE.Color('#fff3b0') });

  // ---------- tecido rico (projeto com "vida": true): trama, costura dupla, dobras pintadas e sombra nas bordas ----------
  function tecidoRico(origem, { fio = 'malha', linha = 'rgba(120,70,0,.55)', bracoAte = 1, cor = null } = {}) {
    const k = 4, cv = canvas(TPL.W * k, TPL.H * k), g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; if (cor) { g.fillStyle = cor; g.fillRect(0, 0, cv.width, cv.height); } else g.drawImage(origem, 0, 0, cv.width, cv.height); g.scale(k, k);
    const h = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
    const trama = canvas(24, 24), t = trama.getContext('2d'); t.lineWidth = 2.4; if (fio === 'malha') for (const y of [0, 12, 24]) { t.strokeStyle = 'rgba(0,0,0,.20)'; t.beginPath(); t.moveTo(0, y); t.lineTo(12, y + 9); t.lineTo(24, y); t.stroke(); t.strokeStyle = 'rgba(255,255,255,.17)'; t.beginPath(); t.moveTo(0, y - 4); t.lineTo(12, y + 5); t.lineTo(24, y - 4); t.stroke(); } else for (let i = -24; i < 48; i += 8) { t.strokeStyle = i % 16 ? 'rgba(0,0,0,.26)' : 'rgba(255,255,255,.15)'; t.beginPath(); t.moveTo(i, 24); t.lineTo(i + 24, 0); t.stroke(); }
    const pt = g.createPattern(trama, 'repeat'); pt.setTransform(new DOMMatrix().scale(1 / k * 0.62));
    const dobra = (x0, y0, cx, cy, x1, y1, e, f) => { for (const [dy, c, w] of [[0, `rgba(50,18,40,${f})`, e], [-e * 0.75, `rgba(255,255,255,${f * 0.8})`, e * 0.55]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x0, y0 + dy - w * 0.35); g.quadraticCurveTo(cx, cy + dy - w * 0.5, x1, y1 + dy); g.quadraticCurveTo(cx, cy + dy + w * 0.6, x0, y0 + dy + w * 0.5); g.fill(); } };   // dobra que começa grossa e some na ponta
    const costura = (x0, y0, x1, y1) => { g.setLineDash([3.2, 2]); g.lineWidth = 0.9; g.strokeStyle = linha; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(x0, y0 - 0.8); g.lineTo(x1, y1 - 0.8); g.stroke(); g.setLineDash([]); };
    let n = 0; for (const [parte, R] of [['torso', TPL.torso], ['b', TPL.bDir], ['b', TPL.bEsq]]) for (const f of ['f', 'b', 'l', 'r']) {
      const [x, y, w, hh] = R[f], H = parte === 'b' ? hh * bracoAte : hh; g.save(); g.beginPath(); g.rect(x, y, w, H); g.clip(); g.fillStyle = pt; g.fillRect(x, y, w, H); n++;
      if (parte === 'torso') { const s = f === 'b' ? -1 : 1; g.filter = `blur(${0.5 * k}px)`; for (const l of [0, 1]) { const X = (q) => x + (l ? w - q : q); dobra(X(0), y + 16, X(w * 0.12), y + 30, X(w * 0.27), y + 33, 3.2, 0.24); dobra(X(0), y + 30, X(w * 0.1), y + 45, X(w * 0.2), y + 50, 2.4, 0.18); dobra(X(2), y + H - 34 + 3 * s, X(w * 0.15), y + H - 26, X(w * 0.33), y + H - 29, 2.8, 0.22); dobra(X(w * 0.08), y + H - 22, X(w * 0.24), y + H - 14, X(w * 0.42), y + H - 20, 2.6, 0.2); } g.filter = 'none'; }
      else { const calca = bracoAte === 1; g.filter = `blur(${0.5 * k}px)`; for (let i = 0; i < 5; i++) { const q = (calca ? [0.1, 0.44, 0.52, 0.6, 0.88] : [0.14, 0.3, 0.55, 0.7, 0.9])[i] * H, d = h(n * 9 + i) > 0.5 ? 1 : -1; dobra(d > 0 ? x : x + w, y + q, x + w / 2, y + q + 7, d > 0 ? x + w * (0.55 + 0.3 * h(n + i)) : x + w * (0.45 - 0.3 * h(n + i)), y + q + 2, 2.2 + 1.6 * h(n * 5 + i), 0.13 + 0.12 * h(n * 3 + i * 7)); } g.filter = 'none'; }
      let gr = g.createLinearGradient(0, y, 0, y + H); gr.addColorStop(0, 'rgba(255,255,255,.10)'); gr.addColorStop(0.18, 'rgba(255,255,255,0)'); gr.addColorStop(0.8, 'rgba(40,10,50,0)'); gr.addColorStop(1, 'rgba(40,10,50,.22)'); g.fillStyle = gr; g.fillRect(x, y, w, H);
      const base = y + H - (parte === 'torso' ? 13 : 0); if (parte === 'b') { costura(x, base - 5, x + w, base - 5); costura(x, base - 8, x + w, base - 8); if (f === 'f' || f === 'b') costura(x + 3, y, x + 3, y + H); } else { costura(x, y + 5, x + w, y + 5); costura(x + 2.5, y, x + 2.5, y + H); costura(x + w - 2.5, y, x + w - 2.5, y + H); costura(x, base - 6, x + w, base - 6); } g.restore(); }
    return cv;
  }
  const bms = {}; let bm; const barraManga = (hex) => { const kk = hex || 'budu'; if (bms[kk]) return bms[kk]; const d = gC.getImageData(TPL.bDir.f[0] + 20, TPL.bDir.f[1] + 60, 24, 8).data; let c = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) c[j] += d[i + j] / (d.length / 4); const cv = canvas(256, 128), g = cv.getContext('2d'); g.fillStyle = hex || `rgb(${c.map(Math.round)})`; g.fillRect(0, 0, 256, 128);
    for (let y = -8; y < 136; y += 9) for (let x = 0; x < 256; x += 16) { g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,.13)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8, y + 6); g.lineTo(x + 16, y); g.stroke(); } g.setLineDash([12, 8]); g.lineWidth = 3.5; g.strokeStyle = 'rgba(120,70,0,.55)'; for (const y of [92, 108]) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } bm = texDe(cv); bm.wrapS = THREE.RepeatWrapping; return (bms[kk] = bm); };
  const calcas = {}, calcaRica = (cor) => { if (!calcas[cor]) { const m = new THREE.MeshPhysicalMaterial({ map: texDe(tecidoRico(null, { fio: 'jeans', linha: 'rgba(255,190,90,.75)', cor })), roughness: 0.85 }); m.userData.forca = 0.05; calcas[cor] = m; } return calcas[cor]; };
  if (C.VIDA) { matCamisaBudu.map = texDe(tecidoRico(cvC, { bracoAte: 85 / 128 })); matCamisaBudu.userData.forca = 0.05; }

  const MOLDES = {};
  // molde desenhado em código: cv = canvas no layout do template (qualquer escala), brilho = canvas de linhas que brilham (neon)
  function moldeCanvas(nome, cv, brilho = null, corBrilho = '#ffffff', forca = 2.2) {
    const m = new THREE.MeshPhysicalMaterial({ map: texDe(cv), normalMap: NT.camisa, normalScale: new THREE.Vector2(0.35, 0.35), roughness: 0.62, clearcoat: 0.15, sheen: 0.4, sheenRoughness: 0.6 });
    if (brilho) { m.emissiveMap = texDe(brilho); m.emissive = new THREE.Color(corBrilho); m.emissiveIntensity = forca; }
    MOLDES[nome] = m; return m;
  }
  async function carregaMolde(nome, url, { peleNoBranco = null, pele = PELE_HD } = {}) {
    const im = await img(url); const cv = canvas(TPL.W, TPL.H); const g = cv.getContext('2d'); g.drawImage(im, 0, 0, TPL.W, TPL.H);
    if (peleNoBranco) { const dd = g.getImageData(0, 0, TPL.W, TPL.H), p = dd.data, pe = new THREE.Color(pele).convertLinearToSRGB();
      for (let i = 0; i < p.length; i += 4) { const py = Math.floor(i / 4 / TPL.W); if (py < (peleNoBranco.y0 ?? 0)) continue; if (p[i] > 225 && p[i + 1] > 225 && p[i + 2] > 225) { p[i] = pe.r * 255; p[i + 1] = pe.g * 255; p[i + 2] = pe.b * 255; } }
      g.putImageData(dd, 0, 0); }
    MOLDES[nome] = new THREE.MeshPhysicalMaterial({ map: texDe(cv), normalMap: NT.camisa, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.75, sheen: 0.4, sheenRoughness: 0.6 });
  }

  // ---------- caixa arredondada com UV do template ----------
  // r = raio da quina; R = retângulos do template por face (+X, -X, +Y, -Y, +Z, -Z) ou null (cor lisa)
  function caixa(sx, sy, sz, r = 0.09, R = null) {
    const k = 22, g = new THREE.BoxGeometry(sx, sy, sz, Math.max(2, Math.round(sx * k)), Math.max(2, Math.round(sy * k)), Math.max(2, Math.round(sz * k)));
    const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, h = [sx / 2 - r, sy / 2 - r, sz / 2 - r];
    const v = new THREE.Vector3(), q = new THREE.Vector3(), d = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      q.set(Math.max(-h[0], Math.min(h[0], v.x)), Math.max(-h[1], Math.min(h[1], v.y)), Math.max(-h[2], Math.min(h[2], v.z)));
      d.subVectors(v, q); const L = d.length();
      if (L > 1e-6) { d.divideScalar(L); p.setXYZ(i, q.x + d.x * r, q.y + d.y * r, q.z + d.z * r); n.setXYZ(i, d.x, d.y, d.z); }
    }
    if (R) {   // percorre faces pelos vértices (cada face tem bloco contíguo de vértices)
      const seg = g.parameters; const sxS = seg.widthSegments, syS = seg.heightSegments, szS = seg.depthSegments;
      const blocos = [(szS + 1) * (syS + 1), (szS + 1) * (syS + 1), (sxS + 1) * (szS + 1), (sxS + 1) * (szS + 1), (sxS + 1) * (syS + 1), (sxS + 1) * (syS + 1)];
      let ini = 0; const rects = [R.r, R.l, R.u, R.d, R.b, R.f];
      blocos.forEach((cnt, f) => {
        const [x, y, w, hh] = rects[f]; const u0 = (x + 0.5) / TPL.W, u1 = (x + w - 0.5) / TPL.W, v0 = 1 - (y + hh - 0.5) / TPL.H, v1 = 1 - (y + 0.5) / TPL.H;
        for (let i = ini; i < ini + cnt; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * (v1 - v0));
        ini += cnt;
      });
    }
    g.computeBoundingSphere(); return g;
  }
  const GEO = {
    torsoT: caixa(2, 2, 1, 0.1, TPL.torso), bDirT: caixa(1, 2, 1, 0.1, TPL.bDir), bEsqT: caixa(1, 2, 1, 0.1, TPL.bEsq),
    pDirT: caixa(0.98, 1.62, 0.98, 0.09, TPL.bDir), pEsqT: caixa(0.98, 1.62, 0.98, 0.09, TPL.bEsq),
    torso: caixa(2, 2, 1, 0.1), membro: caixa(1, 2, 1, 0.1), perna: caixa(0.98, 1.62, 0.98, 0.09),
    tenis: caixa(1.02, 0.42, 1.04, 0.1), sola: caixa(1.04, 0.1, 1.06, 0.045), cinto: caixa(2.03, 0.2, 1.03, 0.05), fivela: caixa(0.34, 0.2, 0.06, 0.03), fivelaFuro: caixa(0.2, 0.08, 0.07, 0.02),
  };
  // cabeça: cápsula de quinas bem redondas
  { const pts = [], ns = 14; pts.push(new THREE.Vector2(0, -CH));
    for (let i = 0; i <= ns; i++) { const a = -Math.PI / 2 + i / ns * Math.PI / 2; pts.push(new THREE.Vector2(CR - CQ + Math.cos(a) * CQ, -CH + CQ + Math.sin(a) * CQ)); }
    for (let i = 0; i <= ns; i++) { const a = i / ns * Math.PI / 2; pts.push(new THREE.Vector2(CR - CQ + Math.cos(a) * CQ, CH - CQ + Math.sin(a) * CQ)); } pts.push(new THREE.Vector2(0, CH));
    GEO.cabeca = new THREE.LatheGeometry(pts, 72); GEO.cabeca.computeVertexNormals();
    // casca do rosto: mesma forma 0,4% maior, UV cilíndrico de frente (θ de -1.3 a 1.3 rad, y de -CH a CH)
    const f = GEO.cabeca.clone(); f.scale(1.006, 1.002, 1.006); const p = f.attributes.position, uv = f.attributes.uv;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const th = Math.atan2(x, -z); uv.setXY(i, 0.5 - th / 2.6, 0.5 + y / (2 * CH)); }
    GEO.rosto = f; }

  const capsula = (R, H, Q) => { const pts = [new THREE.Vector2(0, -H)], ns = 14; for (const [y0, s] of [[-1, 0], [1, 1]]) for (let i = 0; i <= ns; i++) { const a = (s ? 0 : -Math.PI / 2) + i / ns * Math.PI / 2; pts.push(new THREE.Vector2(R - Q + Math.cos(a) * Q, y0 * (H - Q) + Math.sin(a) * Q)); } pts.push(new THREE.Vector2(0, H)); return new THREE.LatheGeometry(pts, 72); };
  GEO.cabecaA = capsula(0.66, CH, 0.25); { const f = GEO.cabecaA.clone(); f.scale(1.006, 1.002, 1.006); const p = f.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); f.attributes.uv.setXY(i, 0.5 - Math.atan2(x, -z) / 2.6, 0.5 + y / (2 * CH)); } GEO.rostoA = f; }
  // ---------- rostos desenhados ----------
  const FW = 1024, FH = 1024, PX = FW / (2.6 * CR);          // pixels por stud na faixa do rosto
  const fx_ = (x) => FW / 2 + x * PX, fy_ = (y) => FH / 2 - y * (FH / (2 * CH));
  function desenhaRosto(exp, o = {}) {
    const cv = o.cv || canvas(FW, FH), g = cv.getContext('2d'); if (o.cv) g.clearRect(0, 0, FW, FH);
    const E = { ex: 0.215, ey: -0.01, ew: 0.088, eh: 0.138, ...o };
    const olhar = o.olhar || [0, 0];
    const tinta = '#111014', marrom = '#5a3a24';
    const sob = (lado, ang, alt, curva = 0.03, grossura = 0.066) => {   // sobrancelha: lado -1/1, ang em graus (positivo = cara brava no centro)
      const cx = fx_(lado * E.ex), cy = fy_(E.ey + 0.235 + alt), w = 0.21 * PX;
      g.save(); g.translate(cx, cy); g.rotate(-lado * rad(ang)); g.strokeStyle = o.corSob || marrom; g.lineCap = 'round'; g.lineWidth = grossura * PX;
      g.beginPath(); g.moveTo(-w / 2, 0); g.quadraticCurveTo(0, -curva * PX, w / 2, 0); g.stroke(); g.restore();
    };
    const olho = (lado, { esc = 1, fechado = false, feliz = false, bravo = 0, alto = 1 } = {}) => {
      const cx = fx_(lado * E.ex + olhar[0] * 0.02), cy = fy_(E.ey + olhar[1] * 0.015);
      if (fechado || feliz) {   // arco: fechado (curva pra baixo) ou feliz (^ ^)
        g.strokeStyle = tinta; g.lineWidth = 0.032 * PX; g.lineCap = 'round'; g.beginPath();
        const w = 0.075 * PX * esc; if (feliz) { g.moveTo(cx - w, cy + w * 0.35); g.quadraticCurveTo(cx, cy - w * 0.9, cx + w, cy + w * 0.35); }
        else { g.moveTo(cx - w, cy - w * 0.1); g.quadraticCurveTo(cx, cy + w * 0.7, cx + w, cy - w * 0.1); }
        g.stroke(); return;
      }
      const rx = E.ew * PX * esc, ry = E.eh * PX * esc * alto;
      g.fillStyle = tinta; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
      if (bravo) { g.fillStyle = 'rgba(0,0,0,0)'; g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath();   // pálpebra cortando em diagonal
        g.moveTo(cx - rx * 1.6, cy - ry * (1.2 - bravo * 0.2) - lado * rx * bravo * 1.1); g.lineTo(cx + rx * 1.6, cy - ry * (1.2 - bravo * 0.2) + lado * rx * bravo * 1.1); g.lineTo(cx + rx * 1.6, cy - ry * 2); g.lineTo(cx - rx * 1.6, cy - ry * 2); g.fill(); g.restore(); }
      g.fillStyle = '#ffffff';    // brilhos: um grande em cima à esquerda, um pequeno embaixo
      g.beginPath(); g.ellipse(cx - rx * 0.28, cy - ry * 0.38, rx * 0.36, ry * 0.26, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(cx + rx * 0.3, cy + ry * 0.32, rx * 0.16, 0, Math.PI * 2); g.fill();
    };
    const olhoGrande = (lado) => {   // susto: branco com pupila pequena
      const cx = fx_(lado * E.ex), cy = fy_(E.ey + 0.01), r = 0.12 * PX;
      g.fillStyle = '#ffffff'; g.strokeStyle = tinta; g.lineWidth = 0.022 * PX; g.beginPath(); g.ellipse(cx, cy, r * 0.9, r * 1.05, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = tinta; g.beginPath(); g.arc(cx + olhar[0] * r * 0.3, cy, r * 0.32, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(cx - r * 0.08, cy - r * 0.1, r * 0.1, 0, Math.PI * 2); g.fill();
    };
    const boca = (tipo, k = 1) => {
      const cx = fx_(0), cy = fy_(-0.35), W = 0.2 * PX * k;
      g.strokeStyle = tinta; g.fillStyle = tinta; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 0.03 * PX;
      if (tipo === 'fala') {   // k = { a: abertura, l: largura, r: redondo, d: dentes, li: língua, s: sorriso }
        const w = 0.2 * PX * (0.3 + 0.4 * k.l) * (1 - 0.42 * k.r), h = 0.2 * PX * 1.12 * k.a, U = 0.2 * PX, y0 = cy - U * 0.12, cant = y0 + h * 0.5 * k.r - U * 0.1 * k.s;
        if (h < U * 0.07) { g.beginPath(); g.moveTo(cx - w, cy - U * 0.1 * k.s); g.quadraticCurveTo(cx, cy + U * 0.42 * k.s, cx + w, cy - U * 0.1 * k.s); g.stroke(); return; }
        const cima = y0 - U * 0.05 - h * 0.12 * k.r; g.beginPath(); g.moveTo(cx - w, cant); g.bezierCurveTo(cx - w * 0.75, cima, cx + w * 0.75, cima, cx + w, cant);
        g.bezierCurveTo(cx + w * 0.98, y0 + h * 1.02, cx + w * 0.5, y0 + h * 1.12, cx, y0 + h * 1.12); g.bezierCurveTo(cx - w * 0.5, y0 + h * 1.12, cx - w * 0.98, y0 + h * 1.02, cx - w, cant); g.closePath(); g.fill(); g.lineWidth = 0.018 * PX; g.stroke();
        g.save(); g.clip(); if (k.d > 0.15) { g.fillStyle = '#ffffff'; g.fillRect(cx - w, cima - U * 0.1, w * 2, U * (0.1 + 0.05) + Math.min(h * 0.55, U * 0.24 * k.d)); }
        if (h > U * 0.3) { g.fillStyle = '#e8606b'; g.beginPath(); g.ellipse(cx, y0 + h * (1.12 - 0.3 * k.li), w * 0.66, h * (0.22 + 0.2 * k.li), 0, 0, Math.PI * 2); g.fill(); } g.restore(); return;
      }
      if (tipo === 'reta') { g.beginPath(); g.moveTo(cx - W * 0.38, cy); g.lineTo(cx + W * 0.38, cy); g.stroke(); }
      else if (tipo === 'sorriso') { g.beginPath(); g.moveTo(cx - W * 0.55, cy - W * 0.12); g.quadraticCurveTo(cx, cy + W * 0.55, cx + W * 0.55, cy - W * 0.12); g.stroke(); }
      else if (tipo === 'meio') { g.beginPath(); g.moveTo(cx - W * 0.45, cy + W * 0.05); g.quadraticCurveTo(cx + W * 0.1, cy + W * 0.2, cx + W * 0.55, cy - W * 0.22); g.stroke(); }
      else if (tipo === 'triste') { g.beginPath(); g.moveTo(cx - W * 0.45, cy + W * 0.18); g.quadraticCurveTo(cx, cy - W * 0.25, cx + W * 0.45, cy + W * 0.18); g.stroke(); }
      else if (tipo === 'o') { g.beginPath(); g.ellipse(cx, cy + W * 0.05, W * 0.2, W * 0.28, 0, 0, Math.PI * 2); g.fill(); }
      else if (tipo === 'aberta' || tipo === 'grito') {   // D aberto com língua
        const a = tipo === 'grito' ? 1.35 : 1; g.beginPath(); g.moveTo(cx - W * 0.62 * a, cy - W * 0.18);
        g.quadraticCurveTo(cx, cy - W * 0.3, cx + W * 0.62 * a, cy - W * 0.18); g.quadraticCurveTo(cx + W * 0.5 * a, cy + W * 0.85 * a, cx, cy + W * 0.88 * a); g.quadraticCurveTo(cx - W * 0.5 * a, cy + W * 0.85 * a, cx - W * 0.62 * a, cy - W * 0.18); g.closePath(); g.fill();
        g.save(); g.clip(); g.fillStyle = '#ffffff'; g.fillRect(cx - W, cy - W * 0.3, W * 2, W * 0.22);   // dentes de cima
        g.fillStyle = '#e8606b'; g.beginPath(); g.ellipse(cx, cy + W * 0.78 * a, W * 0.38 * a, W * 0.3 * a, 0, 0, Math.PI * 2); g.fill(); g.restore();
      }
      else if (tipo === 'dentes') {   // dentes cerrados (bravo / esforço)
        const w = W * 0.78, h = W * 0.5; g.fillStyle = '#ffffff'; g.lineWidth = 0.02 * PX;
        g.beginPath(); g.roundRect(cx - w, cy - h / 2, w * 2, h, h * 0.45); g.fill(); g.stroke();
        g.lineWidth = 0.012 * PX; g.beginPath(); g.moveTo(cx - w, cy); g.lineTo(cx + w, cy);
        for (let i = 1; i < 6; i++) { const x = cx - w + i * w * 2 / 6; g.moveTo(x, cy - h / 2); g.lineTo(x, cy + h / 2); } g.stroke();
      }
      else if (tipo === 'tremida') { g.lineWidth = 0.02 * PX; g.beginPath(); g.moveTo(cx - W * 0.45, cy); for (let i = 1; i <= 6; i++) g.lineTo(cx - W * 0.45 + i * W * 0.15, cy + (i % 2 ? -1 : 1) * W * 0.07); g.stroke(); }
    };
    const gota = (lado = 1, y = 0.3) => {   // gota de suor azul
      const cx = fx_(lado * 0.33), cy = fy_(y), r = 0.042 * PX;
      g.fillStyle = '#7fd3ff'; g.strokeStyle = '#2a7fc0'; g.lineWidth = 0.008 * PX; g.beginPath(); g.moveTo(cx, cy - r * 2.1);
      g.quadraticCurveTo(cx + r * 1.1, cy - r * 0.2, cx, cy + r); g.quadraticCurveTo(cx - r * 1.1, cy - r * 0.2, cx, cy - r * 2.1); g.fill(); g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(cx - r * 0.25, cy - r * 0.1, r * 0.22, 0, Math.PI * 2); g.fill();
    };
    const lagrima = (lado) => { const cx = fx_(lado * (E.ex + 0.02)), cy = fy_(E.ey - 0.1); g.fillStyle = 'rgba(110,200,255,0.9)'; g.beginPath(); g.roundRect(cx - 0.02 * PX, cy, 0.04 * PX, 0.3 * PX, 0.02 * PX); g.fill(); };
    const bochecha = () => { g.fillStyle = 'rgba(255,120,120,0.22)'; for (const l of [-1, 1]) { g.beginPath(); g.ellipse(fx_(l * 0.3), fy_(-0.16), 0.07 * PX, 0.04 * PX, 0, 0, Math.PI * 2); g.fill(); } };

    if (o.vivo && o.estilo === 'anime') return rostoAnime(g, cv, o, { fx_, fy_, PX, boca, gota, lagrima, olhar });
    if (o.vivo) {   // rosto vivo: mistura duas expressões, pálpebra, olhar e boca da fala
      const { A, B, k, fecha, fala, enfase } = o.vivo, m = (a, b, q = k) => a + (b - a) * q, troca = A.o !== B.o ? Math.sin(Math.PI * Math.max(0, Math.min(1, k))) : 0, X = k < 0.5 ? A : B, kb = Math.max(0, Math.min(1.12, k));
      if (X.bo) bochecha();
      [-1, 1].forEach((l, i) => { sob(l, m(A.sa[i], B.sa[i], kb), m(A.sl[i], B.sl[i], kb) + enfase * 0.045, m(A.sc, B.sc), m(A.sg, B.sg)); });
      [-1, 1].forEach((l, i) => { const f = Math.max(fecha, troca * 0.96), cy = fy_(E.ey + olhar[1] * 0.015); if (f > 0.86) { olho(l, { fechado: true }); return; }
        if (X.o === 'feliz') return olho(l, { feliz: true }); if (X.o === 'fechado' || X.o === 'pisca' + i) return olho(l, { fechado: true });
        g.save(); g.translate(0, cy); g.scale(1 + f * 0.08, 1 - f * 0.9); g.translate(0, -cy); if (X.o === 'grande') olhoGrande(l); else olho(l, { esc: m(A.e[i], B.e[i]), bravo: m(A.b[i], B.b[i]), alto: m(A.al, B.al) }); g.restore(); });
      if (X.lag) { lagrima(-1); lagrima(1); } for (const q of X.g || []) gota(...q);
      if (fala) { const s = m(A.s, B.s), gr = X.m === 'grito' ? 1.45 : 1.12; g.save(); g.translate(fx_(0), fy_(-0.33)); g.scale(gr > 1.2 ? 1.25 : 1.1, 1.05); g.translate(-fx_(0), -fy_(-0.33)); boca('fala', { ...fala, a: Math.min(1.35, fala.a * gr), s, l: fala.l + s * 0.12 }); g.restore(); }
      else { const cy = fy_(-0.35), q = A.m !== B.m ? 0.25 + 0.75 * Math.abs(1 - 2 * k) : 1; g.save(); g.translate(0, cy); g.scale(1, q); g.translate(0, -cy); boca(X.m, X.mk || 1); g.restore(); }
      return cv;
    }
    switch (exp) {
      case 'feliz': sob(-1, -4, 0.02); sob(1, -4, 0.02); olho(-1); olho(1); boca('sorriso'); bochecha(); break;
      case 'rindo': sob(-1, -8, 0.04); sob(1, -8, 0.04); olho(-1, { feliz: true }); olho(1, { feliz: true }); boca('aberta'); bochecha(); break;
      case 'falando': sob(-1, 0, 0.02); sob(1, 0, 0.02); olho(-1); olho(1); boca('aberta', 0.7); break;
      case 'bravo': sob(-1, 22, -0.05, 0.0, 0.05); sob(1, 22, -0.05, 0.0, 0.05); olho(-1, { bravo: 0.9, esc: 0.9 }); olho(1, { bravo: 0.9, esc: 0.9 }); boca('dentes'); gota(1, 0.34); break;
      case 'determinado': sob(-1, 14, -0.03, 0.0, 0.05); sob(1, 14, -0.03, 0.0, 0.05); olho(-1, { bravo: 0.5 }); olho(1, { bravo: 0.5 }); boca('reta'); break;
      case 'susto': sob(-1, -14, 0.09); sob(1, -14, 0.09); olhoGrande(-1); olhoGrande(1); boca('o'); gota(1, 0.32); break;
      case 'gritando': sob(-1, -10, 0.08); sob(1, -10, 0.08); olhoGrande(-1); olhoGrande(1); boca('grito'); break;
      case 'piscando': sob(-1, 6, -0.02); sob(1, -12, 0.06); olho(-1, { fechado: true }); olho(1, { esc: 1.15 }); boca('reta', 0.8); break;
      case 'esperto': sob(-1, 10, -0.02); sob(1, -10, 0.05); olho(-1, { bravo: 0.35 }); olho(1); boca('meio'); break;
      case 'triste': sob(-1, -18, 0.0); sob(1, -18, 0.0); olho(-1, { alto: 0.9 }); olho(1, { alto: 0.9 }); boca('triste'); break;
      case 'nervoso': sob(-1, -14, 0.04); sob(1, -14, 0.04); olho(-1, { esc: 0.85 }); olho(1, { esc: 0.85 }); boca('tremida'); gota(1, 0.34); gota(-1, 0.2); break;
      case 'chora': sob(-1, -20, 0.0); sob(1, -20, 0.0); olho(-1, { fechado: true }); olho(1, { fechado: true }); lagrima(-1); lagrima(1); boca('aberta', 0.8); break;
      case 'dormindo': olho(-1, { fechado: true }); olho(1, { fechado: true }); boca('reta', 0.6); break;
      case 'piscadaFechada': sob(-1, 0, 0.0); sob(1, 0, 0.0); olho(-1, { fechado: true }); olho(1, { fechado: true }); boca('reta'); break;
      default: sob(-1, 2, 0.0); sob(1, 2, 0.0); olho(-1); olho(1); boca('reta');   // neutro
    }
    return cv;
  }
  // as mesmas expressões de sempre, em números (para poder passar de uma para a outra)
  const z = (sa, sl, o2 = {}) => ({ sa: Array.isArray(sa) ? sa : [sa, sa], sl: Array.isArray(sl) ? sl : [sl, sl], sc: 0.03, sg: 0.066, o: 'normal', e: [1, 1], b: [0, 0], al: 1, m: 'reta', s: 0.15, ...o2 });
  const VIVO = { neutro: z(2, 0), feliz: z(-4, 0.02, { m: 'sorriso', s: 1, bo: 1 }), rindo: z(-8, 0.04, { o: 'feliz', m: 'aberta', s: 1, bo: 1 }), falando: z(0, 0.02, { m: 'sorriso', s: 0.5 }),
    bravo: z(22, -0.05, { sc: 0, sg: 0.05, b: [0.9, 0.9], e: [0.9, 0.9], m: 'dentes', s: -0.7, g: [[1, 0.34]] }), determinado: z(14, -0.03, { sc: 0, sg: 0.05, b: [0.5, 0.5], s: -0.2 }),
    susto: z(-14, 0.09, { o: 'grande', m: 'o', s: -0.2, g: [[1, 0.32]] }), gritando: z(-10, 0.08, { o: 'grande', m: 'grito', s: 0 }), piscando: z([6, -12], [-0.02, 0.06], { o: 'pisca0', e: [1, 1.15], mk: 0.8, s: 0.6 }),
    esperto: z([10, -10], [-0.02, 0.05], { b: [0.35, 0], m: 'meio', s: 0.7 }), triste: z(-18, 0, { al: 0.9, m: 'triste', s: -0.8 }), nervoso: z(-14, 0.04, { e: [0.85, 0.85], m: 'tremida', s: -0.3, g: [[1, 0.34], [-1, 0.2]] }),
    chora: z(-20, 0, { o: 'fechado', m: 'aberta', mk: 0.8, s: -0.8, lag: 1 }), dormindo: z(0, 0, { o: 'fechado', mk: 0.6, s: 0.1 }) };
  // ---------- rosto estilo anime: olho grande de contorno grosso, íris colorida, pálpebra que corta o olho, sobrancelha fina ----------
  // t = pálpebra de cima (0 aberta, 1 fechada), a = ângulo dela (+ bravo, - triste), b = pálpebra de baixo, i = íris, p = pupila, sa/sl = sobrancelha
  const an = (t, a, o2 = {}) => ({ t: Array.isArray(t) ? t : [t, t], a: Array.isArray(a) ? a : [a, a], b: 0, i: 1, p: 1, sa: [a, a].flat().slice(0, 2), sl: [0, 0], sg: 0.04, m: 'reta', s: 0.15, ...o2 });
  const ANIME = { neutro: an(0.12, 0, { sa: [2, 2] }), feliz: an(0.1, -3, { b: 0.16, sl: [0.03, 0.03], m: 'sorriso', s: 1, bo: 1 }), rindo: an(0, 0, { o: 'feliz', sa: [-8, -8], sl: [0.06, 0.06], m: 'aberta', s: 1, bo: 1 }), falando: an(0.08, 0, { sl: [0.02, 0.02], m: 'sorriso', s: 0.5 }),
    bravo: an(0.3, 17, { sa: [24, 24], sl: [-0.075, -0.075], b: 0.12, i: 0.86, p: 0.7, sg: 0.04, m: 'dentes', s: -0.7 }), determinado: an(0.24, 11, { sa: [17, 17], sl: [-0.05, -0.05], b: 0.05, i: 0.95, sg: 0.036, m: 'reta', s: -0.1 }),
    susto: an(-0.1, 0, { sa: [-12, -12], sl: [0.1, 0.1], i: 0.62, p: 0.7, m: 'o', s: -0.2 }), gritando: an(-0.08, 0, { sa: [-6, -6], sl: [0.09, 0.09], i: 0.66, p: 0.7, m: 'grito', s: 0 }), piscando: an([1, 0.05], [0, 0], { sa: [8, -12], sl: [-0.03, 0.06], m: 'meio', s: 0.6 }),
    esperto: an([0.38, 0.2], [6, 2], { sa: [13, -11], sl: [-0.05, 0.055], b: 0.14, m: 'meio', s: 0.8 }), triste: an(0.24, -13, { sa: [-19, -19], sl: [0.0, 0.0], i: 1.08, p: 1.1, m: 'triste', s: -0.8 }), nervoso: an(0.05, -8, { sa: [-15, -15], sl: [0.04, 0.04], i: 0.74, p: 0.8, m: 'tremida', s: -0.3, g: [[1, 0.3]] }),
    chora: an(1, -10, { sa: [-20, -20], m: 'aberta', mk: 0.8, s: -0.8, lag: 1 }), dormindo: an(1, 0, { mk: 0.6, s: 0.1 }), chorando: an(0.16, -16, { sa: [-23, -23], sl: [0.02, 0.02], b: 0.1, i: 1.12, p: 1.15, m: 'triste', s: -0.9, lag: 1 }), tedio: an(0.46, 0, { sa: [0, 0], sl: [-0.02, -0.02], m: 'reta', s: 0 }) };
  // expressões do olhar soberbo (use com { olhoEstilo: 'soberbo' }): pálpebra pesada, íris clara sem pupila escura, boca mínima
  Object.assign(ANIME, { soberbo: an(0.52, 1, { sa: [2, 2], sl: [-0.01, -0.01], s: 0.05 }), desprezo: an([0.60, 0.46], [3, 1], { sa: [5, -9], sl: [-0.02, 0.055], s: -0.3 }), sorrisinho: an([0.56, 0.50], 3, { sa: [5, -4], sl: [-0.015, 0.02], s: 0.9 }), serio: an(0.46, 9, { sa: [13, 13], sl: [-0.035, -0.035], s: -0.15 }), calmo: an(1, 0, { sa: [0, 0], sl: [0, 0], s: 0.05 }), atento: an(0.26, 2, { sa: [-2, -2], sl: [0.03, 0.03], s: 0 }), paciencia: an(0.68, 0, { sa: [-3, -3], sl: [0.015, 0.015], s: -0.1 }), poderOlho: an(0.40, 8, { sa: [11, 11], sl: [-0.03, -0.03], s: 0.1, luz: 1 }) });
  function rostoSoberbo(g, cv, o, { fx_, fy_, PX, boca, olhar }) {
    const { A, B, k, fecha, fala } = o.vivo, m = (a, b) => a + (b - a) * k, X = k < 0.5 ? A : B, tinta = '#1b1318', EX = 0.262, EY = -0.035, RX = 0.152 * PX, H = 0.262 * PX, corI = o.corOlho || ['#ffe9a8', '#f2a51e'], luz = m(A.luz || 0, B.luz || 0);
    if (o.marca) o.marca(g, fx_, fy_, PX);
    [-1, 1].forEach((l, i) => { const cx = fx_(l * EX), cy = fy_(EY), t = Math.min(1, m(A.t[i], B.t[i]) + (1 - m(A.t[i], B.t[i])) * fecha), ab = 1 - t, ang = Math.tan(m(A.a[i], B.a[i]) * Math.PI / 180), topo = cy - H * ab * 0.42, base = cy + H * ab * 0.86, ly = (x) => topo - ang * (x - cx) * l;
      { const w = 0.15 * PX, e = 0.050 * PX, by = cy - (0.135 + m(A.sl[i], B.sl[i])) * PX - H * 0.12; g.save(); g.translate(cx + l * 0.008 * PX, by); g.rotate(-l * m(A.sa[i], B.sa[i]) * Math.PI / 180); g.scale(l, 1); g.fillStyle = o.corSob || '#3a1d14'; g.beginPath(); g.moveTo(-w, -e * 0.35); g.quadraticCurveTo(-w * 0.1, -e * 0.95, w * 1.06, e * 0.12); g.quadraticCurveTo(0, e * 0.15, -w * 0.97, e * 0.75); g.closePath(); g.fill(); g.restore(); }   // sobrancelha reta, grossa por dentro
      if (t > 0.94) { g.strokeStyle = tinta; g.lineCap = 'round'; g.lineWidth = 0.026 * PX; g.beginPath(); g.moveTo(cx - RX, cy + H * 0.1); g.quadraticCurveTo(cx, cy + H * 0.26, cx + RX, cy + H * 0.1); g.stroke(); return; }
      if (luz > 0.02) { const h = g.createRadialGradient(cx, cy, 0, cx, cy, RX * 2.1); h.addColorStop(0, `rgba(255,214,90,${0.75 * luz})`); h.addColorStop(1, 'rgba(255,180,40,0)'); g.fillStyle = h; g.fillRect(cx - RX * 2.2, cy - RX * 2.2, RX * 4.4, RX * 4.4); }
      const forma = () => { g.beginPath(); g.moveTo(cx - RX, ly(cx - RX)); g.lineTo(cx + RX, ly(cx + RX)); g.bezierCurveTo(cx + RX * 0.98, base * 0.55 + topo * 0.45, cx + RX * 0.62, base, cx, base); g.bezierCurveTo(cx - RX * 0.62, base, cx - RX * 0.98, base * 0.55 + topo * 0.45, cx - RX, ly(cx - RX)); g.closePath(); };
      g.save(); forma(); g.clip(); g.fillStyle = luz > 0.5 ? '#fffbe6' : '#fbf7f4'; g.fillRect(cx - RX, topo - H, RX * 2, H * 3);
      const r = 0.088 * PX, ix = cx + (olhar[0] * 0.055 - l * 0.008) * PX, iy = cy + H * 0.02 + olhar[1] * 0.04 * PX, gr = g.createRadialGradient(ix, iy + r * 0.25, r * 0.1, ix, iy, r); gr.addColorStop(0, '#fffdf0'); gr.addColorStop(0.42, corI[0]); gr.addColorStop(1, corI[1]); g.fillStyle = gr; g.beginPath(); g.arc(ix, iy, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(120,60,10,.75)'; g.lineWidth = 0.015 * PX; g.stroke();
      const sm = g.createLinearGradient(0, topo, 0, topo + H * 0.34); sm.addColorStop(0, `rgba(60,30,40,${0.5 * (1 - luz)})`); sm.addColorStop(1, 'rgba(60,30,40,0)'); g.fillStyle = sm; g.fillRect(cx - RX, topo - H * 0.3, RX * 2, H); g.restore();
      g.strokeStyle = 'rgba(95,48,40,.55)'; g.lineCap = 'round'; g.lineWidth = 0.010 * PX; g.beginPath(); g.moveTo(cx - RX * 0.62, base - H * ab * 0.12); g.quadraticCurveTo(cx, base + H * 0.05, cx + RX * 0.62, base - H * ab * 0.12); g.stroke();
      g.strokeStyle = tinta; g.lineWidth = 0.038 * PX; g.beginPath(); g.moveTo(cx - RX * 1.08, ly(cx - RX * 1.08)); g.lineTo(cx + RX * 1.08, ly(cx + RX * 1.08)); g.stroke(); g.lineWidth = 0.018 * PX; g.beginPath(); g.moveTo(cx + l * RX * 1.05, ly(cx + l * RX * 1.05)); g.lineTo(cx + l * RX * 1.24, ly(cx + l * RX) + H * 0.10); g.stroke();   // pálpebra
      g.strokeStyle = 'rgba(110,56,44,.5)'; g.lineWidth = 0.010 * PX; g.beginPath(); g.moveTo(cx - RX * 0.85, ly(cx - RX * 0.85) - H * 0.17); g.lineTo(cx + RX * 0.85, ly(cx + RX * 0.85) - H * 0.17); g.stroke(); });
    const s = m(A.s, B.s), yb = fy_(-0.40), xb = fx_(0.025), W = 0.088 * PX; if (fala && fala.a > 0.12) { g.save(); g.translate(fx_(0), yb); g.scale(0.72, 0.6); g.translate(-fx_(0), -fy_(-0.35)); boca('fala', { ...fala, a: Math.min(0.9, fala.a), s: s * 0.4, l: 0.5 }); g.restore(); }
    else { g.strokeStyle = tinta; g.lineCap = 'round'; g.lineWidth = 0.021 * PX; g.beginPath(); g.moveTo(xb - W, yb + s * 0.004 * PX); g.quadraticCurveTo(xb + W * 0.25, yb + s * 0.03 * PX, xb + W * 1.15, yb - s * 0.032 * PX); g.stroke(); }
    return cv;
  }
  function rostoAnime(g, cv, o, { fx_, fy_, PX, boca, gota, lagrima, olhar }) {
    if (o.olhoEstilo === 'soberbo') return rostoSoberbo(g, cv, o, { fx_, fy_, PX, boca, olhar });
    const { A, B, k, fecha, fala, enfase } = o.vivo, m = (a, b) => a + (b - a) * k, X = k < 0.5 ? A : B, tinta = '#141015', EX = 0.248, EY = -0.03, RX = 0.17 * PX, RY = 0.202 * PX, brilho = o.brilhoOlho || 0, corI = o.corOlho || ['#ffb52e', '#d9640f'];
    if (o.marca) o.marca(g, fx_, fy_, PX);
    if (X.bo) { g.fillStyle = 'rgba(255,105,95,.20)'; for (const l of [-1, 1]) { g.beginPath(); g.ellipse(fx_(l * 0.36), fy_(-0.27), 0.075 * PX, 0.04 * PX, 0, 0, 7); g.fill(); } }
    [-1, 1].forEach((l, i) => { const cx = fx_(l * EX), cy = fy_(EY), feliz = X.o === 'feliz', base = m(A.t[i], B.t[i]), t = Math.min(1, base + (1 - base) * fecha), ang = m(A.a[i], B.a[i]) * Math.PI / 180, b = m(A.b, B.b) + fecha * 0.12;
      // sobrancelha: fina, com ponta
      { const bx = cx + l * 0.012 * PX, by = cy - RY - (0.085 + m(A.sl[i], B.sl[i]) + enfase * 0.05 - fecha * 0.02) * PX, w = 0.15 * PX, e = m(A.sg, B.sg) * PX; g.save(); g.translate(bx, by); g.rotate(-l * m(A.sa[i], B.sa[i]) * Math.PI / 180); g.scale(l, 1); g.fillStyle = o.corSob || '#3a1d14'; g.beginPath(); g.moveTo(-w, e * 0.55); g.quadraticCurveTo(-w * 0.2, -e * 1.5, w * 1.05, e * 0.25); g.quadraticCurveTo(-w * 0.1, -e * 0.1, -w * 0.96, e * 1.5); g.closePath(); g.fill(); g.restore(); }
      if (feliz || t > 0.93) { g.strokeStyle = tinta; g.lineCap = 'round'; g.lineWidth = 0.034 * PX; const y = cy + RY * (feliz ? 0.18 : 0.3), q = feliz ? -1 : 0.62; g.beginPath(); g.moveTo(cx - RX * 0.95, y); g.quadraticCurveTo(cx, y + RY * 0.72 * q, cx + RX * 0.95, y); g.stroke(); if (!feliz) for (const s of [0.55, 0.95]) { g.lineWidth = 0.018 * PX; g.beginPath(); g.moveTo(cx + l * RX * s, y + RY * (0.3 - s * 0.24)); g.lineTo(cx + l * RX * (s + 0.2), y + RY * (0.46 - s * 0.26)); g.stroke(); } return; }
      const topo = (x) => cy - RY * (1.08 - 2.0 * t) - Math.tan(ang) * (x - cx) * l * 1.0, baixo = cy + RY * (1.06 - 1.5 * b), xa = cx - RX * 1.4, xb = cx + RX * 1.4;
      const corta = () => { g.beginPath(); g.moveTo(xa, topo(xa)); g.quadraticCurveTo(cx, topo(cx) - RY * 0.12, xb, topo(xb)); g.lineTo(xb, baixo + RY * 0.1); g.quadraticCurveTo(cx, baixo - RY * 0.1 * (b > 0.02 ? 1.6 : -1), xa, baixo + RY * 0.1); g.closePath(); };
      g.save(); corta(); g.clip(); g.beginPath(); g.ellipse(cx, cy, RX, RY, 0, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.save(); g.clip();
      const sm = g.createLinearGradient(0, topo(cx), 0, topo(cx) + RY * 0.9); sm.addColorStop(0, 'rgba(70,60,110,.42)'); sm.addColorStop(1, 'rgba(70,60,110,0)'); g.fillStyle = sm; g.fillRect(cx - RX, cy - RY, RX * 2, RY * 2);
      const ix = cx + (olhar[0] * 0.05 - l * 0.016) * PX, iy = cy + (olhar[1] * 0.045 + 0.004) * PX, r = 0.103 * PX * m(A.i, B.i), rp = 0.048 * PX * m(A.p, B.p) * (0.5 + 0.5 * m(A.i, B.i));
      const gr = g.createLinearGradient(0, iy - r, 0, iy + r); gr.addColorStop(0, corI[1]); gr.addColorStop(1, corI[0]); g.fillStyle = tinta; g.beginPath(); g.ellipse(ix, iy, r * 1.13, r * 1.2, 0, 0, 7); g.fill(); g.fillStyle = gr; g.beginPath(); g.ellipse(ix, iy, r, r * 1.07, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,240,190,.55)'; g.beginPath(); g.ellipse(ix, iy + r * 0.55, r * 0.62, r * 0.3, 0, 0, 7); g.fill(); g.fillStyle = tinta; g.beginPath(); g.arc(ix, iy, rp, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - r * 0.4, iy - r * 0.42, r * 0.3, r * 0.36, 0.3, 0, 7); g.fill(); g.beginPath(); g.arc(ix + r * 0.42, iy + r * 0.4, r * 0.13, 0, 7); g.fill();
      g.restore(); g.strokeStyle = tinta; g.lineWidth = 0.027 * PX; g.beginPath(); g.ellipse(cx, cy, RX, RY, 0, 0, 7); g.stroke(); g.restore();
      // pálpebra: linha grossa onde o olho é cortado
      g.save(); g.beginPath(); g.ellipse(cx, cy, RX * 1.1, RY * 1.08, 0, 0, 7); g.clip(); g.strokeStyle = tinta; g.lineCap = 'round'; if (t > 0.03) { g.lineWidth = 0.036 * PX; g.beginPath(); g.moveTo(xa, topo(xa)); g.quadraticCurveTo(cx, topo(cx) - RY * 0.12, xb, topo(xb)); g.stroke(); } if (b > 0.03) { g.lineWidth = 0.02 * PX; g.beginPath(); g.moveTo(xa, baixo + RY * 0.1); g.quadraticCurveTo(cx, baixo - RY * 0.16, xb, baixo + RY * 0.1); g.stroke(); } g.restore();
    });   // fim dos olhos
    if (o.cilios) for (const l of [-1, 1]) { const i = l < 0 ? 0 : 1, t = Math.min(1, m(A.t[i], B.t[i]) + fecha); if (t > 0.6 || X.o === 'feliz') continue; g.strokeStyle = tinta; g.lineCap = 'round'; g.lineWidth = 0.024 * PX; const cx = fx_(l * EX), cy = fy_(EY); for (const s of [0, 1]) { const q = -0.62 + s * 0.36, x = cx + l * RX * Math.cos(q), y = cy + RY * Math.sin(q); g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * RX * 0.26, y - RY * (0.17 - s * 0.08)); g.stroke(); } }
    if (X.lag) { lagrima(-1); lagrima(1); } for (const q of X.g || []) gota(...q);
    const yB = -0.40; g.save(); g.translate(fx_(0), fy_(yB)); if (fala) { const gr = X.m === 'grito' ? 1.5 : 1.15, s = m(A.s, B.s); g.scale(gr > 1.2 ? 1.3 : 1.18, 1.02); g.translate(-fx_(0), -fy_(-0.35)); boca('fala', { ...fala, a: Math.min(1.35, fala.a * gr), s, l: fala.l + s * 0.12 }); } else { g.scale(1.12, 0.92 * (A.m !== B.m ? 0.25 + 0.75 * Math.abs(1 - 2 * k) : 1)); g.translate(-fx_(0), -fy_(-0.35)); boca(X.m, X.mk || 1); } g.restore(); return cv;
  }
  const rostos = {};
  const matRosto = (exp, o = {}) => {
    const k = exp + JSON.stringify(o); if (rostos[k]) return rostos[k];
    const t = texDe(desenhaRosto(exp, o)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return (rostos[k] = new THREE.MeshPhysicalMaterial({ map: t, transparent: true, roughness: 0.4, clearcoat: 0.25, clearcoatRoughness: 0.35, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }));
  };
  for (const e of [...EXPRESSOES, 'piscadaFechada']) matRosto(e);
  // ---------- rostos de meme (ALTIWYRE) na casca do rosto ----------
  const pack = await (await fetch('/assets/rostos/pack.json')).json();
  const memes = {};
  const matMeme = async (m) => {
    if (memes[m]) return memes[m];
    const im = await img(`/assets/rostos/${pack.MEME[m - 1]}.png`);
    const cv = canvas(FW, FH), g = cv.getContext('2d');
    const w = FW * 0.93, h = FH * 0.6, cy = FH * 0.54;     // decal cobre ~±60° da frente e ~60% da altura da cabeça
    if (m === 124) { g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 9; for (const q of [-0.115, 0.115]) { g.beginPath(); g.ellipse(FW / 2 + q * w, cy - h * 0.13, w * 0.095, h * 0.16, 0, 0, 7); g.fill(); g.stroke(); } }   // olho branco atrás do cifrão
    g.drawImage(im, FW / 2 - w / 2, cy - h / 2, w, h);
    const t = texDe(cv); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return (memes[m] = new THREE.MeshPhysicalMaterial({ map: t, transparent: true, roughness: 0.45, clearcoat: 0.2, clearcoatRoughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }));
  };
  await Promise.all([...new Set(Object.values(ROSTO_MEME).flat())].map(matMeme));

  const matPele = (cor) => new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.42, clearcoat: 0.22, clearcoatRoughness: 0.35, sheen: 0.25, sheenColor: new THREE.Color('#ffd9c2') });
  const matTecido = (cor, nt = NT.calca) => new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.85, normalMap: nt, normalScale: new THREE.Vector2(0.7, 0.7), sheen: 0.5, sheenRoughness: 0.5, sheenColor: new THREE.Color('#9aa0b0') });
  const bonecos = {};

  function monta(nome, o) {
    let donor = null;
    if (!o.careca) {
      donor = C.ator(o.doador, { x: 0, z: -9999, y: -500, ang: 0 }, 'empe', 'neutro', null, false, { semLuva: true });
      if (!donor.partes?.Head) return null;     // ainda descobrindo
      donor.grupo.visible = false;
    }
    const raiz = new THREE.Group(); raiz.name = 'R6HD_' + nome; cena.add(raiz);
    const pele = matPele(o.pele || PELE_HD);
    const mCam = o.camisa === 'budu' ? matCamisaBudu : MOLDES[o.camisa];
    const mCal = MOLDES[o.calca] || (C.VIDA && /^#/.test(o.calca || '') && o.tenis !== false ? calcaRica(o.calca) : null);
    const camisa = mCam || matTecido(o.camisa || '#888', NT.camisa);
    const calca = mCal || matTecido(o.calca || '#18181c');
    const junta = (x, y, z) => { const j = new THREE.Group(); j.position.set(x, y, z); return j; };
    const malha = (geo, m, y = -1) => { const k = new THREE.Mesh(geo, m); k.position.y = y; k.castShadow = k.receiveShadow = true; return k; };
    // torso de 2 a 4; quadril em 2
    const torso = junta(0, 3, 0); raiz.add(torso); torso.add(malha(mCam ? GEO.torsoT : GEO.torso, camisa, 0));
    if (o.cinto !== false) {
      const c = malha(GEO.cinto, matTecido('#121214'), -0.9); torso.add(c);
      const f = malha(GEO.fivela, new THREE.MeshPhysicalMaterial({ color: '#d9dce2', metalness: 1, roughness: 0.25 }), -0.9); f.position.z = -0.53; torso.add(f);
      const fu = malha(GEO.fivelaFuro, new THREE.MeshStandardMaterial({ color: '#121214', roughness: 0.6 }), -0.9); fu.position.z = -0.545; torso.add(fu);
    }
    const braco = (lado) => {
      const j = junta(lado * 1.5, 0.5, 0); torso.add(j);
      if (mCam) j.add(malha(lado > 0 ? GEO.bDirT : GEO.bEsqT, camisa));
      else if (o.mangaCurta) { j.add(malha(caixa(1, 0.85, 1, 0.1), camisa, -0.425)); j.add(malha(caixa(0.98, 1.2, 0.98, 0.1), pele, -1.4)); }
      else j.add(malha(GEO.membro, camisa));
      return j;
    };
    const bD = braco(1), bE = braco(-1), mangas = [];
    if (C.VIDA && (o.camisa === 'budu' || o.barra)) for (const j of [bD, bE]) {   // barra da manga solta: balança com o braço
      const N = 40, L = 4, g = new THREE.BufferGeometry(), ix = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * L * 3), 3)); for (let i = 0; i < L - 1; i++) for (let k = 0; k < N; k++) { const a = i * N + k, b2 = i * N + (k + 1) % N; ix.push(a, b2, a + N, b2, b2 + N, a + N); } g.setIndex(ix);
      const uv = new Float32Array(N * L * 2); for (let i = 0; i < L; i++) for (let k = 0; k < N; k++) { uv[(i * N + k) * 2] = Math.abs(k / N * 2 - 1) * 4; uv[(i * N + k) * 2 + 1] = 1 - i / (L - 1); } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      const mt = new THREE.MeshStandardMaterial({ map: barraManga(o.camisa === 'budu' ? null : o.barra), side: THREE.DoubleSide, roughness: 0.8 }); mt.userData.forca = 0.08; const m = new THREE.Mesh(g, mt); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; j.add(m); mangas.push({ j, g, N, L });
    }
    const perna = (lado) => {
      const j = junta(lado * 0.5, 2, 0); raiz.add(j); if (o.semPernas) return j;
      if (o.tenis === false) j.add(malha(GEO.membro, calca));
      else {
        j.add(malha(mCal ? (lado > 0 ? GEO.pDirT : GEO.pEsqT) : GEO.perna, calca, -0.81));
        const t = malha(GEO.tenis, new THREE.MeshPhysicalMaterial({ color: o.corTenis || '#f2f2f4', roughness: 0.55, clearcoat: 0.3 }), -1.79); j.add(t);
        const s = malha(GEO.sola, new THREE.MeshStandardMaterial({ color: '#8d9098', roughness: 0.7 }), -1.965); j.add(s);
        const fx = malha(caixa(1.03, 0.07, 1.05, 0.03), new THREE.MeshStandardMaterial({ color: '#b4b8c0', roughness: 0.6 }), -1.66); j.add(fx);
      }
      return j;
    };
    const pD = perna(1), pE = perna(-1);
    const pescoco = junta(0, 1, 0); torso.add(pescoco);
    const cab = new THREE.Group(); cab.position.y = CH - 0.04; pescoco.add(cab);
    cab.add(malha(o.estilo === 'anime' ? GEO.cabecaA : GEO.cabeca, pele, 0));
    const face = new THREE.Mesh(o.estilo === 'anime' ? GEO.rostoA : GEO.rosto, matRosto('neutro')); face.renderOrder = 2; cab.add(face);
    // cabelo real do pacote: mesma posição relativa, escalado pela cabeça maior
    if (donor) {
      const hs = donor.def.partes.Head.s;
      const cabelo = new THREE.Group(); const kc = o.escCabelo || 1;
      cabelo.scale.set(2 * CR / hs[0] * 1.0 * kc, 2 * CH / hs[1] * 0.96 * kc, 2 * CR / hs[2] * 1.0 * kc);
      cabelo.position.set(0, o.cabeloY ?? 0.02, o.cabeloZ ?? 0); cab.add(cabelo); cab.userData.cabelo = cabelo;
      donor.partes.Head.children.forEach((m, i) => {
        if (m === donor.placa || (m.isMesh && m.matrixAutoUpdate && i === 0)) return;
        if (m.isMesh && m.matrixAutoUpdate && !m.children.length && m.geometry?.type === 'LatheGeometry') return;
        const c = m.clone(true);
        c.traverse(k => { if (k.isMesh) { k.material = k.material.clone(); k.material.roughness = Math.min(k.material.roughness ?? 0.6, 0.55); k.castShadow = !C.VIDA; if (o.corCabelo) { k.material.vertexColors = false; k.material.color.set(o.corCabelo); } } });
        cabelo.add(c);
      });
    }
    const feito = { mangas, nome, raiz, torso, bD, bE, pD, pE, pescoco, cab, face, calca, pele, o }; if (o.monta) o.monta(feito, { malha, caixa, NT, CR, CH }); return feito;
  }

  function posa(b, pes, pose, rosto, extra, T, o) {
    const P = typeof pose === 'string' ? (C.POSES[pose] || C.POSES.empe) : pose;
    const J = {}; for (const src of [P, extra || {}]) for (const n in src) { const v = src[n]; J[n] = (J[n] || [0, 0, 0]).map((x, i) => x + v[i]); }
    const g = (n) => J[n] || [0, 0, 0];
    const s = b.semente, resp = Math.sin(T * 2.2 + s) * 0.5 + 0.5, vivo = o.vivo ?? 1;
    b.raiz.position.set(pes.x, (pes.y || 0) + (pes.pulo || 0), pes.z); b.raiz.rotation.set(pes.inclina || 0, pes.ang || 0, 0, 'YXZ');
    const ombro = (j, v, cot, lado) => { j.rotation.set(rad(v[0] + cot[0] * 0.45 + Math.sin(T * 1.7 + s + lado) * 2 * vivo), rad(v[1]), rad(v[2] + lado * (1.5 + resp * 1.5) * vivo), 'XYZ'); };
    ombro(b.bD, g('RightShoulder'), g('RightElbow'), 1); ombro(b.bE, g('LeftShoulder'), g('LeftElbow'), -1);
    const quad = (j, v) => j.rotation.set(rad(v[0]), rad(v[1]), rad(v[2]), 'XYZ');
    quad(b.pD, g('RightHip')); quad(b.pE, g('LeftHip'));
    const w = g('Waist'); b.torso.rotation.set(rad(w[0]), rad(w[1]), rad(w[2]));
    b.torso.position.y = 3 + resp * 0.03 * vivo; const es = o.estica || 0; b.raiz.scale.set((o.escala || 1) * (1 - es * 0.55), (o.escala || 1) * (1 + es), (o.escala || 1) * (1 - es * 0.55));
    const F = C.VIDA && o.fala ? C.boca(T) : null, enf = F ? F.v : 0; if (C.VIDA) { b.torso.children[0].scale.set(1 + resp * 0.012, 1, 1 + resp * 0.03); }
    const n = g('Neck'); b.pescoco.rotation.set(rad(-n[0] * 0.8 + Math.sin(T * 0.9 + s) * 2 * vivo - (enf - 0.35 * !!F) * 7), rad(n[1] + Math.sin(T * 0.6 + s * 2) * 5 * vivo), rad(n[2] + Math.sin(T * 1.1 + s) * 1.5 * vivo), 'YXZ');
    // rosto: piscada automática a cada ~3 s (só nos rostos de olho aberto); fala alterna boca
    let e = rosto;
    if (C.VIDA && o.desenhado === true && (o.estilo === 'anime' ? ANIME : VIVO)[rosto]) { b.exp = rosto; if (C.HIST) return; b.falaAgora = F; b.oFace = o; return; }   // rosto vivo: desenhado em aplica(), já sabendo a expressão de antes
    b.exp = null; if (o.desenhado !== true) {          // padrão: rostos de meme. rosto = nome da reação, {m: número} ou [reação, variante]
      let m;
      if (typeof rosto === 'object' && rosto.m) m = rosto.m;
      else if (Array.isArray(rosto)) m = (ROSTO_MEME[rosto[0]] || ROSTO_MEME.neutro)[rosto[1] || 0];
      else m = (ROSTO_MEME[rosto] || ROSTO_MEME.neutro)[o.variante || 0];
      if (o.fala && !C.VIDA && Math.floor(T * 7) % 2) m = ROSTO_MEME.falando[0];
      b.face.scale.y = F ? 1 + F.a * 0.06 : 1; b.face.position.y = F ? -F.a * 0.03 : 0; b.face.material = memes[m]; return;
    }
    if (o.fala && Math.floor(T * 7) % 2) e = 'falando';
    const pisca = o.piscar !== false && ['neutro', 'feliz', 'falando', 'esperto', 'determinado', 'triste'].includes(e) && ((T + s) % 3.1) < 0.11;
    b.face.material = pisca ? matRosto('piscadaFechada') : (o.olhar ? matRosto(e, { olhar: o.olhar }) : matRosto(e));
  }

  // ---------- física: cabelo, manga e o que mais quiser arrasto. Usa o último meio segundo de movimento (motor.js) ----------
  const V3 = THREE.Vector3, ME = THREE.Matrix4;
  // mola puxada pela aceleração de um ponto: devolve o quanto a ponta ficou para trás (vetor no mundo)
  function arrasto(b, chave, local, { f = 3, z = 0.26, ganho = 1, ar = 0.012, max = 0.3 } = {}) {
    const L = b.hist, P = L.map(a => local.clone().applyMatrix4(a[chave])), x = new V3(), v = new V3(), w = 6.2832 * f; for (let i = 2; i < P.length; i++) { const d0 = Math.max(1e-3, L[i].T - L[i - 1].T), d1 = Math.max(1e-3, L[i - 1].T - L[i - 2].T), va = P[i].clone().sub(P[i - 1]).divideScalar(d0), vb = P[i - 1].clone().sub(P[i - 2]).divideScalar(d1), a = va.clone().sub(vb).divideScalar(d0); if (a.length() > 900) a.setLength(900); if (va.length() > 60) { x.set(0, 0, 0); v.set(0, 0, 0); continue; }
      for (let s = 0; s < 5; s++) { const h = d0 / 5; v.addScaledVector(x, -w * w * h).addScaledVector(v, -2 * z * w * h).addScaledVector(a, -ganho * h).addScaledVector(va, -ar * w * w * h); x.addScaledVector(v, h); } }
    if (!isFinite(x.x + x.y + x.z)) x.set(0, 0, 0); if (x.length() > max) x.setLength(max); return x; }
  const paraLocal = (x, m) => x.clone().applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(new ME().extractRotation(m)).invert());
  if (C.VIDA) (cena.userData.fisica ??= []).push({
    limpa() { for (const n in bonecos) bonecos[n].hist = []; },
    amostra(T) { for (const n in bonecos) { const b = bonecos[n]; b.hist ??= []; if (!b.raiz.visible) continue; b.raiz.updateMatrixWorld(true); b.hist.push({ T, cab: b.cab.matrixWorld.clone(), torso: b.torso.matrixWorld.clone(), bD: b.bD.matrixWorld.clone(), bE: b.bE.matrixWorld.clone(), exp: b.exp }); } },
    aplica(T) { const pe = cena.userData.pesU?.value; let ip = 0; if (pe) for (const q of pe) q.w = 0;
      for (const n in bonecos) { const b = bonecos[n]; if (!b.raiz.visible || !b.hist?.length) continue; if (pe && ip < 3) pe[ip++].set(b.raiz.position.x, 0, b.raiz.position.z, 1);
        const cb = b.cab.userData.cabelo; if (cb?.userData.fio) cb.userData.fio.copy(paraLocal(arrasto(b, 'cab', new V3(0, 0.6, 0), { f: 2.6, z: 0.75, ganho: 0.8, ar: 0.003, max: 0.13 }), b.cab.matrixWorld)); else if (cb) { const d = paraLocal(arrasto(b, 'cab', new V3(0, 1.1, 0), { f: 3.1, z: 0.22, ganho: 1.25, ar: 0.004, max: 0.34 }), b.cab.matrixWorld);   // entorta de baixo para cima: a raiz fica, a ponta balança
          const s = cb.scale, y0 = -0.1, m = new ME().set(1, d.x * 0.9, 0, -d.x * 0.9 * y0, 0, 1 + d.y * 0.55, 0, -d.y * 0.55 * y0, 0, d.z * 0.9, 1, -d.z * 0.9 * y0, 0, 0, 0, 1); cb.matrixAutoUpdate = false; cb.matrix.copy(m).multiply(new ME().compose(cb.position, new THREE.Quaternion(), s)); cb.matrixWorldNeedsUpdate = true; }
        b.mangas.forEach(({ j, g, N, L }, i) => { const ch = i ? 'bE' : 'bD', d = paraLocal(arrasto(b, ch, new V3(0, -1.4, 0), { f: 3.6, z: 0.24, ganho: 0.8, ar: 0.003, max: 0.13 }), j.matrixWorld), p = g.attributes.position;
          for (let r = 0; r < L; r++) for (let k = 0; k < N; k++) { const v = r / (L - 1), a = k / N * 6.2832, c = Math.cos(a), se = Math.sin(a), R0 = 0.514 + v * 0.05 + Math.sin(a * 5 + T * 2.1 + i) * 0.013 * v, q = Math.pow(Math.pow(Math.abs(c), 11) + Math.pow(Math.abs(se), 11), -1 / 11); p.setXYZ(r * N + k, c * q * R0 + d.x * v, -0.98 - v * 0.42 + d.y * v * 0.4 + Math.sin(a * 3 + T * 1.7) * 0.012 * v, se * q * R0 + d.z * v); } p.needsUpdate = true; g.computeVertexNormals(); });
        if (b.panos) for (const f of b.panos) f(b, T, arrasto, paraLocal);
        if (b.exp) rostoVivo(b, T); } },
  });
  const hz = (n) => { const v = Math.sin(n * 91.345 + 12.7) * 43758.5453; return v - Math.floor(v); };
  function rostoVivo(b, T) {
    if (!b.vivoMat) { const cv = canvas(FW, FH), t = texDe(cv); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; b.vivoCv = cv; b.vivoMat = new THREE.MeshPhysicalMaterial({ map: t, transparent: true, roughness: 0.4, clearcoat: 0.25, clearcoatRoughness: 0.35, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }); b.vivoTex = t; }
    const o = b.oFace, s = b.semente, H = b.hist; let A = b.exp, tc = -9; for (let i = H.length - 1; i > 0; i--) if (H[i].exp && H[i - 1].exp && H[i].exp !== H[i - 1].exp) { A = H[i - 1].exp; tc = (H[i].T + H[i - 1].T) / 2; break; }
    const x = Math.min(1, (T - tc) / 0.2), k = tc < 0 && A === b.exp ? 1 : x >= 1 ? 1 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
    let fecha = 0; if (o.piscar !== false && !['susto', 'gritando'].includes(b.exp)) { const q = (T + s) / 2.7, c = Math.floor(q), t0 = 0.25 + hz(c + s) * 0.5; for (const tp of hz(c * 3 + s) > 0.75 ? [t0, t0 + 0.09] : [t0]) { const d = ((q - c) - tp) * 2.7; if (d > -0.07 && d < 0.13) fecha = Math.max(fecha, d < 0 ? 1 + d / 0.07 : d < 0.04 ? 1 : 1 - (d - 0.04) / 0.09); } }
    let olhar = o.olhar; if (!olhar) { const q = (T + s * 2) / 1.35, c = Math.floor(q), w = Math.min(1, (q - c) * 1.35 / 0.07), p = (n) => [(hz(n + s) - 0.5) * (hz(n * 5 + s) > 0.45 ? 1.5 : 0.2), (hz(n * 7 + s) - 0.5) * 0.9]; const a = p(c - 1), d = p(c); olhar = [a[0] + (d[0] - a[0]) * w, a[1] + (d[1] - a[1]) * w]; }   // o olho pula de um ponto a outro
    const F = b.falaAgora; desenhaRosto(b.exp, { cv: b.vivoCv, olhar, corSob: o.corSob, estilo: o.estilo, cilios: o.cilios, marca: o.marca, corOlho: o.corOlho, olhoEstilo: o.olhoEstilo, vivo: { A: (o.estilo === 'anime' ? ANIME : VIVO)[A], B: (o.estilo === 'anime' ? ANIME : VIVO)[b.exp], k, fecha, fala: F, enfase: F ? Math.max(0, F.v - 0.45) * 1.8 : 0 } }); b.vivoTex.needsUpdate = true;
    b.face.material = b.vivoMat; b.face.scale.y = 1; b.face.position.y = 0;
  }

  const R = {
    _op: {},
    ator(nome, pes, pose = 'empe', rosto = 'neutro', extra = null, o = {}) {
      if (!R._op[nome] || (Object.keys(o).length > Object.keys(R._op[nome]).length && !bonecos[nome])) R._op[nome] = { ...(R._op[nome] || {}), ...o };
      if (!bonecos[nome]) { const b = monta(nome, R._op[nome]); if (!b) return { pes, altura: () => 5.6, ponto: () => C.V(pes.x, 5, pes.z) }; b.semente = nome.length * 1.7; bonecos[nome] = b; }
      const b = bonecos[nome]; b.raiz.visible = true; b.pes = pes; const esc = o.escala || 1;
      posa(b, pes, pose, rosto, extra, C.T, { ...b.o, fala: false, ...o });
      return { b, cab: b.cab, pele: b.pele, pes, raiz: b.raiz, altura: () => 5.6 * esc, ponto: (parte = 'Head', off = [0, 0, 0]) => { b.raiz.updateMatrixWorld(true); return new THREE.Vector3(...off).applyMatrix4(b.cab.matrixWorld); } };
    },
    molde: carregaMolde,
    moldeCanvas, tecidoRico, texDe, canvas, MOLDES,
    caixa,
    TPL,
    rostoCanvas: desenhaRosto,
    inicio() { for (const n in bonecos) bonecos[n].raiz.visible = false; },
  };
  return R;
}
