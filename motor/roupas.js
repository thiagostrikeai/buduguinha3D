// roupas.js: roupas de espadachim do Japão feudal por cima do corpo R15.
// Opções do ator (use junto com semLuva: true para tirar a luva de herói): { hakama: '#141418', haori: { cor, cor2, comprido: true, padrao: 'ondas' | 'raio' | 'liso' | 'chamas' }, faixa: '#eee', espada: 'cintura' | 'mao' | { onde, cor }, polainas: '#eee' }
import * as THREE from 'three';

const cache = {};
function estampa(h) {
  const k = JSON.stringify(h); if (cache[k]) return cache[k];
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d');
  const c1 = h.cor || '#1d3f6e', c2 = h.cor2 || '#e8f2ff';
  g.fillStyle = c1; g.fillRect(0, 0, 512, 512);
  if (h.padrao === 'ondas') {          // escamas de onda (padrão tradicional japonês)
    const r = 72;
    for (let y = -1; y < 512 / (r * 0.5) + 2; y++) for (let x = -1; x < 512 / r + 2; x++) {
      const cx = x * r * 2 + (y % 2 ? r : 0), cy = y * r * 0.5 * 1.1;
      for (let a = 4; a >= 1; a--) { g.beginPath(); g.arc(cx, cy, r * a / 4, Math.PI, 0); g.fillStyle = a % 2 ? c1 : c2; g.fill(); }
    }
  } else if (h.padrao === 'raio') {    // faixas em zigue-zague na barra e nos punhos
    g.fillStyle = c2;
    for (const y0 of [380, 440]) {
      g.beginPath(); g.moveTo(0, y0);
      for (let x = 0; x <= 512; x += 64) { g.lineTo(x + 32, y0 - 34); g.lineTo(x + 64, y0); }
      g.lineTo(512, y0 + 26); for (let x = 512; x >= 0; x -= 64) { g.lineTo(x - 32, y0 - 8); g.lineTo(x - 64, y0 + 26); }
      g.closePath(); g.fill();
    }
  } else if (h.padrao === 'trincas') {  // labaredas pretas pontudas subindo da barra (padrão do Rei dos Demônios)
    g.fillStyle = c2;
    for (let i = 0; i < 7; i++) {
      const x = i * 80 - 10 + (i % 2) * 20, topo = 120 + ((i * 53) % 140);
      g.beginPath(); g.moveTo(x - 46, 512);
      g.lineTo(x - 30, topo + 150); g.lineTo(x - 44, topo + 120); g.lineTo(x - 8, topo + 40); g.lineTo(x - 14, topo + 90);
      g.lineTo(x + 6, topo); g.lineTo(x + 16, topo + 80); g.lineTo(x + 30, topo + 50); g.lineTo(x + 26, topo + 150); g.lineTo(x + 48, 512);
      g.closePath(); g.fill();
    }
    for (let i = 0; i < 14; i++) { const x = (i * 97) % 512, y = (i * 61) % 300; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 12, y + 30); g.lineTo(x - 4, y + 26); g.closePath(); g.fill(); }
  } else if (h.padrao === 'chamas') {
    for (let i = 0; i < 9; i++) {
      const x = i * 64 + 10; const grad = g.createLinearGradient(0, 512, 0, 230);
      grad.addColorStop(0, c2); grad.addColorStop(1, c2 + '00'); g.fillStyle = grad;
      g.beginPath(); g.moveTo(x - 30, 512); g.quadraticCurveTo(x - 20, 360, x + 6, 250 + (i % 3) * 30); g.quadraticCurveTo(x + 10, 380, x + 36, 512); g.fill();
    }
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return (cache[k] = t);
}

function caixa(s, mat, pos, rot) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...s), mat); m.position.set(...pos); if (rot) m.rotation.set(...rot);
  m.castShadow = true; m.receiveShadow = true; return m;
}

