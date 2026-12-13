// comum.js — peças compartilhadas pelas cenas 2-4 do "poder de anime" em primeira pessoa
import { OPTS, equipa, efeitoPoder } from '/vizinhos/exemplo_poder_anime/personagens.js';
export { OPTS, equipa, efeitoPoder };

export const Y = 0.25, D = Math.PI / 180;
export const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const nz = (t, s) => Math.sin(t * 13.1 + s) * 0.5 + Math.sin(t * 23.7 + s * 2.1) * 0.3 + Math.sin(t * 37.3 + s * 3.7) * 0.2;
export const pulso = (t, t0, w = 0.13) => Math.exp(-Math.pow((t - t0) / w, 2));
export function tr(K, t) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) { const [t1, v1] = K[i], [t0, v0] = K[i - 1]; if (t <= t1) return v0 + (v1 - v0) * (t1 === t0 ? 1 : ease((t - t0) / (t1 - t0))); } return K[K.length - 1][1]; }
// virada de cabeça que passa um pouquinho e volta
export function trBack(K, t) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) { const [t1, v1] = K[i], [t0, v0] = K[i - 1]; if (t <= t1) { const x = t1 === t0 ? 1 : (t - t0) / (t1 - t0); const k2 = 1.25 * 1.525;
  const e = x < 0.5 ? (Math.pow(2 * x, 2) * ((k2 + 1) * 2 * x - k2)) / 2 : (Math.pow(2 * x - 2, 2) * ((k2 + 1) * (x * 2 - 2) + k2) + 2) / 2; return v0 + (v1 - v0) * e; } } return K[K.length - 1][1]; }
// chicote (whip pan): 0→1 muito rápido em volta de t0
export const chicote = (t, t0, dur = 0.28) => ease(clamp01((t - (t0 - dur / 2)) / dur));

// ---------- elenco: todo mundo que pode aparecer (o motor precisa conhecer antes) ----------
const SOMBRA = OPTS.SoldadoSombra;
export const ELENCO = {
  Buduguinha: OPTS.Buduguinha, Arthur: OPTS.Arthur, Joana: OPTS.Joana, Lukas: OPTS.Lukas, Ryan: OPTS.Ryan,
  Emanuel: OPTS.Emanuel, EmanuelNormal: OPTS.EmanuelNormal, Ravi: OPTS.Ravi,
  SombraArthur: { ...SOMBRA, base: 'Zeca', cabeloNaruto: true, pele: '#090812' },
  SombraJoana: { ...SOMBRA, base: 'Nina', fem: true, trocaCabelo: '319354652', corCabelo: '#0c0a1a' },
  SombraRyan: { ...SOMBRA, base: 'Zeca', trocaCabelo: '319337852', pontasCabelo: ['#0a0914', '#1f6b4a'] },
  SombraEmanuel: { ...SOMBRA, base: 'Zeca', cabeloGoku: 'ssj' },
  SombraJujutsu: { ...SOMBRA, base: 'Bruno', trocaCabelo: '319337852', pontasCabelo: ['#c4d0e3', '#ffffff'] },
  SombraBudu: { ...SOMBRA },
  Aluno0: { semLuva: true, base: 'Nina', camisa: '#3b8fd9' }, Aluno1: { semLuva: true, base: 'Caio', camisa: '#3fa76a' },
  Aluno2: { semLuva: true, base: 'Menina', camisa: '#d96aa7' }, Aluno3: { semLuva: true, base: 'Bruno', camisa: '#f2c14e' },
  Aluno4: { semLuva: true, base: 'Beto', camisa: '#6a49c9' }, Aluno5: { semLuva: true, base: 'Duda', camisa: '#e07b39' },
};
export const N_SOLDADOS = 28;
for (let i = 0; i < N_SOLDADOS; i++) ELENCO['Soldado' + i] = SOMBRA;

