// base.js: ferramentas de malha, material anime (duas cores + filete + metal + cabelo) e contorno
import * as THREE from 'three';
export const TAU = Math.PI * 2, RAD = Math.PI / 180;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const cor = (h) => new THREE.Color(h);
export const mist = (a, b, t) => cor(a).lerp(cor(b), t);
export function sorte(s = 1) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// tabela suave (Hermite monotônico): tab([[t, a, b], ...])(t) -> [a, b]
export function tab(L) {
  const n = L.length, m = L[0].length - 1, D = [];
  for (let k = 1; k <= m; k++) { const d = [], t = []; for (let i = 0; i < n - 1; i++) d.push((L[i + 1][k] - L[i][k]) / (L[i + 1][0] - L[i][0])); for (let i = 0; i < n; i++) { if (i === 0) t.push(d[0]); else if (i === n - 1) t.push(d[n - 2]); else t.push(d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])); } D.push(t); }
  return (x) => { x = clamp(x, L[0][0], L[n - 1][0]); let i = 0; while (i < n - 2 && x > L[i + 1][0]) i++; const h = L[i + 1][0] - L[i][0], s = (x - L[i][0]) / h, r = []; for (let k = 1; k <= m; k++) { const a = L[i][k], b = L[i + 1][k], ta = D[k - 1][i] * h, tb = D[k - 1][i + 1] * h, s2 = s * s, s3 = s2 * s; r.push((2 * s3 - 3 * s2 + 1) * a + (s3 - 2 * s2 + s) * ta + (-2 * s3 + 3 * s2) * b + (s3 - s2) * tb); } return r; };
}
// superfície paramétrica. fn(u,v)->Vector3. v para cima = normal para fora; flip inverte
export function sup(fn, nu, nv, o = {}) {
  const g = { p: [], n: [], uv: [], i: [], s: [] }, e = 1e-3, f = o.flip ? -1 : 1, a = V(), b = V();
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, P = fn(u, v); const vv = clamp(v, 2e-3, 1 - 2e-3), uu = o.roda ? u : clamp(u, e, 1 - e);
    a.subVectors(fn(uu + e, vv), fn(uu - e, vv)); b.subVectors(fn(uu, vv + e), fn(uu, vv - e)); const N = a.clone().cross(b).multiplyScalar(f); if (N.lengthSq() < 1e-20) N.set(0, 1, 0); N.normalize();
    g.p.push(P); g.n.push(N); g.uv.push([u, v]);
  }
  const w = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * w + i; if (f > 0) g.i.push(q, q + 1, q + w, q + 1, q + w + 1, q + w); else g.i.push(q, q + w, q + 1, q + 1, q + w, q + w + 1); }
  return g;
}
// pano com espessura: devolve { fora, dentro }
export function pano(fn, nu, nv, esp = 0.006, o = {}) {
  const A = sup(fn, nu, nv, o), B = { p: A.p.map((p, i) => p.clone().addScaledVector(A.n[i], -esp)), n: A.n.map(n => n.clone().negate()), uv: A.uv.map(x => [...x]), i: [] };
  for (let k = 0; k < A.i.length; k += 3) B.i.push(A.i[k], A.i[k + 2], A.i[k + 1]);
  const w = nu + 1, bd = []; for (let i = 0; i < nu; i++) bd.push([i, i + 1]); for (let j = 0; j < nv; j++) bd.push([j * w + nu, (j + 1) * w + nu]); for (let i = nu; i > 0; i--) bd.push([nv * w + i, nv * w + i - 1]); for (let j = nv; j > 0; j--) bd.push([j * w, (j - 1) * w]);
  const E = { p: [], n: [], uv: [], i: [] }, c = V(), d = V();
  for (const [a, b] of bd) { const k = E.p.length; c.subVectors(A.p[b], A.p[a]); const N = c.clone().cross(A.n[a]).normalize(); if (!isFinite(N.x) || N.lengthSq() < .5) N.set(0, -1, 0); if (o.flip) N.negate(); N.multiplyScalar(1); [A.p[a], A.p[b], B.p[b], B.p[a]].forEach((p, i) => { E.p.push(p.clone()); E.n.push(N.clone()); E.uv.push([...A.uv[i === 0 || i === 3 ? a : b]]); }); E.i.push(k, k + 1, k + 2, k, k + 2, k + 3, k, k + 2, k + 1, k, k + 3, k + 2); }
  return { fora: A, dentro: B, borda: E };
}
// tubo por pontos; r(t) raio, ach = achatamento
export function tubo(pts, r, nu = 10, nv = 0, o = {}) {
  const c = new THREE.CatmullRomCurve3(pts, !!o.fecha, 'centripetal'); nv ||= pts.length * 4; const F = [], ref = o.ref ? o.ref.clone() : V(0.13, 0.31, 0.94), rr = typeof r === 'function' ? r : () => r;
  let N = null; for (let j = 0; j <= nv; j++) { const t = j / nv, T = c.getTangentAt(t).normalize(), P = c.getPointAt(t); if (o.fora) N = P.clone().sub(o.fora); else if (!N) N = ref; N = N.clone().addScaledVector(T, -N.dot(T)).normalize(); F.push([P, N, T.clone().cross(N).normalize(), T]); }
  const g = { p: [], n: [], uv: [], i: [] }, lx = o.larg ?? 1, tx = o.esp ?? 1;
  for (let j = 0; j <= nv; j++) { const [P, N, B] = F[j], R = Math.max(1e-5, rr(j / nv)), R2 = rr(Math.min(1, (j + .5) / nv)), R1 = rr(Math.max(0, (j - .5) / nv)), dR = (R2 - R1) / Math.max(1e-6, c.getLength() / nv); for (let i = 0; i <= nu; i++) { const a = i / nu * TAU, x = Math.cos(a), y = Math.sin(a); const p = P.clone().addScaledVector(B, x * R * lx).addScaledVector(N, y * R * tx); g.p.push(p); g.n.push(V().addScaledVector(B, x / lx).addScaledVector(N, y / tx).normalize().addScaledVector(F[j][3], -clamp(dR, -2, 2)).normalize()); g.uv.push([i / nu, j / nv]); } }
  const w = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * w + i; g.i.push(q, q + w, q + 1, q + 1, q + w, q + w + 1); }
  // orientação: garante que o triângulo aponta para fora
  { const [a, b, c2] = [g.p[g.i[nu * 3]], g.p[g.i[nu * 3 + 1]], g.p[g.i[nu * 3 + 2]]], n = b.clone().sub(a).cross(c2.clone().sub(a)); if (n.dot(g.n[g.i[nu * 3]]) < 0) for (let k = 0; k < g.i.length; k += 3) [g.i[k + 1], g.i[k + 2]] = [g.i[k + 2], g.i[k + 1]]; }
  return g;
}
export const bola = (c, r, nu = 14, nv = 10) => sup((u, v) => { const a = u * TAU, b = (v - .5) * Math.PI, k = Math.cos(b); return V(c.x + (r.x ?? r) * k * Math.sin(a), c.y + (r.y ?? r) * Math.sin(b), c.z + (r.z ?? r) * k * Math.cos(a)); }, nu, nv, { roda: 1 });
export function deGeo(geo) { const q = geo.index ? geo.toNonIndexed() : geo; const P = q.attributes.position, N = q.attributes.normal, g = { p: [], n: [], uv: [], i: [] }; for (let i = 0; i < P.count; i++) { g.p.push(V().fromBufferAttribute(P, i)); g.n.push(V().fromBufferAttribute(N, i)); g.uv.push([0, 0]); g.i.push(i); } return g; }
export function mexe(g, m) { if (g.fora) { mexe(g.fora, m); mexe(g.dentro, m); mexe(g.borda, m); return g; } const nm = new THREE.Matrix3().getNormalMatrix(m); g.p.forEach(p => p.applyMatrix4(m)); g.n.forEach(n => n.applyMatrix3(nm).normalize()); if (m.determinant() < 0) for (let k = 0; k < g.i.length; k += 3) [g.i[k + 1], g.i[k + 2]] = [g.i[k + 2], g.i[k + 1]]; return g; }
// normais suaves para o contorno (solda por posição)
function soldadas(p, n) { const m = new Map(), K = (a) => `${Math.round(a.x * 5e3)},${Math.round(a.y * 5e3)},${Math.round(a.z * 5e3)}`; p.forEach((a, i) => { const k = K(a); (m.get(k) || m.set(k, V()).get(k)).add(n[i]); }); return p.map((a, i) => { const s = m.get(K(a)); return s.lengthSq() < .05 ? n[i] : s.clone().normalize(); }); }

