// comum.js — kit do vídeo "Nesse mundo, o seu cabelo é o seu poder" (R6 HD, rostos de meme)
// Mundo (x, z):  pátio da academia em (0, 0) com a fachada em z = -46 · estátua em (0, -24)
//                estacionamento em (70, 0) · ginásio em (-80, 0) · casa (parede azul / varanda) em (140, 0) · rua do ônibus em (220, 0)
import { criaR6HD } from '/vizinhos/motor_hd/r6hd.js';

// ---------------- animação cartoon ----------------
// curvas
export const ease = {
  inOut: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
  out: (u) => 1 - Math.pow(1 - u, 3), in: (u) => u * u * u,
  back: (u) => { const c = 2.2; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); },       // passa do ponto e volta
  elastic: (u) => (u === 0 || u === 1 ? u : Math.pow(2, -9 * u) * Math.sin((u * 10 - 0.75) * (2 * Math.PI) / 3) + 1),
};
const cl = (x) => Math.max(0, Math.min(1, x));
// chaves: [[t, valor, curva?], ...] — valor número, array ou {Junta: [x,y,z]}; curva do trecho que CHEGA nessa chave
export function chave(T, ks) {
  if (T <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) { const [t1, v1, c] = ks[i], [t0, v0] = ks[i - 1];
    if (T <= t1) { const u = (ease[c || 'inOut'])(cl((T - t0) / (t1 - t0))); return mix(v0, v1, u); } }
  return ks[ks.length - 1][1];
}
function mix(a, b, u) {
  if (typeof a === 'number') return a + (b - a) * u;
  if (Array.isArray(a)) return a.map((x, i) => x + (b[i] - x) * u);
  const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = mix(a[k] || [0, 0, 0], b[k] || [0, 0, 0], u); return o;
}
// golpe com antecipação: 0 → recua (-0.4) → solta passando do ponto (1.15) → assenta em 1
export function golpe(T, t0, { prep = 0.28, solta = 0.1, assenta = 0.35 } = {}) {
  if (T < t0 - prep) return 0;
  if (T < t0) return -0.4 * ease.out(cl((T - (t0 - prep)) / prep));
  if (T < t0 + solta) return -0.4 + 1.55 * ease.out(cl((T - t0) / solta));
  return 1.15 - 0.15 * ease.inOut(cl((T - t0 - solta) / assenta));
}
// snap zoom: fov aperta rápido (in) e volta rápido (out) — devolve o multiplicador do fov
export function snap(T, tIn, tOut = tIn + 0.6, k = 0.62) {
  if (T < tIn) return 1;
  if (T < tIn + 0.09) return 1 - (1 - k) * ease.out((T - tIn) / 0.09);
  if (T < tOut) return k;
  if (T < tOut + 0.1) return k + (1 - k) * ease.out((T - tOut) / 0.1);
  return 1;
}
// balanço cartoon do corpo enquanto parado (respiração exagerada, peso de um pé pro outro)
export const vivo = (T, s = 1, f = 1) => ({ Waist: [Math.sin(T * 2.1 * f) * 3 * s, Math.sin(T * 1.3 * f) * 6 * s, Math.sin(T * 1.7 * f) * 3 * s], RightShoulder: [Math.sin(T * 2.3 * f) * 5 * s, 0, 3 * s], LeftShoulder: [Math.sin(T * 2.3 * f + 1) * 5 * s, 0, 3 * s] });

export const RANK = { vermelho: '#ff1f1a', azul: '#1f8bff', dourado: '#ffbf1a', branco: '#f4f8ff' };

