// ator.js: bonecos R15 do Roblox (malhas reais do pacote), cabelos, roupas, rosto vivo ALTIWYRE e poses do AtorLib
import * as THREE from 'three';
import { veste, rosto6 } from './roupas.js';
import { json, geoMalha, cfMat, cor8, montaPecas, material } from './mundo.js';

const R = { corpo: null, extras: null, herois: {}, pack: null, img: {}, base: null, roupas: {} };
let ASSETS = '../assets';

export async function carregaAtores(assets, nomesHerois = []) {
  ASSETS = assets;
  const [corpo, extras, pack, elenco] = await Promise.all([
    json(assets + '/malhas/corpo_r15.json'), json(assets + '/malhas/extras.json'), json(assets + '/rostos/pack.json'), json(assets + '/personagens.json')]);
  R.corpo = {}; for (const n in corpo.partes) R.corpo[n] = geoMalha(corpo.partes[n]);
  R.extras = {}; for (const n in extras) if (extras[n].pos) R.extras[n] = { geo: geoMalha(extras[n]), d: extras[n] };
  R.pack = pack; R.elenco = elenco; R.base = elenco.Buduguinha;
  try { R.roupas = await json(assets + '/roupas/indice.json'); } catch (e) { R.roupas = {}; }
  R.cabelos = {}; try { const cb = await json(assets + '/malhas/cabelos.json'); for (const id in cb) R.cabelos[id] = { geo: geoMalha(cb[id]), d: cb[id] }; } catch (e) { }
  // rostos: carrega todos os desenhos do pack (são poucos MB) para nunca trocar rosto borrado
  const ids = new Set(); const junta = (o) => { if (Array.isArray(o)) o.forEach(junta); else if (o && typeof o === 'object') Object.values(o).forEach(junta); else if (typeof o === 'number') ids.add(o); };
  junta(pack);
  const carregaPadrao = (arq) => new Promise((ok) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = () => ok(null);
    im.src = `${ASSETS}/rostos/padrao/${arq}`;
  });
  const [olhoAb, olhoFe, bocaPad] = await Promise.all([
    carregaPadrao('olho_aberto.png'),
    carregaPadrao('olho_fechado.png'),
    carregaPadrao('boca_padrao.png'),
    ...[...ids].map(carregaImg),
  ]);
  R.padrao = (olhoAb && bocaPad) ? { olhoAb, olhoFe: olhoFe || olhoAb, bocaPad } : null;
  return R;
}
export function carregaImg(id) {
  if (R.img[id]) return R.img[id].pronto;
  const im = new Image(); const o = { im, pronto: null };
  o.pronto = new Promise((ok) => { im.onload = () => ok(im); im.onerror = () => { console.warn('rosto sem imagem', id); ok(null); }; });
  im.src = `${ASSETS}/rostos/${id}.png`; R.img[id] = o; return o.pronto;
}
async function heroi(nome) {
  if (!R.herois[nome]) R.herois[nome] = json(`${ASSETS}/malhas/${nome}.json`).then(h => { const g = {}; for (const n in h.partes) g[n] = { geo: geoMalha(h.partes[n]), caixa: h.partes[n].caixa }; return { partes: g, juntas: h.juntas }; });
  return R.herois[nome];
}

// ---------- RostoVivo (port do ReplicatedStorage.RostoVivo) ----------
export const PRONTAS = {
  feliz: { o: 1, s: 1, b: 'MS12' }, rindo: { x: 1, s: 1, b: 'MS16' }, gritando: { o: 9, s: 0, b: 'MP12' }, bravo: { o: 9, s: 0, b: 'MS14' },
  susto: { o: 5, s: 1, b: 'MP28' }, esperto: { o: 7, s: 4, b: 'MS19' }, desconfiado: { o: 8, s: 3, b: 'MS28' }, triste: { o: 2, s: 1, b: 'MS5', d: 'baixo' },
  neutro: { o: 1, s: 6, b: 'MS4' }, falando: { o: 1, s: 1, b: 'MS4', f: true }, dormindo: { x: 3, s: 6, b: 'MS27' },
  maligno: { o: 6, s: 0, b: 'MS17' }, nervoso: { o: 5, s: 1, b: 'MS15' }, tedio: { o: 8, s: 6, b: 'MS13' }, curioso: { o: 5, s: 1, b: 'MS27', d: 'cima' }, orgulhoso: { o: 7, s: 0, b: 'MS9' },
};
const FALA = ['MP14', 'MP5', 'MS4', 'MP24', 'MP1', 'MP17', 'MP16', 'MP13'];
const OLHAR = ['frente', 'frente', 'esq', 'frente', 'dir', 'frente', 'baixo', 'frente', 'esq', 'frente', 'cima', 'dir'];
const CAM = ['Olhos', 'OlhosB', 'Sobrancelhas', 'SobrB', 'Boca', 'Extra', 'Cilio', 'CilioB'];
export function camadas(f, t, s = 0, fem = false) {
  const F = R.pack;
  if (f.m) return { Extra: F.MEME[f.m - 1] };
  const c = {}; const q = t + s * 0.37;
  const olho = F.OLHOS[(f.o || 1) - 1]; let par = olho.frente, cil = null;
  if (f.x) par = F.FECHADO[f.x - 1];
  else {
    let d = f.d || 'auto';
    if (d === 'auto') { const n = Math.floor(q / 1.4); d = q - n * 1.4 < 0.5 ? OLHAR[((n * 7 + s) % OLHAR.length + OLHAR.length) % OLHAR.length] : 'frente'; }
    par = olho[d] || olho.frente; cil = olho.cilio;
    if (f.p !== false) { // piscada: 0,16 s a cada ~2,6 s
      const k = Math.floor(q / 2.6); const u = q - k * 2.6 - ((k * 0.618) % 1) * 1.6;
      if ((u >= 0 && u < 0.04) || (u >= 0.12 && u < 0.16)) { par = F.OLHOS[2].frente; cil = null; } else if (u >= 0.04 && u < 0.12) { par = F.FECHADO[1]; cil = null; }
    }
  }
  c.Olhos = par[0]; c.OlhosB = par[1];
  if (fem && cil) { c.Cilio = cil[0]; c.CilioB = cil[1]; }
  const sb = F.SOBR[(f.s ?? 0) - 1]; if (sb) { c.Sobrancelhas = sb[0]; c.SobrB = sb[1]; }
  let b = f.b || 'MS4';
  if (f.f) b = FALA[(Math.floor(q / 0.1) * 5 + Math.floor(q / 0.8)) % FALA.length];
  c.Boca = F.BOCA[b];
  return c;
}
export function ficha(rosto, fala) {
  if (rosto && typeof rosto === 'object') return fala ? { ...rosto, f: true } : rosto;
  const nome = typeof rosto === 'string' ? rosto : 'padrao';
  const p = PRONTAS[nome] || PRONTAS.neutro;
  return { ...p, nome, ...(fala ? { f: true } : {}) };
}