// envolve o ator: no "descobrindo" do motor chama todo o elenco uma vez (senão "ator não carregado")
export function elenco(C) {
  let descobre = false;
  const A = (nome, pes, pose = 'empe', rosto = 'neutro', extra = null, fala = false) => {
    const a = C.ator(nome, pes, pose, rosto, extra, fala, ELENCO[nome] || {});
    if (!a.partes || !a.partes.Head) descobre = true;
    else if (nome.startsWith('Sombra') || nome.startsWith('Soldado')) equipa(C, a, 'SoldadoSombra');
    else if (['Arthur', 'Joana', 'Lukas', 'Ryan', 'Buduguinha'].includes(nome)) equipa(C, a, nome === 'Buduguinha' ? '_nada' : nome);
    return a;
  };
  A.fecha = () => { if (descobre) for (const n in ELENCO) C.ator(n, { x: 0, z: 0, ang: 0, y: -80 }, 'empe', 'neutro', null, false, ELENCO[n]); descobre = false; };
  return A;
}
export function rasengan(a, vis) { const r = a?.partes?.RightHand?.getObjectByName('Rasengan'); if (r) r.visible = vis; }

// lente olho de peixe: só nos planos em primeira pessoa (olhoPOV liga; limpaObjetos desliga)
export const lente = (k) => { if (window.__lente) window.__lente(k); };
// ---------- primeira pessoa ----------
// devolve { olho, dir, cam } com a cabeça viva (passeia, balanço do passo, olhadinhas, sustos)
export function olhoPOV(C, T, base, yawDeg, pitDeg, { anda = 0, sustos = [], olhadas = [], roll = 0 } = {}) {
  const V = C.V; lente(0.22);
  let oy = 2.0 * Math.sin(T * 0.37 + 1) + 1.2 * Math.sin(T * 0.83 + 2) + 0.5 * Math.sin(T * 1.9 + 0.5);
  let op = 1.1 * Math.sin(T * 0.51) + 0.6 * Math.sin(T * 1.13 + 1) + 0.3 * Math.sin(T * 2.3);
  for (const [t0, dy, dp, du] of olhadas) { const k = sm(t0, t0 + du * 0.3, T) * (1 - sm(t0 + du * 0.7, t0 + du, T)); oy += dy * k; op += dp * k; }
  let sy = 0, sp = 0; for (const [t0, dy, dp] of sustos) { const k = T > t0 ? Math.exp(-(T - t0) * 5) * Math.sin(Math.min(Math.PI / 2, (T - t0) * 20)) : 0; sy += dy * k; sp += dp * k; }
  const passo = Math.abs(Math.sin(T * 7)) * anda;
  const yaw = (yawDeg + oy + sy) * D, pit = (pitDeg + op + sp - passo * 0.9) * D;
  const dir = V(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), -Math.cos(yaw) * Math.cos(pit));
  const olho = base.clone(); olho.y += passo * 0.07; olho.x += Math.sin(T * 3.5) * 0.04 * anda;
  const rl = Math.sin(T * 1.1) * 0.014 + Math.sin(T * 0.43 + 2) * 0.01 + Math.sin(T * 3.5) * 0.02 * anda - sy * 0.004 + roll;
  return { olho, dir, yaw, pit, cam: (fov = 92) => ({ pos: olho, alvo: olho.clone().addScaledVector(dir, 6), fov, roll: rl, livre: true }) };
}
// corpo do Budu embaixo do olho, sem cabeça e tronco (a câmera está dentro)
export function corpoPOV(C, A, olho, dir, pose, extra = null, ang = 0) {
  const pes = { x: olho.x, z: olho.z, ang, y: Y };
  let b = A('Buduguinha', pes, pose, 'curioso', extra);
  if (!b.partes?.Head) return b;
  const h = b.ponto('Head'), alvo = olho.clone().addScaledVector(dir, -0.55);
  b = A('Buduguinha', { x: pes.x + alvo.x - h.x, z: pes.z + alvo.z - h.z, ang, y: Y + alvo.y - h.y }, pose, 'curioso', extra);
  b.partes.Head.visible = false; if (b.partes.UpperTorso) b.partes.UpperTorso.visible = false;
  return b;
}
export function corpoInteiro(b) { if (b?.partes?.Head) { b.partes.Head.visible = true; if (b.partes.UpperTorso) b.partes.UpperTorso.visible = true; } }

