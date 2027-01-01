// pro.js: luz avançada, liga com "pro": {...} no projeto.json
//  PCSS (sombra que amolece com a distância) · GTAO (oclusão nos cantos) · luz volumétrica (raios no ar) · reflexo plano (água)
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
const VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const IGN = `float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }`;

// ---------- PCSS: troca o filtro de sombra do three por busca de bloqueador + penumbra variável ----------
export function ligaPCSS(o = {}) {
  const k = 'shadowmap_pars_fragment'; let s = THREE.ShaderChunk[k]; if (s.includes('pcss(')) return;
  s = s.replace('float getShadow(', `${IGN}
  float pcss(sampler2D m, vec2 tam, vec3 c){
    float g = ign(gl_FragCoord.xy) * 6.2831853, tx = 1. / tam.x, soma = 0., n = 0.;
    for (int i = 0; i < 9; i++) { float a = float(i) * 2.39996 + g, r = sqrt((float(i) + .5) / 9.) * ${(o.busca ?? 26).toFixed(1)} * tx; float z = unpackRGBAToDepth(texture2D(m, c.xy + vec2(cos(a), sin(a)) * r)); if (z < c.z - .0002) { soma += z; n++; } }
    if (n < .5) return 1.;
    float pen = clamp((c.z - soma / n) * ${(o.luz ?? 1500).toFixed(1)}, 1.2, ${(o.max ?? 22).toFixed(1)}), v = 0.;      // distância até quem faz a sombra = tamanho da penumbra
    for (int i = 0; i < ${o.amostras ?? 20}; i++) { float a = float(i) * 2.39996 + g, r = sqrt((float(i) + .5) / ${(o.amostras ?? 20).toFixed(1)}) * pen; vec2 u = c.xy * tam - .5 + vec2(cos(a), sin(a)) * r; v += step(c.z - pen * .000016, unpackRGBAToDepth(texture2D(m, (floor(u + .5) + .5) * tx))); }
    return v / ${(o.amostras ?? 20).toFixed(1)}; }
  float getShadow(`).replace('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )', '#elif defined( SHADOWMAP_TYPE_PCF_SOFT )\n shadow = pcss(shadowMap, shadowMapSize, shadowCoord.xyz);\n#elif defined( SOMBRA_ANTIGA )');
  THREE.ShaderChunk[k] = s;
}

