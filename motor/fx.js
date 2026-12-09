// fx.js: efeitos prontos (tudo função do tempo: o mesmo T dá sempre a mesma imagem)
import * as THREE from 'three';

const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mats = {};
const neon = (cor, op = 1) => { op = Math.max(0, Math.min(1, Math.round(op * 20) / 20)); const k = cor + op; return mats[k] || (mats[k] = new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(1.8), transparent: true, opacity: op, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); };
const G = { bola: new THREE.SphereGeometry(1, 20, 14), cone: new THREE.ConeGeometry(1, 1, 10), anel: new THREE.TorusGeometry(1, 0.06, 10, 64), caixa: new THREE.BoxGeometry(1, 1, 1), disco: new THREE.CircleGeometry(1, 48) };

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
  // tela branca (ou de cor) por cima de tudo
  clarao(forca, cor = '#ffffff') { if (forca > this.flash) { this.flash = forca; this.corFlash = cor; } }
}