// ---------- objetos próprios (criados uma vez na cena do motor) ----------
let OBJ = null;
export function objetos(C) {
  if (OBJ) return OBJ;
  const { THREE, fx } = C; const cena = fx.cena; OBJ = {};
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 448;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const cel = new THREE.Group();
  cel.add(new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.0, 0.07), new THREE.MeshStandardMaterial({ color: '#16181f', roughness: 0.35, metalness: 0.4 })));
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.9), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); tela.position.z = 0.04; cel.add(tela);
  cena.add(cel); OBJ.cel = cel; OBJ.telaCv = cv; OBJ.telaTex = tex;
  // celulares extras (todo mundo assistindo o anime do Budu escondido) com a tela do anime do Budu
  const cv2 = document.createElement('canvas'); cv2.width = 256; cv2.height = 448; const tex2 = new THREE.CanvasTexture(cv2); tex2.colorSpace = THREE.SRGBColorSpace;
  OBJ.telaCv2 = cv2; OBJ.telaTex2 = tex2; OBJ.cels = [];
  for (let i = 0; i < 5; i++) { const c2 = new THREE.Group(); c2.add(new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.0, 0.07), new THREE.MeshStandardMaterial({ color: '#16181f', roughness: 0.35 })));
    const t2 = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.9), new THREE.MeshBasicMaterial({ map: tex2, toneMapped: false })); t2.position.z = 0.04; c2.add(t2); cena.add(c2); c2.visible = false; OBJ.cels.push(c2); }
  const bolaMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5 });
  const manchaMat = new THREE.MeshStandardMaterial({ color: '#111111', roughness: 0.5 });
  OBJ.bolas = [];
  for (let i = 0; i < 6; i++) { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 1), bolaMat); s.castShadow = true; g.add(s);
    for (const [x, y, z] of [[0, 0.5, 0], [0.45, -0.15, 0.2], [-0.4, -0.1, 0.3], [0, -0.2, -0.48]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), manchaMat); m.position.set(x, y, z); g.add(m); }
    cena.add(g); g.visible = false; OBJ.bolas.push(g); }
  const roxo = new THREE.MeshStandardMaterial({ color: '#c4b5fd', emissive: '#7c3aed', emissiveIntensity: 1.2, transparent: true, opacity: 0.85 });
  OBJ.esferaRoxa = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), roxo); cena.add(OBJ.esferaRoxa); OBJ.esferaRoxa.visible = false;
  const pele = new THREE.MeshStandardMaterial({ color: '#f6d2b0', roughness: 0.7 }), preto = new THREE.MeshStandardMaterial({ color: '#0b0a14', roughness: 0.8 });
  OBJ.bracoJ = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1, 14), pele); OBJ.bracoS = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1, 14), preto);
  OBJ.maoJ = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), pele); OBJ.maoS = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), preto);
  for (const m of [OBJ.bracoJ, OBJ.bracoS, OBJ.maoJ, OBJ.maoS]) { m.castShadow = true; cena.add(m); m.visible = false; }
  const dom = (cor, op) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 28), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false })); m.renderOrder = 5; cena.add(m); m.visible = false; return m; };
  OBJ.domL = dom('#1a1240', 0.82); OBJ.domR = dom('#050308', 0.93);
  OBJ.domLw = new THREE.Mesh(new THREE.SphereGeometry(1.01, 40, 24), new THREE.MeshBasicMaterial({ color: '#8b7cff', transparent: true, opacity: 0.35, wireframe: true, depthWrite: false })); cena.add(OBJ.domLw); OBJ.domLw.visible = false;
  OBJ.domRw = new THREE.Mesh(new THREE.SphereGeometry(1.01, 40, 24), new THREE.MeshBasicMaterial({ color: '#a855f7', transparent: true, opacity: 0.4, wireframe: true, depthWrite: false })); cena.add(OBJ.domRw); OBJ.domRw.visible = false;
  return OBJ;
}
// esconde o que não for usado no quadro (chamar no começo de cada plano)
export function limpaObjetos(O) { lente(0); O.cel.visible = false; O.cels.forEach((c) => (c.visible = false)); O.bolas.forEach((b) => (b.visible = false)); O.esferaRoxa.visible = false;
  for (const m of [O.bracoJ, O.bracoS, O.maoJ, O.maoS, O.domL, O.domR, O.domLw, O.domRw]) m.visible = false; }