// ---------- poses (AtorLib) ----------
export const POSES = {
  empe: { RightShoulder: [0, 0, 6], LeftShoulder: [0, 0, -6] },
  vitoria: { RightShoulder: [165, 0, 18], LeftShoulder: [165, 0, -18], Neck: [10, 0, 0] },
  aponta: { RightShoulder: [92, 0, 0], LeftShoulder: [-10, 0, -8], Waist: [-4, 0, 0] },
  carrega: { RightShoulder: [172, 0, 6], LeftShoulder: [172, 0, -6], RightElbow: [10, 0, 0], LeftElbow: [10, 0, 0], RightHip: [18, 0, 10], LeftHip: [18, 0, -10], RightKnee: [-30, 0, 0], LeftKnee: [-30, 0, 0] },
  voa: { RightShoulder: [172, 0, 0], LeftShoulder: [-15, 0, -12], RightHip: [-8, 0, 0], LeftHip: [12, 0, 0], LeftKnee: [-35, 0, 0], Neck: [40, 0, 0] },
  pula: { RightShoulder: [140, 0, 25], LeftShoulder: [140, 0, -25], RightHip: [75, 0, 0], LeftHip: [20, 0, 0], RightKnee: [-85, 0, 0], LeftKnee: [-60, 0, 0] },
  mostra: { RightShoulder: [100, 0, 8], RightElbow: [45, 0, 0], LeftShoulder: [10, 0, -14], LeftElbow: [40, 0, 0] },
  acena: { RightShoulder: [160, 0, 25], RightElbow: [25, 0, 0], LeftShoulder: [0, 0, -8] },
  sustoP: { RightShoulder: [70, 0, 25], RightElbow: [100, 0, 0], LeftShoulder: [70, 0, -25], LeftElbow: [100, 0, 0], Waist: [8, 0, 0] },
  senta: { RightHip: [90, 0, 4], LeftHip: [90, 0, -4], RightKnee: [-90, 0, 0], LeftKnee: [-90, 0, 0], RightShoulder: [10, 0, 6], LeftShoulder: [10, 0, -6] },
  maosNaCintura: { RightShoulder: [10, 0, 35], RightElbow: [80, 40, 0], LeftShoulder: [10, 0, -35], LeftElbow: [80, -40, 0] },
  bracosCruzados: { RightShoulder: [60, 0, -25], RightElbow: [95, 0, 0], LeftShoulder: [60, 0, 25], LeftElbow: [95, 0, 0] },
  pensa: { RightShoulder: [120, 0, -20], RightElbow: [120, 0, 0], LeftShoulder: [40, 0, 20], LeftElbow: [80, 0, 0], Neck: [-6, 10, 0] },
  corre: { RightShoulder: [-40, 0, 8], RightElbow: [70, 0, 0], LeftShoulder: [50, 0, -8], LeftElbow: [70, 0, 0], RightHip: [45, 0, 0], RightKnee: [-60, 0, 0], LeftHip: [-30, 0, 0], LeftKnee: [-20, 0, 0], Waist: [-8, 0, 0] },
  caido: { Waist: [-20, 0, 0], RightShoulder: [30, 0, 60], LeftShoulder: [30, 0, -60], RightHip: [10, 0, 10], LeftHip: [10, 0, -10] },
  soco: { RightShoulder: [90, 0, 0], RightElbow: [0, 0, 0], LeftShoulder: [40, 0, -20], LeftElbow: [100, 0, 0], Waist: [0, -25, 0] },
  poder: { RightShoulder: [90, 0, 0], LeftShoulder: [90, 0, 0], RightElbow: [-5, 0, 0], LeftElbow: [-5, 0, 0], Waist: [-6, 0, 0] },
  chora: { RightShoulder: [130, 0, -30], RightElbow: [120, 0, 0], LeftShoulder: [130, 0, 30], LeftElbow: [120, 0, 0], Neck: [-18, 0, 0] },
  // espadachim (espada na mão direita, as duas mãos no cabo): guarda -> ergue -> corta
  guarda: { RightShoulder: [55, 0, -22], RightElbow: [45, 0, 0], LeftShoulder: [55, 0, 22], LeftElbow: [45, 0, 0], RightHip: [-14, 0, 6], LeftHip: [22, 0, -6], RightKnee: [-8, 0, 0], LeftKnee: [-22, 0, 0], Waist: [6, 0, 0] },
  ergue: { RightShoulder: [168, 0, -14], RightElbow: [24, 0, 0], LeftShoulder: [168, 0, 14], LeftElbow: [24, 0, 0], RightHip: [-14, 0, 6], LeftHip: [26, 0, -6], LeftKnee: [-26, 0, 0], Waist: [-10, 0, 0], Neck: [12, 0, 0] },
  corta: { RightShoulder: [28, 0, -18], RightElbow: [8, 0, 0], LeftShoulder: [28, 0, 18], LeftElbow: [8, 0, 0], RightHip: [-24, 0, 8], LeftHip: [38, 0, -8], LeftKnee: [-48, 0, 0], Waist: [22, 0, 0], Neck: [-8, 0, 0] },
  // velocista: agacha, um braço para trás, pronto para disparar
  largada: { RightShoulder: [-35, 0, 12], RightElbow: [30, 0, 0], LeftShoulder: [60, 0, -10], LeftElbow: [60, 0, 0], RightHip: [-30, 0, 4], LeftHip: [55, 0, -4], RightKnee: [-25, 0, 0], LeftKnee: [-70, 0, 0], Waist: [28, 0, 0], Neck: [-14, 0, 0] },
  // água: mãos abertas na frente, girando a água
  agua: { RightShoulder: [80, 0, 30], RightElbow: [40, 0, 0], LeftShoulder: [80, 0, -30], LeftElbow: [40, 0, 0], RightHip: [-8, 0, 8], LeftHip: [8, 0, -8], Waist: [4, 0, 0] },
  decepcionado: { RightShoulder: [6, 0, 4], LeftShoulder: [6, 0, -4], Waist: [12, 0, 0], Neck: [-22, 0, 0] },
};
// corre2 = corre com braços e pernas trocados (para o ciclo de corrida: mistura('corre', 'corre2', 0.5 + 0.5 * Math.sin(T * 26)))
POSES.corre2 = Object.fromEntries(Object.entries(POSES.corre).map(([k, v]) => [k.replace(/^Right/, '#').replace(/^Left/, 'Right').replace(/^#/, 'Left'), [v[0], -v[1], -v[2]]]));
// anda / anda2 = corrida mais suave (caminhada): mistura('anda', 'anda2', 0.5 + 0.5 * Math.sin(T * 7))
const _esc = (P, k) => Object.fromEntries(Object.entries(P).map(([n, v]) => [n, v.map((x) => x * k)]));
POSES.anda = _esc(POSES.corre, 0.4); POSES.anda2 = _esc(POSES.corre2, 0.4);
export function mistura(a, b, k) {
  if (typeof a === 'string') a = POSES[a] || {}; if (typeof b === 'string') b = POSES[b] || {};
  const o = {}, Z = [0, 0, 0];
  for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) { const p = a[n] || Z, q = b[n] || Z; o[n] = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k]; }
  return o;
}
export function anda(t, amp = 28, vel = 9) {
  const s = Math.sin(t * vel);
  return { RightHip: [s * amp, 0, 0], LeftHip: [-s * amp, 0, 0], RightKnee: [-Math.max(0, -s) * amp, 0, 0], LeftKnee: [-Math.max(0, s) * amp, 0, 0], RightShoulder: [-s * amp * 0.9, 0, 0], LeftShoulder: [s * amp * 0.9, 0, 0] };
}
export function soma(...ps) { const o = {}; for (let p of ps) { if (!p) continue; if (typeof p === 'string') p = POSES[p] || {}; for (const n in p) { const a = o[n] || [0, 0, 0]; o[n] = [a[0] + p[n][0], a[1] + p[n][1], a[2] + p[n][2]]; } } return o; }

// ---------- cores de roupa (as texturas do Roblox não vêm no pacote; ver baixa_roupas.py) ----------
const ROUPA = {
  '14377311843': { cor: '#f2c935', estampa: 'BUDUGA' }, '398633811': { cor: '#141418' },
  '382537084': { cor: '#f08fb5' }, '382537805': { cor: '#3c4f86' }, '398635080': { cor: '#2f8f4e' }, '144076759': { cor: '#2b2b33' },
  '4047886039': { cor: '#8b5fbf' }, '398634485': { cor: '#253457' }, '398633582': { cor: '#6c8a3a' }, '398635336': { cor: '#4a3a2c' },
  '398634294': { cor: '#e7b33c' }, '382538058': { cor: '#2d77c9' }, '382537568': { cor: '#222831' }, '382538502': { cor: '#7a2f5a' },
  '382537700': { cor: '#3a3f4b', gravata: true }, '4047884910': { cor: '#ef7d2a' }, '382537949': { cor: '#3a4f2a' }, '144076435': { cor: '#1f9aa0' },
  '144076357': { cor: '#c93d4a' },
};
function corRoupa(id, padrao) { if (!id) return padrao; const r = ROUPA[id]; if (r) return r.cor; let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return `hsl(${h % 360},55%,${40 + (h >> 8) % 20}%)`; }

const HEROI = { BuduG: ['HeroiGalaxia', 'galaxia'], Reverso: ['HeroiGalaxia', 'galaxiaV'], LiaA: ['HeroiAgua', 'agua'], DudaR: ['HeroiRaio', 'raio'], EnzoT: ['HeroiTerra', 'terra'], ZecaF: ['HeroiFogoB', 'fogo'] };
const LUVA = { Zeca: 'luvaFogo', ZecaF: 'luvaFogo', Lia: 'luvaAgua', LiaA: 'luvaAgua', Duda: 'luvaRaio', DudaR: 'luvaRaio', Enzo: 'luvaTerra', EnzoT: 'luvaTerra', Vovo: 'luvaVelha' };
const CABELO_MALHA = { BuduG: 'cabeloSaiyan', Reverso: 'cabeloSaiyan', LiaA: 'CabAgua', ZecaF: 'CabFogo' };

// textura procedural dos heróis gerados (as texturas do Roblox não vieram no pacote)
const texHeroi = {};
function texturaHeroi(tipo) {
  if (texHeroi[tipo]) return texHeroi[tipo];
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d');
  let rnd = 7; const r = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
  const grad = (cs) => { const l = g.createLinearGradient(0, 0, S, S); cs.forEach((c, i) => l.addColorStop(i / (cs.length - 1), c)); g.fillStyle = l; g.fillRect(0, 0, S, S); };
  const nuvens = (cs, n, a) => { for (let i = 0; i < n; i++) { const x = r() * S, y = r() * S, rr = 30 + r() * 120; const rg = g.createRadialGradient(x, y, 0, x, y, rr); rg.addColorStop(0, cs[i % cs.length]); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = rg; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); } g.globalAlpha = 1; };
  if (tipo.startsWith('galaxia')) {
    const v = tipo === 'galaxiaV';
    grad(v ? ['#1a0208', '#4a0616', '#120108'] : ['#0b0630', '#2a0d5e', '#08051c']);
    nuvens(v ? ['#ff2a40', '#a0102a', '#ff6a3a'] : ['#7b3cff', '#2a7bff', '#ff4fd8', '#39c6ff'], 40, 0.35);
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(255,255,255,${0.4 + r() * 0.6})`; const s = r() < 0.06 ? 3 : 1.2; g.fillRect(r() * S, r() * S, s, s); }
  } else if (tipo === 'fogo') { grad(['#ffe26a', '#ff8a1e', '#d8261a', '#5a0a06']); nuvens(['#fff2a0', '#ff5a10', '#ff2a00'], 50, 0.35); }
  else if (tipo === 'agua') { grad(['#c8f4ff', '#39b6ff', '#1458c8', '#0a2a70']); nuvens(['#ffffff', '#5ad8ff', '#1a7aff'], 50, 0.3); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; for (let y = 0; y < S; y += 22) { g.beginPath(); for (let x = 0; x <= S; x += 8) g.lineTo(x, y + Math.sin(x / 30 + y) * 6); g.stroke(); } }
  else if (tipo === 'raio') { grad(['#fff9c8', '#ffd21e', '#e09a00', '#3a2a8a']); g.strokeStyle = '#6ad0ff'; g.lineWidth = 4; for (let i = 0; i < 24; i++) { g.beginPath(); let x = r() * S, y = 0; g.moveTo(x, y); while (y < S) { x += (r() - 0.5) * 60; y += 20 + r() * 30; g.lineTo(x, y); } g.stroke(); } }
  else if (tipo === 'terra') { grad(['#8a6a3a', '#5a4022', '#3a7a2a', '#4a3a26']); nuvens(['#a08050', '#2a5a1a', '#6a5030', '#909090'], 70, 0.35); g.strokeStyle = 'rgba(30,20,10,.5)'; g.lineWidth = 3; for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(r() * S, r() * S); g.lineTo(r() * S, r() * S); g.stroke(); } }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return (texHeroi[tipo] = t);
}

// cabeça clássica do R15 (cilindro de bordas redondas)
let GEO_CABECA = null, GEO_PLACA = null;
function geoCabeca() {
  if (GEO_CABECA) return GEO_CABECA;
  const pts = [], rr = 0.2, h = 0.5, r = 0.5, n = 10;
  pts.push(new THREE.Vector2(0, -h));
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (i / n) * Math.PI / 2; pts.push(new THREE.Vector2(r - rr + Math.cos(a) * rr, -h + rr + Math.sin(a) * rr)); }
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI / 2; pts.push(new THREE.Vector2(r - rr + Math.cos(a) * rr, h - rr + Math.sin(a) * rr)); }
  pts.push(new THREE.Vector2(0, h));
  GEO_CABECA = new THREE.LatheGeometry(pts, 40); GEO_CABECA.computeVertexNormals();
  // casca do rosto (RostoPlaca): só a frente, projeção plana como o Decal do Roblox
  const g = GEO_CABECA.toNonIndexed(); const P = g.attributes.position, N = g.attributes.normal; const pos = [], uv = [], nor = [];
  for (let i = 0; i < P.count; i += 3) {
    let frente = true; for (let k = 0; k < 3; k++) if (N.getZ(i + k) > -0.05) frente = false;
    if (!frente) continue;
    for (let k = 0; k < 3; k++) { const x = P.getX(i + k), y = P.getY(i + k), z = P.getZ(i + k); pos.push(x, y, z); nor.push(N.getX(i + k), N.getY(i + k), N.getZ(i + k)); uv.push(0.5 - x, 0.5 + y); }
  }
  GEO_PLACA = new THREE.BufferGeometry(); GEO_PLACA.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); GEO_PLACA.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); GEO_PLACA.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return GEO_CABECA;
}

// ---------- cabelo procedural no formato de cada acessório ----------
const CABELOS = {
  '319337852': 'espetado', '319354652': 'longo', '2907183829': 'longo', '81642452': 'longo', '74878559': 'curto', '188004660': 'franja', '83293901': 'curto',
  '220855121': 'gorro', '319344974': 'rabo', '117529535472346': 'chapeu', '90419910357060': 'barba', '100696358881738': 'espetado',
};
const COR_CABELO = { '319337852': '#2a1a14', '319354652': '#4a2c18', '2907183829': '#c2461c', '81642452': '#b9a2e0', '74878559': '#6b4426', '188004660': '#3a2616', '83293901': '#d8b060', '220855121': '#2a1c14', '319344974': '#5a3418', '117529535472346': '#3a3a40', '90419910357060': '#f2f2f2', '100696358881738': '#f4f4f4' };
function hairGeo(tipo, cab) {
  // cab = tamanho da cabeça; tudo no espaço da cabeça (frente = -Z)
  const [w, h, d] = cab, G = new THREE.Group();
  const capa = (cor, desce = 0.12, frente = 0.28) => {
    // casca com o mesmo formato da cabeça (cilindro redondo), um pouco maior, cortada na testa e na nuca
    const g = geoCabeca().clone(); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const corte = THREE.MathUtils.lerp(-0.12 - desce * 2.2, frente + 0.0, THREE.MathUtils.smoothstep(-z * 2, -0.2, 0.85));
      if (y < corte) y = corte;
      p.setXYZ(i, x * w * 1.09, (y + 0.035) * h * 1.06, z * d * 1.1 + d * 0.015);
    }
    g.computeVertexNormals(); return new THREE.Mesh(g, cor);
  };
  return (cor) => {
    const m = new THREE.MeshStandardMaterial({ color: cor, roughness: 0.75 });
    if (tipo === 'barba') { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), m); b.scale.set(w * 0.42, h * 0.32, d * 0.2); b.position.set(0, -h * 0.42, -d * 0.42); G.add(b); return G; }
    if (tipo === 'chapeu') {
      const aba = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.85, w * 0.85, 0.08, 32), m); aba.position.y = h * 0.38; G.add(aba);
      const copa = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.48, w * 0.52, h * 0.55, 32), m); copa.position.y = h * 0.66; G.add(copa); return G;
    }
    G.add(capa(m, tipo === 'longo' || tipo === 'rabo' ? 0.28 : 0.12, tipo === 'franja' ? 0.12 : 0.28));
    if (tipo === 'espetado') {
      let s = 3;
      for (let i = 0; i < 26; i++) {
        s = (s * 9301 + 49297) % 233280; const a = s / 233280; s = (s * 9301 + 49297) % 233280; const b = s / 233280;
        const th = a * Math.PI * 2, ph = 0.15 + b * 1.05; const dir = new THREE.Vector3(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th));
        if (dir.z < -0.45 && dir.y < 0.75) continue; // não cobre o rosto
        dir.z += 0.25; dir.normalize();
        const L = (0.35 + 0.35 * ((i * 37) % 10) / 10) * h;
        const c = new THREE.Mesh(new THREE.ConeGeometry(0.17 * w, L, 7), m);
        c.position.set(dir.x * w * 0.5, dir.y * h * 0.46 + h * 0.08, dir.z * d * 0.5);
        c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().add(new THREE.Vector3(0, 0.45, 0.2)).normalize());
        c.position.addScaledVector(dir, L * 0.35); G.add(c);
      }
      const fr = new THREE.Mesh(new THREE.ConeGeometry(0.14 * w, 0.45 * h, 6), m); fr.position.set(-0.12 * w, 0.42 * h, -0.5 * d); fr.rotation.set(-2.2, 0, 0.5); G.add(fr);
    }
    if (tipo === 'longo' || tipo === 'gorro') {
      const tras = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 24, 1, false, -Math.PI / 2, Math.PI), m); tras.scale.set(w * 1.08, h * 1.35, d * 0.75); tras.position.set(0, -h * 0.22, d * 0.12); G.add(tras);
      if (tipo === 'longo') for (const sx of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(w * 0.2, h * 1.05, d * 0.55), m); l.position.set(sx * w * 0.5, -h * 0.18, d * 0.02); G.add(l); }
    }
    if (tipo === 'gorro') {
      const gm = new THREE.MeshStandardMaterial({ color: '#c8262a', roughness: 0.9 });
      const t = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), gm); t.scale.set(w * 0.6, h * 0.55, d * 0.62); t.position.y = h * 0.14; G.add(t);
      const f = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.61, w * 0.61, h * 0.16, 32), gm); f.scale.z = d / w * 1.02; f.position.y = h * 0.16; G.add(f);
    }
    if (tipo === 'rabo') {
      const r1 = new THREE.Mesh(new THREE.SphereGeometry(0.22 * w, 16, 12), m); r1.position.set(w * 0.42, h * 0.2, d * 0.3); G.add(r1);
      const r2 = new THREE.Mesh(new THREE.ConeGeometry(0.2 * w, h * 1.1, 14), m); r2.position.set(w * 0.55, -h * 0.35, d * 0.3); r2.rotation.set(0, 0, Math.PI - 0.2); G.add(r2);
    }
    if (tipo === 'franja' || tipo === 'curto') {
      const fr = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), m); fr.scale.set(w * 0.5, h * 0.16, d * 0.3); fr.position.set(tipo === 'franja' ? -w * 0.08 : 0, h * 0.34, -d * 0.36); fr.rotation.z = tipo === 'franja' ? 0.25 : 0; G.add(fr);
    }
    return G;
  };
}

function encaixa(geo, p) { // põe a malha conhecida dentro da caixa da peça original
  const bb = geo.boundingBox, sz = new THREE.Vector3(), c = new THREE.Vector3(); bb.getSize(sz); bb.getCenter(c);
  const m = cfMat(p.c); m.multiply(new THREE.Matrix4().makeScale(p.s[0] / sz.x, p.s[1] / sz.y, p.s[2] / sz.z)).multiply(new THREE.Matrix4().makeTranslation(-c.x, -c.y, -c.z));
  return m;
}

// trocaCabelo: usa o tamanho e a posição do cabelo no boneco que tem esse cabelo de verdade (senão um cabelo longo fica espremido)
function doadorCabelo(id) {
  for (const n in R.elenco) for (const x of R.elenco[n].extras || []) if (x.malha === id && x.anc === 'Head') return x;
  return null;
}
// cabelo com raiz escura e pontas mais claras: cor por vértice; o topete com os espetos fica no alto e na frente (-Z), então clareia com altura + frente
const _pontas = {};
function geoPontas(real, [raiz, ponta, sentido]) {
  const k = real.d.nome + raiz + ponta + (sentido || ''); if (_pontas[k]) return _pontas[k];
  const g = real.geo.clone(), P = g.attributes.position;
  const a = new THREE.Color(raiz), b = new THREE.Color(ponta), ys = [], cores = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) ys.push(sentido === 'baixo' ? -P.getY(i) : P.getY(i) - 0.6 * P.getZ(i));   // 'baixo': cabelo longo clareia para as pontas de baixo
  const s = [...ys].sort((x, y) => x - y), lo = s[Math.floor(s.length * (sentido === 'baixo' ? 0.35 : 0.55))], hi = s[Math.floor(s.length * 0.99)];
  for (let i = 0; i < P.count; i++) { const t = Math.min(1, Math.max(0, (ys[i] - lo) / (hi - lo))) ** 1.4; const m = a.clone().lerp(b, t); cores.set([m.r, m.g, m.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(cores, 3)); return (_pontas[k] = g);
}

// ---------- o ator ----------
export class Ator {
  constructor(nome, def, opts = {}) {
    this.nome = nome; this.def = def; this.opts = opts;
    this.grupo = new THREE.Group(); this.grupo.name = nome; this.grupo.matrixAutoUpdate = false;
    this.partes = {}; this.alt = def.altRaiz || 3; this.fem = !!(opts.fem ?? def.fem);
    this.semente = nome.length + nome.charCodeAt(nome.length - 1);
  }
  async monta() {
    const def = this.def, o = this.opts, H = HEROI[o.base || this.nome] && !o.semHeroi ? HEROI[o.base || this.nome] : null;
    const pele = o.pele ? new THREE.Color(o.pele) : cor8(def.partes.Head?.cor || [233, 184, 145]);
    const ehPedra = this.nome === 'Estatua' || o.pedra;
    const roupa = def.roupa || {};
    const corCam = new THREE.Color(o.camisa || corRoupa(roupa.camisa, def.partes.UpperTorso ? '#' + cor8(def.partes.UpperTorso.cor).getHexString() : '#888'));
    const corCal = new THREE.Color(o.calca || corRoupa(roupa.calca, def.partes.LeftUpperLeg ? '#' + cor8(def.partes.LeftUpperLeg.cor).getHexString() : '#444'));
    const semRoupa = !roupa.camisa && !roupa.calca && !o.camisa && !o.calca;
    const corDe = (n) => {
      if (ehPedra || semRoupa) return cor8(def.partes[n].cor);
      if (/Hand|Head/.test(n)) return pele;
      if (/UpperTorso|UpperArm/.test(n) || (/LowerArm/.test(n) && o.mangaLonga)) return roupa.camisa || o.camisa ? corCam : pele;
      if (/LowerArm/.test(n)) return pele;
      if (/Foot/.test(n)) return new THREE.Color(o.sapato || '#2b2b30');
      if (/Leg|LowerTorso/.test(n)) return corCal;
      return pele;
    };
    let her = null; if (H) her = await heroi(H[0]);
    const usaTexCam = !ehPedra && !o.skinAtlas && !o.skinSolo && !o.camisa && !o.haori && roupa.camisa && R.roupas[roupa.camisa];
    const usaTexCal = !ehPedra && !o.skinAtlas && !o.skinSolo && !o.calca && !o.hakama && roupa.calca && R.roupas[roupa.calca];
    const [tCam, tCal, tAtlas, gokuPack, tSolo, soloPack, narutoPack] = await Promise.all([
      usaTexCam ? carregaTexRoupa(roupa.camisa) : null,
      usaTexCal ? carregaTexRoupa(roupa.calca) : null,
      o.skinAtlas ? carregaTexArq(o.skinAtlas) : null,
      o.cabeloGoku ? carregaGokuPack() : null,
      o.skinSolo ? carregaTexArq(o.skinSolo === true ? 'solo_diff.png' : o.skinSolo) : null,
      (o.cabeloSolo || o.rostoSolo) ? carregaSoloPack() : null,
      (o.cabeloNaruto || o.rostoNaruto) ? carregaNarutoPack() : null,
    ]);
    // escala do herói: o boneco do Roblox pode ser maior que a malha extraída
    let escHer = 1;
    if (her && def.partes.UpperTorso && her.partes.UpperTorso) { const c = her.partes.UpperTorso.caixa; escHer = def.partes.UpperTorso.s[1] / (c[1][1] - c[0][1]); }
    for (const n in def.partes) {
      const p = def.partes[n]; const obj = new THREE.Group(); obj.matrixAutoUpdate = false; obj.name = n;
      const rest = cfMat(p.c); obj.userData.rest = rest; obj.matrix.copy(rest);
      this.partes[n] = obj; this.grupo.add(obj);
      if (n === 'HumanoidRootPart' || (p.tr >= 0.99 && n !== 'Head' && !((o.semLuva || o.luva === false) && /Hand/.test(n)))) continue;   // sem luva: a mão escondida volta a aparecer
      let mesh;
      if (n === 'Head') {
        if (o.rostoNaruto && tAtlas && narutoPack?.cabeca) {
          mesh = new THREE.Mesh(narutoPack.cabeca, new THREE.MeshStandardMaterial({ map: tAtlas, roughness: 0.6 }));
          mesh.scale.set(p.s[0] / 1.2, p.s[1] / 1.2, p.s[2] / 1.2);
        } else if (o.rostoSolo && tSolo && soloPack?.cabeca) {
          mesh = new THREE.Mesh(soloPack.cabeca, new THREE.MeshStandardMaterial({ map: tSolo, roughness: 0.6 }));
          mesh.scale.set(p.s[0] / 1.2, p.s[1] / 1.2, p.s[2] / 1.2);
        } else if (o.rostoAtlas && tAtlas && gokuPack?.cabeca) {
          mesh = new THREE.Mesh(gokuPack.cabeca, new THREE.MeshStandardMaterial({ map: tAtlas, roughness: 0.6 }));
          mesh.scale.set(p.s[0] / 1.2, p.s[1] / 1.2, p.s[2] / 1.2);
        } else {
          geoCabeca();
          mesh = new THREE.Mesh(GEO_CABECA, new THREE.MeshStandardMaterial({ color: corDe(n), roughness: 0.6 }));
          mesh.scale.set(...p.s);
          // rosto pintado
          const cv = document.createElement('canvas'); cv.width = cv.height = 512; this.cvRosto = cv; this.gRosto = cv.getContext('2d');
          this.texRosto = new THREE.CanvasTexture(cv); this.texRosto.colorSpace = THREE.SRGBColorSpace; this.texRosto.anisotropy = 8;
          const placa = new THREE.Mesh(GEO_PLACA, new THREE.MeshStandardMaterial({ map: this.texRosto, transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }));
          placa.scale.set(p.s[0] * 0.92, p.s[1] * 0.92, p.s[2] * 1.035); placa.position.z = -0.012; placa.renderOrder = 2; placa.castShadow = false;
          obj.add(placa); this.placa = placa;
        }
      } else if (her && her.partes[n]) {
        const g = her.partes[n].geo;
        const mat = new THREE.MeshStandardMaterial({ map: texturaHeroi(H[1]), roughness: 0.55, emissive: new THREE.Color(H[1] === 'fogo' ? '#ff4010' : H[1] === 'raio' ? '#806000' : H[1] === 'galaxiaV' ? '#300008' : '#10082a'), emissiveIntensity: H[1] === 'fogo' ? 0.35 : 0.25 });
        mesh = new THREE.Mesh(g, mat);
        // malha está no espaço da raiz do herói: leva para o espaço da peça
        const inv = rest.clone().invert(); mesh.matrixAutoUpdate = false; mesh.matrix.copy(inv).multiply(new THREE.Matrix4().makeScale(escHer, escHer, escHer));
      } else if (R.corpo[n]) {
        const gOrig = R.corpo[n]; const bb = gOrig.boundingBox, sz = new THREE.Vector3(); bb.getSize(sz);
        const usaSolo = tSolo && !/Hand/.test(n);
        const usaAtlas = !usaSolo && tAtlas && !/Hand/.test(n);
        const tex = usaSolo ? tSolo : usaAtlas ? tAtlas : (/Torso|Arm/.test(n) ? tCam : /Leg|Foot/.test(n) ? tCal : null);
        const g = usaSolo ? geoSoloR15(n, gOrig) : usaAtlas ? geoAtlasR15(n, gOrig) : (tex ? geoRoupaRoblox(n, gOrig) : gOrig);
        mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: tex ? 0xffffff : corDe(n), map: tex, roughness: ehPedra ? 0.95 : 0.62 }));
        mesh.scale.set(p.s[0] / sz.x, p.s[1] / sz.y, p.s[2] / sz.z);
        if (n === 'UpperTorso' && ROUPA[roupa.camisa]?.estampa && !tex && !o.haori && !o.camisa && !o.semEstampa) obj.add(estampa(ROUPA[roupa.camisa].estampa, p.s));
      }
      if (mesh) { mesh.castShadow = true; mesh.receiveShadow = true; obj.add(mesh); }
    }
    if (o.cabeloSolo && soloPack?.cabelo && this.partes.Head) {
      const hs = def.partes.Head?.s || [1.2, 1.2, 1.2];
      const tCab = tSolo || (await carregaTexArq('solo_diff.png'));
      const cab = new THREE.Mesh(
        soloPack.cabelo,
        new THREE.MeshStandardMaterial({ color: '#d8d6e2', map: tCab, roughness: 0.72 })
      );
      cab.scale.set(hs[0] / 1.2, hs[1] / 1.2, hs[2] / 1.2);
      cab.castShadow = true; cab.receiveShadow = true;
      this.partes.Head.add(cab);
    }
    if (o.cabeloGoku && gokuPack && this.partes.Head) {
      const hs = def.partes.Head?.s || [1.2, 1.2, 1.2];
      const ehSSJ = o.cabeloGoku !== 'preto';
      const matCab = new THREE.MeshStandardMaterial({
        color: ehSSJ ? '#ffe124' : '#14151c',
        emissive: ehSSJ ? '#d97706' : '#000000',
        emissiveIntensity: ehSSJ ? 0.2 : 0,
        normalMap: gokuPack.nmap || null,
        normalScale: new THREE.Vector2(0.35, 0.35),
        roughness: ehSSJ ? 0.46 : 0.72,
      });
      const cab = new THREE.Mesh(gokuPack.cabelo, matCab);
      cab.scale.set(hs[0] / 1.2, hs[1] / 1.2, hs[2] / 1.2);
      cab.castShadow = true; cab.receiveShadow = true;
      this.partes.Head.add(cab);
      if (ehSSJ && gokuPack.auraCabelo) {
        const aura = new THREE.Mesh(
          gokuPack.auraCabelo,
          new THREE.MeshBasicMaterial({ color: '#fff04d', transparent: true, opacity: 0.16, depthWrite: false })
        );
        aura.scale.set(hs[0] / 1.2, hs[1] / 1.2, hs[2] / 1.2);
        this.partes.Head.add(aura);
      }
    }
    if (o.cabeloNaruto && narutoPack?.cabelo && this.partes.Head) {
      const hs = def.partes.Head?.s || [1.2, 1.2, 1.2];
      const cab = new THREE.Mesh(
        narutoPack.cabelo,
        new THREE.MeshStandardMaterial({ color: 0xffffff, map: narutoPack.tex, roughness: 0.62, side: THREE.DoubleSide })
      );
      cab.scale.set(hs[0] / 1.2, hs[1] / 1.2, hs[2] / 1.2);
      cab.castShadow = true; cab.receiveShadow = true;
      this.partes.Head.add(cab);
    }
    // acessórios e peças extras (coroa, capa, luvas, cabelo...)
    const porAnc = {};
    for (const e of def.extras || []) {
      if ((o.cabeloGoku || o.cabeloSolo || o.cabeloNaruto) && e.anc === 'Head') continue;
      if (e.n === 'Marca' && !o.marca) continue;
      if ((o.semLuva || o.luva === false) && /Hand/.test(e.anc) && (e.n === 'body_geom' || /^Luz\d/.test(e.n))) continue;   // sem luva de herói
      if (o.semEnfeites && e.anc === 'Head' && e.f !== 'malha') continue;   // tira bolinhas/marcas da cabeça do boneco de base
      if (e.f === 'malha') {
        const parte = this.partes[e.anc]; if (!parte) continue;
        const malhaConhecida = (e.n === 'body_geom' && /Hand/.test(e.anc)) ? (o.luva || LUVA[this.nome] || 'luvaGalaxia') : e.n === 'Vestido' ? 'vestido' : e.n === 'Coroa' ? 'coroa' : (/^Cabelo/.test(e.n) && (o.cabelo || CABELO_MALHA[o.base || this.nome])) || null;
        if (malhaConhecida && R.extras[malhaConhecida]) {
          const X = R.extras[malhaConhecida]; let mat;
          if (malhaConhecida.startsWith('luva')) mat = new THREE.MeshStandardMaterial({ map: texturaHeroi({ luvaFogo: 'fogo', luvaAgua: 'agua', luvaRaio: 'raio', luvaTerra: 'terra', luvaVelha: 'galaxia' }[malhaConhecida] || (this.nome === 'Reverso' ? 'galaxiaV' : 'galaxia')), roughness: 0.4, emissive: '#201040', emissiveIntensity: 0.3 });
          else if (/^Cab/.test(malhaConhecida) || malhaConhecida === 'cabeloSaiyan') mat = new THREE.MeshStandardMaterial({ map: texturaHeroi(malhaConhecida === 'CabAgua' ? 'agua' : malhaConhecida === 'CabFogo' ? 'fogo' : (this.nome === 'Reverso' ? 'galaxiaV' : 'galaxia')), roughness: 0.5, emissive: '#200820', emissiveIntensity: 0.3 });
          else mat = new THREE.MeshStandardMaterial({ color: malhaConhecida === 'coroa' ? '#ffc832' : '#f2a0d0', roughness: 0.5, metalness: malhaConhecida === 'coroa' ? 0.5 : 0 });
          if (ehPedra) mat = new THREE.MeshStandardMaterial({ color: cor8(def.partes.Head.cor), roughness: 0.95 });
          const m = new THREE.Mesh(X.geo, mat); m.matrixAutoUpdate = false; m.matrix.copy(encaixa(X.geo, e)); m.castShadow = true; parte.add(m);
          continue;
        }
        const real = (e.anc === 'Head') && R.cabelos[o.trocaCabelo || e.malha];
        if (real && !(o.cabeloDesenhado)) { // cabelo real exportado do Roblox Studio (assets/malhas/cabelos.json)
          let cor = o.corCabelo || (ehPedra ? '#' + cor8(def.partes.Head.cor).getHexString() : (this.nome === 'Sombra' ? '#0a0810' : (COR_CABELO[o.trocaCabelo || e.malha] || '#2a1a14')));
          if (!o.corCabelo && (o.trocaCabelo || e.malha) === '319337852' && /Budu|Estatua/.test(this.nome)) cor = ehPedra ? cor : '#1c1012';
          const idc = o.trocaCabelo || e.malha;
          const pontas = o.pontasCabelo || (!o.corCabelo && idc === '319337852' && /Budu|Estatua|Enzo/.test(this.nome) && !ehPedra ? ['#2b170f', '#8a5634'] : null);
          const mh = new THREE.Mesh(pontas ? geoPontas(real, pontas) : real.geo, new THREE.MeshStandardMaterial({ color: pontas ? '#ffffff' : cor, vertexColors: !!pontas, roughness: 0.75 }));
          mh.matrixAutoUpdate = false; mh.matrix.copy(encaixa(real.geo, o.trocaCabelo ? (doadorCabelo(o.trocaCabelo) || e) : e)); mh.castShadow = true; parte.add(mh);
          continue;
        }
        const tipo = CABELOS[e.malha];
        if (tipo && e.anc === 'Head') {
          let cor = o.corCabelo || (ehPedra ? '#' + cor8(def.partes.Head.cor).getHexString() : (this.nome === 'Sombra' ? '#0a0810' : COR_CABELO[e.malha]));
          if (!o.corCabelo && e.malha === '319337852' && /Budu|Estatua/.test(this.nome)) cor = ehPedra ? cor : '#1c1012';
          const hg = hairGeo(tipo, def.partes.Head.s)(cor); hg.traverse(m => { if (m.isMesh) m.castShadow = true; });
          this.partes.Head.add(hg); continue;
        }
        console.warn('malha sem par no pacote:', this.nome, e.n, e.malha);
        continue;
      }
      (porAnc[e.anc] = porAnc[e.anc] || []).push(e);
    }
    for (const a in porAnc) if (this.partes[a]) this.partes[a].add(montaPecas(porAnc[a]));
    veste(this, def, o);   // haori, faixa, polainas, espada (roupas.js)
    // pré-calcula a ordem das juntas a partir da raiz
    const filhos = {}; for (const j of def.juntas) (filhos[j.a] = filhos[j.a] || []).push(j);
    this.ordem = []; const fila = ['HumanoidRootPart'];
    while (fila.length) for (const j of filhos[fila.shift()] || []) { j.C0 = cfMat(j.c0); j.C1i = cfMat(j.c1).invert(); this.ordem.push(j); fila.push(j.b); }
    this.grupo.traverse(m => { if (m.isMesh) m.userData.ator = this.nome; });
    return this;
  }
  // pes = {x,y,z,ang}; pose = nome/tabela; extra soma graus por junta
  posa(pes, pose = 'empe', extra = null, T = 0, vivo = true) {
    const raiz = new THREE.Matrix4().makeTranslation(pes.x, pes.y || 0, pes.z).multiply(new THREE.Matrix4().makeRotationY(pes.ang || 0));
    if (pes.inclina) raiz.multiply(new THREE.Matrix4().makeRotationX(pes.inclina));
    const esc = this.opts.escala || 1; if (esc !== 1) raiz.multiply(new THREE.Matrix4().makeScale(esc, esc, esc));
    raiz.multiply(new THREE.Matrix4().makeTranslation(0, this.alt, 0));
    this.grupo.matrix.copy(raiz); this.grupo.matrixWorldNeedsUpdate = true;
    if (typeof pose === 'string') pose = POSES[pose] || POSES.empe;
    const resp = vivo ? { Waist: [Math.sin(T * 1.7 + this.semente) * 1.6, Math.sin(T * 0.6 + this.semente) * 2, 0], Neck: [Math.sin(T * 1.7 + 1 + this.semente) * 1.4, Math.sin(T * 0.45 + this.semente * 2) * 4, 0], RightShoulder: [0, 0, Math.sin(T * 1.7) * 1.5], LeftShoulder: [0, 0, -Math.sin(T * 1.7) * 1.5] } : null;
    const W = { HumanoidRootPart: new THREE.Matrix4() };
    const e = new THREE.Euler(), R3 = new THREE.Matrix4(), D = Math.PI / 180;
    for (const j of this.ordem) {
      const a = pose[j.n], x = extra && extra[j.n], r = resp && resp[j.n];
      e.set(((a?.[0] || 0) + (x?.[0] || 0) + (r?.[0] || 0)) * D, ((a?.[1] || 0) + (x?.[1] || 0) + (r?.[1] || 0)) * D, ((a?.[2] || 0) + (x?.[2] || 0) + (r?.[2] || 0)) * D, 'XYZ');
      R3.makeRotationFromEuler(e);
      W[j.b] = W[j.a].clone().multiply(j.C0).multiply(R3).multiply(j.C1i);
    }
    for (const n in this.partes) { const p = this.partes[n]; p.matrix.copy(W[n] || p.userData.rest); p.matrixWorldNeedsUpdate = true; }
  }
  rosto(f, T) {
    if (!this.gRosto) return;
    if (this.opts.semRosto) {
      if (this.chave !== 'SEM') { this.chave = 'SEM'; this.gRosto.clearRect(0, 0, 512, 512); this.texRosto.needsUpdate = true; }
      return;
    }
    if (this.opts.olhos6) { // rosto desenhado: 6 olhos de demônio (roupas.js)
      const ch = rosto6(this.gRosto, T, this.semente || 0, typeof f === 'string' ? f : (f?.nome || ''), this.chave);
      if (ch !== this.chave) { this.chave = ch; this.texRosto.needsUpdate = true; } return;
    }
    // Rostos: o padrão voltou a ser o pack ALTIWYRE (rostos expressivos de sempre).
    // A cara "olho_aberto + olho_fechado + boca_padrao" só entra se pedir: opts.rostoPadrao = true.
    const usaPadrao = R.padrao && this.opts.rostoPadrao && !this.opts.rostoAntigo && !(f && (f.m || (!f.nome && (f.o || f.b))));
    if (usaPadrao) {
      const nome = (typeof f === 'string' ? f : f?.nome) || 'padrao';
      const fala = !!(f && f.f);
      const q = T + this.semente * 0.37;
      const kPisca = Math.floor(q / 2.8);
      const uPisca = q - kPisca * 2.8 - ((kPisca * 0.618) % 1) * 1.7;
      const piscando = nome === 'dormindo' || (uPisca >= 0.03 && uPisca < 0.15);
      const passoFala = fala ? (Math.floor(q / 0.09) % 4) : -1;
      const chave = `PAD:${nome}:${piscando ? 1 : 0}:${passoFala}`;
      if (chave === this.chave) return;
      this.chave = chave;

      const g = this.gRosto;
      g.clearRect(0, 0, 512, 512);
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = 'high';

      // Calibrado abaixo da franja/bandana: x=28..484 (456px), y=56..512 (456px)
      const X0 = 28, Y0 = 56, SZ = 456;
      const imOlho = piscando ? R.padrao.olhoFe : R.padrao.olhoAb;
      g.drawImage(imOlho, X0, Y0, SZ, SZ);

      // Boca padrão (com suporte a fala e reações pontuais mantendo o mesmo estilo cartoon)
      const cyBoca = Y0 + (88.5 / 128) * SZ;
      if (nome === 'susto') {
        g.save();
        g.fillStyle = '#0c0c0f'; g.strokeStyle = '#0c0c0f'; g.lineWidth = 8;
        g.beginPath(); g.ellipse(256, cyBoca + 4, 34, 28, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#d9383a';
        g.beginPath(); g.ellipse(256, cyBoca + 14, 22, 11, 0, 0, Math.PI * 2); g.fill();
        g.restore();
      } else if (nome === 'triste') {
        g.save();
        g.strokeStyle = '#0c0c0f'; g.lineWidth = 12; g.lineCap = 'round';
        g.beginPath(); g.moveTo(204, cyBoca + 18); g.quadraticCurveTo(256, cyBoca - 16, 308, cyBoca + 18); g.stroke();
        g.restore();
      } else {
        const escFala = [0.48, 0.92, 1.16, 0.72];
        const ky = fala ? escFala[passoFala] : (nome === 'gritando' ? 1.25 : 1.0);
        g.save();
        g.translate(256, cyBoca);
        g.scale(1, ky);
        g.translate(-256, -cyBoca);
        g.drawImage(R.padrao.bocaPad, X0, Y0, SZ, SZ);
        g.restore();
      }

      this.texRosto.needsUpdate = true;
      return;
    }
    const c = camadas(f, T, this.semente, this.fem);
    const chave = CAM.map(k => c[k] || '').join(',');
    if (chave === this.chave) return; this.chave = chave;
    const g = this.gRosto; g.clearRect(0, 0, 512, 512);
    for (const k of CAM) if (c[k]) { const im = R.img[c[k]]?.im; if (im && im.complete && im.naturalWidth) g.drawImage(im, 0, 0, 512, 512); else carregaImg(c[k]); }
    this.texRosto.needsUpdate = true;
  }
  // posição do mundo de uma peça (para câmera e efeitos)
  ponto(parte = 'Head', off = [0, 0, 0]) { this.grupo.updateMatrixWorld(true); return new THREE.Vector3(...off).applyMatrix4((this.partes[parte] || this.partes.Head).matrixWorld); }
  altura() { const h = this.def.partes.Head; return (h.c[1] + h.s[1] / 2 + this.alt) * (this.opts.escala || 1); }
}

function estampa(txt, s) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d');
  g.font = '900 150px "Luckiest Guy", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 22; g.strokeStyle = '#141418'; g.strokeText(txt, 256, 135); g.fillStyle = '#fff'; g.fillText(txt, 256, 135);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(s[0] * 0.82, s[0] * 0.41), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.position.set(0, s[1] * 0.08, -s[2] / 2 - 0.035); m.rotation.y = Math.PI; m.rotation.x = 0.06;
  return m;
}

export async function criaAtor(nome, opts = {}) {
  const def = R.elenco[opts.base || nome] || R.elenco[nome];
  if (!def) throw new Error('personagem não existe no catálogo: ' + nome + ' (veja assets/personagens.json)');
  return new Ator(nome, def, opts).monta();
}
export const recursos = R;
// material certo para as malhas soltas do pacote (luvas e cabelos com textura de elemento)
export function materialExtra(nome) {
  const t = { luvaGalaxia: 'galaxia', luvaVelha: 'galaxia', luvaFogo: 'fogo', luvaAgua: 'agua', luvaRaio: 'raio', luvaTerra: 'terra', cabeloSaiyan: 'galaxia', CabAgua: 'agua', CabFogo: 'fogo' }[nome];
  if (t) return new THREE.MeshStandardMaterial({ map: texturaHeroi(t), roughness: 0.45, emissive: t === 'fogo' ? '#ff4010' : '#201040', emissiveIntensity: 0.3 });
  if (nome === 'coroa') return new THREE.MeshStandardMaterial({ color: '#ffc832', roughness: 0.4, metalness: 0.5 });
  if (nome === 'vestido') return new THREE.MeshStandardMaterial({ color: '#f2a0d0', roughness: 0.6 });
  if (nome === 'pedra') return new THREE.MeshStandardMaterial({ color: '#8a8580', roughness: 0.95 });
  return new THREE.MeshStandardMaterial({ color: '#cccccc', roughness: 0.7 });
}

// ---------- Mapeamento direto do template clássico Roblox (585x559) nas partes R15 ----------
const _texRoupaCache = {};
function carregaTexRoupa(id) {
  const v = R.roupas[id];
  if (!v) return Promise.resolve(null);
  const arq = typeof v === 'string' ? v : `${id}.png`;
  if (_texRoupaCache[arq]) return _texRoupaCache[arq];
  _texRoupaCache[arq] = new Promise((ok) => {
    new THREE.TextureLoader().load(
      `${ASSETS}/roupas/${arq}`,
      (t) => { t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 8; ok(t); },
      undefined,
      () => ok(null)
    );
  });
  return _texRoupaCache[arq];
}

const _geoRoupaCache = {};
function geoRoupaRoblox(nomeParte, geoOrig) {
  if (_geoRoupaCache[nomeParte]) return _geoRoupaCache[nomeParte];
  const TW = 585, TH = 559;
  const g = geoOrig.toNonIndexed();
  g.computeVertexNormals();
  g.computeBoundingBox();
  const bb = g.boundingBox;
  const P = g.attributes.position, N = g.attributes.normal;
  const dx = (bb.max.x - bb.min.x) || 1, dy = (bb.max.y - bb.min.y) || 1, dz = (bb.max.z - bb.min.z) || 1;

  // Caixas [x, y, w, h] no template 585x559 para cada membro
  const TORSO = {
    front: [231, 74, 128, 128], back: [427, 74, 128, 128],
    right: [165, 74, 64, 128],  left: [361, 74, 64, 128],
    // Evita o círculo branco central do pescoço nos ombros usando faixa limpa do topo/frente
    top: [235, 78, 24, 18],     bottom: [231, 204, 128, 64],
    mid: [250, 155, 80, 20],
  };
  const RIGHT_LIMB = {
    left: [19, 355, 64, 128],   back: [85, 355, 64, 128],
    right: [151, 355, 64, 128], front: [217, 355, 64, 128],
    top: [217, 289, 64, 64],    bottom: [217, 485, 64, 64],
  };
  const LEFT_LIMB = {
    front: [308, 355, 64, 128], left: [374, 355, 64, 128],
    back: [440, 355, 64, 128],  right: [506, 355, 64, 128],
    top: [308, 289, 64, 64],    bottom: [308, 485, 64, 64],
  };

  let boxes = TORSO, v0 = 0, v1 = 1, capTop = 'top', capBot = 'bottom';
  if (nomeParte === 'UpperTorso') { boxes = TORSO; v0 = 0.0; v1 = 0.88; capTop = 'top'; capBot = 'mid'; }
  else if (nomeParte === 'LowerTorso') { boxes = TORSO; v0 = 0.88; v1 = 1.0; capTop = 'mid'; capBot = 'bottom'; }
  else if (/UpperArm$/.test(nomeParte)) { boxes = /^Right/.test(nomeParte) ? RIGHT_LIMB : LEFT_LIMB; v0 = 0.0; v1 = 0.50; capBot = 'midSide'; }
  else if (/LowerArm$/.test(nomeParte)) { boxes = /^Right/.test(nomeParte) ? RIGHT_LIMB : LEFT_LIMB; v0 = 0.50; v1 = 0.99; capTop = 'midSide'; capBot = 'cuffSide'; }
  else if (/UpperLeg$/.test(nomeParte)) { boxes = /^Right/.test(nomeParte) ? RIGHT_LIMB : LEFT_LIMB; v0 = 0.0; v1 = 0.43; capBot = 'midSide'; }
  else if (/LowerLeg$/.test(nomeParte)) { boxes = /^Right/.test(nomeParte) ? RIGHT_LIMB : LEFT_LIMB; v0 = 0.43; v1 = 0.70; capTop = 'midSide'; capBot = 'midSide'; }
  else if (/Foot$/.test(nomeParte)) { boxes = /^Right/.test(nomeParte) ? RIGHT_LIMB : LEFT_LIMB; v0 = 0.71; v1 = 1.0; capTop = 'shoeTop'; capBot = 'bottom'; }

  // No UpperTorso (formato trapezoidal), mede a meia-largura X em 16 faixas de altura Y para não cortar a estampa nas laterais
  const bins = 16, halfW = new Float32Array(bins);
  for (let i = 0; i < P.count; i++) {
    const ny = Math.min(0.999, Math.max(0, (P.getY(i) - bb.min.y) / dy));
    const b = Math.floor(ny * bins);
    halfW[b] = Math.max(halfW[b], Math.abs(P.getX(i)));
  }
  for (let b = 0; b < bins; b++) if (halfW[b] < dx * 0.25) halfW[b] = dx * 0.5;

  const uv = new Float32Array(P.count * 2);
  const pad = 1.5;

  for (let i = 0; i < P.count; i += 3) {
    // Normal média do triângulo define a face do bloco
    const nxm = (N.getX(i) + N.getX(i + 1) + N.getX(i + 2)) / 3;
    const nym = (N.getY(i) + N.getY(i + 1) + N.getY(i + 2)) / 3;
    const nzm = (N.getZ(i) + N.getZ(i + 1) + N.getZ(i + 2)) / 3;
    const ax = Math.abs(nxm), ay = Math.abs(nym), az = Math.abs(nzm);
    let face = 'front';
    if (az >= ax && az >= ay) face = nzm < 0 ? 'front' : 'back';
    else if (ax >= ay) face = nxm > 0 ? 'right' : 'left';
    else face = nym > 0 ? 'top' : 'bottom';

    for (let k = 0; k < 3; k++) {
      const idx = i + k;
      const ny = (P.getY(idx) - bb.min.y) / dy; // 0 (base) .. 1 (topo)
      const hw = nomeParte === 'UpperTorso' ? halfW[Math.min(bins - 1, Math.max(0, Math.floor(ny * bins)))] : dx * 0.5;
      const nx = nomeParte === 'UpperTorso' ? Math.min(1, Math.max(0, 0.5 + P.getX(idx) / (2 * hw))) : (P.getX(idx) - bb.min.x) / dx;
      const nz = (P.getZ(idx) - bb.min.z) / dz; // 0 (-Z frente) .. 1 (+Z costas)

      let bx, tx, ty;
      if (face === 'top' || face === 'bottom') {
        const cap = face === 'top' ? capTop : capBot;
        if (cap === 'mid') { bx = TORSO.mid; tx = 1 - nx; ty = nz; }
        else if (cap === 'midSide') { const f = boxes.front; bx = [f[0] + 8, f[1] + 40, f[2] - 16, 20]; tx = 1 - nx; ty = nz; }
        else if (cap === 'cuffSide') { const f = boxes.front; bx = [f[0] + 8, f[1] + f[3] - 16, f[2] - 16, 12]; tx = 1 - nx; ty = nz; }
        else if (cap === 'shoeTop') { const f = boxes.front; bx = [f[0] + 4, f[1] + Math.round(f[3] * 0.74), f[2] - 8, Math.round(f[3] * 0.22)]; tx = 1 - nx; ty = nz; }
        else { bx = boxes[face]; tx = 1 - nx; ty = face === 'top' ? nz : 1 - nz; }
      } else {
        bx = boxes[face];
        if (face === 'front') tx = 1 - nx;
        else if (face === 'back') tx = nx;
        else if (face === 'right') tx = 1 - nz;
        else tx = nz;
        ty = v0 + (1 - ny) * (v1 - v0);
      }

      const x0 = bx[0] + pad, x1 = bx[0] + bx[2] - pad;
      const y0 = bx[1] + pad, y1 = bx[1] + bx[3] - pad;
      uv[idx * 2] = (x0 + tx * (x1 - x0)) / TW;
      uv[idx * 2 + 1] = (y0 + ty * (y1 - y0)) / TH;
    }
  }

  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return (_geoRoupaCache[nomeParte] = g);
}

function carregaTexArq(arq, linear = false) {
  const k = arq + (linear ? ':lin' : '');
  if (_texRoupaCache[k]) return _texRoupaCache[k];
  _texRoupaCache[k] = new Promise((ok) => {
    new THREE.TextureLoader().load(
      `${ASSETS}/roupas/${arq}`,
      (t) => {
        if (!linear) t.colorSpace = THREE.SRGBColorSpace;
        t.flipY = false;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.anisotropy = 8;
        ok(t);
      },
      undefined,
      () => ok(null)
    );
  });
  return _texRoupaCache[k];
}

let _gokuPack = null;
function carregaGokuPack() {
  if (!_gokuPack) {
    _gokuPack = Promise.all([
      json(`${ASSETS}/malhas/goku_ssj.json`),
      carregaTexArq('Handle2_nmap.png', true),
    ]).then(([d, nmap]) => ({
      cabelo: geoMalha(d.cabelo),
      auraCabelo: d.auraCabelo ? geoMalha(d.auraCabelo) : null,
      cabeca: d.cabeca ? geoMalha(d.cabeca) : null,
      nmap,
    }));
  }
  return _gokuPack;
}

const _geoAtlasCache = {};
function geoAtlasR15(nomeParte, geoOrig) {
  if (_geoAtlasCache[nomeParte]) return _geoAtlasCache[nomeParte];
  // Sub-regiões calibradas do atlas composto R15 do Roblox (ex: Gokussj1_diff.png 916x568)
  let su = 1, ou = 0, sv = 1, ov = 0;
  if (nomeParte === 'UpperTorso') { su = 0.4245; ou = 0.0; sv = 0.478; ov = 0.0004; }
  else if (nomeParte === 'LowerTorso') { su = 0.4245; ou = 0.0; sv = 0.4815; ov = -0.0019; }
  else if (/^Left.*Arm$/.test(nomeParte)) { su = 0.2888; ou = 0.4234; sv = 0.5013; ov = -0.0007; }
  else if (/^Right.*Arm$/.test(nomeParte)) { su = 0.2888; ou = 0.7116; sv = 0.5013; ov = -0.0007; }
  else if (/^Left.*(Leg|Foot)$/.test(nomeParte)) { su = 0.2888; ou = 0.4235; sv = 0.5015; ov = 0.4985; }
  else if (/^Right.*(Leg|Foot)$/.test(nomeParte)) { su = 0.2888; ou = 0.7116; sv = 0.5015; ov = 0.4985; }
  const g = geoOrig.clone();
  const U = g.attributes.uv;
  const arr = new Float32Array(U.count * 2);
  for (let i = 0; i < U.count; i++) {
    arr[i * 2] = ou + U.getX(i) * su;
    arr[i * 2 + 1] = ov + U.getY(i) * sv;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(arr, 2));
  return (_geoAtlasCache[nomeParte] = g);
}

let _soloPack = null;
function carregaSoloPack() {
  if (!_soloPack) {
    _soloPack = json(`${ASSETS}/malhas/solo_jinwoo.json`).then((d) => ({
      cabelo: geoMalha(d.cabelo),
      cabeca: d.cabeca ? geoMalha(d.cabeca) : null,
    }));
  }
  return _soloPack;
}

let _narutoPack = null;
function carregaNarutoPack() {
  if (!_narutoPack) {
    _narutoPack = Promise.all([
      json(`${ASSETS}/malhas/naruto_acc.json`),
      carregaTexArq('Naruto_hair.png'),
    ]).then(([d, tex]) => ({
      cabelo: geoMalha(d.cabelo),
      cabeca: d.cabeca ? geoMalha(d.cabeca) : null,
      tex,
    }));
  }
  return _narutoPack;
}

const _geoSoloCache = {};
function geoSoloR15(nomeParte, geoOrig) {
  if (_geoSoloCache[nomeParte]) return _geoSoloCache[nomeParte];
  // Projeção direta R6 -> R15 do atlas rotacionado 90° de Solo Leveling (solo_diff.png 1024x512)
  const g = geoOrig.toNonIndexed();
  g.computeVertexNormals();
  g.computeBoundingBox();
  const bb = g.boundingBox;
  const P = g.attributes.position, N = g.attributes.normal;
  const dx = (bb.max.x - bb.min.x) || 1, dy = (bb.max.y - bb.min.y) || 1, dz = (bb.max.z - bb.min.z) || 1;

  const TORSO = {
    u: [0.0255, 0.1150],
    front: [0.370, 0.130], back: [0.505, 0.745], right: [0.120, 0.005], left: [0.380, 0.495],
    top: [0.088, 0.112, 0.385, 0.490], bottom: [0.249, 0.335, 0.758, 0.644],
  };
  const R_ARM = {
    u: [0.1720, 0.2615],
    front: [0.495, 0.380], back: [0.130, 0.245], right: [0.370, 0.255], left: [0.505, 0.620],
    top: [0.665, 0.706, 0.760, 0.646], bottom: [0.560, 0.600, 0.760, 0.646],
  };
  const L_ARM = {
    u: [0.3185, 0.4080],
    front: [0.245, 0.130], back: [0.380, 0.495], right: [0.120, 0.005], left: [0.255, 0.370],
    top: [0.149, 0.190, 0.905, 0.790], bottom: [0.612, 0.653, 0.760, 0.646],
  };
  const R_LEG = {
    u: [0.4650, 0.5545],
    front: [0.495, 0.380], back: [0.130, 0.245], right: [0.370, 0.255], left: [0.505, 0.620],
    top: [0.349, 0.389, 0.760, 0.646], bottom: [0.454, 0.495, 0.760, 0.646],
  };
  const L_LEG = {
    u: [0.6114, 0.7010],
    front: [0.245, 0.130], back: [0.380, 0.495], right: [0.120, 0.005], left: [0.255, 0.370],
    top: [0.401, 0.442, 0.760, 0.646], bottom: [0.507, 0.548, 0.760, 0.646],
  };

  let cfg = TORSO, h0 = 0, h1 = 1, capTop = 'top', capBot = 'bottom';
  if (nomeParte === 'UpperTorso') { cfg = TORSO; h0 = 0.22; h1 = 1.0; capBot = 'mid'; }
  else if (nomeParte === 'LowerTorso') { cfg = TORSO; h0 = 0.0; h1 = 0.22; capTop = 'mid'; }
  else if (/UpperArm$/.test(nomeParte)) { cfg = /^Right/.test(nomeParte) ? R_ARM : L_ARM; h0 = 0.48; h1 = 1.0; capBot = 'mid'; }
  else if (/LowerArm$/.test(nomeParte)) { cfg = /^Right/.test(nomeParte) ? R_ARM : L_ARM; h0 = 0.04; h1 = 0.48; capTop = 'mid'; capBot = 'bottom'; }
  else if (/UpperLeg$/.test(nomeParte)) { cfg = /^Right/.test(nomeParte) ? R_LEG : L_LEG; h0 = 0.54; h1 = 1.0; capBot = 'mid'; }
  else if (/LowerLeg$/.test(nomeParte)) { cfg = /^Right/.test(nomeParte) ? R_LEG : L_LEG; h0 = 0.20; h1 = 0.54; capTop = 'mid'; capBot = 'mid'; }
  else if (/Foot$/.test(nomeParte)) { cfg = /^Right/.test(nomeParte) ? R_LEG : L_LEG; h0 = 0.0; h1 = 0.20; capTop = 'mid'; capBot = 'bottom'; }

  const bins = 16, halfW = new Float32Array(bins);
  for (let i = 0; i < P.count; i++) {
    const ny = Math.min(0.999, Math.max(0, (P.getY(i) - bb.min.y) / dy));
    halfW[Math.floor(ny * bins)] = Math.max(halfW[Math.floor(ny * bins)], Math.abs(P.getX(i)));
  }
  for (let b = 0; b < bins; b++) if (halfW[b] < dx * 0.25) halfW[b] = dx * 0.5;

  const uv = new Float32Array(P.count * 2);
  for (let i = 0; i < P.count; i += 3) {
    const nxm = (N.getX(i) + N.getX(i + 1) + N.getX(i + 2)) / 3;
    const nym = (N.getY(i) + N.getY(i + 1) + N.getY(i + 2)) / 3;
    const nzm = (N.getZ(i) + N.getZ(i + 1) + N.getZ(i + 2)) / 3;
    const ax = Math.abs(nxm), ay = Math.abs(nym), az = Math.abs(nzm);
    let face = 'front';
    if (az >= ax && az >= ay) face = nzm < 0 ? 'front' : 'back';
    else if (ax >= ay) face = nxm > 0 ? 'right' : 'left';
    else face = nym > 0 ? 'top' : 'bottom';

    for (let k = 0; k < 3; k++) {
      const idx = i + k;
      const ny = (P.getY(idx) - bb.min.y) / dy; // 0 (base) .. 1 (topo)
      const hw = nomeParte === 'UpperTorso' ? halfW[Math.min(bins - 1, Math.max(0, Math.floor(ny * bins)))] : dx * 0.5;
      const nx = nomeParte === 'UpperTorso' ? Math.min(1, Math.max(0, 0.5 + P.getX(idx) / (2 * hw))) : (P.getX(idx) - bb.min.x) / dx;
      const nz = (P.getZ(idx) - bb.min.z) / dz;

      let u, v;
      if (face === 'top' || face === 'bottom') {
        const cap = face === 'top' ? capTop : capBot;
        if (cap === 'mid') {
          const hm = face === 'top' ? h1 : h0;
          u = cfg.u[0] + hm * (cfg.u[1] - cfg.u[0]);
          v = cfg.front[0] + nx * (cfg.front[1] - cfg.front[0]);
        } else {
          const c = cfg[face];
          u = c[0] + nz * (c[1] - c[0]);
          v = c[2] + nx * (c[3] - c[2]);
        }
      } else {
        const hGlob = h0 + ny * (h1 - h0);
        u = cfg.u[0] + hGlob * (cfg.u[1] - cfg.u[0]);
        const t = (face === 'front' || face === 'back') ? nx : nz;
        const fv = cfg[face];
        v = fv[0] + t * (fv[1] - fv[0]);
      }
      uv[idx * 2] = u;
      uv[idx * 2 + 1] = v;
    }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return (_geoSoloCache[nomeParte] = g);
}
