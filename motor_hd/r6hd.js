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
  // ---------- membros com cotovelo e joelho (opção juntas: true) ----------
  const corte = (R, a, b) => { const o = {}; for (const f of ['f', 'b', 'l', 'r']) { const [x, y, w] = R[f]; o[f] = [x, y + 128 * a, w, 128 * (b - a)]; } const tira = (t) => { const [x, y, w] = R.f; return [x, y + 128 * t - 2, w, 3]; }; o.u = a ? tira(a + 0.03) : R.u; o.d = b < 1 ? tira(b) : R.d; return o; };
  const JG = { cil: (() => { const g = new THREE.CylinderGeometry(0.455, 0.455, 0.88, 28); g.rotateZ(Math.PI / 2); return g; })(), bola: new THREE.SphereGeometry(0.465, 28, 20), quadril: (() => { const g = new THREE.CylinderGeometry(0.465, 0.465, 0.93, 28); g.rotateZ(Math.PI / 2); return g; })(),
    bracoC: caixa(0.98, 0.96, 0.98, 0.09), bracoB: caixa(0.95, 0.96, 0.95, 0.09), pernaC: caixa(0.98, 0.96, 0.98, 0.09), pernaB: caixa(0.95, 0.58, 0.95, 0.08) };
  for (const l of ['bDir', 'bEsq']) { JG[l + 'C'] = caixa(0.98, 0.96, 0.98, 0.09, corte(TPL[l], 0, 0.48)); JG[l + 'B'] = caixa(0.95, 0.96, 0.95, 0.09, corte(TPL[l], 0.52, 1)); JG[l + 'PC'] = caixa(0.98, 0.96, 0.98, 0.09, corte(TPL[l], 0, 0.48)); JG[l + 'PB'] = caixa(0.95, 0.58, 0.95, 0.08, corte(TPL[l], 0.52, 0.81)); }
  // cabeça: cápsula de quinas bem redondas
  { const pts = [], ns = 14; pts.push(new THREE.Vector2(0, -CH));
    for (let i = 0; i <= ns; i++) { const a = -Math.PI / 2 + i / ns * Math.PI / 2; pts.push(new THREE.Vector2(CR - CQ + Math.cos(a) * CQ, -CH + CQ + Math.sin(a) * CQ)); }
    for (let i = 0; i <= ns; i++) { const a = i / ns * Math.PI / 2; pts.push(new THREE.Vector2(CR - CQ + Math.cos(a) * CQ, CH - CQ + Math.sin(a) * CQ)); } pts.push(new THREE.Vector2(0, CH));
    GEO.cabeca = new THREE.LatheGeometry(pts, 72); GEO.cabeca.computeVertexNormals();
    // casca do rosto: mesma forma 0,4% maior, UV cilíndrico de frente (θ de -1.3 a 1.3 rad, y de -CH a CH)
    const f = GEO.cabeca.clone(); f.scale(1.006, 1.002, 1.006); const p = f.attributes.position, uv = f.attributes.uv;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const th = Math.atan2(x, -z); uv.setXY(i, 0.5 - th / 2.6, 0.5 + y / (2 * CH)); }
    GEO.rosto = f; }

  // ---------- rostos desenhados ----------
  const FW = 1024, FH = 1024, PX = FW / (2.6 * CR);          // pixels por stud na faixa do rosto
  const fx_ = (x) => FW / 2 + x * PX, fy_ = (y) => FH / 2 - y * (FH / (2 * CH));
  function desenhaRosto(exp, o = {}) {
    const cv = canvas(FW, FH), g = cv.getContext('2d');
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
    const mCal = MOLDES[o.calca];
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
      if (o.juntas) {   // ombro encaixado no tronco (bola escondida) + cotovelo
        const j = junta(lado * 1.46, 0.5, 0), n = lado > 0 ? 'bDir' : 'bEsq', mj = matTecido(o.corJunta || o.camisa || '#888', NT.camisa); torso.add(j);
        const bo = malha(JG.bola, mj, 0); bo.position.x = -lado * 0.14; j.add(bo); j.add(malha(mCam ? JG[n + 'C'] : JG.bracoC, camisa, 0.02));
        const c = junta(0, -0.5, 0); j.add(c); c.add(malha(JG.cil, mj, 0)); c.add(malha(mCam ? JG[n + 'B'] : JG.bracoB, o.mangaCurta ? pele : camisa, -0.52)); j.userData.dobra = c; return j;
      }
      const j = junta(lado * 1.5, 0.5, 0); torso.add(j);
      if (mCam) j.add(malha(lado > 0 ? GEO.bDirT : GEO.bEsqT, camisa));
      else if (o.mangaCurta) { j.add(malha(caixa(1, 0.85, 1, 0.1), camisa, -0.425)); j.add(malha(caixa(0.98, 1.2, 0.98, 0.1), pele, -1.4)); }
      else j.add(malha(GEO.membro, camisa));
      return j;
    };
    const bD = braco(1), bE = braco(-1);
    const perna = (lado) => {
      const j = junta(lado * 0.5, 2, 0); raiz.add(j);
      if (o.juntas) {   // quadril encaixado + joelho
        const n = lado > 0 ? 'bDir' : 'bEsq', mj = matTecido(o.corJoelho || o.calca || '#18181c'); j.position.x = lado * 0.495; j.add(malha(JG.quadril, mj, 0)); j.add(malha(mCal ? JG[n + 'PC'] : JG.pernaC, calca, -0.48));
        const c = junta(0, -1, 0); j.add(c); c.add(malha(JG.cil, mj, 0)); c.add(malha(mCal ? JG[n + 'PB'] : JG.pernaB, calca, -0.33)); j.userData.dobra = c; const pe = junta(0, 0, 0); c.add(pe); c.userData.pe = pe;
        pe.add(malha(GEO.tenis, new THREE.MeshPhysicalMaterial({ color: o.corTenis || '#f2f2f4', roughness: 0.55, clearcoat: 0.3 }), -0.79)); pe.add(malha(GEO.sola, new THREE.MeshStandardMaterial({ color: '#8d9098', roughness: 0.7 }), -0.965)); pe.add(malha(caixa(1.03, 0.07, 1.05, 0.03), new THREE.MeshStandardMaterial({ color: '#b4b8c0', roughness: 0.6 }), -0.66)); return j;
      }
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
    cab.add(malha(GEO.cabeca, pele, 0));
    const face = new THREE.Mesh(GEO.rosto, matRosto('neutro')); face.renderOrder = 2; cab.add(face);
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
        c.traverse(k => { if (k.isMesh) { k.material = k.material.clone(); k.material.roughness = Math.min(k.material.roughness ?? 0.6, 0.55); k.castShadow = true; if (o.corCabelo) { k.material.vertexColors = false; k.material.color.set(o.corCabelo); } } });
        cabelo.add(c);
      });
    }
    return { nome, raiz, torso, bD, bE, pD, pE, pescoco, cab, face, calca, pele, o };
  }

  function posa(b, pes, pose, rosto, extra, T, o) {
    const P = typeof pose === 'string' ? (C.POSES[pose] || C.POSES.empe) : pose;
    const J = {}; for (const src of [P, extra || {}]) for (const n in src) { const v = src[n]; J[n] = (J[n] || [0, 0, 0]).map((x, i) => x + v[i]); }
    const g = (n) => J[n] || [0, 0, 0];
    const s = b.semente, resp = Math.sin(T * 2.2 + s) * 0.5 + 0.5, vivo = o.vivo ?? 1;
    b.raiz.position.set(pes.x, (pes.y || 0) + (pes.pulo || 0), pes.z); b.raiz.rotation.set(pes.inclina || 0, pes.ang || 0, 0, 'YXZ');
    const ombro = (j, v, cot, lado) => { j.rotation.set(rad(v[0] + cot[0] * 0.45 + Math.sin(T * 1.7 + s + lado) * 2 * vivo), rad(v[1]), rad(v[2] + lado * (1.5 + resp * 1.5) * vivo), 'XYZ'); };
    if (b.o.juntas) { const Z = [0, 0, 0]; ombro(b.bD, g('RightShoulder'), Z, 1); ombro(b.bE, g('LeftShoulder'), Z, -1); for (const [j, n, m] of [[b.bD, 'RightElbow', 5], [b.bE, 'LeftElbow', 5], [b.pD, 'RightKnee', 0], [b.pE, 'LeftKnee', 0]]) { const v = g(n); j.userData.dobra.rotation.set(rad(v[0] + m), rad(v[1]), rad(v[2])); } }
    else { ombro(b.bD, g('RightShoulder'), g('RightElbow'), 1); ombro(b.bE, g('LeftShoulder'), g('LeftElbow'), -1); }
    const quad = (j, v) => j.rotation.set(rad(v[0]), rad(v[1]), rad(v[2]), 'XYZ');
    quad(b.pD, g('RightHip')); quad(b.pE, g('LeftHip'));
    const w = g('Waist'); b.torso.rotation.set(rad(w[0]), rad(w[1]), rad(w[2]));
    b.torso.position.y = 3 + resp * 0.03 * vivo;
    const n = g('Neck'); b.pescoco.rotation.set(rad(-n[0] * 0.8 + Math.sin(T * 0.9 + s) * 2 * vivo), rad(n[1] + Math.sin(T * 0.6 + s * 2) * 5 * vivo), rad(n[2] + Math.sin(T * 1.1 + s) * 1.5 * vivo), 'YXZ');
    // rosto: piscada automática a cada ~3 s (só nos rostos de olho aberto); fala alterna boca
    let e = rosto;
    if (o.desenhado !== true) {          // padrão: rostos de meme. rosto = nome da reação, {m: número} ou [reação, variante]
      let m;
      if (typeof rosto === 'object' && rosto.m) m = rosto.m;
      else if (Array.isArray(rosto)) m = (ROSTO_MEME[rosto[0]] || ROSTO_MEME.neutro)[rosto[1] || 0];
      else m = (ROSTO_MEME[rosto] || ROSTO_MEME.neutro)[o.variante || 0];
      if (o.fala && Math.floor(T * 7) % 2) m = ROSTO_MEME.falando[0];
      b.face.material = memes[m]; return;
    }
    if (o.fala && Math.floor(T * 7) % 2) e = 'falando';
    const pisca = o.piscar !== false && ['neutro', 'feliz', 'falando', 'esperto', 'determinado', 'triste'].includes(e) && ((T + s) % 3.1) < 0.11;
    b.face.material = pisca ? matRosto('piscadaFechada') : (o.olhar ? matRosto(e, { olhar: o.olhar }) : matRosto(e));
  }

  const R = {
    _op: {},
    ator(nome, pes, pose = 'empe', rosto = 'neutro', extra = null, o = {}) {
      if (!R._op[nome] || (Object.keys(o).length > Object.keys(R._op[nome]).length && !bonecos[nome])) R._op[nome] = { ...(R._op[nome] || {}), ...o };
      if (!bonecos[nome]) { const b = monta(nome, R._op[nome]); if (!b) return { pes, altura: () => 5.6, ponto: () => C.V(pes.x, 5, pes.z) }; b.semente = nome.length * 1.7; bonecos[nome] = b; }
      const b = bonecos[nome]; b.raiz.visible = true; b.pes = pes; const esc = o.escala || 1; b.raiz.scale.setScalar(esc);
      posa(b, pes, pose, rosto, extra, C.T, { ...b.o, ...o });
      return { b, cab: b.cab, pele: b.pele, pes, raiz: b.raiz, altura: () => 5.6 * esc, ponto: (parte = 'Head', off = [0, 0, 0]) => { b.raiz.updateMatrixWorld(true); return new THREE.Vector3(...off).applyMatrix4(b.cab.matrixWorld); } };
    },
    molde: carregaMolde,
    moldeCanvas,
    TPL,
    rostoCanvas: desenhaRosto,
    inicio() { for (const n in bonecos) bonecos[n].raiz.visible = false; },
  };
  return R;
}
