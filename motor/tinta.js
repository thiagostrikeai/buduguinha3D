// tinta.js: visual "desenho a tinta" (contorno preto + sombra em 2 tons + pincelada), liga com "tinta": {...} no projeto.json
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
// ---------- sombra em 2 tons ----------
const N = 64, d = new Uint8Array(N * 4);
for (let i = 0; i < N; i++) { const x = i / (N - 1) * 2 - 1; const k = Math.max(0, Math.min(1, (x - 0.12) / 0.05)); d.set([k * 255, k * 255, k * 255, 255], i * 4); }
const RAMPA = new THREE.DataTexture(d, N, 1); RAMPA.minFilter = RAMPA.magFilter = THREE.LinearFilter; RAMPA.needsUpdate = true;
const RUIDO = `
  float h31(vec3 p){ p = fract(p * 0.3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
    return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
  float pincel(vec3 p){ return n3(p) * .5 + n3(p * vec3(2.3, 5.1, 2.3)) * .3 + n3(p * vec3(9.0, 4.0, 9.0)) * .2; }`;
export function pincelada(m, esc = 1, forca = 0.25, relevo = 0) {   // relevo: a mesma textura procedural empurra a normal (bump)
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPin;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvPin = position * ${esc.toFixed(3)};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPin;' + RUIDO)
      .replace('#include <map_fragment>', `#include <map_fragment>\nfloat pinB = 0.; { float b = ${relevo ? 'mix(pincel(vPin), .5 + (pincel(vPin * .16) - .5) * .7, smoothstep(45., 130., vViewPosition.z))' : 'pincel(vPin)'}; pinB = b; diffuseColor.rgb *= 1.0 + (b - 0.5) * ${(forca * 2).toFixed(3)}; }`);
    if (relevo) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1); vec2 dh = vec2(dFdx(pinB), dFdy(pinB)) * ${relevo.toFixed(3)} * (1. - smoothstep(20., 120., vViewPosition.z)); normal = normalize(abs(dt) * normal - sign(dt) * (dh.x * r1 + dh.y * r2)); }`);
  };
  m.customProgramCacheKey = () => 'pin' + esc + '_' + forca + '_' + relevo; return m;
}
// ---------- material plástico: "material": {...} no projeto.json troca o visual de desenho por boneco de plástico (fosco, acetinado ou bem brilhante) ----------
//  aspereza (0 espelho, 1 fosco) · verniz (0 a 1) · verniz2 (aspereza do verniz) · reflexo (quanto a cena reflete nela mesma)
const MP = () => globalThis.MATERIAL_PLASTICO;
const fisico = (o, folha = false) => { const p = MP(); return new THREE.MeshPhysicalMaterial({ roughness: folha ? Math.max(0.55, p.aspereza) : p.aspereza, clearcoat: folha ? 0 : p.verniz, clearcoatRoughness: p.verniz2 ?? 0.1, specularIntensity: p.especular ?? 1, ior: 1.52, ...o }); };
// vira pedra: a cor vai ficando cinza de baixo para cima até a altura da linha (uniform em metros do mundo)
function viraPedra(q, linha) { q.onBeforeCompile = (s) => { s.uniforms.uLinha = linha; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vAlt; varying vec3 vPe;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAlt = (modelMatrix * vec4(position, 1.)).y; vPe = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLinha; varying float vAlt; varying vec3 vPe; float pdr = 0.;' + RUIDO).replace('#include <color_fragment>', `#include <color_fragment>\n{ float n = n3(vPe * 3.); pdr = smoothstep(uLinha + .12, uLinha - .12, vAlt + (n - .5) * .5); float l = dot(diffuseColor.rgb, vec3(.3, .59, .11)); vec3 g = vec3(.50, .54, .60) * (.62 + .75 * pow(l, .6)) * (.8 + .4 * pincel(vPe * 2.5)); diffuseColor.rgb = mix(diffuseColor.rgb, g, pdr); float b = pdr * (1. - pdr) * 4.; diffuseColor.rgb += vec3(.35, .75, 1.) * b * .8; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .85, pdr);').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat *= 1. - pdr;'); }; q.customProgramCacheKey = () => 'pedra'; }
const feitos = new WeakMap();
function toon(m) {
  if (feitos.has(m)) return feitos.get(m);
  if (MP()) { const q = fisico({ color: m.color, map: m.map, vertexColors: m.vertexColors, transparent: m.transparent, opacity: m.opacity, side: m.side, emissive: m.emissive, emissiveMap: m.emissiveMap, emissiveIntensity: m.emissiveIntensity, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, depthWrite: m.depthWrite, fog: m.fog, alphaTest: m.alphaTest }, m.alphaTest > 0); if (m.metalness > 0.5) { q.metalness = 1; q.roughness = 0.2; } if (m.userData.fosco) { q.roughness = 0.88; q.clearcoat = 0; q.specularIntensity = 0.4; } if (m.userData.pedra) viraPedra(q, m.userData.pedra); feitos.set(m, q); feitos.set(q, q); return q; }
  const t = new THREE.MeshToonMaterial({ color: m.color, map: m.map, vertexColors: m.vertexColors, transparent: m.transparent, opacity: m.opacity, side: m.side, gradientMap: RAMPA,
    emissive: m.emissive, emissiveMap: m.emissiveMap, emissiveIntensity: m.emissiveIntensity, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, depthWrite: m.depthWrite, fog: m.fog, alphaTest: m.alphaTest });
  if (!m.transparent) pincelada(t, m.userData.pincel ?? 1.2, m.userData.forca ?? 0.12);
  feitos.set(m, t); feitos.set(t, t); return t;
}
export const novoToon = (cor, o = {}) => { const { pincel = 1, forca = 0.25, relevo = 0, ...r } = o; if (MP()) { const q = fisico({ color: cor, ...r }, r.alphaTest > 0); feitos.set(q, q); return q; } const m = new THREE.MeshToonMaterial({ color: cor, gradientMap: RAMPA, ...r }); pincelada(m, pincel, forca, relevo); feitos.set(m, m); return m; };
function converte(cena) { cena.traverseVisible(o => { if (o.isMesh && o.material && (o.material.isMeshStandardMaterial || o.material.isMeshLambertMaterial || (MP() && o.material.isMeshToonMaterial))) { if (o.material.transparent) o.layers.set(1); o.material = toon(o.material); } }); }