// ---------- GTAO + luz volumétrica num passe só (usa a profundidade e as normais do contorno) ----------
export class PassePro extends Pass {
  constructor(cam, sol, tinta, L, A, o = {}) {
    super(); this.cam = cam; this.sol = sol; this.tinta = tinta; this.o = o; const hf = { type: THREE.HalfFloatType, depthBuffer: false }, m = 2, q = 4;
    this.a1 = new THREE.WebGLRenderTarget(L / m | 0, A / m | 0, { ...hf, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.a2 = new THREE.WebGLRenderTarget(L / m | 0, A / m | 0, hf);
    this.v1 = new THREE.WebGLRenderTarget(L / q | 0, A / q | 0, hf); this.v2 = this.v1.clone();
    const U = this.U = { tD: { value: tinta.rt.depthTexture }, tN: { value: tinta.rt.texture }, Pi: { value: cam.projectionMatrixInverse }, Pr: { value: cam.projectionMatrix }, Cw: { value: cam.matrixWorld }, tS: { value: null }, mS: { value: sol.shadow.matrix }, res: { value: new THREE.Vector2(L, A) },
      raio: { value: o.raioAO ?? 2.6 }, forcaAO: { value: o.ao ?? 1 }, uTAO: { value: new THREE.Vector3(...(o.tomAO || [.36, .24, .5])) }, vol: { value: o.volume ?? 1 }, corV: { value: new THREE.Color(o.corVolume || '#ffcf9a') }, sd: { value: new THREE.Vector3() }, lua: { value: new THREE.Vector4(0, 0, 0, 0) }, corL: { value: new THREE.Color(o.corLua || '#ffe2b8') }, asp: { value: L / A }, noite: { value: 0 }, rim: { value: 0 }, tDG: { value: null }, uPr: { value: 1 }, corR: { value: new THREE.Color() }, lR: { value: new THREE.Vector3() }, dR: { value: 10 }, tCor: { value: null }, tDC: { value: null }, tA: { value: this.a2.texture }, tV: { value: this.v2.texture } };
    const BASE = `varying vec2 vUv; uniform sampler2D tD, tN, tS, tDC; uniform mat4 Pi, Pr, Cw, mS; uniform vec2 res; uniform float raio, forcaAO, vol, asp, noite; uniform vec3 corV, corL, sd; uniform vec4 lua; ${IGN}
      vec3 VP(vec2 u){ vec4 p = Pi * vec4(vec3(u, texture2D(tD, u).x) * 2. - 1., 1.); return p.xyz / p.w; }`;
    const S = (f) => new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: f, depthTest: false, depthWrite: false }));
    this.fAO = S(BASE + `
#define HP 1.5707963
      uniform sampler2D tDG; void main(){ float z = texture2D(tD, vUv).x, gr = step(texture2D(tDG, vUv).x, z - .00003); if (z > .99999) { gl_FragColor = vec4(1., 1e4, gr, 1.); return; }
        vec3 P = VP(vUv), N = normalize(texture2D(tN, vUv).xyz * 2. - 1.), W = normalize(-P); P += N * .02 * max(1., -P.z * .02);
        float R = raio * clamp(-P.z / 26., .55, 6.), px = R * Pr[1][1] / -P.z * .5; if (px < .002) { gl_FragColor = vec4(1., -P.z, gr, 1.); return; } px = min(px, .16);
        float g = ign(gl_FragCoord.xy), g2 = ign(gl_FragCoord.yx + 37.), soma = 0.;
        for (int s = 0; s < 2; s++) { float f = (float(s) + g) * HP; vec2 o = vec2(cos(f), sin(f)); vec3 D = vec3(o, 0.), O = D - dot(D, W) * W, X = normalize(cross(D, W)), pN = N - X * dot(N, X); float ln = length(pN) + 1e-5, cN = clamp(dot(pN, W) / ln, 0., 1.), n = sign(dot(O, pN)) * acos(cN);
          float c0 = cos(n + HP), c1 = cos(n - HP), h0 = c0, h1 = c1;
          for (int i = 0; i < 4; i++) { float t = (float(i) + g2 * .8 + .2) / 4.; t *= t; vec2 d = o * vec2(1. / asp, 1.) * px * t; vec3 A = VP(vUv + d) - P, B = VP(vUv - d) - P; float la = length(A), lb = length(B); h0 = max(h0, mix(dot(A / la, W), c0, smoothstep(.35, 1., la / R))); h1 = max(h1, mix(dot(B / lb, W), c1, smoothstep(.35, 1., lb / R))); }
          float a0 = -acos(clamp(h1, -1., 1.)), a1 = acos(clamp(h0, -1., 1.)); a0 = n + clamp(a0 - n, -HP, HP); a1 = n + clamp(a1 - n, -HP, HP);
          soma += ln * ((cN + 2. * a0 * sin(n) - cos(2. * a0 - n)) + (cN + 2. * a1 * sin(n) - cos(2. * a1 - n))) * .25; }
        gl_FragColor = vec4(mix(clamp(soma * .5, 0., 1.), 1., smoothstep(70., 170., -P.z)), -P.z, gr, 1.); }`);
    const borra = (t, alvo) => `varying vec2 vUv; uniform sampler2D tCor; uniform vec2 res; void main(){ vec2 e = ${alvo}. / res; vec4 c = texture2D(tCor, vUv); vec3 s = vec3(0.); float w = 0.; for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) { vec4 a = texture2D(tCor, vUv + (vec2(x, y) + .5) * e); float k = ${t}; s += a.rgb * k; w += k; } gl_FragColor = vec4(w > .001 ? s / w : c.rgb, 1.); }`;
    this.bA = S(borra('exp(-abs(a.g - c.g) / (c.g * .03 + .05))', 2)); this.bV = S(borra('1.', 4));
    this.fV = S('#include <packing>\n' + BASE + `void main(){ vec3 P = VP(vUv); float d = length(P), D = min(d, 95.); vec3 o = Cw[3].xyz, r = mat3(Cw) * (P / d); float g = ign(gl_FragCoord.xy), soma = 0.;
        float fase = .55 + 1.6 * pow(max(0., dot(r, sd)), 5.) + .25 * pow(max(0., -dot(r, sd)), 2.);
        for (int i = 0; i < 18; i++) { float t = (float(i) + g) / 18.; t = t * t * D; vec3 p = o + r * t; vec4 c = mS * vec4(p, 1.); vec3 q = c.xyz / c.w; float luz = 1.; if (q.x > .01 && q.x < .99 && q.y > .01 && q.y < .99) luz = step(q.z - .0004, unpackRGBAToDepth(texture2D(tS, q.xy)));
          float h = exp(-max(0., p.y) * .075), nv = .65 + .35 * sin(p.x * .21 + p.z * .13 + sin(p.y * .3)); soma += luz * h * nv * 2. * sqrt((float(i) + g) / 18.) * D / 18.; }
        float raios = 0.; if (lua.w > 0.) { vec2 l = lua.xy - vUv; for (int i = 0; i < 26; i++) { float t = (float(i) + g) / 26.; vec2 u = vUv + l * t; vec2 e = (u - lua.xy) * vec2(asp, 1.); float dentro = smoothstep(lua.z * 1.25, lua.z * .7, length(e)); raios += dentro * step(.99999, texture2D(tD, clamp(u, 0., 1.)).x) * (u.x > 0. && u.x < 1. && u.y > 0. && u.y < 1. ? 1. : .6); } raios *= lua.w / 26. * exp(-length(l * vec2(asp, 1.)) * 1.5); }
        gl_FragColor = vec4(corV * soma * fase * .0052 * vol * (1. - noite * .6) + corL * raios * .85 * vol, 1.); }`);
    this.fim = S(`varying vec2 vUv; uniform sampler2D tCor, tA, tV, tD, tDC, tN; uniform float forcaAO, rim, dR, uPr, asp; uniform vec3 corR, lR, uTAO; uniform mat4 Pi, Cw; void main(){ vec4 c = texture2D(tCor, vUv); float a = texture2D(tA, vUv).r; float grama = step(texture2D(tDC, vUv).x, texture2D(tD, vUv).x - .00002); a = pow(a, 1.5 * forcaAO); a = mix(a, 1., grama * .45); float br = max(c.r, max(c.g, c.b)); a = mix(a, 1., smoothstep(1.05, 1.5, br));
        c.rgb *= mix(uTAO, vec3(1.), a); if (rim > 0. && texture2D(tA, vUv).b < .5) { float z = texture2D(tD, vUv).x; vec4 q = Pi * vec4(vec3(vUv, z) * 2. - 1., 1.); vec3 p = q.xyz / q.w, n = normalize(texture2D(tN, vUv).xyz * 2. - 1.);   // contraluz: recorta quem está em foco
          float up = (mat3(Cw) * n).y, k = smoothstep(.08, .3, dot(n, lR)) * (.3 + .7 * pow(1. - max(0., dot(n, normalize(-p))), 1.5)) * (1. - smoothstep(dR * 1.25 + 3., dR * 1.7 + 8., length(p))) * (1. - .9 * smoothstep(.75, .95, up)) * (.4 + .6 * a);
          float lg = clamp(.2 * uPr / -p.z * .5, .005, .0165); vec2 dl = normalize(lR.xy + vec2(0., .15)) * vec2(1. / asp, 1.); float fora = 0., tinta = 0.;   // filete de luz na silhueta, do lado de onde vem a contraluz
          for (int i = 1; i < 5; i++) { vec4 e = Pi * vec4(vec3(vUv + dl * (.002 + lg * float(i) / 4.), min(texture2D(tD, vUv + dl * (.002 + lg * float(i) / 4.)).x, .99999)) * 2. - 1., 1.); fora = max(fora, step(-p.z * .06 + .7, e.z / e.w * -1. + p.z) * (1.15 - .2 * float(i))); } vec4 e1 = Pi * vec4(vec3(vUv + dl * .0022, min(texture2D(tD, vUv + dl * .0022).x, .99999)) * 2. - 1., 1.); tinta = step(-p.z * .06 + .7, -e1.z / e1.w + p.z);
          k = max(k, .85 * fora * (1. - tinta) * (1. - smoothstep(dR * 1.25 + 3., dR * 1.7 + 8., length(p)))); c.rgb += (c.rgb * 1.7 + .085) * corR * k * rim; }
        c.rgb += texture2D(tV, vUv).rgb; if (!(c.r + c.g + c.b < 1e5)) c.rgb = vec3(3.); { float mx = max(c.r, max(c.g, c.b)); if (mx > 1.2) c.rgb *= (1.2 + 2.4 * (1. - exp(-(mx - 1.2) / 2.4))) / mx; } gl_FragColor = c; }`);   // brilho máximo: reflexo do sol na armadura não estoura nem apaga o quadro
  }
  render(r, w, read) {
    const U = this.U; U.sd.value.copy(this.sol.position).sub(this.sol.target.position).normalize(); U.tS.value = this.sol.shadow.map?.texture; U.tDC.value = read.depthTexture; U.tDG.value = this.tinta.mat.uniforms.tDC.value; U.uPr.value = this.cam.projectionMatrix.elements[5]; U.Pr.value = this.cam.projectionMatrix; U.Pi.value = this.cam.projectionMatrixInverse; U.Cw.value = this.cam.matrixWorld;
    const vai = (q, alvo, t) => { U.tCor.value = t; r.setRenderTarget(alvo); q.render(r); };
    vai(this.fAO, this.a1, null); vai(this.bA, this.a2, this.a1.texture); vai(this.fV, this.v1, null); vai(this.bV, this.v2, this.v1.texture); U.tA.value = this.a2.texture; vai(this.fim, this.renderToScreen ? null : w, read.texture);
  }
}