export function dominio(O, qual, pos, r, T) {
  const [m, w] = qual === 'L' ? [O.domL, O.domLw] : [O.domR, O.domRw];
  const on = r > 0.05; m.visible = w.visible = on; if (!on) return;
  m.position.copy(pos); w.position.copy(pos); m.scale.setScalar(r); w.scale.setScalar(r * 1.002); w.rotation.y = T * 0.5;
}
const _a = { v: null };
export function entre(C, m, a, b) { const v = b.clone().sub(a); const L = v.length(); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new C.THREE.Vector3(0, 1, 0), v.normalize()); m.scale.set(1, L, 1); m.visible = true; }

// tela do celular por modo
export function tela(O, T, modo, segunda = false) {
  const g = (segunda ? O.telaCv2 : O.telaCv).getContext('2d'), w = 256, h = 448; g.textAlign = 'center';
  const fundo = (c) => { g.fillStyle = c; g.fillRect(0, 0, w, h); };
  if (modo === 'corrigido') {
    fundo('#0e111a'); g.fillStyle = '#22c55e'; g.font = '900 30px Montserrat'; g.fillText('ERRO', w / 2, 90); g.fillText('CORRIGIDO', w / 2, 126);
    g.fillStyle = '#cbd5e1'; g.font = '900 17px Montserrat'; g.fillText('ANIME MAIS ASSISTIDO', w / 2, 200); g.fillText('DA CIDADE:', w / 2, 224);
    const k = clamp01((T % 100) * 0); g.fillStyle = '#ffd400'; g.font = '900 34px Montserrat'; g.fillText('BUDU', w / 2, 290); g.fillText('GUINHA', w / 2, 330);
    g.strokeStyle = '#ffd400'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
  } else if (modo === 'budu') { // o "anime do Buduguinha" que todo mundo assiste escondido
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#1e3a8a'); sky.addColorStop(1, '#f59e0b'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; for (let i = 0; i < 22; i++) { const a = i * 0.8 + T * 0.3, r0 = 50 + ((i * 41 + T * 300) % 120); g.beginPath(); g.moveTo(128 + Math.cos(a) * r0, 200 + Math.sin(a) * r0); g.lineTo(128 + Math.cos(a) * (r0 + 60), 200 + Math.sin(a) * (r0 + 60)); g.stroke(); }
    const by = 210 + Math.sin(T * 5) * 8;
    g.fillStyle = '#facc15'; g.fillRect(98, by, 60, 80); g.fillStyle = '#f2c79c'; g.fillRect(104, by - 58, 48, 52); g.fillStyle = '#5a3418'; g.fillRect(100, by - 66, 56, 18);
    g.fillStyle = '#111'; g.fillRect(116, by - 40, 6, 8); g.fillRect(134, by - 40, 6, 8);
    g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, h - 66, w, 66); g.fillStyle = '#ffd400'; g.font = '900 24px Montserrat'; g.fillText('BUDUGUINHA', w / 2, h - 36); g.fillStyle = '#fff'; g.font = '900 14px Montserrat'; g.fillText('EP. 1 - O PROTAGONISTA', w / 2, h - 14);
  } else if (modo === 'solo') {
    fundo('#120a24'); g.fillStyle = '#a78bfa'; g.font = '900 26px Montserrat'; g.fillText('ANIME MAIS', w / 2, 120); g.fillText('ASSISTIDO:', w / 2, 152);
    g.fillStyle = '#c084fc'; g.font = '900 38px Montserrat'; g.fillText('SOLO', w / 2, 240); g.fillText('LEVELING', w / 2, 284); g.strokeStyle = '#7c3aed'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
  }
  g.textAlign = 'left'; (segunda ? O.telaTex2 : O.telaTex).needsUpdate = true;
}