// ---------- contorno: passe de normais + profundidade (grama e céu ficam na camada 1, sem linha) ----------
export class PasseTinta extends Pass {
  constructor(cena, cam, L, A, o = {}) {
    super(); this.cena = cena; this.cam = cam; cam.layers.enable(1);
    this.rt = new THREE.WebGLRenderTarget(L, A, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.rt.depthTexture = new THREE.DepthTexture(L, A); this.rt.depthTexture.type = THREE.UnsignedIntType;
    this.mn = new THREE.MeshNormalMaterial();
    this.mat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: VS,
      uniforms: { tCor: { value: null }, tN: { value: this.rt.texture }, tD: { value: this.rt.depthTexture }, tDC: { value: null }, perto: { value: .1 }, longe: { value: 6000 }, res: { value: new THREE.Vector2(L, A) }, g: { value: (o.espessura ?? 3.2) * A / 1080 }, cor: { value: new THREE.Color(o.cor || '#120a14') }, some: { value: o.some ?? 260 } },
      fragmentShader: `uniform sampler2D tCor,tN,tD,tDC; uniform float perto,longe,g,some; uniform vec2 res; uniform vec3 cor; varying vec2 vUv;
        float L(sampler2D t, vec2 u){ float z = texture2D(t,u).x*2.-1.; return 2.*perto*longe/(longe+perto-z*(longe-perto)); }
        void main(){ vec4 c = texture2D(tCor,vUv); float d0 = L(tD,vUv); float dm = d0; float e = 0.;
          vec3 n0 = texture2D(tN,vUv).xyz*2.-1.;
          float w = g * mix(1., .5, smoothstep(12., 140., d0)) * .5;
          for(int i=0;i<4;i++){ float a = float(i)*.7854; vec2 o = vec2(cos(a),sin(a))*w/res;
            float a1 = L(tD,vUv+o), a2 = L(tD,vUv-o); float m = min(d0,min(a1,a2)); dm = min(dm,m);
            e = max(e, smoothstep(.035,.07, abs(a1+a2-2.*d0)/m));
            vec3 n1 = texture2D(tN,vUv+o).xyz*2.-1., n2 = texture2D(tN,vUv-o).xyz*2.-1.;
            if (m < some) e = max(e, .85*smoothstep(.55,.95, length(n1-n2))); }
          float df = L(tDC,vUv); if (df < dm*.985) e = 0.;             // coberto pela grama
          e *= 1. - .75*smoothstep(some*.25, some, dm); if (dm > some*4.) e = 0.;
          gl_FragColor = vec4(mix(c.rgb, cor, e), c.a); }` });
    this.fs = new FullScreenQuad(this.mat);
    const mp = MP(); if (mp) {   // no plástico não tem linha: o passe vira reflexo da cena nela mesma (raio na profundidade)
      this.mat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: VS, uniforms: { tCor: { value: null }, tN: { value: this.rt.texture }, tD: { value: this.rt.depthTexture }, tDC: { value: null }, perto: { value: .1 }, longe: { value: 6000 }, Pi: { value: cam.projectionMatrixInverse }, Pr: { value: cam.projectionMatrix }, forca: { value: mp.reflexo ?? 0 }, borra: { value: mp.borra ?? 0 }, chao: { value: mp.reflexoChao ?? 1 }, Vw: { value: cam.matrixWorldInverse } },
        fragmentShader: `uniform sampler2D tCor,tN,tD,tDC; uniform mat4 Pi, Pr, Vw; uniform float forca, borra, chao; varying vec2 vUv;
          float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
          vec3 VP(vec2 u, float z){ vec4 p = Pi * vec4(vec3(u, z) * 2. - 1., 1.); return p.xyz / p.w; }
          void main(){ vec4 c = texture2D(tCor, vUv); gl_FragColor = c; float z = texture2D(tD, vUv).x, zc = texture2D(tDC, vUv).x; if (forca <= 0. || z > .99999) return; vec3 P = VP(vUv, z), A = VP(vUv, zc); if (A.z > P.z + .03 - P.z * .002) return;   // folha na frente
            vec3 N = normalize(texture2D(tN, vUv).xyz * 2. - 1.), I = normalize(P), R0 = reflect(I, N); float F = .045 + .955 * pow(1. - clamp(dot(-I, N), 0., 1.), 5.); float cima = smoothstep(.75, .97, dot(N, normalize((Vw * vec4(0., 1., 0., 0.)).xyz))), perto1 = 1. - smoothstep(38., 75., -P.z), k0 = min(F * forca, .42) * mix(.22, chao, cima) * perto1; if (k0 < .004) return;   // fosco ou longe: o reflexo não apareceria
            vec3 soma = vec3(0.); float peso = 0.; P += N * (.03 - P.z * .001);
            for (int s = 0; s < 4; s++) { float g = ign(gl_FragCoord.xy + float(s) * 17.3), g2 = ign(gl_FragCoord.yx + float(s) * 31.7 + 5.); vec3 R = normalize(R0 + borra * (vec3(g, g2, fract(g * 7. + g2)) - .5)); if (R.z > .6) continue; float t0 = 0.;
              for (int i = 1; i <= 46; i++) { float t = (float(i) - .5 * g) / 46.; t = t * t * 95. + .06; vec4 q = Pr * vec4(P + R * t, 1.); vec2 u = q.xy / q.w * .5 + .5; if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1. || q.w < .1) break;
                float dz = VP(u, min(texture2D(tD, u).x, texture2D(tDC, u).x)).z - (P + R * t).z; if (dz > 0.) { if (dz < (t - t0) * 1.2 + .25) { float a = t0, b = t; for (int k = 0; k < 5; k++) { float m = (a + b) * .5; vec4 w = Pr * vec4(P + R * m, 1.); vec2 v = w.xy / w.w * .5 + .5; if (VP(v, min(texture2D(tD, v).x, texture2D(tDC, v).x)).z > (P + R * m).z) { b = m; u = v; } else a = m; }
                    vec2 e = smoothstep(vec2(0.), vec2(.07), u) * smoothstep(vec2(0.), vec2(.07), 1. - u); float w = e.x * e.y; soma += min(texture2D(tCor, u).rgb, vec3(2.)) * w; peso += w; } break; } t0 = t; } }
            float k = k0 * peso * .25; gl_FragColor = vec4(peso > 0. ? mix(c.rgb, soma / peso, k) : c.rgb, c.a); }` }); this.fs = new FullScreenQuad(this.mat); }
  }
  render(r, w, read) {
    const c = this.cam, u = this.mat.uniforms; u.perto.value = c.near; u.longe.value = c.far; u.tCor.value = read.texture; u.tDC.value = read.depthTexture;
    const mask = c.layers.mask; c.layers.set(0); this.cena.overrideMaterial = this.mn; const sh = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    r.setRenderTarget(this.rt); r.setClearColor(0x8080ff, 1); r.clear(); r.render(this.cena, c);
    this.cena.overrideMaterial = null; c.layers.mask = mask; r.shadowMap.autoUpdate = sh; r.setClearColor(0, 1);
    r.setRenderTarget(w); this.fs.render(r);
  }
  antes() { converte(this.cena); }
}