// ---------- reflexo plano: a cena vista de cabeça para baixo pelo espelho d'água ----------
export class Espelho {
  constructor(L, A, y) { this.y = y; this.rt = new THREE.WebGLRenderTarget(L / 2 | 0, A / 2 | 0, { type: THREE.HalfFloatType }); this.cam = new THREE.PerspectiveCamera(); this.cam.layers.set(0); this.cam.layers.enable(2); this.mat = new THREE.Matrix4(); this.fr = new THREE.Frustum(); }
  desenha(gl, cena, cam, aguas) {
    cam.updateMatrixWorld(); this.fr.setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); if (cam.position.y <= this.y || !aguas.some(a => a.visible && this.fr.intersectsObject(a))) return false;
    const c = this.cam, y = this.y, f = cam.getWorldDirection(new THREE.Vector3()), p = cam.position, up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
    c.position.set(p.x, 2 * y - p.y, p.z); c.up.set(up.x, -up.y, up.z);
    c.lookAt(p.x + f.x, 2 * y - p.y - f.y, p.z + f.z); c.updateMatrixWorld(); c.projectionMatrix.copy(cam.projectionMatrix);
    this.mat.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    // corte inclinado: nada debaixo da água entra no reflexo
    const pl = new THREE.Plane().setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, y + .02, 0)).applyMatrix4(c.matrixWorldInverse), v = new THREE.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), e = c.projectionMatrix.elements;
    const q = new THREE.Vector4((Math.sign(v.x) + e[8]) / e[0], (Math.sign(v.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); v.multiplyScalar(2 / v.dot(q)); e[2] = v.x; e[6] = v.y; e[10] = v.z + 1; e[14] = v.w;
    for (const a of aguas) a.visible = false; const ant = gl.getRenderTarget(); gl.setRenderTarget(this.rt); gl.clear(); gl.render(cena, c); gl.setRenderTarget(ant); for (const a of aguas) a.visible = true; return true;
  }
}
