// mundo.js: cenários das places (peças do Roblox), materiais, céu e luz
import * as THREE from 'three';

export const cor8 = (c) => new THREE.Color(c[0] / 255, c[1] / 255, c[2] / 255);
export function cfMat(c, m = new THREE.Matrix4()) {
  // CFrame do Roblox: x,y,z, R00..R22 (linha a linha)
  return m.set(c[3], c[4], c[5], c[0], c[6], c[7], c[8], c[1], c[9], c[10], c[11], c[2], 0, 0, 0, 1);
}
export async function json(url) { const r = await fetch(url); if (!r.ok) throw new Error('falta ' + url); return r.json(); }
export function b64(s, T) { const b = atob(s); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); }
export function geoMalha(m) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(b64(m.pos, Float32Array), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(b64(m.uv, Float32Array), 2));
  g.setIndex(new THREE.BufferAttribute(b64(m.idx, Uint32Array), 1));
  g.computeVertexNormals(); g.computeBoundingBox();
  return g;
}

// ---------- materiais do Roblox (detalhe procedural em espaço de mundo) ----------
const MAT = { 256: 'plastico', 272: 'liso', 288: 'neon', 512: 'madeira', 528: 'tabuas', 784: 'marmore', 788: 'pedra', 800: 'ardosia', 816: 'concreto', 820: 'concreto', 832: 'granito', 836: 'asfalto', 848: 'tijolo', 864: 'pedra', 880: 'paralelepipedo', 896: 'pedra', 912: 'areia', 1040: 'metal', 1056: 'metal', 1072: 'metal', 1088: 'metal', 1280: 'grama', 1284: 'grama', 1296: 'areia', 1312: 'tecido', 1328: 'neve', 1344: 'areia', 1376: 'asfalto', 1536: 'gelo', 1552: 'gelo', 1568: 'vidro', 1584: 'campo', 2304: 'tecido', 2305: 'tecido', 2309: 'tecido', 2310: 'concreto' };
export const tipoMat = (m) => MAT[m] || 'plastico';
const PADRAO = {
  plastico: 'float d = 0.97 + 0.03*ruido(p*1.7);',
  liso: 'float d = 1.0;',
  madeira: 'float d = 0.86 + 0.14*sin((p.x+p.z)*1.1 + ruido(p*0.7)*5.0);',
  tabuas: 'float d = 0.88 + 0.08*ruido(p*vec3(0.3,3.0,0.3)) - 0.18*step(0.94, fract(p.x*0.5+p.z*0.5));',
  tijolo: 'vec2 q = vec2(p.x+p.z, p.y*2.0); q.x += step(1.0, mod(q.y,2.0))*0.5; float d = 0.92 + 0.06*ruido(p*2.0) - 0.22*max(step(0.93, fract(q.x*0.5)), step(0.88, fract(q.y)));',
  grama: 'float d = 0.86 + 0.16*ruido(p*3.0) + 0.05*ruido(p*11.0);',
  ardosia: 'float d = 0.84 + 0.18*ruido(p*0.9);',
  pedra: 'float d = 0.82 + 0.2*ruido(p*1.3);',
  granito: 'float d = 0.86 + 0.16*ruido(p*6.0);',
  marmore: 'float d = 0.9 + 0.1*sin(p.x*0.6 + ruido(p*0.8)*6.0);',
  concreto: 'float d = 0.9 + 0.1*ruido(p*4.0);',
  asfalto: 'float d = 0.88 + 0.12*ruido(p*8.0);',
  paralelepipedo: 'vec2 q = fract(vec2(p.x+p.z*0.3, p.z-p.x*0.3)*0.7); float d = 0.8 + 0.12*ruido(p*2.0) + 0.12*smoothstep(0.0,0.15,min(min(q.x,1.0-q.x),min(q.y,1.0-q.y)));',
  areia: 'float d = 0.9 + 0.1*ruido(p*7.0);',
  tecido: 'float d = 0.9 + 0.06*sin(p.x*18.0)*sin(p.y*18.0) + 0.04*ruido(p*3.0);',
  metal: 'float d = 0.85 + 0.1*ruido(p*vec3(0.2,4.0,0.2));',
  neve: 'float d = 0.97 + 0.03*ruido(p*3.0);',
  gelo: 'float d = 0.95 + 0.05*ruido(p*2.0);',
};
const RUIDO = `
float hash3(vec3 p){ p = fract(p*0.3183099+0.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ruido(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
 return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
const cacheMat = {};
// modo realista (projeto.json "realista": true): superfícies menos foscas (refletem o céu) e textura procedural mais marcada
let REAL = false; export function setRealista(v) { REAL = !!v; }
const DETALHE = `
 d = mix(1.0, d, 1.9);
 d *= 0.9 + 0.2 * ruido(p * 0.06) ;                              // manchas grandes (sujeira, desbotado)
 d *= 0.95 + 0.07 * ruido(p * 13.0);                            // poro fino