export async function kit(C) {
  if (C.__kit) return C.__kit;
  return (C.__kit = montaKit(C));
}
async function montaKit(C) {
  const { THREE, V } = C; const cena = C.fx.cena;
  const R = await criaR6HD(C);
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const tex = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const M = (cor, r = 0.75, extra = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: r, ...extra });
  const add = (pai, geo, mat, x, y, z, s = null) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (s) m.scale.set(...s); m.castShadow = m.receiveShadow = true; pai.add(m); return m; };
  const caixaG = new THREE.BoxGeometry(1, 1, 1), esfG = new THREE.SphereGeometry(1, 20, 14), cilG = new THREE.CylinderGeometry(1, 1, 1, 24);

  // ---------------- uniformes (desenhados no template 585x559, em 4x) ----------------
  const K = 4, T = R.TPL;
  function uniforme(nome, { base = '#1a1f2c', trim = null, botao = '#c9ced8', faixa = '#8d96a8', calca = false, golaBranca = true } = {}) {
    const cv = canvas(T.W * K, T.H * K), g = cv.getContext('2d');
    const br = trim ? canvas(T.W * K, T.H * K) : null, gb = br?.getContext('2d');
    g.fillStyle = base; g.fillRect(0, 0, cv.width, cv.height);
    if (gb) { gb.fillStyle = '#000'; gb.fillRect(0, 0, br.width, br.height); }
    const R4 = (r) => r.map(v => v * K);
    const linha = (x1, y1, x2, y2, larg = 5) => {   // linha de neon: cor na textura e no mapa de brilho
      for (const [gg, cor, lw] of [[g, trim || faixa, larg * K], ...(gb ? [[gb, '#ffffff', larg * K]] : [])]) { gg.strokeStyle = cor; gg.lineWidth = lw; gg.lineCap = 'round'; gg.beginPath(); gg.moveTo(x1, y1); gg.lineTo(x2, y2); gg.stroke(); }
    };
    const face = (r, fn) => { const [x, y, w, h] = R4(r); fn(x, y, w, h); };
    if (!calca) {
      const t = T.torso;
      face(t.f, (x, y, w, h) => {
        // dobras e sombra suave
        const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, 'rgba(255,255,255,0.05)'); gr.addColorStop(1, 'rgba(0,0,0,0.18)'); g.fillStyle = gr; g.fillRect(x, y, w, h);
        if (golaBranca) { g.fillStyle = '#f2f2f2'; g.beginPath(); g.moveTo(x + w * 0.4, y); g.lineTo(x + w * 0.5, y + h * 0.16); g.lineTo(x + w * 0.6, y); g.fill(); }
        g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 2 * K; g.beginPath(); g.moveTo(x + w * 0.3, y); g.lineTo(x + w * 0.5, y + h * 0.3); g.lineTo(x + w * 0.7, y); g.stroke();   // lapela
        for (let i = 0; i < 4; i++) for (const cx of [0.37, 0.63]) {   // botões em duas colunas
          const bx = x + w * cx, by = y + h * (0.33 + i * 0.15), r = w * 0.032;
          g.fillStyle = '#0c0e14'; g.beginPath(); g.arc(bx, by + r * 0.25, r * 1.2, 0, 7); g.fill();
          g.fillStyle = botao; g.beginPath(); g.arc(bx, by, r, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(bx - r * 0.3, by - r * 0.3, r * 0.35, 0, 7); g.fill();
        }
        // escudo no peito
        const sx = x + w * 0.8, sy = y + h * 0.24, s = w * 0.08;
        g.fillStyle = '#d8dce4'; g.beginPath(); g.moveTo(sx - s, sy - s); g.lineTo(sx + s, sy - s); g.lineTo(sx + s, sy + s * 0.2); g.quadraticCurveTo(sx, sy + s * 1.4, sx - s, sy + s * 0.2); g.closePath(); g.fill();
        g.fillStyle = trim || '#3b4355'; g.beginPath(); g.moveTo(sx - s * 0.6, sy - s * 0.6); g.lineTo(sx + s * 0.6, sy - s * 0.6); g.lineTo(sx + s * 0.6, sy + s * 0.1); g.quadraticCurveTo(sx, sy + s * 0.9, sx - s * 0.6, sy + s * 0.1); g.closePath(); g.fill();
        if (trim) { linha(x + w * 0.24, y + h * 0.02, x + w * 0.24, y + h * 0.98, 2.2); linha(x + w * 0.76, y + h * 0.02, x + w * 0.76, y + h * 0.98, 2.2); linha(x + w * 0.04, y + h * 0.97, x + w * 0.96, y + h * 0.97, 2.2); }
      });
      face(t.b, (x, y, w, h) => { if (trim) { linha(x + w * 0.25, y + h * 0.1, x + w * 0.25, y + h * 0.95, 2.2); linha(x + w * 0.75, y + h * 0.1, x + w * 0.75, y + h * 0.95, 2.2); linha(x + w * 0.1, y + h * 0.3, x + w * 0.9, y + h * 0.3, 2.2); } });
      for (const lado of ['r', 'l']) face(t[lado], (x, y, w, h) => { if (trim) linha(x + w * 0.5, y + h * 0.05, x + w * 0.5, y + h * 0.95, 2.2); });
      for (const br_ of [T.bDir, T.bEsq]) for (const f of ['f', 'b', 'r', 'l']) face(br_[f], (x, y, w, h) => {
        g.fillStyle = faixa; g.fillRect(x, y + h * 0.36, w, h * 0.05); g.fillRect(x, y + h * 0.45, w, h * 0.05);   // duas faixas cinza na manga
        g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x, y + h * 0.88, w, h * 0.12);                                  // punho
        if (trim) { linha(x, y + h * 0.38, x + w, y + h * 0.38, 2.4); linha(x, y + h * 0.47, x + w, y + h * 0.47, 2.4); linha(x, y + h * 0.88, x + w, y + h * 0.88, 2); }
      });
    } else {
      for (const br_ of [T.bDir, T.bEsq]) for (const f of ['f', 'b', 'r', 'l']) face(br_[f], (x, y, w, h) => {
        g.fillStyle = 'rgba(255,255,255,0.04)'; g.fillRect(x, y, w * 0.5, h);
        if (trim && (f === 'r' || f === 'l')) linha(x + w * 0.5, y, x + w * 0.5, y + h, 2.2);
      });
    }
    return R.moldeCanvas(nome, cv, br, trim || '#ffffff', 2.6);
  }
  // uniformes prontos
  uniforme('farda'); uniforme('fardaCalca', { calca: true });
  for (const [k, c] of Object.entries(RANK)) { uniforme('farda_' + k, { trim: c }); uniforme('calca_' + k, { trim: c, calca: true }); }
  uniforme('farda_lara', { base: '#eef0f4', trim: RANK.dourado, botao: '#d6a21c', faixa: '#c7ccd6', golaBranca: false });
  uniforme('calca_lara', { base: '#1a1f2c', trim: RANK.dourado, calca: true });
  uniforme('terno', { base: '#16181f', botao: '#d4a72c', faixa: '#16181f' });
  { const cv = canvas(T.W * K, T.H * K), g = cv.getContext('2d'); g.fillStyle = '#6e1f2a'; g.fillRect(0, 0, cv.width, cv.height);
    const face = (r, fn) => { const [x, y, w, h] = r.map(v => v * K); fn(x, y, w, h); };
    const riscas = (x, y, w, h) => { g.fillStyle = '#1b1d26'; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(200,200,220,0.18)'; g.lineWidth = 1.5 * K; for (let i = x + 6 * K; i < x + w; i += 9 * K) { g.beginPath(); g.moveTo(i, y); g.lineTo(i, y + h); g.stroke(); } };
    face(T.torso.f, (x, y, w, h) => { riscas(x, y, w, h); g.fillStyle = '#6e1f2a'; g.beginPath(); g.moveTo(x + w * 0.3, y); g.lineTo(x + w * 0.5, y + h * 0.42); g.lineTo(x + w * 0.7, y); g.fill();
      g.fillStyle = '#111'; g.beginPath(); g.moveTo(x + w * 0.47, y + h * 0.05); g.lineTo(x + w * 0.53, y + h * 0.05); g.lineTo(x + w * 0.51, y + h * 0.36); g.lineTo(x + w * 0.49, y + h * 0.36); g.fill();   // gravata
      for (let i = 0; i < 4; i++) { g.fillStyle = '#d9b04a'; g.beginPath(); g.arc(x + w * 0.5, y + h * (0.5 + i * 0.12), w * 0.025, 0, 7); g.fill(); }
      g.strokeStyle = '#e0b84e'; g.lineWidth = 2 * K; g.beginPath(); g.moveTo(x + w * 0.52, y + h * 0.62); g.quadraticCurveTo(x + w * 0.66, y + h * 0.78, x + w * 0.78, y + h * 0.64); g.stroke();
      g.save(); g.translate(x + w * 0.66, y + h * 0.82); g.strokeStyle = '#e0b84e'; g.lineWidth = 2.4 * K; g.beginPath(); g.arc(-w * 0.035, h * 0.06, w * 0.025, 0, 7); g.arc(w * 0.035, h * 0.06, w * 0.025, 0, 7); g.moveTo(-w * 0.03, h * 0.03); g.lineTo(w * 0.02, -h * 0.08); g.moveTo(w * 0.03, h * 0.03); g.lineTo(-w * 0.02, -h * 0.08); g.stroke(); g.restore(); });
    face(T.torso.b, riscas); face(T.torso.r, riscas); face(T.torso.l, riscas);
    for (const br_ of [T.bDir, T.bEsq]) for (const f of ['f', 'b', 'r', 'l']) face(br_[f], (x, y, w, h) => { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x, y + h * 0.42, w, h * 0.06); g.fillStyle = '#f0c6a0'; g.fillRect(x, y + h * 0.5, w, h * 0.5); });
    R.moldeCanvas('barbeiro', cv);
    const cv2 = canvas(T.W * K, T.H * K), g2 = cv2.getContext('2d'); g2.fillStyle = '#1b1d26'; g2.fillRect(0, 0, cv2.width, cv2.height); g2.strokeStyle = 'rgba(200,200,220,0.16)'; g2.lineWidth = 1.5 * K; for (let i = 0; i < cv2.width; i += 9 * K) { g2.beginPath(); g2.moveTo(i, 0); g2.lineTo(i, cv2.height); g2.stroke(); }
    R.moldeCanvas('barbeiroCalca', cv2);
    const cv3 = canvas(T.W * K, T.H * K), g3 = cv3.getContext('2d'); g3.fillStyle = '#f4f4f6'; g3.fillRect(0, 0, cv3.width, cv3.height); R.moldeCanvas('capa', cv3); }

  // ---------------- cabelo de poder: cabelo do Goku (SSJ) na cor do nível + brilho forte da mesma cor ----------------
  const { geoMalha } = await import('/motor/mundo.js');
  const gk = await (await fetch('/assets/malhas/goku_ssj.json')).json();
  const GEO_GOKU = geoMalha(gk.cabelo), GEO_AURA = gk.auraCabelo ? geoMalha(gk.auraCabelo) : null;
  const nmapGoku = await new Promise(ok => new THREE.TextureLoader().load('/vizinhos/fontes/goku/Handle2_nmap.png', ok, undefined, () => ok(null)));
  const fogos = {};
  // ator: o que R.ator devolve · liga: 0..1 (o cabelo nasce) · forca: brilho extra · luz: true põe luz colorida em volta da cabeça
  function cabeloFogo(ator, nome, cor, Tt, { forca = 1, liga = 1, luz = false } = {}) {
    if (!ator?.cab) return;
    let f = fogos[nome];
    if (!f) {
      const c = new THREE.Color(cor), g = new THREE.Group(); ator.cab.add(g);
      const mat = new THREE.MeshStandardMaterial({ color: c.clone(), emissive: c, emissiveIntensity: 0.75, roughness: 0.35, normalMap: nmapGoku, normalScale: new THREE.Vector2(0.4, 0.4) });
      const cab = new THREE.Mesh(GEO_GOKU, mat); cab.castShadow = true; g.add(cab);
      const auras = [];
      for (const [k, op] of [[1.05, 0.16], [1.14, 0.08], [1.28, 0.04]]) {
        const am = new THREE.MeshBasicMaterial({ color: c.clone().multiplyScalar(0.9), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
        const a = new THREE.Mesh(GEO_AURA || GEO_GOKU, am); a.scale.setScalar(k); a.position.y = -0.05 * (k - 1); g.add(a); auras.push([a, op, k]);
      }
      // sem o rosto: a franja do Goku desce na testa; sobe um pouco para não cobrir a cara de meme
      g.scale.set(1.3 / 1.2, (1.46 / 1.2) * 0.98, 1.3 / 1.2); g.position.set(0, 0.06, 0.02);
      let pl = null; if (luz) { pl = new THREE.PointLight(c, 6, 9, 1.6); pl.position.set(0, 1.4, 0); g.add(pl); }
      f = fogos[nome] = { g, mat, auras, pl };
    }
    const vis = liga > 0.01; f.g.visible = vis; const pulsa = 1 + 0.07 * Math.sin(Tt * 9) + 0.04 * Math.sin(Tt * 23);
    f.g.children[0].scale.set(1, Math.max(0.01, liga), 1);
    f.mat.emissiveIntensity = 0.75 * forca * pulsa;
    for (const [a, op, k] of f.auras) { a.material.opacity = op * forca * pulsa * liga; a.scale.set(k * pulsa, k * pulsa * Math.max(0.01, liga), k * pulsa); }
    if (f.pl) f.pl.intensity = 6 * forca * pulsa * liga;
    if (ator.cab.userData.cabelo) ator.cab.userData.cabelo.visible = liga < 0.5;
  }

  // ---------------- cenário ----------------
  C.chao({ cor: [88, 162, 62] });
  // grama com variação (manchas) e caminhos de pedra
  { const cv = canvas(512, 512), g = cv.getContext('2d'); g.fillStyle = '#5aa43e'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `hsla(${95 + Math.random() * 20},${45 + Math.random() * 20}%,${30 + Math.random() * 18}%,0.35)`; g.fillRect(Math.random() * 512, Math.random() * 512, 3, 6); }
    const t = tex(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(160, 160);
    const grama = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 })); grama.rotation.x = -Math.PI / 2; grama.position.y = 0.01; grama.receiveShadow = true; cena.add(grama); }
  const folhas = [M('#3f9a3a'), M('#52b043'), M('#2f8432')];
  function arvore(x, z, k = 1) {
    add(cena, new THREE.CylinderGeometry(0.4 * k, 0.6 * k, 5 * k, 10), M('#7a5232'), x, 2.5 * k, z);
    [[0, 6.2, 0, 3.2], [-2, 5.2, 0.6, 2.3], [2.1, 5.4, -0.4, 2.4], [0.4, 7.8, 0.2, 2.2], [-0.8, 5.6, -1.6, 2.1]].forEach(([a, b, c, r], i) => add(cena, esfG, folhas[i % 3], x + a * k, b * k, z + c * k, [r * k, r * k, r * k]));
  }
  // nuvens fofas
  { const nuv = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#e6eefa', emissiveIntensity: 0.6, fog: false });
    for (const [cx, cz0] of [[0, 0], [140, 0], [220, 0]]) [[-120, 60, -260, 1], [-30, 80, -300, 1.3], [90, 62, -280, 1.1], [190, 88, -330, 1.4], [-220, 92, -340, 1.2], [30, 48, -230, 0.8], [-60, 110, -200, 1], [70, 120, -220, 1.1]].forEach(([x, y, z, k], j) => {
      for (let i = 0; i < 9; i++) { const a = Math.sin(i * 12.9 + j * 7.1), b = Math.cos(i * 4.3 + j); const r = (9 + 6 * Math.abs(b)) * k;
        const m = new THREE.Mesh(esfG, nuv); m.position.set(cx + x + (i - 4) * 9 * k, y + Math.abs(a) * 8 * k - (i % 3 === 0 ? 4 : 0), z + b * 8); m.scale.set(r * 1.2, r * 0.8, r); cena.add(m); } }); }

  // brasão (escudo com chama) para bandeiras
  function brasao(cor) {
    const cv = canvas(256, 512), g = cv.getContext('2d'); g.fillStyle = cor; g.fillRect(0, 0, 256, 512);
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(14, 14, 228, 6); g.fillRect(14, 492, 228, 6);
    g.fillStyle = '#f0f0f0'; g.beginPath(); g.moveTo(58, 150); g.lineTo(198, 150); g.lineTo(198, 250); g.quadraticCurveTo(128, 350, 58, 250); g.closePath(); g.fill();
    g.fillStyle = '#ff8a1a'; g.beginPath(); g.moveTo(128, 175); g.quadraticCurveTo(175, 235, 140, 300); g.quadraticCurveTo(128, 260, 112, 300); g.quadraticCurveTo(82, 235, 128, 175); g.fill();
    g.fillStyle = '#ffd34a'; g.beginPath(); g.moveTo(128, 220); g.quadraticCurveTo(150, 260, 128, 296); g.quadraticCurveTo(106, 260, 128, 220); g.fill();
    return tex(cv);
  }
  const creme = M('#f1e6c8', 0.7), cremeEsc = M('#ddcfae', 0.75), azulT = M('#36508f', 0.55), dour = M('#e0ad35', 0.35, { metalness: 0.6 }), vidro = M('#5f7fb8', 0.2, { metalness: 0.3 }), moldura = M('#fbf6ea', 0.6);
  function janela(pai, x, y, z, w = 2.2, h = 3.4) { add(pai, caixaG, moldura, x, y, z, [w + 0.5, h + 0.5, 0.3]); add(pai, caixaG, vidro, x, y, z + 0.12, [w, h, 0.2]); add(pai, caixaG, moldura, x, y, z + 0.24, [0.18, h, 0.1]); add(pai, caixaG, moldura, x, y + h * 0.1, z + 0.24, [w, 0.16, 0.1]); }
  function torre(pai, x, z, r, h, hc) {
    add(pai, cilG, creme, x, h / 2, z, [r, h, r]);
    add(pai, new THREE.ConeGeometry(r * 1.18, hc, 24), azulT, x, h + hc / 2, z);
    add(pai, esfG, dour, x, h + hc + 0.5, z, [0.5, 0.5, 0.5]);
    for (let i = 0; i < 3; i++) janela(pai, x, h * (0.3 + i * 0.22), z + r * 0.97, 1.4, 2.4);
    const pau = add(pai, cilG, M('#bbbbbb', 0.4, { metalness: 0.5 }), x, h + hc + 2.2, z, [0.08, 3.4, 0.08]);
    add(pai, caixaG, M('#e03a3a', 0.8), x + 0.8, h + hc + 3.3, z, [1.5, 0.9, 0.05]);
  }
  function telhado(pai, x, y, z, w, d, h) { const g = add(pai, new THREE.ConeGeometry(1, 1, 4), azulT, x, y + h / 2, z, [w * 0.72, h, d * 0.72]); g.rotation.y = Math.PI / 4; return g; }
  // ===== academia =====
  const acad = new THREE.Group(); cena.add(acad);
  { const zf = -46;
    add(acad, caixaG, creme, 0, 9, zf, [64, 18, 12]);                       // bloco principal
    add(acad, caixaG, cremeEsc, 0, 0.6, zf + 6.2, [64, 1.2, 0.6]);
    telhado(acad, 0, 18, zf, 64, 12, 7);
    add(acad, caixaG, creme, 0, 13, zf + 3, [16, 26, 14]);                  // corpo central
    telhado(acad, 0, 26, zf + 3, 16, 14, 9);
    add(acad, esfG, dour, 0, 36, zf + 3, [0.8, 0.8, 0.8]);
    // relógio / brasão central
    const bt = brasao('#2b6fd0'); add(acad, new THREE.CircleGeometry(2.4, 32), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.6 }), 0, 21, zf + 10.05);
    // porta em arco
    add(acad, caixaG, M('#5a3d27', 0.6), 0, 3.4, zf + 10.05, [5, 6.8, 0.3]); add(acad, caixaG, moldura, 0, 7.2, zf + 10.1, [6.4, 0.8, 0.4]);
    add(acad, caixaG, M('#f8f2e2', 0.6), 0, 9.2, zf + 10.1, [9, 1.6, 0.2]);
    // janelas
    for (let fila = 0; fila < 2; fila++) for (let i = -6; i <= 6; i++) { if (Math.abs(i) < 2) continue; janela(acad, i * 4.6, 5 + fila * 7, zf + 6.05); }
    for (let fila = 0; fila < 2; fila++) for (const x of [-4, 4]) janela(acad, x, 13 + fila * 6.5, zf + 10.05, 1.8, 3);
    // bandeiras vermelhas e azuis com brasão
    const bv = brasao('#c42b35'), ba = brasao('#2456b8');
    for (const [x, t] of [[-20, bv], [-11, ba], [11, ba], [20, bv]]) add(acad, new THREE.PlaneGeometry(3.2, 7), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, side: THREE.DoubleSide }), x, 11, zf + 6.4);
    // torres
    for (const x of [-34, 34]) torre(acad, x, zf + 2, 5, 22, 12);
    for (const x of [-12, 12]) torre(acad, x, zf + 9, 2.2, 21, 7);
    // escadaria e caminho de pedra
    add(acad, caixaG, M('#d8d3c8', 0.8), 0, 0.15, zf + 26, [8, 0.3, 32]);
    // cerca de ferro + portão (para o plano 20)
    const ferro = M('#2a2d33', 0.45, { metalness: 0.6 });
    for (let x = -30; x <= 30; x += 1.2) { if (Math.abs(x) < 5) continue; add(acad, caixaG, ferro, x, 1.4, -14, [0.14, 2.8, 0.14]); add(acad, esfG, dour, x, 2.9, -14, [0.16, 0.16, 0.16]); }
    add(acad, caixaG, ferro, 0, 2.6, -14, [60, 0.16, 0.16]).position.x = 0; add(acad, caixaG, ferro, 0, 0.6, -14, [60, 0.16, 0.16]);
    for (const x of [-5.4, 5.4]) add(acad, caixaG, creme, x, 2.2, -14, [1.2, 4.4, 1.2]);
    // árvores do pátio
    [[-26, -30, 1.1], [26, -30, 1.1], [-40, -12, 1.3], [40, -14, 1.2], [-52, -30, 1.4], [54, -34, 1.3]].forEach(([x, z, k]) => arvore(x, z, k));
  }
  // ===== estátua do Branco (plano 11) =====
  const estatua = { x: 0, z: -26 };
  { const pedra = M('#cfccc3', 0.9);
    add(cena, caixaG, pedra, estatua.x, 2, estatua.z, [8, 4, 8]); add(cena, caixaG, M('#bdb9ae', 0.9), estatua.x, 4.2, estatua.z, [6.5, 0.6, 6.5]); }
  // ===== estacionamento (planos 5-7) =====
  { const asf = M('#5d6066', 0.9); add(cena, caixaG, asf, 70, 0.03, 0, [40, 0.06, 40]);
    for (let i = -3; i <= 3; i++) add(cena, caixaG, M('#e8e8e8', 0.7), 70 + i * 5, 0.07, -10, [0.25, 0.02, 7]);
    [[52, -16, 1.1], [88, -18, 1.2], [60, -40, 1.3]].forEach(([x, z, k]) => arvore(x, z, k)); }
  // ===== ginásio (planos 9-10) =====
  { const gx = -80, gz = -22, cinzaAz = M('#8fa1bd', 0.7);
    add(cena, caixaG, cinzaAz, gx, 8, gz, [36, 16, 16]); add(cena, caixaG, M('#7488a8', 0.7), gx, 16.6, gz, [37, 1.2, 17]);
    const cv = canvas(1024, 256), g = cv.getContext('2d'); g.fillStyle = '#8fa1bd'; g.fillRect(0, 0, 1024, 256); g.font = '900 190px Montserrat'; g.fillStyle = '#2e3e5e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GINÁSIO', 512, 140);
    add(cena, new THREE.PlaneGeometry(22, 5.5), new THREE.MeshStandardMaterial({ map: tex(cv), roughness: 0.7 }), gx, 11.5, gz + 8.05);
    add(cena, caixaG, M('#3a4c70', 0.5), gx, 3.5, gz + 8.05, [8, 7, 0.2]);
    [[gx - 24, gz + 6, 1.1], [gx + 24, gz + 8, 1.0]].forEach(([x, z, k]) => arvore(x, z, k)); }
  // ===== casa: parede azul de tábuas, porta vermelha (planos 14, 16-18) =====
  const casa = { x: 140, z: 0 };
  { const cv = canvas(512, 512), g = cv.getContext('2d'); g.fillStyle = '#4d7fc4'; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 32) { g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(0, y + 28, 512, 4); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(0, y, 512, 3); }
    const t = tex(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 3);
    add(cena, caixaG, new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), casa.x, 7, casa.z - 6, [40, 14, 1]);
    add(cena, caixaG, M('#b8262e', 0.5), casa.x - 6, 4, casa.z - 5.4, [4.2, 8, 0.3]);            // porta vermelha
    add(cena, caixaG, M('#f4f4f4', 0.6), casa.x - 6, 4.1, casa.z - 5.5, [5, 8.6, 0.2]);
    add(cena, caixaG, M('#d9b06a', 0.7), casa.x, 0.1, casa.z, [40, 0.2, 14]);                      // piso de madeira
    for (const x of [6, 14]) { janela(cena, casa.x + x, 7, casa.z - 5.4, 3, 4); add(cena, caixaG, M('#2b4a86', 0.6), casa.x + x - 2.4, 7, casa.z - 5.3, [0.8, 4.6, 0.2]); add(cena, caixaG, M('#2b4a86', 0.6), casa.x + x + 2.4, 7, casa.z - 5.3, [0.8, 4.6, 0.2]); }
  }
  // ===== rua do ônibus (planos 21-22) =====
  const rua = { x: 220, z: 0 };
  { add(cena, caixaG, M('#4c4f55', 0.9), rua.x, 0.03, rua.z, [80, 0.06, 18]); add(cena, caixaG, M('#c9c4ba', 0.85), rua.x, 0.15, rua.z - 13, [80, 0.3, 8]);
    const cv = canvas(512, 512), g = cv.getContext('2d'); g.fillStyle = '#a24a35'; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 16) for (let x = (y / 16) % 2 * 16; x < 512; x += 32) { g.fillStyle = `rgba(0,0,0,${0.08 + Math.random() * 0.1})`; g.fillRect(x, y, 30, 14); }
    const t = tex(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 3);
    const tij = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 });
    for (let i = -3; i <= 3; i++) { const x = rua.x + i * 12; add(cena, caixaG, tij, x, 9, rua.z - 22, [11.6, 18, 8]); for (let f = 0; f < 3; f++) for (const dx of [-3, 0, 3]) janela(cena, x + dx, 7 + f * 4, rua.z - 17.9, 1.6, 2.4); }
    const cv2 = canvas(512, 128), g2 = cv2.getContext('2d'); g2.fillStyle = '#f4f1ea'; g2.fillRect(0, 0, 512, 128); g2.font = '900 80px Montserrat'; g2.fillStyle = '#2456b8'; g2.textAlign = 'center'; g2.fillText('LIVROS', 256, 95);
    add(cena, new THREE.PlaneGeometry(8, 2), new THREE.MeshStandardMaterial({ map: tex(cv2) }), rua.x, 5.5, rua.z - 17.85);
    for (let k = 0; k < 6; k++) add(cena, caixaG, M(k % 2 ? '#e14b3b' : '#f4f1ea', 0.8), rua.x - 3.5 + k * 1.4, 4.2, rua.z - 17, [1.4, 0.2, 2]);
    add(cena, cilG, M('#2a3a30', 0.5, { metalness: 0.4 }), rua.x - 9, 3.5, rua.z - 15, [0.15, 7, 0.15]); add(cena, esfG, M('#fff4c8', 0.3, { emissive: '#ffe9a0', emissiveIntensity: 0.4 }), rua.x - 9, 7.2, rua.z - 15, [0.5, 0.6, 0.5]);
  }

  // ---------------- objetos ----------------
  function carro(cor, { taxi = false } = {}) {
    const g = new THREE.Group(); cena.add(g);
    const lat = M(cor, 0.35, { metalness: 0.2 }), pneu = M('#151517', 0.8), roda = M('#cfd3da', 0.25, { metalness: 0.9 });
    add(g, caixaG, lat, 0, 1.4, 0, [6, 1.4, 2.8]); add(g, caixaG, lat, -0.2, 2.6, 0, [3.6, 1.2, 2.6]);
    add(g, caixaG, M('#9fc3ea', 0.1, { metalness: 0.4 }), -0.2, 2.6, 0, [3.4, 1.0, 2.66]);
    add(g, caixaG, M('#2a2a2a', 0.6), 0, 0.9, 0, [6.05, 0.3, 2.85]);
    for (const [x, z] of [[-1.9, 1.35], [1.9, 1.35], [-1.9, -1.35], [1.9, -1.35]]) { const p = add(g, cilG, pneu, x, 0.85, z, [0.85, 0.6, 0.85]); p.rotation.x = Math.PI / 2; const r = add(g, cilG, roda, x, 0.85, z + Math.sign(z) * 0.31, [0.45, 0.04, 0.45]); r.rotation.x = Math.PI / 2; }
    for (const z of [0.95, -0.95]) add(g, caixaG, M('#fff8d0', 0.2, { emissive: '#fff2b0', emissiveIntensity: 0.6 }), 3.02, 1.6, z, [0.06, 0.35, 0.5]);
    if (taxi) { add(g, caixaG, M('#222', 0.5), -0.2, 3.35, 0, [1.4, 0.3, 0.5]); const cv = canvas(256, 64), gg = cv.getContext('2d'); gg.fillStyle = '#ffd21a'; gg.fillRect(0, 0, 256, 64); gg.fillStyle = '#111'; gg.font = '900 44px Montserrat'; gg.textAlign = 'center'; gg.fillText('TÁXI', 128, 48); add(g, new THREE.PlaneGeometry(1.3, 0.3), new THREE.MeshStandardMaterial({ map: tex(cv) }), -0.2, 3.35, 0.26); }
    else { add(g, cilG, M('#d6a21c', 0.3, { metalness: 0.7 }), -0.2, 3.35, 0, [0.35, 0.25, 0.35]); }
    return g;
  }
  function onibus() {
    const g = new THREE.Group(); cena.add(g);
    const azul = M('#2f6fd8', 0.4), am = M('#ffd21a', 0.5);
    add(g, caixaG, azul, 0, 2.6, 0, [14, 3.6, 3.4]); add(g, caixaG, am, 0, 1.1, 0, [14.05, 0.6, 3.45]);
    for (let i = -5; i <= 5; i++) add(g, caixaG, M('#9fc3ea', 0.1, { metalness: 0.4 }), i * 1.15, 3.1, 0, [0.95, 1.3, 3.46]);
    for (const [x, z] of [[-4.5, 1.5], [4.5, 1.5], [-4.5, -1.5], [4.5, -1.5]]) { const p = add(g, cilG, M('#151517', 0.8), x, 0.85, z, [0.95, 0.6, 0.95]); p.rotation.x = Math.PI / 2; }
    add(g, caixaG, M('#1b1b1b', 0.6), 0, 0.6, 0, [13.6, 0.4, 3]);
    const cv = canvas(512, 128), gg = cv.getContext('2d'); gg.fillStyle = '#1d1d1d'; gg.fillRect(0, 0, 512, 128); gg.font = '900 92px Montserrat'; gg.fillStyle = '#ffb020'; gg.textAlign = 'center'; gg.fillText('ATRASADO', 256, 100);
    const pl = add(g, new THREE.PlaneGeometry(5, 1.25), new THREE.MeshStandardMaterial({ map: tex(cv), emissive: '#ffb020', emissiveMap: tex(cv), emissiveIntensity: 0.6 }), 0, 4.95, 0); pl.rotation.x = 0;
    add(g, caixaG, M('#1d1d1d', 0.6), 0, 4.95, -0.06, [5.2, 1.4, 0.1]);
    return g;
  }
  function placaGinasio() {
    const g = new THREE.Group(); cena.add(g);
    add(g, cilG, M('#6b4a2e', 0.8), 0, 3.4, 0, [0.22, 6.8, 0.22]);
    const cv = canvas(512, 256), gg = cv.getContext('2d'); gg.fillStyle = '#ffffff'; gg.fillRect(0, 0, 512, 256); gg.strokeStyle = '#333'; gg.lineWidth = 12; gg.strokeRect(6, 6, 500, 244);
    gg.font = '900 110px Montserrat'; gg.fillStyle = '#c42b35'; gg.textAlign = 'center'; gg.fillText('GINÁSIO 4', 256, 168);
    add(g, caixaG, M('#ffffff', 0.6), 0, 7.4, 0, [6.6, 3.3, 0.18]); add(g, new THREE.PlaneGeometry(6.3, 3.15), new THREE.MeshStandardMaterial({ map: tex(cv) }), 0, 7.4, 0.1);
    return g;
  }
  function macaneta(ouro = true) {
    const g = new THREE.Group(); const m = ouro ? M('#e0b040', 0.38, { metalness: 0.8 }) : M('#c9ccd3', 0.36, { metalness: 0.8 });
    add(g, esfG, m, 0, 0, 0, [0.42, 0.38, 0.42]); add(g, cilG, m, 0, -0.45, 0, [0.12, 0.5, 0.12]); add(g, cilG, m, 0, -0.72, 0, [0.3, 0.08, 0.3]); return g;
  }
  function caixaMacanetas() {
    const g = new THREE.Group(); cena.add(g); const pap = M('#d7a66a', 0.85);
    add(g, caixaG, pap, 0, 1.6, 0, [5, 3.2, 3.6]);
    for (const [x, r] of [[-2.6, 0.5], [2.6, -0.5]]) { const a = add(g, caixaG, pap, x, 3.4, 0, [0.15, 1.4, 3.5]); a.rotation.z = r; }
    const cv = canvas(512, 320), gg = cv.getContext('2d'); gg.fillStyle = '#e8bd82'; gg.fillRect(0, 0, 512, 320); gg.fillStyle = '#5a3a1e'; gg.textAlign = 'center';
    gg.font = '900 74px Montserrat'; gg.fillText('MAÇANETAS', 256, 120); gg.fillStyle = '#c42b35'; gg.font = '900 120px Montserrat'; gg.fillText('x500', 256, 260);
    add(g, new THREE.PlaneGeometry(4.6, 2.9), new THREE.MeshStandardMaterial({ map: tex(cv), roughness: 0.85 }), 0, 1.6, 1.81);
    for (let i = 0; i < 26; i++) { const k = macaneta(i % 3 !== 0); k.position.set(-2 + (i % 7) * 0.65, 3.25 + Math.floor(i / 7) * 0.18, -1.3 + Math.floor(i / 7) * 0.8); k.rotation.set(i, i * 2, i * 3); g.add(k); }
    return g;
  }
  function pilhaMacanetas(x, z) {
    const g = new THREE.Group(); cena.add(g); let s = 7; const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    for (let i = 0; i < 140; i++) { const k = macaneta(r() > 0.35); const a = r() * 6.28, d = Math.sqrt(r()) * 5; k.position.set(x + Math.cos(a) * d, 0.4 + (5 - d) * 0.35 + r() * 0.5, z + Math.sin(a) * d); k.rotation.set(r() * 6, r() * 6, r() * 6); g.add(k); }
    return g;
  }
  function retratoBebe() {
    const g = new THREE.Group(); cena.add(g);
    const cv = canvas(512, 640), gg = cv.getContext('2d'); gg.fillStyle = '#f6efe0'; gg.fillRect(0, 0, 512, 640);
    gg.fillStyle = '#f6c7d6'; for (let i = 0; i < 14; i++) { const a = Math.PI + i / 13 * Math.PI; gg.beginPath(); gg.arc(256 + Math.cos(a) * 150, 300 + Math.sin(a) * 160, 42, 0, 7); gg.fill(); }   // touquinha de babados
    gg.fillStyle = '#f4ccaa'; gg.beginPath(); gg.ellipse(256, 330, 130, 140, 0, 0, 7); gg.fill();
    gg.fillStyle = '#111'; for (const x of [206, 306]) { gg.beginPath(); gg.ellipse(x, 320, 16, 22, 0, 0, 7); gg.fill(); gg.fillStyle = '#fff'; gg.beginPath(); gg.arc(x - 5, 312, 6, 0, 7); gg.fill(); gg.fillStyle = '#111'; }
    gg.fillStyle = 'rgba(255,120,140,0.45)'; gg.beginPath(); gg.arc(180, 370, 22, 0, 7); gg.arc(332, 370, 22, 0, 7); gg.fill();
    gg.strokeStyle = '#7a3a2a'; gg.lineWidth = 8; gg.beginPath(); gg.arc(256, 380, 34, 0.15, Math.PI - 0.15); gg.stroke(); gg.fillStyle = '#fff'; gg.fillRect(240, 392, 12, 14); gg.fillRect(258, 392, 12, 14);
    gg.fillStyle = '#e65aa0'; gg.beginPath(); gg.moveTo(256, 480); gg.lineTo(206, 455); gg.lineTo(206, 505); gg.closePath(); gg.moveTo(256, 480); gg.lineTo(306, 455); gg.lineTo(306, 505); gg.closePath(); gg.fill();
    gg.save(); gg.translate(400, 380); gg.rotate(-0.25); gg.fillStyle = '#8a3b2a'; gg.fillRect(-28, -160, 56, 260); gg.fillStyle = '#6e2c1f'; for (let i = 0; i < 9; i++) gg.fillRect(-28, -150 + i * 20, 24, 8); gg.restore();   // pente
    add(g, caixaG, M('#7a4a26', 0.5), 0, 0, 0, [5.2, 6.4, 0.4]); add(g, caixaG, M('#d6a640', 0.3, { metalness: 0.6 }), 0, 0, 0.1, [4.7, 5.9, 0.4]);
    add(g, new THREE.PlaneGeometry(4.2, 5.3), new THREE.MeshStandardMaterial({ map: tex(cv), roughness: 0.6 }), 0, 0, 0.32);
    return g;
  }
  function pombo() {
    const g = new THREE.Group(); const c = M('#8c919b', 0.7), esc = M('#5d6470', 0.7);
    add(g, caixaG, c, 0, 0.35, 0, [0.55, 0.45, 0.8]); add(g, caixaG, esc, 0, 0.75, 0.3, [0.4, 0.4, 0.4]); add(g, caixaG, M('#5aa58a', 0.5), 0, 0.58, 0.32, [0.42, 0.12, 0.3]);
    add(g, caixaG, M('#e8a030', 0.5), 0, 0.72, 0.56, [0.12, 0.1, 0.2]); add(g, caixaG, M('#111', 0.3), 0.18, 0.82, 0.42, [0.06, 0.08, 0.06]); add(g, caixaG, M('#111', 0.3), -0.18, 0.82, 0.42, [0.06, 0.08, 0.06]);
    add(g, caixaG, esc, 0, 0.35, -0.55, [0.4, 0.12, 0.4]); return g;
  }
  // etiqueta / cartão (canvas em plano 3D virado para a câmera)
  function etiqueta(txt, cor, { fundo = 'rgba(15,17,24,0.85)', larg = 3.2, alt = 1.0, fonte = 'Luckiest Guy', tam = 150, borda = null } = {}) {
    const cv = canvas(1024, Math.round(1024 * alt / larg)), g = cv.getContext('2d');
    if (fundo) { g.fillStyle = fundo; g.beginPath(); g.roundRect(8, 8, cv.width - 16, cv.height - 16, cv.height * 0.3); g.fill(); if (borda) { g.strokeStyle = borda; g.lineWidth = 10; g.stroke(); } }
    g.font = `${tam}px "${fonte}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = tam * 0.16; g.strokeStyle = '#0b0b0f'; g.strokeText(txt, cv.width / 2, cv.height / 2 + tam * 0.06); g.fillStyle = cor; g.fillText(txt, cv.width / 2, cv.height / 2 + tam * 0.06);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: tex(cv), transparent: true, depthTest: false, toneMapped: false })); m.renderOrder = 10; cena.add(m); return m;
  }
  function listaRank() {
    const cv = canvas(640, 760), g = cv.getContext('2d');
    g.fillStyle = 'rgba(12,14,22,0.88)'; g.beginPath(); g.roundRect(6, 6, 628, 748, 40); g.fill();
    [['BRANCO', '???', RANK.branco], ['DOURADO', '', RANK.dourado], ['AZUL', '', RANK.azul], ['VERMELHO', '', RANK.vermelho]].forEach(([n, q, c], i) => {
      const y = 60 + i * 175; g.fillStyle = c; g.beginPath(); g.moveTo(80, y + 20); g.quadraticCurveTo(120, y + 70, 100, y + 120); g.quadraticCurveTo(80, y + 150, 60, y + 120); g.quadraticCurveTo(40, y + 70, 80, y + 20); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.08)'; g.beginPath(); g.roundRect(140, y + 18, 460, 120, 26); g.fill();
      g.font = '900 72px Montserrat'; g.fillStyle = c; g.textBaseline = 'middle'; g.fillText(n, 170, y + 80); if (q) { g.fillStyle = '#ccd'; g.fillText(q, 470, y + 80); } });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.8), new THREE.MeshBasicMaterial({ map: tex(cv), transparent: true, depthTest: false, toneMapped: false })); m.renderOrder = 10; cena.add(m); return m;
  }
  function zzz() { return etiqueta('Z', '#ffffff', { fundo: null, larg: 1, alt: 1, tam: 600 }); }
  // põe um plano 2D na frente da câmera: (posição na tela -1..1, distância, escala)
  function naTela(mesh, cam, alvo, sx, sy, dist = 6, esc = 1, pop = 1) {
    const c = cam.clone(), d = alvo.clone().sub(c).normalize(), dir = new THREE.Vector3().crossVectors(d, new THREE.Vector3(0, 1, 0)).normalize(), cima = new THREE.Vector3().crossVectors(dir, d);
    mesh.position.copy(c).addScaledVector(d, dist).addScaledVector(dir, sx * dist * 0.28).addScaledVector(cima, sy * dist * 0.5);
    mesh.lookAt(c); mesh.scale.setScalar(esc * pop); mesh.visible = pop > 0.01;
  }
  function esconde(...objs) { for (const o of objs) if (o) o.visible = false; }

  // ===== barbearia do Seu Navalha (interior) em (300, 0): porta para +Z =====
  const barb = { x: 300, z: 0 };
  const potes = [];
  { const bx = barb.x, bz = barb.z, mad = M('#4a2c1c', 0.6), madC = M('#6b4027', 0.55);
    // piso xadrez
    const cv = canvas(512, 512), g = cv.getContext('2d'); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#141416' : '#eeeeea'; g.fillRect(i * 64, j * 64, 64, 64); }
    const t = tex(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 3);
    add(cena, caixaG, new THREE.MeshStandardMaterial({ map: t, roughness: 0.25, metalness: 0.05 }), bx, 0.05, bz, [36, 0.1, 26]);
    // paredes (fundo, lados) e teto
    const parede = M('#e8dcc4', 0.8); add(cena, caixaG, parede, bx, 9, bz - 13, [36, 18, 0.5]); add(cena, caixaG, parede, bx - 18, 9, bz, [0.5, 18, 26]); add(cena, caixaG, parede, bx + 18, 9, bz, [0.5, 18, 26]);
    add(cena, caixaG, M('#2b1c14', 0.7), bx, 18, bz, [36.5, 0.4, 26.5]);
    add(cena, caixaG, mad, bx, 2, bz - 12.6, [36, 4, 0.4]);                     // rodapé de madeira
    // prateleiras com potes de cabelo brilhando (por cor), em 3 fileiras acima do espelho
    const vidroPote = new THREE.MeshPhysicalMaterial({ color: '#ffffff', transmission: 0.6, roughness: 0.05, transparent: true, opacity: 0.35, thickness: 0.2 });
    const corPote = [RANK.vermelho, RANK.azul, RANK.azul, RANK.dourado, RANK.vermelho, RANK.azul, '#8a5634', RANK.dourado, RANK.azul, RANK.vermelho];
    for (let f = 0; f < 3; f++) { const y = 10 + f * 2.6; add(cena, caixaG, madC, bx, y - 0.15, bz - 12.2, [34, 0.3, 1.4]);
      for (let i = 0; i < 22; i++) { const x = bx - 15.8 + i * 1.5, c = corPote[(i + f * 3) % corPote.length];
        add(cena, cilG, vidroPote, x, y + 0.85, bz - 12.1, [0.55, 1.6, 0.55]);
        const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.2, roughness: 0.5 }); const fio = add(cena, cilG, m, x, y + 0.6, bz - 12.1, [0.45, 1.1, 0.45]); potes.push(fio);
        add(cena, cilG, M('#2a2a2a', 0.5), x, y + 1.72, bz - 12.1, [0.58, 0.16, 0.58]); } }
    // espelhos com moldura dourada e cadeiras vermelhas
    for (const x of [-9, 0, 9]) { add(cena, caixaG, M('#c9a24a', 0.3, { metalness: 0.7 }), bx + x, 5.6, bz - 12.5, [6.4, 5.6, 0.2]); add(cena, caixaG, M('#9fb3c8', 0.05, { metalness: 0.9 }), bx + x, 5.6, bz - 12.35, [5.8, 5, 0.1]);
      const cad = new THREE.Group(); cad.position.set(bx + x, 0, bz - 6); cena.add(cad); const couro = M('#8c1c24', 0.4), cromo = M('#d8dade', 0.2, { metalness: 0.95 });
      add(cad, cilG, cromo, 0, 0.8, 0, [0.7, 1.6, 0.7]); add(cad, cilG, cromo, 0, 0.12, 0, [1.6, 0.2, 1.6]); add(cad, caixaG, couro, 0, 2.2, 0, [3, 0.8, 2.6]); add(cad, caixaG, couro, 0, 4.0, -1.2, [3, 3.2, 0.5]);
      add(cad, caixaG, couro, -1.6, 2.9, 0, [0.4, 0.5, 2.4]); add(cad, caixaG, couro, 1.6, 2.9, 0, [0.4, 0.5, 2.4]); }
    // luminárias no teto
    for (const x of [-9, 0, 9]) { add(cena, cilG, M('#222', 0.5), bx + x, 16.6, bz - 2, [0.08, 2.4, 0.08]); add(cena, new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M('#2a2a2a', 0.4, { side: THREE.DoubleSide }), bx + x, 15.2, bz - 2, [1.4, -1.0, 1.4]);
      add(cena, esfG, new THREE.MeshStandardMaterial({ color: '#fff6dd', emissive: '#ffe9b8', emissiveIntensity: 3 }), bx + x, 15.05, bz - 2, [0.55, 0.55, 0.55]);
      const pl = new THREE.PointLight('#ffe2b0', 40, 26, 1.5); pl.position.set(bx + x, 14.6, bz - 2); cena.add(pl); }
    // letreiro
    const cvL = canvas(1024, 160), gl = cvL.getContext('2d'); gl.fillStyle = '#1d2238'; gl.fillRect(0, 0, 1024, 160); gl.font = '900 96px Montserrat'; gl.textAlign = 'center'; gl.fillStyle = '#f2d27a'; gl.fillText('BARBEARIA DO NAVALHA', 512, 118);
    add(cena, new THREE.PlaneGeometry(26, 4), new THREE.MeshStandardMaterial({ map: tex(cvL), roughness: 0.5 }), bx, 17.6, bz - 12.3);
    // fios de cabelo brilhando no chão (varridos)
    const fiosG = new THREE.ConeGeometry(0.12, 0.9, 4); let sd = 3; const rr = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
    barb.fios = new THREE.Group(); cena.add(barb.fios);
    for (let i = 0; i < 90; i++) { const c = [RANK.vermelho, RANK.azul, RANK.dourado][i % 3]; const m = new THREE.Mesh(fiosG, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.4 }));
      m.position.set(bx - 3 + rr() * 6, 0.2, bz + 1 + rr() * 3); m.rotation.set(Math.PI / 2, 0, rr() * 6.28); barb.fios.add(m); }
  }
  // põe um objeto com a base em 'de' e o eixo +Y apontando para 'para' (cabo da vassoura até a mão)
  function aponta(obj, de, para) { obj.position.copy(de); const d = para.clone().sub(de).normalize(); obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); }
  function vassoura() { const g = new THREE.Group(); cena.add(g); add(g, cilG, M('#8a5a2e', 0.7), 0, 2.4, 0, [0.09, 4.8, 0.09]); add(g, caixaG, M('#d9a640', 0.9), 0, 0.3, 0, [1.3, 0.9, 0.35]); add(g, caixaG, M('#b2262f', 0.6), 0, 0.85, 0, [1.0, 0.25, 0.4]); return g; }
  function tesoura(grande = 1) { const g = new THREE.Group(); const aco = M('#e3e6ec', 0.2, { metalness: 0.95 }), ouro = M('#d9b04a', 0.3, { metalness: 0.8 });
    for (const s of [-1, 1]) { const l = add(g, caixaG, aco, 0, 0.45, 0, [0.08, 0.9, 0.03]); l.rotation.z = s * 0.22; const a = add(g, new THREE.TorusGeometry(0.14, 0.04, 8, 16), ouro, s * 0.14, -0.15, 0); }
    g.scale.setScalar(grande); cena.add(g); return g; }
  function maquininha() { const g = new THREE.Group(); add(g, caixaG, M('#1d1d22', 0.4), 0, 0, 0, [0.35, 0.9, 0.25]); add(g, caixaG, M('#d6d9de', 0.2, { metalness: 0.9 }), 0, 0.52, 0, [0.4, 0.14, 0.27]); cena.add(g); return g; }
  function placaAberto() { const g = new THREE.Group(); cena.add(g);
    const mk = (txt, cor) => { const cv = canvas(512, 256), gg = cv.getContext('2d'); gg.fillStyle = '#fbfbf7'; gg.fillRect(0, 0, 512, 256); gg.fillStyle = cor; gg.beginPath(); gg.roundRect(20, 20, 472, 216, 26); gg.fill(); gg.font = '900 120px Montserrat'; gg.fillStyle = '#fff'; gg.textAlign = 'center'; gg.fillText(txt, 256, 172); return new THREE.MeshStandardMaterial({ map: tex(cv), roughness: 0.6 }); };
    const fr = add(g, new THREE.PlaneGeometry(3, 1.5), mk('ABERTO', '#2f8a3e'), 0, 0, 0.02), tr = add(g, new THREE.PlaneGeometry(3, 1.5), mk('FECHADO', '#c42b35'), 0, 0, -0.02); tr.rotation.y = Math.PI;
    add(g, cilG, M('#333', 0.4), 0, 1.2, 0, [0.02, 1.0, 0.02]); return g; }
  function polaroid(txt) { const cv = canvas(512, 620), g = cv.getContext('2d'); g.fillStyle = '#fafaf6'; g.fillRect(0, 0, 512, 620); g.fillStyle = '#c8d6e6'; g.fillRect(36, 36, 440, 420);
    g.fillStyle = '#7a1e2a'; g.fillRect(150, 230, 212, 226); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(190, 330); g.lineTo(322, 330); g.lineTo(350, 456); g.lineTo(162, 456); g.fill();
    g.fillStyle = '#f2c9a4'; g.fillRect(196, 150, 120, 120); g.fillStyle = '#5a3a24'; g.fillRect(186, 136, 140, 40); g.fillRect(186, 136, 26, 120); g.fillRect(300, 136, 26, 120);
    g.fillStyle = '#111'; g.beginPath(); g.arc(232, 205, 8, 0, 7); g.arc(280, 205, 8, 0, 7); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 6; g.beginPath(); g.arc(256, 228, 22, 0.2, Math.PI - 0.2); g.stroke();
    g.font = '64px "Luckiest Guy"'; g.fillStyle = '#3a3a48'; g.textAlign = 'center'; g.fillText(txt, 256, 560);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 4.84), new THREE.MeshStandardMaterial({ map: tex(cv), roughness: 0.7 })); m.castShadow = true; cena.add(m); return m; }
  function calendario(txt) { const cv = canvas(512, 512), g = cv.getContext('2d'); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(10, 10, 492, 492, 60); g.fill(); g.fillStyle = '#e23b3b'; g.beginPath(); g.roundRect(10, 10, 492, 150, [60, 60, 0, 0]); g.fill();
    g.fillStyle = '#333'; for (const x of [140, 372]) g.fillRect(x - 16, 0, 32, 70); g.font = '900 190px Montserrat'; g.fillStyle = '#1a1a1a'; g.textAlign = 'center'; g.fillText(txt, 256, 400);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: tex(cv), transparent: true, depthTest: false, toneMapped: false })); m.renderOrder = 10; cena.add(m); return m; }
  // like (joinha azul) e botão INSCREVA-SE vermelho
  function botaoLike() { const cv = canvas(512, 512), g = cv.getContext('2d'); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(256, 256, 240, 0, 7); g.fill(); g.fillStyle = '#1f6fe0';
    g.beginPath(); g.roundRect(120, 240, 70, 170, 14); g.fill(); g.beginPath(); g.moveTo(210, 250); g.lineTo(270, 120); g.quadraticCurveTo(300, 90, 318, 140); g.lineTo(300, 220); g.lineTo(390, 220); g.quadraticCurveTo(420, 230, 410, 270); g.lineTo(380, 390); g.quadraticCurveTo(370, 410, 340, 410); g.lineTo(210, 410); g.closePath(); g.fill();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: tex(cv), transparent: true, depthTest: false, toneMapped: false })); m.renderOrder = 11; cena.add(m); return m; }
  function botaoInscrever(apertado = false) { const cv = canvas(1024, 256), g = cv.getContext('2d'); g.fillStyle = apertado ? '#6b6b6b' : '#e0201f'; g.beginPath(); g.roundRect(8, 8, 1008, 240, 120); g.fill();
    g.font = '900 112px Montserrat'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(apertado ? 'INSCRITO ✓' : 'INSCREVA-SE', 512, 136);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 1), new THREE.MeshBasicMaterial({ map: tex(cv), transparent: true, depthTest: false, toneMapped: false })); m.renderOrder = 11; cena.add(m); return m; }
  // peruca da cidade inteira: três cabelos do Goku (vermelho, azul, dourado) um dentro do outro, com brilho
  function perucaMulti() { const g = new THREE.Group(); cena.add(g);
    [[RANK.vermelho, 1.0, 0], [RANK.azul, 0.93, 0.6], [RANK.dourado, 0.86, 1.2]].forEach(([c, k, r]) => { const m = new THREE.Mesh(GEO_GOKU, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.8, roughness: 0.4, normalMap: nmapGoku })); m.scale.set(1.08 * k, 1.2 * k, 1.08 * k); m.rotation.y = r; g.add(m); });
    return g; }
  function peruca() { const g = new THREE.Group(); const m = new THREE.Mesh(GEO_GOKU, new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.6 })); m.scale.set(1.08, 1.2, 1.08); g.add(m); cena.add(g); return g; }

  return { aponta, perucaMulti, barb, potes, vassoura, tesoura, maquininha, placaAberto, polaroid, calendario, botaoLike, botaoInscrever, peruca, R, uniforme, cabeloFogo, arvore, carro, onibus, placaGinasio, macaneta, caixaMacanetas, pilhaMacanetas, retratoBebe, pombo, etiqueta, listaRank, zzz, naTela, esconde, estatua, casa, rua };
}
