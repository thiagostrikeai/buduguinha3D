// fx.js: efeitos prontos (tudo função do tempo: o mesmo T dá sempre a mesma imagem)
import * as THREE from 'three';

const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mats = {};
const neon = (cor, op = 1) => { op = Math.max(0, Math.min(1, Math.round(op * 20) / 20)); const k = cor + op; return mats[k] || (mats[k] = new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(1.8), transparent: true, opacity: op, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); };
const agua = (cor, op = 1) => { op = Math.max(0, Math.min(1, Math.round(op * 20) / 20)); const k = 'agua' + cor + op; return mats[k] || (mats[k] = new THREE.MeshStandardMaterial({ color: cor, emissive: new THREE.Color(cor).multiplyScalar(0.35), roughness: 0.05, metalness: 0.2, transparent: true, opacity: op, depthWrite: false })); };
const sai = (u) => { u = Math.max(0, Math.min(1, u)); return 1 - (1 - u) * (1 - u) * (1 - u); };
const G = { bola: new THREE.SphereGeometry(1, 20, 14), cone: new THREE.ConeGeometry(1, 1, 10), anel: new THREE.TorusGeometry(1, 0.06, 10, 64), caixa: new THREE.BoxGeometry(1, 1, 1), disco: new THREE.CircleGeometry(1, 48),
  arco: new THREE.TorusGeometry(1, 0.09, 8, 48, Math.PI * 1.1),            // lua crescente (fogo, água)
  anelGrosso: new THREE.TorusGeometry(1, 0.22, 12, 48),                     // borda da piscina, boia
  meiaRocha: (() => { const g = new THREE.IcosahedronGeometry(1, 1); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { P.setX(i, Math.max(0, P.getX(i)) + 0.02); P.setY(i, Math.max(-0.2, P.getY(i))); } g.computeVertexNormals(); return g; })() };