export function veste(ator, def, o) {
  const P = ator.partes, S = (n) => def.partes[n] && def.partes[n].s;
  if (o.haori && P.UpperTorso) {
    const h = typeof o.haori === 'string' ? { cor: o.haori } : o.haori;
    const tex = h.padrao && h.padrao !== 'liso' ? estampa(h) : null;
    const mat = new THREE.MeshStandardMaterial({ color: tex ? 0xffffff : (h.cor || '#1d3f6e'), map: tex, roughness: 0.78 });
    const forro = new THREE.MeshStandardMaterial({ color: h.forro || '#f0ece2', roughness: 0.8 });
    const [w, ht, d] = S('UpperTorso'); const desce = h.comprido ? 2.6 : 1.55, e = 0.07, folga = o.hakama ? 0.3 : 0;
    const H = ht + desce, yc = ht / 2 - H / 2;
    const T = P.UpperTorso;
    T.add(caixa([w + 0.16 + folga, H, e], mat, [0, yc, d / 2 + 0.06 + folga / 2]));                    // costas
    for (const sx of [-1, 1]) {
      T.add(caixa([e, H, d + 0.12 + folga], mat, [sx * (w / 2 + 0.06 + folga / 2), yc, 0]));           // lados
      const lf = w * 0.3;                                                         // abas da frente, abertas no meio
      T.add(caixa([lf, H, e], mat, [sx * (w / 2 - lf / 2 + 0.06 + folga / 2), yc, -d / 2 - 0.06 - folga / 2]));
      T.add(caixa([0.09, H, e * 1.2], forro, [sx * (w / 2 - lf + 0.1 + folga / 2), yc, -d / 2 - 0.07 - folga / 2]));   // barra clara da gola
    }
    for (const lado of ['Left', 'Right']) {                                       // mangas largas
      const up = P[lado + 'UpperArm'], lo = P[lado + 'LowerArm'];
      if (up) { const [aw, ah, ad] = S(lado + 'UpperArm'); up.add(caixa([aw + 0.22, ah + 0.08, ad + 0.26], mat, [0, 0.02, 0])); }
      if (lo) { const [aw, ah, ad] = S(lado + 'LowerArm'); lo.add(caixa([aw + 0.3, ah * 0.85, ad + 0.6], mat, [0, ah * 0.08, 0.18])); }
    }
  }
  if (o.chifres && P.Head) {   // dois chifres curtos e escuros
    const [hw, hh] = S('Head'); const mat = new THREE.MeshStandardMaterial({ color: o.chifres === true ? '#1a1218' : o.chifres, roughness: 0.4 });
    for (const sx of [-1, 1]) {
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.7, 10), mat);
      c.position.set(sx * hw * 0.28, hh / 2 + 0.22, -0.1); c.rotation.set(-0.25, 0, -sx * 0.35); c.castShadow = true; P.Head.add(c);
    }
  }
  if (o.faixa && P.LowerTorso) {
    const [w, ht, d] = S('LowerTorso');
    P.LowerTorso.add(caixa([w + 0.06, 0.32, d + 0.06], new THREE.MeshStandardMaterial({ color: o.faixa, roughness: 0.7 }), [0, ht / 2 - 0.12, 0]));
  }
  if (o.hakama && P.LowerTorso) {   // calça-saia larga do samurai (presa na cintura, vai até o tornozelo)
    const cor = o.hakama === true ? '#141418' : o.hakama; const mat = new THREE.MeshStandardMaterial({ color: cor, roughness: 0.85 });
    const [w, ht, d] = S('LowerTorso'); const perna = S('LeftUpperLeg')[1] + S('LeftLowerLeg')[1] + 0.15; const H = ht / 2 + perna;
    P.LowerTorso.add(caixa([w + 0.12, H, d + 0.3], mat, [0, ht / 2 - H / 2, 0]));
    for (let k = -2; k <= 2; k++) P.LowerTorso.add(caixa([0.06, H * 0.9, 0.04], new THREE.MeshStandardMaterial({ color: new THREE.Color(cor).multiplyScalar(0.6), roughness: 0.9 }), [k * (w + 0.12) / 5.5, ht / 2 - H / 2 - H * 0.03, -(d + 0.3) / 2 - 0.02]));   // pregas
  }
  if (o.polainas) {
    for (const lado of ['Left', 'Right']) {
      const p = P[lado + 'LowerLeg']; if (!p) continue; const [lw, lh, ld] = S(lado + 'LowerLeg');
      p.add(caixa([lw + 0.06, lh * 0.75, ld + 0.06], new THREE.MeshStandardMaterial({ color: o.polainas, roughness: 0.85 }), [0, -lh * 0.05, 0]));
    }
  }
  if (o.espada) {
    const esp = typeof o.espada === 'string' ? { onde: o.espada } : o.espada;
    const g = new THREE.Group();
    const lam = new THREE.MeshStandardMaterial({ color: esp.cor || '#2a2c34', roughness: 0.25, metalness: 0.8, emissive: new THREE.Color(esp.brilho || '#000000'), emissiveIntensity: esp.brilho ? 1.6 : 0 });
    g.add(caixa([0.12, 4.0, 0.05], lam, [0, 2.4, 0]));                                                    // lâmina
    g.add(caixa([0.42, 0.08, 0.42], new THREE.MeshStandardMaterial({ color: '#b08a3a', metalness: 0.6, roughness: 0.4 }), [0, 0.38, 0]));   // guarda
    g.add(caixa([0.14, 0.75, 0.14], new THREE.MeshStandardMaterial({ color: esp.cabo || '#1a1a20', roughness: 0.8 }), [0, 0, 0]));     // cabo
    g.userData.lamina = lam;
    if ((esp.onde || 'cintura') === 'mao' && P.RightHand) {
      g.rotation.set(-Math.PI / 2, 0, 0); g.position.set(0, -0.2, -0.1); P.RightHand.add(g);
    } else if (P.LowerTorso) {
      const [w] = S('LowerTorso'); g.rotation.set(0.25, 0, 1.75); g.position.set(-w / 2 - 0.1, 0.05, -0.1); P.LowerTorso.add(g);
    }
    ator.espada = g;
  }
}