`;
export function material(tipo, opts = {}) {
  const k = tipo + JSON.stringify(opts) + (REAL ? 'R' : '');
  if (cacheMat[k]) return cacheMat[k];
  let m;
  if (tipo === 'neon') {
    m = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: !!opts.tr, opacity: 1 - (opts.tr || 0) });
    m.userData.neon = true;
  } else {
    const rough = { liso: 0.55, plastico: 0.7, metal: 0.35, vidro: 0.1, gelo: 0.15, marmore: 0.3 }[tipo] ?? 0.85;
    const roughR = { liso: 0.42, plastico: 0.5, metal: 0.28, vidro: 0.05, gelo: 0.1, marmore: 0.2, concreto: 0.62, paralelepipedo: 0.6, asfalto: 0.7, tijolo: 0.75, madeira: 0.6, tabuas: 0.6, grama: 0.9, areia: 0.9 }[tipo] ?? 0.65;
    m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: REAL ? roughR : rough, metalness: tipo === 'metal' ? 0.35 : 0, transparent: tipo === 'vidro' || !!opts.tr || tipo === 'campo', opacity: tipo === 'vidro' ? Math.min(0.55, 1 - (opts.tr || 0)) : 1 - (opts.tr || 0) });
    if (tipo === 'campo') { m.opacity = 0.35; m.emissive = new THREE.Color(0.3, 0.5, 1); }
    const pad = REAL ? (PADRAO[tipo] || PADRAO.plastico) + DETALHE : PADRAO[tipo];
    if (pad && (tipo !== 'liso' || REAL) && tipo !== 'vidro') {
      m.onBeforeCompile = (s) => {
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo;')
          .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vec4 wpz = vec4(transformed,1.0);\n #ifdef USE_INSTANCING\n wpz = instanceMatrix*wpz;\n #endif\n vMundo = (modelMatrix*wpz).xyz;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo;' + RUIDO)
          .replace('#include <color_fragment>', '#include <color_fragment>\n { vec3 p = vMundo; ' + pad + ' diffuseColor.rgb *= d; }');
      };
      m.customProgramCacheKey = () => 'rbx_' + tipo + (REAL ? '_R' : '');
    }
  }
  cacheMat[k] = m;
  return m;
}

// ---------- formas ----------
let GEO = null;
function geos() {
  if (GEO) return GEO;
  const cil = new THREE.CylinderGeometry(0.5, 0.5, 1, 28); cil.rotateZ(Math.PI / 2); // cilindro do Roblox: eixo X
  const cunha = new THREE.BufferGeometry();
  // cunha: base inteira, parede atrás (+Z), rampa da quina de cima de trás até a quina de baixo da frente (-Z)
  const v = [[-.5, -.5, -.5], [.5, -.5, -.5], [.5, -.5, .5], [-.5, -.5, .5], [-.5, .5, .5], [.5, .5, .5]];
  const f = [[0, 2, 1], [0, 3, 2], [3, 5, 2], [3, 4, 5], [0, 1, 5], [0, 5, 4], [0, 4, 3], [1, 2, 5]];
  // triângulos em ordem anti-horária vista de fora (antes estavam virados para dentro: normais invertidas e listras de sombra piscando nos telhados)
  const pos = []; f.forEach(t => [t[0], t[2], t[1]].forEach(i => pos.push(...v[i])));
  cunha.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); cunha.computeVertexNormals();
  const quina = new THREE.BufferGeometry();
  const w = [[-.5, -.5, -.5], [.5, -.5, -.5], [.5, -.5, .5], [-.5, -.5, .5], [.5, .5, -.5]];
  const g = [[0, 2, 1], [0, 3, 2], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]];
  const p2 = []; g.forEach(t => [t[0], t[2], t[1]].forEach(i => p2.push(...w[i])));
  quina.setAttribute('position', new THREE.Float32BufferAttribute(p2, 3)); quina.computeVertexNormals();
  const cone = new THREE.ConeGeometry(0.5, 1, 20);
  GEO = { bloco: new THREE.BoxGeometry(1, 1, 1), bola: new THREE.SphereGeometry(0.5, 24, 16), cilindro: cil, cunha, quina, cone, uniao: new THREE.BoxGeometry(1, 1, 1) };
  return GEO;
}
export const formas = () => geos();

// matriz final da peça (inclui SpecialMesh)
function matPeca(p, base) {
  const m = cfMat(p.c);
  if (base) m.premultiply(base);
  let s = new THREE.Vector3(...p.s), forma = p.f;
  if (p.sm) {
    const t = p.sm.tipo;
    if (t === 3) forma = 'bola';
    else if (t === 4) forma = 'cilindro';
    else if (t === 2) forma = 'cunha';
    else if (t === 5 && p.sm.malha === '1033714') { forma = 'cone'; s = new THREE.Vector3(p.sm.esc[0] / 10, p.sm.esc[1] / 10, p.sm.esc[2] / 10).multiply(new THREE.Vector3(1, 1, 1)); }
    else if (t === 0) forma = 'bola';
    if (t !== 5 && t !== 6) s.multiply(new THREE.Vector3(...p.sm.esc));
    if (p.sm.off) m.multiply(new THREE.Matrix4().makeTranslation(...p.sm.off));
  }
  if (forma === 'bola' && !p.sm) { const k = Math.min(p.s[0], p.s[1], p.s[2]); s.set(k, k, k); }
  if (forma === 'cilindro' && !p.sm) { const k = Math.min(p.s[1], p.s[2]); s.set(p.s[0], k, k); }
  m.multiply(new THREE.Matrix4().makeScale(s.x, s.y, s.z));
  return { m, forma };
}

// monta um grupo com InstancedMesh por (forma, material, transparência)
export function montaPecas(pecas, { base = null, sombra = true, pular = null, malhas = null } = {}) {
  const G = geos(), grupo = new THREE.Group(), lotes = {}, soltos = [];
  for (const p of pecas) {
    if (pular && pular(p)) continue;
    if ((p.tr || 0) >= 0.98 && !p.txt) continue;
    if (p.f === 'malha') {
      // malha do Roblox que não veio no pacote: tenta uma conhecida pelo nome, senão pula (a lista sai no console)
      if (malhas && malhas(p)) { soltos.push(malhas(p)); }
      else montaPecas.faltam.add(p.n + ':' + p.malha);
      continue;
    }
    const { m, forma } = matPeca(p, base);
    const tipo = tipoMat(p.mat);
    const tr = Math.round((p.tr || 0) * 10) / 10;
    const k = forma + '|' + tipo + '|' + tr;
    (lotes[k] = lotes[k] || { forma, tipo, tr, itens: [] }).itens.push({ m, cor: cor8(p.cor), p });
    if (p.txt) for (const t of p.txt) if (t.t) grupo.add(placaTexto(t, p, base));
    if (p.luz) { const l = new THREE.PointLight(cor8(p.luz.cor.map(x => x * 255)), p.luz.brilho * 6, p.luz.raio * 1.6, 1.4); l.position.setFromMatrixPosition(m); l.userData.ponto = true; grupo.add(l); }
  }
  for (const k in lotes) {
    const L = lotes[k];
    const mat = material(L.tipo, { tr: L.tr });
    const im = new THREE.InstancedMesh(G[L.forma], mat, L.itens.length);
    L.itens.forEach((it, i) => { im.setMatrixAt(i, it.m); im.setColorAt(i, L.tipo === 'neon' ? it.cor.clone().multiplyScalar(1.6) : it.cor); });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.castShadow = sombra && L.tipo !== 'neon' && L.tr < 0.5; im.receiveShadow = sombra;
    im.computeBoundingSphere(); im.frustumCulled = false;
    grupo.add(im);
  }
  soltos.forEach(s => grupo.add(s));
  return grupo;
}
montaPecas.faltam = new Set();

// texto de SurfaceGui (placas, cartazes)
const FACE = { 0: [1, 0, 0], 1: [0, 1, 0], 2: [0, 0, 1], 3: [-1, 0, 0], 4: [0, -1, 0], 5: [0, 0, -1] };
export function placaTexto(t, p, base) {
  const W = 512, H = Math.max(64, Math.round(512 * (p.s[1] / Math.max(0.1, p.s[0]))));
  const cv = document.createElement('canvas'); cv.width = W; cv.height = Math.min(1024, H);
  const g = cv.getContext('2d');
  if (t.fundoT < 1) { g.fillStyle = `rgba(${t.fundo.map(x => x * 255).join(',')},${1 - t.fundoT})`; g.fillRect(0, 0, cv.width, cv.height); }
  g.fillStyle = `rgb(${t.cor.map(x => x * 255).join(',')})`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const linhas = String(t.t).split('\n'); let fs = cv.height / (linhas.length + 0.6);
  g.font = `900 ${fs}px Montserrat`; while (Math.max(...linhas.map(l => g.measureText(l).width)) > W * 0.92) { fs *= 0.9; g.font = `900 ${fs}px Montserrat`; }
  linhas.forEach((l, i) => g.fillText(l, W / 2, cv.height / 2 + (i - (linhas.length - 1) / 2) * fs * 1.05));
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const n = FACE[t.face ?? 5];
  // tamanho do plano conforme a face
  const ax = n[0] ? [p.s[2], p.s[1]] : n[1] ? [p.s[0], p.s[2]] : [p.s[0], p.s[1]];
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(ax[0], ax[1]), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  const m = cfMat(p.c); if (base) m.premultiply(base);
  const o = new THREE.Object3D();
  o.position.set(n[0] * (p.s[0] / 2 + 0.02), n[1] * (p.s[1] / 2 + 0.02), n[2] * (p.s[2] / 2 + 0.02));
  o.lookAt(n[0] * 10, n[1] * 10, n[2] * 10);
  o.add(pl); const g2 = new THREE.Group(); g2.matrixAutoUpdate = false; g2.matrix.copy(m); g2.add(o);
  return g2;
}

// ---------- luz e céu (tabela LUZ do PortalCena) ----------
export const LUZ = {
  // hora, latitude, brilho, ambiente, ambiente externo, exposição, céu (topo, horizonte)
  dia: [13.2, 35, 1.95, [136, 144, 160], [160, 175, 195], 0.05, [10, 88, 232], [58, 156, 248]],
  ouro: [16.9, 40, 2.1, [150, 124, 120], [168, 140, 132], 0.1, [58, 138, 232], [250, 205, 155]],
  magica: [0, 23, 2.6, [196, 184, 208], [196, 184, 212], 0.45, [60, 30, 120], [200, 120, 220]],
  fim: [17.25, 30, 2.6, [168, 138, 150], [180, 150, 160], 0.2, [90, 110, 200], [255, 170, 140]],
  meiodia: [12, 23, 2.4, [120, 112, 130], [140, 136, 150], 0.1, [60, 145, 240], [190, 222, 252]],
  tarde: [17.3, 60, 2, [130, 100, 110], [150, 120, 120], 0.15, [80, 100, 190], [255, 160, 110]],
  noite: [0, 23, 0.8, [62, 66, 118], [72, 78, 138], 0.3, [8, 12, 40], [30, 40, 90]],
  festa: [0, 23, 0.8, [130, 112, 110], [140, 120, 125], 0.35, [20, 15, 50], [80, 50, 110]],
  fogo: [18.1, 20, 1.6, [150, 80, 60], [190, 100, 70], 0.15, [60, 20, 20], [255, 110, 40]],
  monstro: [15.4, 38, 1.5, [128, 104, 158], [140, 112, 170], 0.08, [26, 16, 64], [224, 122, 90]],
  roxo: [0, 23, 1.5, [165, 115, 205], [175, 125, 215], 0.45, [40, 10, 70], [150, 70, 200]],
  quarto: [0, 23, 0.6, [120, 108, 140], [90, 90, 130], 0.2, [10, 10, 30], [30, 30, 60]],
  penumbra: [0, 23, 0.4, [80, 80, 138], [80, 80, 138], 0.2, [5, 5, 20], [20, 20, 45]],
  breu: [0, 23, 0, [32, 32, 60], [32, 32, 60], 0.05, [0, 0, 5], [5, 5, 15]],
  // sol baixo de fim de tarde vindo de lado, céu azul de verdade, preenchimento azulado nas sombras (modo realista)
  solbaixo: [16.3, 35, 4.2, [128, 132, 150], [170, 178, 200], 0.0, [18, 78, 196], [150, 196, 238], 35],
  salao: [13.6, 60, 1.2, [150, 140, 150], [150, 140, 150], 0.1, [70, 150, 235], [196, 224, 250]],
};

export function criaCeu() {
  const geo = new THREE.SphereGeometry(4000, 32, 16);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { real: { value: 0 }, topo: { value: new THREE.Color() }, horiz: { value: new THREE.Color() }, estrelas: { value: 0 }, sol: { value: new THREE.Vector3(0, 1, 0) }, corSol: { value: new THREE.Color(1, 1, 0.9) } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_Position.z = gl_Position.w*0.9999; }',
    fragmentShader: `uniform vec3 topo, horiz, sol, corSol; uniform float estrelas, real; varying vec3 vD;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164)))*43758.5453); }
      float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 6; i++){ v += a*n2(p); p = p*2.03 + 1.7; a *= 0.5; } return v; }
      void main(){ float y = max(vD.y, 0.0); vec3 c = mix(horiz, topo, pow(y, 0.55));
        if (vD.y < 0.0) c = horiz*0.9;
        float s = max(dot(vD, normalize(sol)), 0.0);
        if (real > 0.5) {
          c = mix(horiz, topo, pow(y, 0.42));                                        // azul mais fundo no alto
          c = mix(c, vec3(1.0, 0.86, 0.68), pow(s, 6.0) * 0.55 * (1.0 - y));       // halo quente em volta do sol baixo
          if (vD.y > 0.0) {                                                           // nuvens (fbm projetado num teto)
            vec2 uv = vD.xz / (vD.y + 0.12) * 1.6;
            float n = fbm(uv + vec2(3.1, 7.4)); float cob = smoothstep(0.52, 0.78, n) * smoothstep(0.0, 0.25, vD.y);
            float lado = fbm(uv * 1.7 + 11.0);
            vec3 cn = mix(vec3(0.72, 0.78, 0.9), vec3(1.0, 0.93, 0.84), clamp(lado * 1.2 + pow(s, 4.0), 0.0, 1.0));
            c = mix(c, cn * 1.05, cob * 0.85);
          }
          c += corSol*pow(s, 1800.0)*14.0 + corSol*pow(s, 60.0)*0.6;                 // disco do sol forte (brilha no bloom)
        } else c += corSol*pow(s, 600.0)*2.0 + corSol*pow(s, 8.0)*0.15;
        if (estrelas > 0.0) { vec3 q = floor(vD*300.0); float e = step(0.996, h(q)); c += vec3(e)*estrelas*smoothstep(0.0,0.2,vD.y); }
        gl_FragColor = vec4(c, 1.0); }`,
  });
  const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = -10;
  return m;
}