export class Efeitos {
  constructor(cena) { this.cena = cena; this.pool = []; this.usados = 0; this.flash = 0; this.corFlash = '#ffffff'; }
  inicio() { this.usados = 0; this.flash = 0; }
  fim() { for (let i = this.usados; i < this.pool.length; i++) this.pool[i].visible = false; }
  peca(geo, mat) {
    let m = this.pool[this.usados];
    if (!m) { m = new THREE.Mesh(geo, mat); m.frustumCulled = false; this.cena.add(m); this.pool.push(m); }
    m.geometry = geo; m.material = mat; m.visible = true; m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1); m.renderOrder = 5; this.usados++;
    return m;
  }
  // fogo: chamas que sobem de um ponto
  fogo(pos, T, { tam = 1, cor = '#ff6a10', n = 18 } = {}) {
    const p = new THREE.Vector3(...pos);
    for (let i = 0; i < n; i++) {
      const v = (T * (1.3 + hash(i) * 0.8) + hash(i + 9)) % 1;
      const m = this.peca(G.cone, neon(i % 3 ? cor : '#ffd040', 1 - v));
      const a = hash(i + 3) * 6.28, r = (0.15 + hash(i + 5) * 0.35) * tam * (1 - v);
      m.position.set(p.x + Math.cos(a) * r, p.y + v * 2.2 * tam, p.z + Math.sin(a) * r);
      const s = (0.5 - v * 0.4) * tam; m.scale.set(s * 0.6, s * 1.4, s * 0.6);
    }
  }
  // jato: bola que viaja de A para B com rastro
  jato(de, ate, u, { cor = '#ff6a10', tam = 0.8 } = {}) {
    const a = new THREE.Vector3(...de), b = new THREE.Vector3(...ate);
    for (let k = 0; k < 8; k++) {
      const uu = Math.max(0, u - k * 0.03); const m = this.peca(G.bola, neon(k ? cor : '#ffffff', 1 - k / 9));
      m.position.lerpVectors(a, b, uu); m.position.y += Math.sin(uu * Math.PI) * 1.5; const s = tam * (1 - k / 10); m.scale.setScalar(s);
    }
  }
  // raio: zigue-zague de cima para baixo
  raio(de, ate, T, { cor = '#9ad8ff', grosso = 0.12 } = {}) {
    const a = new THREE.Vector3(...de), b = new THREE.Vector3(...ate), n = 9; let p0 = a.clone(); const sem = Math.floor(T * 14);
    for (let i = 1; i <= n; i++) {
      const p1 = a.clone().lerp(b, i / n); if (i < n) { p1.x += (hash(sem * 31 + i) - 0.5) * 1.6; p1.z += (hash(sem * 17 + i) - 0.5) * 1.6; }
      const m = this.peca(G.caixa, neon(cor)); const d = p1.clone().sub(p0); m.position.copy(p0).addScaledVector(d, 0.5);
      m.scale.set(grosso, d.length(), grosso); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); p0 = p1;
    }
  }
  // anel que abre (onda de choque)
  anel(pos, u, { cor = '#ffffff', raio = 6, deitado = true } = {}) {
    const m = this.peca(G.anel, neon(cor, Math.max(0, 1 - u))); m.position.set(...pos); const s = 0.3 + raio * u; m.scale.set(s, s, s * 1.5);
    if (deitado) m.rotation.x = Math.PI / 2;
  }
  // estouro: bola + faíscas
  estouro(pos, u, { cor = '#ffb020', tam = 3 } = {}) {
    const p = new THREE.Vector3(...pos);
    const b = this.peca(G.bola, neon('#ffffff', Math.max(0, 1 - u * 1.6))); b.position.copy(p); b.scale.setScalar(tam * (0.3 + u));
    for (let i = 0; i < 24; i++) {
      const m = this.peca(G.bola, neon(cor, Math.max(0, 1 - u))); const d = new THREE.Vector3(hash(i) - 0.5, hash(i + 40) - 0.2, hash(i + 80) - 0.5).normalize();
      m.position.copy(p).addScaledVector(d, tam * 1.6 * Math.sqrt(u)); m.scale.setScalar(0.18 * tam * (1 - u));
    }
    this.clarao(Math.max(0, 0.7 - u * 2), '#ffffff');
  }
  // aura: casca brilhante em volta de um ator
  aura(ator, T, { cor = '#a050ff', forca = 0.5 } = {}) {
    const c = ator.ponto('UpperTorso'); const h = ator.altura();
    const m = this.peca(G.bola, neon(cor, forca * (0.35 + 0.1 * Math.sin(T * 9)))); m.position.copy(c); m.scale.set(h * 0.35, h * 0.62, h * 0.3);
    for (let i = 0; i < 10; i++) {
      const v = (T * 0.8 + hash(i)) % 1; const s = this.peca(G.bola, neon(cor, (1 - v) * forca)); const a = hash(i + 7) * 6.28;
      s.position.set(c.x + Math.cos(a) * h * 0.3, c.y - h * 0.4 + v * h, c.z + Math.sin(a) * h * 0.3); s.scale.setScalar(0.12);
    }
  }
  // estrelas que brilham em volta de um ponto
  estrelas(pos, T, { raio = 3, n = 30, cor = '#fff6b0' } = {}) {
    for (let i = 0; i < n; i++) {
      const m = this.peca(G.bola, neon(cor, 0.4 + 0.6 * Math.abs(Math.sin(T * 4 + i)))); const a = hash(i) * 6.28, b = hash(i + 50) * 3.14;
      m.position.set(pos[0] + Math.cos(a) * Math.sin(b) * raio, pos[1] + Math.cos(b) * raio * 0.6, pos[2] + Math.sin(a) * Math.sin(b) * raio); m.scale.setScalar(0.07 + 0.06 * Math.abs(Math.sin(T * 3 + i)));
    }
  }
  // portal: disco girando de pé
  portal(pos, T, { raio = 4, cor = '#a040ff', olhaY = 0 } = {}) {
    for (let k = 0; k < 6; k++) {
      const m = this.peca(G.anel, neon(k % 2 ? cor : '#40c0ff', 0.7)); m.position.set(...pos); m.rotation.set(0, olhaY, T * (1 + k * 0.4) * (k % 2 ? 1 : -1)); m.scale.setScalar(raio * (1 - k * 0.13));
    }
    const d = this.peca(G.disco, neon('#200040', 0.8)); d.position.set(...pos); d.rotation.set(0, olhaY, 0); d.scale.setScalar(raio * 0.9); d.material.side = THREE.DoubleSide;
  }
  // ---------- poderes (cena do Kagura) ----------
  // corte de fogo: lua crescente de fogo que sai da espada e sobe até o céu. dir = ângulo (rad) para onde o golpe vai.
  corteFogo(origem, dir, u, { alcance = 70, cor = '#ff5a10', paleta = null } = {}) {   // opção sobe (0-1): quanto o corte sobe para o céu (0.85 padrão; 0.05 = corte reto)
    const o = new THREE.Vector3(...origem), f = new THREE.Vector3(-Math.sin(dir), 0, -Math.cos(dir)), subir = arguments[3]?.sobe ?? 0.85;
    const sobe = new THREE.Vector3(0, 1, 0), lado = new THREE.Vector3().crossVectors(sobe, f).normalize();
    // a lua de fogo viaja para frente e para cima, crescendo
    const k = sai(u), c = o.clone().addScaledVector(f, 4 + k * alcance * 0.55).addScaledVector(sobe, 1 + k * alcance * subir);
    for (let cam = 0; cam < 4; cam++) {
      const PAL = paleta === 'agua' ? ['#7fd0ff', '#4ab8ff', '#2a8ae8', '#1f6ad8'] : paleta === 'sangue' ? ['#ff6060', '#e02030', '#a0101f', '#600018'] : ['#fff4d0', '#ffd040', '#ff8a20', cor];
      const m = this.peca(G.arco, neon(PAL[cam], Math.max(0, 1 - u * 0.9) * (cam ? 0.55 : 0.8)));
      m.position.copy(c); const r = (2.5 + k * 16) * (1 + cam * 0.12);
      m.scale.set(r, r, r * (0.6 + cam * 0.5));
      m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(lado, sobe.clone().multiplyScalar(-1).addScaledVector(f, 0.6).normalize(), f));
    }
    // chamas soltas atrás da lua
    for (let i = 0; i < 46; i++) {
      const v = hash(i) * k; const p = o.clone().addScaledVector(f, 4 + v * alcance * 0.55).addScaledVector(sobe, 1 + v * alcance * subir)
        .addScaledVector(lado, (hash(i + 7) - 0.5) * (4 + v * 26));
      const m = this.peca(G.cone, neon(paleta === 'agua' ? (i % 3 ? '#4ab8ff' : '#dff4ff') : paleta === 'sangue' ? (i % 3 ? '#c0102a' : '#ff4040') : (i % 3 ? cor : '#ffd040'), Math.max(0, (1 - u) * (1 - (k - v)) * 0.6)));
      m.position.copy(p); const s = 0.6 + hash(i + 3) * 1.8 * (1 + v * 3); m.scale.set(s * 0.5, s * 1.6, s * 0.5);
    }
    if (u < 0.25) this.clarao(0.18 * (1 - u / 0.25), paleta === 'agua' ? '#bfe6ff' : paleta === 'sangue' ? '#ff6060' : '#ffb060');
  }
  // coluna de fogo que sobe até o céu (céu em chamas)
  ceuFogo(pos, T, { alt = 90, larg = 10, forca = 1, cor = '#ff4a08' } = {}) {
    const p = new THREE.Vector3(...pos);
    for (let i = 0; i < 70; i++) {
      const v = (T * (0.35 + hash(i) * 0.3) + hash(i + 11)) % 1;
      const m = this.peca(G.cone, neon(i % 4 ? cor : '#ffc030', forca * (1 - v) * 0.9));
      const a = hash(i + 5) * 6.28, r = larg * (0.2 + hash(i + 9) * 0.8) * (0.6 + v);
      m.position.set(p.x + Math.cos(a) * r, p.y + v * alt, p.z + Math.sin(a) * r);
      const s = (2 + hash(i + 2) * 4) * (1 - v * 0.5); m.scale.set(s * 0.6, s * 2, s * 0.6);
    }
    for (let i = 0; i < 40; i++) {   // brasas
      const v = (T * (0.2 + hash(i + 70) * 0.25) + hash(i + 90)) % 1;
      const m = this.peca(G.bola, neon('#ffb040', forca * (1 - v)));
      m.position.set(p.x + (hash(i + 30) - 0.5) * larg * 4, p.y + v * alt * 1.2, p.z + (hash(i + 50) - 0.5) * larg * 4); m.scale.setScalar(0.18 + hash(i) * 0.25);
    }
  }
  // faíscas de raio pulando em volta do corpo
  faiscas(ator, T, { cor = '#ffd23a', n = 7, raio = 1.6 } = {}) {
    const c = ator.ponto('UpperTorso'), h = ator.altura(); const sem = Math.floor(T * 18);
    for (let i = 0; i < n; i++) {
      if (hash(sem * 13 + i) < 0.35) continue;
      const a = hash(sem * 7 + i) * 6.28, y = (hash(sem * 3 + i) - 0.5) * h * 0.9;
      const de = [c.x + Math.cos(a) * raio * 0.4, c.y + y, c.z + Math.sin(a) * raio * 0.4];
      const ate = [c.x + Math.cos(a + 0.8) * raio, c.y + y + (hash(i + sem) - 0.5) * 2, c.z + Math.sin(a + 0.8) * raio];
      this.raio(de, ate, T + i, { cor: i % 2 ? cor : '#fff6c0', grosso: 0.05 });
    }
  }
  // rastro de raio: a pessoa vira um risco de luz que corre de A até B (cabeça do raio em u)
  rastroRaio(de, ate, u, T, { cor = '#ffcf30', grosso = 0.35, cauda = 0.55 } = {}) {
    const a = new THREE.Vector3(...de), b = new THREE.Vector3(...ate); const cab = Math.min(1, u * 1.4), rab = Math.max(0, cab - cauda);
    if (cab <= rab) return; const n = 16; const sem = Math.floor(T * 24); let p0 = a.clone().lerp(b, rab);
    for (let i = 1; i <= n; i++) {
      const t = rab + (cab - rab) * i / n; const p1 = a.clone().lerp(b, t);
      if (i < n) { p1.y += (hash(sem * 5 + i) - 0.5) * 1.1; p1.x += (hash(sem * 9 + i) - 0.5) * 0.9; }
      const d = p1.clone().sub(p0), L = d.length(); const vida = i / n;
      for (const [cc, gg, op] of [['#ffffff', grosso * 0.35, 1], [cor, grosso, 0.8], ['#ff8a10', grosso * 2.4, 0.35]]) {
        const m = this.peca(G.caixa, neon(cc, op * vida)); m.position.copy(p0).addScaledVector(d, 0.5);
        m.scale.set(gg, L, gg); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
      }
      p0 = p1;
    }
    const h = this.peca(G.bola, neon('#ffffff', 1)); h.position.copy(a.clone().lerp(b, cab)); h.scale.setScalar(grosso * 2.2);
    for (let i = 0; i < 10; i++) {   // faíscas que ficam pelo caminho
      const t = rab + (cab - rab) * hash(i + sem); const p = a.clone().lerp(b, t);
      this.raio([p.x, p.y, p.z], [p.x + (hash(i + 3) - 0.5) * 3, p.y + (hash(i + 4) - 0.3) * 2.5, p.z + (hash(i + 6) - 0.5) * 3], T + i, { cor, grosso: 0.05 });
    }
  }
  // água girando em fitas em volta de um ponto (respiração da água)
  aguaGira(pos, T, { raio = 2.2, forca = 1, cor = '#3aa8ff', cor2 = '#bfeaff', gotas = '#e8f8ff' } = {}) {
    const p = new THREE.Vector3(...pos);
    for (let k = 0; k < 5; k++) {
      const m = this.peca(G.arco, agua(k % 2 ? cor : cor2, forca * 0.7));
      m.position.copy(p); const r = raio * (0.75 + k * 0.12); m.scale.set(r, r, r * 1.6);
      m.rotation.set(0.9 + k * 0.35 + Math.sin(T + k) * 0.2, T * (2.2 + k * 0.5) * (k % 2 ? 1 : -1), 0.4 * k);
    }
    for (let i = 0; i < 26; i++) {   // gotas
      const a = T * (2 + hash(i) * 2) + hash(i + 1) * 6.28, y = Math.sin(T * 3 + i) * raio * 0.5;
      const m = this.peca(G.bola, agua(gotas, forca * 0.85)); m.position.set(p.x + Math.cos(a) * raio * 1.15, p.y + y, p.z + Math.sin(a) * raio * 1.15); m.scale.setScalar(0.07 + hash(i + 4) * 0.08);
    }
  }
  // rocha (montanha) que racha no meio e as metades se afastam. u: 0 inteira -> 1 aberta
  rocha(pos, u, { tam = 14, cor = '#8a8780', dir = 0 } = {}) {
    const p = new THREE.Vector3(...pos); const abre = Math.max(0, (u - 0.25) / 0.75); const k = sai(abre);
    const mat = mats['rocha' + cor] || (mats['rocha' + cor] = new THREE.MeshStandardMaterial({ color: cor, roughness: 0.95, flatShading: true }));
    for (const lado of [-1, 1]) {
      const m = this.peca(G.meiaRocha, mat); m.position.copy(p); m.position.x += lado * k * tam * 0.35 * Math.cos(dir); m.position.z -= lado * k * tam * 0.35 * Math.sin(dir); m.position.y -= k * 0.8;
      m.scale.set(tam * 0.5, tam * 0.75, tam * 0.5); m.rotation.set(0, dir + (lado < 0 ? Math.PI : 0), lado * k * 0.12); m.renderOrder = 0;
    }
    if (u > 0.1 && u < 0.55) {   // risco de luz na rachadura
      const m = this.peca(G.caixa, neon('#ffcf80', 1 - Math.abs(u - 0.3) * 4)); m.position.copy(p); m.position.y += tam * 0.3; m.scale.set(0.25 + abre * 2, tam * 1.4, 0.25); m.rotation.y = dir;
    }
    if (abre > 0) this.estouro([p.x, p.y + 1, p.z], Math.min(1, abre * 1.2), { cor: '#c8b8a0', tam: tam * 0.35 });
  }
  // piscininha infantil (borda listrada + água)
  piscina(pos, { raio = 3 } = {}) {
    const p = new THREE.Vector3(...pos);
    const ma = mats.piscinaAgua || (mats.piscinaAgua = new THREE.MeshStandardMaterial({ color: '#4fc8f0', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.85 }));
    const mb = mats.piscinaBorda || (mats.piscinaBorda = new THREE.MeshStandardMaterial({ color: '#2e86e8', roughness: 0.5 }));
    const mc = mats.piscinaBorda2 || (mats.piscinaBorda2 = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5 }));
    for (let k = 0; k < 3; k++) { const m = this.peca(G.anelGrosso, k === 1 ? mc : mb); m.position.set(p.x, p.y + 0.35 + k * 0.55, p.z); m.rotation.x = Math.PI / 2; m.scale.setScalar(raio); m.renderOrder = 0; }
    const w = this.peca(G.disco, ma); w.position.set(p.x, p.y + 1.15, p.z); w.rotation.x = -Math.PI / 2; w.scale.setScalar(raio * 0.95); w.renderOrder = 0;
  }
  // boia de braço (laranja) presa na parte de cima do braço
  boias(ator) {
    const mb = mats.boia || (mats.boia = new THREE.MeshStandardMaterial({ color: '#ff8a1a', roughness: 0.35 }));
    for (const lado of ['Left', 'Right']) { const c = ator.ponto(lado + 'UpperArm'); const m = this.peca(G.anelGrosso, mb); m.position.copy(c); m.rotation.x = Math.PI / 2; m.scale.setScalar(0.42); m.renderOrder = 0; }
  }
  // ---------- cena 2: lenda, túmulo, neve ----------
  // neve caindo em volta de um ponto (normalmente o alvo da câmera)
  neve(centro, T, { raio = 18, n = 260, forca = 1 } = {}) {
    const c = new THREE.Vector3(...centro); const mb = mats.neve || (mats.neve = new THREE.MeshBasicMaterial({ color: '#f4f8ff', transparent: true, opacity: 0.9, depthWrite: false }));
    for (let i = 0; i < n * forca; i++) {
      const v = (T * (0.06 + hash(i) * 0.05) + hash(i + 3)) % 1;
      const m = this.peca(G.bola, mb);
      m.position.set(c.x + (hash(i + 7) - 0.5) * raio * 2 + Math.sin(T * 0.8 + i) * 0.8, c.y + 14 - v * 20, c.z + (hash(i + 11) - 0.5) * raio * 2);
      m.scale.setScalar(0.05 + hash(i + 2) * 0.07);
    }
  }
  // chão coberto de neve (disco branco por cima do piso)
  chaoNeve(centro, { raio = 70 } = {}) {
    const mb = mats.chaoNeve || (mats.chaoNeve = new THREE.MeshStandardMaterial({ color: '#eef2fa', roughness: 0.9 }));
    const m = this.peca(G.disco, mb); m.position.set(centro[0], centro[1] + 0.06, centro[2]); m.rotation.x = -Math.PI / 2; m.scale.setScalar(raio); m.renderOrder = 0; m.receiveShadow = true;
  }
  // túmulo de pedra com a espada fincada na frente
  tumulo(pos, yaw = 0) {
    const p = new THREE.Vector3(...pos);
    const pedra = mats.tumulo || (mats.tumulo = new THREE.MeshStandardMaterial({ color: '#8d8a86', roughness: 0.95 }));
    const esc = mats.tumuloEsc || (mats.tumuloEsc = new THREE.MeshStandardMaterial({ color: '#5f5c58', roughness: 0.95 }));
    const lam = mats.tumuloLam || (mats.tumuloLam = new THREE.MeshStandardMaterial({ color: '#30323a', roughness: 0.3, metalness: 0.8 }));
    const add = (g, m, x, y, z, sx, sy, sz) => { const o = this.peca(g, m); o.position.set(p.x + x * Math.cos(yaw) + z * Math.sin(yaw), p.y + y, p.z - x * Math.sin(yaw) + z * Math.cos(yaw)); o.rotation.set(0, yaw, 0); o.scale.set(sx, sy, sz); o.renderOrder = 0; o.castShadow = true; o.receiveShadow = true; return o; };
    add(G.caixa, esc, 0, 0.3, 0, 4.4, 0.6, 3.2);       // base
    add(G.caixa, pedra, 0, 2.2, -0.6, 2.4, 3.4, 0.8);  // lápide
    add(G.caixa, esc, 0, 4.0, -0.6, 2.8, 0.4, 1.1);    // topo
    add(G.caixa, lam, 0, 1.5, 1.0, 0.12, 2.4, 0.05);   // espada fincada
    add(G.caixa, mats.ouro || (mats.ouro = new THREE.MeshStandardMaterial({ color: '#b08a3a', metalness: 0.7, roughness: 0.35 })), 0, 2.7, 1.0, 0.45, 0.08, 0.45);
    add(G.caixa, esc, 0, 3.1, 1.0, 0.14, 0.7, 0.14);
  }
  // chinelo (sola + tira em V) — a piada do Rei dos Demônios
  chinelo(pos, ang = 0, { cor = '#ff6fb0', tam = 1, tomba = 0 } = {}) {
    const p = new THREE.Vector3(...pos), c = Math.cos(ang), sn = Math.sin(ang);
    const ms = mats['chinelo' + cor] || (mats['chinelo' + cor] = new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6 }));
    const mt = mats.chineloTira || (mats.chineloTira = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5 }));
    const add = (m, sx, sy, sz, x, y, z, ry = 0, rx = 0) => {
      const o = this.peca(G.caixa, m); o.scale.set(sx * tam, sy * tam, sz * tam);
      o.position.set(p.x + (x * c + z * sn) * tam, p.y + y * tam, p.z + (-x * sn + z * c) * tam); o.rotation.set(rx + tomba, ang + ry, 0, 'YXZ'); o.renderOrder = 0; o.castShadow = true;
    };
    add(ms, 0.8, 0.14, 2.0, 0, 0.07, 0);
    add(mt, 0.08, 0.08, 0.75, -0.2, 0.28, -0.25, 0.5, 0.35); add(mt, 0.08, 0.08, 0.75, 0.2, 0.28, -0.25, -0.5, 0.35);
  }
  // ---------- cena 3: escola, prova, padaria ----------
  _solido(cor, extra = {}) { const k = 'sol' + cor + JSON.stringify(extra); return mats[k] || (mats[k] = new THREE.MeshStandardMaterial(Object.assign({ color: cor, roughness: 0.8 }, extra))); }
  _caixa(m, p, yaw, x, y, z, sx, sy, sz) {
    const c = Math.cos(yaw), s = Math.sin(yaw); const o = this.peca(G.caixa, m);
    o.position.set(p.x + x * c + z * s, p.y + y, p.z - x * s + z * c); o.rotation.set(0, yaw, 0); o.scale.set(sx, sy, sz); o.renderOrder = 0; o.castShadow = true; o.receiveShadow = true; return o;
  }
  // lousa verde num cavalete, com texto de giz
  lousa(pos, yaw = 0, texto = 'RESPIRAÇÃO\n1ª AULA') {
    const p = new THREE.Vector3(...pos); const mad = this._solido('#6b4a2e');
    const k = 'lousa' + texto;
    if (!mats[k]) {
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 320; const g = cv.getContext('2d');
      g.fillStyle = '#1f4a34'; g.fillRect(0, 0, 512, 320); g.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 40; i++) g.fillRect(Math.random() * 512, Math.random() * 320, 60, 2);
      g.fillStyle = '#f4f4ec'; g.font = 'bold 54px "Luckiest Guy", sans-serif'; g.textAlign = 'center';
      texto.split('\n').forEach((l, i) => g.fillText(l, 256, 120 + i * 80));
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; mats[k] = new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 });
    }
    this._caixa(mad, p, yaw, -2.6, 2.4, 0, 0.25, 4.8, 0.25); this._caixa(mad, p, yaw, 2.6, 2.4, 0, 0.25, 4.8, 0.25);
    this._caixa(mad, p, yaw, 0, 3.4, 0.02, 5.4, 3.4, 0.2);
    this._caixa(mats[k], p, yaw, 0, 3.4, 0.14, 5.0, 3.0, 0.04);
  }
  // placa de madeira pendurada com texto (a placa da padaria)
  placa(pos, yaw = 0, texto = 'PADARIA', { larg = 6, alt = 2.4, balanca = 0 } = {}) {
    const p = new THREE.Vector3(...pos); const k = 'placa' + texto + larg + alt;
    if (!mats[k]) {
      const W = 768, H = Math.round(768 * alt / larg); const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#a8743e'); gr.addColorStop(1, '#7a4e26'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(60,30,10,0.35)'; g.lineWidth = 3; for (let y = 18; y < H; y += 26) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W / 3, y + 6, W * 2 / 3, y - 6, W, y); g.stroke(); }
      g.strokeStyle = '#4a2a12'; g.lineWidth = 14; g.strokeRect(7, 7, W - 14, H - 14);
      const linhas = texto.split('\n'); let fs = Math.min(110, (H - 40) / linhas.length * 0.82);
      g.font = `${fs}px "Luckiest Guy", sans-serif`; while (Math.max(...linhas.map((l) => g.measureText(l).width)) > W - 60 && fs > 20) { fs -= 4; g.font = `${fs}px "Luckiest Guy", sans-serif`; }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff3d8'; g.strokeStyle = '#3a1e08'; g.lineWidth = fs * 0.16;
      linhas.forEach((l, i) => { const y = H / 2 + (i - (linhas.length - 1) / 2) * fs * 1.05; g.strokeText(l, W / 2, y); g.fillText(l, W / 2, y); });
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; mats[k] = new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 });
    }
    const corda = this._solido('#d8c8a0');
    const o = this._caixa(mats[k], p, yaw, 0, 0, 0, larg, alt, 0.18); o.rotation.set(0, yaw, balanca);
    for (const sx of [-1, 1]) this._caixa(corda, p, yaw, sx * larg * 0.38, alt / 2 + 0.6, 0, 0.06, 1.2, 0.06);
  }
  // ringue da prova: postes de madeira e cordas
  ringue(pos, { raio = 9 } = {}) {
    const p = new THREE.Vector3(...pos); const mad = this._solido('#6b4a2e'), cor = this._solido('#e8dcc0');
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + i * Math.PI / 2, a2 = a + Math.PI / 2;
      const x = Math.cos(a) * raio, z = Math.sin(a) * raio, x2 = Math.cos(a2) * raio, z2 = Math.sin(a2) * raio;
      this._caixa(mad, p, 0, x, 1.6, z, 0.5, 3.2, 0.5);
      for (const y of [1.3, 2.4]) { const L = Math.hypot(x2 - x, z2 - z); const o = this._caixa(cor, p, Math.atan2(x2 - x, z2 - z) + Math.PI / 2, 0, 0, 0, L, 0.12, 0.12); o.position.set(p.x + (x + x2) / 2, p.y + y, p.z + (z + z2) / 2); o.rotation.y = -Math.atan2(z2 - z, x2 - x); }
    }
  }
  // balcão da padaria com pães e toalha
  balcao(pos, yaw = 0, { paes = 5, cortado = 0 } = {}) {
    const p = new THREE.Vector3(...pos); const mad = this._solido('#8a5a34'), tampo = this._solido('#c89a64'), pano = this._solido('#cfc6b4'), pao = this._solido('#c47a2c', { roughness: 0.6 }), miolo = this._solido('#f2d8a0');
    this._caixa(mad, p, yaw, 0, 1.4, 0, 7, 2.8, 2.2); this._caixa(tampo, p, yaw, 0, 2.88, 0, 7.4, 0.16, 2.5); this._caixa(pano, p, yaw, 0, 2.98, -0.2, 6.2, 0.04, 1.4);
    for (let i = 0; i < paes; i++) {
      const x = -2.4 + i * 1.2, m = this.peca(G.bola, pao); const c = Math.cos(yaw), s = Math.sin(yaw);
      if (i === 2 && cortado > 0) {     // o pão do meio sai cortado em duas metades
        for (const ld of [-1, 1]) { const mm = this.peca(G.bola, pao); const xx = x + ld * 0.9 * cortado; mm.position.set(p.x + xx * c, p.y + 3.25 + Math.sin(cortado * Math.PI) * 0.35, p.z - xx * s); mm.scale.set(0.3, 0.28, 0.75); mm.rotation.set(0, yaw, ld * cortado * 0.5); mm.renderOrder = 0; }
        const mo = this._caixa(miolo, p, yaw, x, 3.25, 0, 0.04 + 0.4 * cortado, 0.45, 1.3); continue;
      }
      m.position.set(p.x + x * c, p.y + 3.25, p.z - x * s); m.scale.set(0.5, 0.3, 0.75); m.rotation.y = yaw; m.renderOrder = 0; m.castShadow = true;
    }
  }
  // nuvenzinha de chuva em cima de alguém (piada do "só água")
  nuvemChuva(pos, T, { tam = 1 } = {}) {
    const p = new THREE.Vector3(...pos); const n = this._solido('#9aa4b4', { roughness: 1 });
    for (const [x, y, r] of [[0, 0, 0.9], [-0.8, -0.1, 0.65], [0.8, -0.1, 0.7], [0.3, 0.35, 0.6], [-0.4, 0.3, 0.55]]) { const m = this.peca(G.bola, n); m.position.set(p.x + x * tam, p.y + y * tam, p.z); m.scale.setScalar(r * tam); m.renderOrder = 0; }
    const ag = mats.gotaChuva || (mats.gotaChuva = new THREE.MeshStandardMaterial({ color: '#7cc8ff', roughness: 0.1, transparent: true, opacity: 0.8 }));
    for (let i = 0; i < 16; i++) { const v = (T * 1.8 + hash(i)) % 1; const m = this.peca(G.caixa, ag); m.position.set(p.x + (hash(i + 3) - 0.5) * 1.6 * tam, p.y - 0.4 - v * 2.6, p.z + (hash(i + 5) - 0.5) * 0.8); m.scale.set(0.04, 0.22, 0.04); m.renderOrder = 0; }
  }
  // sol nascendo atrás: disco brilhante com halo
  sol(pos, { tam = 14, cor = '#ffd27a', forca = 1, nucleo = '#fff6dc' } = {}) {
    for (let k = 0; k < 3; k++) {
      const m = this.peca(G.disco, neon(k ? cor : nucleo, forca * [1, 0.35, 0.15][k])); m.position.set(...pos); m.scale.setScalar(tam * [1, 1.6, 2.6][k]); m.lookAt(this.cena.userData.cam ? this.cena.userData.cam.position : new THREE.Vector3(0, 0, 1e4));
    }
  }
  // tela branca (ou de cor) por cima de tudo
  clarao(forca, cor = '#ffffff') { if (forca > this.flash) { this.flash = forca; this.corFlash = cor; } }

  // placa preta com borda neon e texto branco (estilo "In this Town": +R$1, MAX, OK)
  // pos = centro; yaw = virada (use C.viraPara para encarar a câmera); pop 0..1 = cresce com pulo; tilt = inclinação em graus
  placaNeon(pos, yaw = 0, texto = '+R$1', { larg = 3, alt = 1.6, borda = '#43f08a', pop = 1, tilt = 0, cor = '#ffffff' } = {}) {
    const k = 'neon' + texto + larg + alt + borda + cor;
    if (!mats[k]) {
      const W = 1024, H = Math.round(1024 * alt / larg); const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
      const r = H * 0.12, b = Math.max(18, H * 0.07);
      g.fillStyle = borda; g.beginPath(); g.roundRect(0, 0, W, H, r); g.fill();
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#26262c'); gr.addColorStop(1, '#0c0c10');
      g.fillStyle = gr; g.beginPath(); g.roundRect(b, b, W - 2 * b, H - 2 * b, r * 0.7); g.fill();
      const linhas = texto.split('\n'); let fs = (H - 2 * b) / linhas.length * 0.78;
      g.font = `${fs}px "Luckiest Guy", sans-serif`; while (Math.max(...linhas.map((l) => g.measureText(l).width)) > W - 2 * b - 50 && fs > 20) { fs -= 4; g.font = `${fs}px "Luckiest Guy", sans-serif`; }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = cor; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowOffsetY = fs * 0.06;
      linhas.forEach((l, i) => g.fillText(l, W / 2, H / 2 + fs * 0.08 + (i - (linhas.length - 1) / 2) * fs * 1.0));
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      mats[k] = new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(0.92, 0.92, 0.92), transparent: true, toneMapped: false, side: THREE.DoubleSide });
      mats[k + 'g'] = new THREE.MeshBasicMaterial({ color: new THREE.Color(borda).multiplyScalar(1.1), transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
    }
    G.plano = G.plano || new THREE.PlaneGeometry(1, 1);
    const s = Math.max(0.001, pop);
    const brilho = this.peca(G.plano, mats[k + 'g']); brilho.position.set(...pos); brilho.rotation.set(0, yaw, tilt * Math.PI / 180); brilho.scale.set(larg * 1.08 * s, alt * 1.14 * s, 1); brilho.translateZ(-0.02);
    const m = this.peca(G.plano, mats[k]); m.position.set(...pos); m.rotation.set(0, yaw, tilt * Math.PI / 180); m.scale.set(larg * s, alt * s, 1); m.renderOrder = 6;
    return m;
  }
  _matNota() {
    if (mats.nota) return mats.nota;
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 120; const g = cv.getContext('2d');
    g.fillStyle = '#3fbf5c'; g.fillRect(0, 0, 256, 120); g.strokeStyle = '#1f7a35'; g.lineWidth = 10; g.strokeRect(8, 8, 240, 104);
    g.fillStyle = '#9af0a8'; g.beginPath(); g.ellipse(128, 60, 30, 36, 0, 0, 6.3); g.fill();
    g.fillStyle = '#1f7a35'; g.font = 'bold 56px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 128, 62);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    return (mats.nota = new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, side: THREE.DoubleSide }));
  }
  // chuva de notas: caem girando em volta de um ponto (alt = de onde caem)
  notas(centro, T, { raio = 4, alt = 9, n = 60, vel = 0.5, tam = 0.55, chao = null } = {}) {
    const c = new THREE.Vector3(...centro); const piso = chao ?? c.y; G.plano = G.plano || new THREE.PlaneGeometry(1, 1);
    for (let i = 0; i < n; i++) {
      const v = (T * vel * (0.8 + hash(i + 1) * 0.5) + hash(i + 2)) % 1;
      const a = hash(i + 3) * 6.28, r = Math.sqrt(hash(i + 4)) * raio, bal = Math.sin(T * 3 + i) * 0.4;
      const m = this.peca(G.plano, this._matNota()); m.renderOrder = 0;
      m.position.set(c.x + Math.cos(a) * r + bal, piso + alt * (1 - v), c.z + Math.sin(a) * r);
      m.rotation.set(T * (2 + hash(i + 5) * 3) + i, T * (1.5 + hash(i + 6) * 2) + i * 2, i);
      m.scale.set(tam, tam * 0.47, 1);
    }
  }
  // pilha de notas no chão
  pilhaNotas(centro, { raio = 1.5, n = 40, tam = 0.6, semente = 1 } = {}) {
    const c = new THREE.Vector3(...centro); G.caixa2 = G.caixa2 || new THREE.BoxGeometry(1, 0.04, 0.47);
    for (let i = 0; i < n; i++) {
      const h = (k) => hash(i * 7 + semente * 31 + k);
      const r = Math.sqrt(h(1)) * raio, a = h(2) * 6.28, alto = (1 - r / raio) * raio * 0.35;
      const m = this.peca(G.caixa2, this._matNota()); m.renderOrder = 0; m.castShadow = true;
      m.position.set(c.x + Math.cos(a) * r, c.y + 0.03 + alto * h(3), c.z + Math.sin(a) * r);
      m.rotation.set((h(4) - 0.5) * 0.5, h(5) * 6.28, (h(6) - 0.5) * 0.5); m.scale.setScalar(tam);
    }
  }
}