// rosto do demônio: 6 olhos vermelhos (3 de cada lado), boca com presas, marcas. Pisca e pulsa sozinho.
// expressão pela ficha do rosto: 'rindo' abre a boca, 'bravo'/'susto' fecham as sobrancelhas, 'medo' arregala.
export function rosto6(g, T, semente, f, antes) {
  const pisca = ((T * 1.0 + semente * 0.37) % 3.7) < 0.12;
  const pulso = Math.round((0.5 + 0.5 * Math.sin(T * 3)) * 4);
  const ri = /rindo|feliz|risada|ri/.test(f), bravo = /bravo|raiva|susto|grita/.test(f), medo = /medo|choc|assust/.test(f);
  const chave = ['6olhos', pisca, pulso, ri, bravo, medo].join(',');
  if (chave === antes) return chave;
  g.clearRect(0, 0, 512, 512);
  // marcas escuras na testa e nas bochechas
  g.strokeStyle = 'rgba(70,10,30,0.85)'; g.lineWidth = 7; g.lineCap = 'round';
  for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(256 + sx * 30, 40); g.lineTo(256 + sx * 52, 96); g.lineTo(256 + sx * 40, 130); g.stroke();
    g.beginPath(); g.moveTo(256 + sx * 175, 300); g.lineTo(256 + sx * 150, 340); g.stroke(); }
  // 6 olhos: pares em cima (pequenos), no meio (grandes) e embaixo (médios)
  const linhas = [[138, 50, 0.75], [236, 62, 1.0], [330, 46, 0.8]];
  for (const [y, r0, esc] of linhas) for (const sx of [-1, 1]) {
    const x = 256 + sx * (y === 236 ? 168 : 138), r = r0 * (medo ? 1.15 : 1);
    if (pisca) { g.strokeStyle = '#2a0a12'; g.lineWidth = 8; g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.stroke(); continue; }
    g.fillStyle = '#16060a'; g.beginPath(); g.ellipse(x, y, r * 1.25, r * 0.78, 0, 0, Math.PI * 2); g.fill();          // contorno escuro
    g.fillStyle = `hsl(${4 + pulso},90%,${46 + pulso * 3}%)`; g.beginPath(); g.ellipse(x, y, r, r * 0.62, 0, 0, Math.PI * 2); g.fill();   // íris vermelha brilhando
    g.fillStyle = '#ffd54a'; g.beginPath(); g.ellipse(x, y, r * 0.42 * esc, r * 0.42, 0, 0, Math.PI * 2); g.fill();     // anel amarelo
    g.fillStyle = '#0b0204'; g.beginPath(); g.ellipse(x, y, r * 0.13, r * 0.5, 0, 0, Math.PI * 2); g.fill();          // pupila de gato
    g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.22, r * 0.12, 0, Math.PI * 2); g.fill();
  }
  // sobrancelhas
  g.strokeStyle = '#120a10'; g.lineWidth = 14;
  for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(256 + sx * 60, bravo ? 96 : 76); g.lineTo(256 + sx * 220, bravo ? 52 : 64); g.stroke(); }
  // boca
  g.fillStyle = '#2a0610'; g.strokeStyle = '#120408'; g.lineWidth = 6;
  if (ri) { g.beginPath(); g.moveTo(186, 410); g.quadraticCurveTo(256, 490, 326, 410); g.closePath(); g.fill(); g.stroke(); }
  else { g.beginPath(); g.moveTo(196, 424); g.quadraticCurveTo(256, bravo ? 408 : 440, 316, 424); g.stroke(); }
  g.fillStyle = '#f4f0ea';
  for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(256 + sx * 38, ri ? 414 : 426); g.lineTo(256 + sx * 28, ri ? 448 : 450); g.lineTo(256 + sx * 20, ri ? 416 : 428); g.closePath(); g.fill(); }
  return chave;
}