// ------------------------------------------------------------------ material anime
export const LUZ = { sombra: { value: cor('#aaa3c8') }, luz: { value: cor('#fff6e6') }, ceu: { value: cor('#cfe6ff') }, filete: { value: 0.55 }, traco: { value: 1 }, tempo: { value: 0 }, vento: { value: 1 }, nevoa: { value: cor('#cfe8fa') }, nev: { value: new THREE.Vector2(1e9, 1e9) } };
const FRAG = {
  pano: 'C *= 1.;',
  rosto: 'sb = mix(uSomb, vec3(1., .72, .66), .55); lit = smoothstep(.02, .10, k0 + .06);',
  pele: 'sb = mix(uSomb, vec3(1., .72, .66), .55);',
  couro: 'float hc = smoothstep(.93, .965, dot(N, normalize(vec3(.25, .62, .75)))); C += hc * (C * 1.2 + .06);',
  metal: 'float mm = N.y * .5 + .5 + .16 * sin(N.x * 7. + 1.) + .05 * sin(N.y * 23.); C = mix(C * vec3(.42, .34, .40), C, smoothstep(.36, .50, mm)); C = mix(C, mix(C * 1.9 + .07, vec3(1., .97, .86), smoothstep(.22, .5, dot(C, vec3(.3, .59, .11)))), smoothstep(.80, .86, mm) * .85); lit = mix(lit, 1., .35);',
  cabelo: 'float zz = abs(fract(vUvT.x * 3. + .25) - .5) * .16; float wy = vNW.y; float ba = smoothstep(.085, .055, abs(wy - .50 - zz)); C = mix(C, C * 1.25 + vec3(.16, .13, .12), ba * .62 * lit * smoothstep(.0, .25, N.z)); C *= mix(.90, 1.03, smoothstep(.15, .7, vUvT.y));',
  cristal: 'float cr = pow(1. - abs(N.z), 1.6); C = mix(C, C * 2.0 + .22, cr); C += smoothstep(.9, .95, dot(N, normalize(vec3(-.3, .6, .7)))) * .8; lit = 1.;',
};
export function anime(tipo = 'pano', o = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, map: o.map || null, side: o.dupla ? 2 : 0, alphaTest: o.alfa || 0 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uSomb: LUZ.sombra, uLuz: LUZ.luz, uCeu: LUZ.ceu, uFil: LUZ.filete, uT: LUZ.tempo, uVen: LUZ.vento, uNevC: LUZ.nevoa, uNev: LUZ.nev });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vUvT; varying vec3 vNW; uniform float uT, uVen;\n' + (o.vTopo || '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvUvT = uv;\n' + (o.vMeio || '')).replace('#include <fog_vertex>', '#include <fog_vertex>\nvNW = normalize(mat3(modelMatrix) * objectNormal);\n' + (o.vFim || ''));
    if (o.dupla) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vUvT; varying vec3 vNW; uniform vec3 uSomb, uLuz, uCeu; uniform float uFil, uT; uniform vec3 uNevC; uniform vec2 uNev;\n' + (o.fTopo || '')).replace('#include <opaque_fragment>', `
      { vec3 C = diffuseColor.rgb; vec3 N = normalize(normal), E = normalize(vViewPosition); float k0 = dot(reflectedLight.directDiffuse, vec3(1.)) / (dot(C, vec3(1.)) + 1e-5); float lit = smoothstep(${(o.a ?? .10).toFixed(3)}, ${(o.b ?? .20).toFixed(3)}, k0); vec3 sb = uSomb; float fil = uFil;
      ${o.frag ?? FRAG[tipo]}
      float fr = 1. - max(dot(N, E), 0.); float rim = smoothstep(.62, .78, fr) * smoothstep(-.1, .5, N.y * .5 + N.x * .45 + .1);
      vec3 sm = C * sb * mix(vec3(1.), uCeu, .35 * (N.y * .5 + .5));
      vec3 R = mix(sm, C * uLuz, lit); R *= mix(1., 1.05, smoothstep(.55, .95, k0)); R += rim * fil * (C * .7 + .10) * mix(.45, 1., lit); float dN = length(vViewPosition); R = mix(R, uNevC, (1. - exp(-max(0., dN - uNev.x) / uNev.y)) * .94); outgoingLight = R; }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => tipo + JSON.stringify([o.vMeio, o.vFim, o.frag, o.a, o.b, !!o.dupla, o.fTopo, o.vTopo]); return m;
}
export function contorno(tinta = '#5a3a44', esp = 1) {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }); m.userData.contorno = 1;
  m.onBeforeCompile = (s) => {
    s.uniforms.uTr = LUZ.traco; s.uniforms.uTi = { value: cor(tinta) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 nSuave; attribute float grosso; uniform float uTr;').replace('#include <skinnormal_vertex>', '').replace('#include <begin_vertex>', `#include <begin_vertex>\nvec3 nO = nSuave;
      #ifdef USE_SKINNING
        mat4 sM = bindMatrixInverse * (skinWeight.x * boneMatX + skinWeight.y * boneMatY + skinWeight.z * boneMatZ + skinWeight.w * boneMatW) * bindMatrix; nO = (sM * vec4(nSuave, 0.)).xyz;
      #endif`).replace('#include <project_vertex>', `vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.); vec3 nV = normalize((modelViewMatrix * vec4(nO, 0.)).xyz); float ds = -mvPosition.z / projectionMatrix[1][1]; mvPosition.xyz += nV * uTr * grosso * ${esp.toFixed(2)} * clamp(ds * .0011, .0007, .02); gl_Position = projectionMatrix * mvPosition;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uTi;').replace('#include <opaque_fragment>', 'outgoingLight = mix(diffuseColor.rgb, vec3(.5), .3) * uTi * .55;\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'ct' + esp; return m;
}
// ------------------------------------------------------------------ junta peças em SkinnedMesh por material
export class Corpo {
  constructor(ossos) { this.ossos = ossos; this.B = {}; }
  // w: nome de osso ou fn(p, u, v)->[[osso, peso]...]; c: cor ou fn(p,u,v)->Color
  poe(g, mat, c, w, o = {}) { if (g.fora) { this.poe(g.fora, mat, c, w, o); this.poe(g.dentro, o.matD || mat, o.corD || c, w, o); this.poe(g.borda, o.matB === 'metal' ? 'bordaM' : 'bordaC', o.corB || (o.matB ? c : (typeof c === 'string' && c !== '#ffffff' ? c : cor('#e8dcd0'))), w, o); return this; } const b = this.B[mat] ||= { p: [], n: [], uv: [], c: [], si: [], sw: [], i: [], ns: [], gr: [] }, k = b.p.length, cc = c?.isColor ? c : typeof c === 'function' ? null : cor(c || '#ffffff');
    const ns = soldadas(g.p, g.n); g.p.forEach((p, i) => { const [u, v] = g.uv[i]; b.p.push(p); b.n.push(g.n[i]); b.ns.push(ns[i]); b.gr.push(o.traco ?? 1); b.uv.push(o.uv ? o.uv(p, u, v) : [u, v]); b.c.push(cc || c(p, u, v)); let W = typeof w === 'string' ? [[w, 1]] : w(p, u, v); W = W.filter(x => x[1] > 1e-4).sort((a, b) => b[1] - a[1]).slice(0, 4); const s = W.reduce((a, x) => a + x[1], 0) || 1; b.si.push([0, 1, 2, 3].map(j => { const o2 = W[j] ? this.ossos.idx[W[j][0]] : 0; if (o2 === undefined) throw Error('osso ' + W[j][0]); return o2; })); b.sw.push([0, 1, 2, 3].map(j => W[j] ? W[j][1] / s : 0)); });
    g.i.forEach(i => b.i.push(i + k)); return this; }
  monta(mats, grupo, esq) { this.malhas = {}; for (const k in this.B) { const b = this.B[k], g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n), fl = (L) => { const r = new Float32Array(L.length * 3); L.forEach((v, i) => { r[i * 3] = v.x; r[i * 3 + 1] = v.y; r[i * 3 + 2] = v.z; }); return r; };
      g.setAttribute('position', f(fl(b.p), 3)); g.setAttribute('normal', f(fl(b.n), 3)); g.setAttribute('nSuave', f(fl(b.ns), 3)); g.setAttribute('grosso', f(b.gr, 1)); g.setAttribute('uv', f(b.uv.flat(), 2)); g.setAttribute('color', f(b.c.flatMap(c => [c.r, c.g, c.b]), 3)); if (esq) { g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(b.si.flat(), 4)); g.setAttribute('skinWeight', f(b.sw.flat(), 4)); } g.setIndex(b.i);
      const M = mats[k]; if (!M) throw Error('material ' + k); const faz = (mt) => { const m = esq ? new THREE.SkinnedMesh(g, mt) : new THREE.Mesh(g, mt); if (esq) m.bind(esq, new THREE.Matrix4()); m.frustumCulled = false; grupo.add(m); return m; };
      const m = faz(M.m); m.castShadow = M.sombra !== false; m.receiveShadow = M.recebe !== false; m.name = k; this.malhas[k] = m; if (M.ct !== null) { const c = faz(M.ct || CT); c.name = 'ct_' + k; c.userData.ct = 1; } } return this; }
}
export const CT = contorno();
export function tela(l, a, f) { const c = document.createElement('canvas'); c.width = l; c.height = a; const g = c.getContext('2d'); f(g, l, a); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; return t; }
