// gibi.js: visual de quadrinho pintado. Liga com "gibi": {...} no projeto.json (precisa de "tinta"). Estudo em references/gibi.md
//   fundo pintado (Kuwahara) + cor separada (rosa/ciano) no lugar do desfoque, pontos de impressão, hachura na sombra, traço de tinta que muda a cada pose
//   C.gibi({ quem: [H, A] })                       bonecos (ganham traço forte, recorte e filete de cor). OBRIGATÓRIO em todo plano
//   C.gibi({ pop: 'verde', estrela: [V, raio] })   quadro chapado de impressão (paletas em PAL); estrela atrás do boneco
//   C.gibi({ troca: 0..1 })                        quanto o boneco também entra na paleta do pop (1 = inteiro)
//   C.gibi({ ceuReal: true | distância })          o céu da cena aparece (abrindo, azul, espaço) em vez do céu pintado; 0 = o quadro inteiro na cor de verdade
//   "gibi": { "limpo": 0..1.5 }                     clareia pele e amarelo do boneco em cena de luz quente
//   C.gibi({ real: 0..1 | [fundo, boneco] })       volta para a imagem do vídeo normal, só com pintura leve: troca de foco (1, com "desfoco" no plano) e destruição ([1, 0])
//   C.gibi({ risco: [V, força] })                  velocidade: a tinta do fundo estica saindo do ponto
//   C.gibi({ estala: [V, raio, força] })           bolhas pretas de energia em volta do ponto, atrás do boneco
//   DOIS MODOS: calma (padrão de todo plano sem ação) = boneco liso, sem contorno, fundo lavado e pintado; ação = traço, pontos e hachura.
//     pop, risco ou estala já passam o plano para ação sozinhos. C.gibi({ calma: 0..1 }) força. Cores do modo calmo em "gibi": { "nevoa": [escuro, meio, claro] }
//   MISTURAR com outro visual: "gibi": { "mescla": true } e, só nos quadros do golpe, C.gibi({ liga: 1, quem: [...], pop, estrela }). Fora disso o vídeo sai igual ao normal
// pose em 12 por segundo, câmera em 24: const Tq = emDois(T)
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
export const emDois = (T, n = 2, fps = 24) => Math.floor(T * fps / n + 1e-3) * n / fps;
// [escuro, meio, claro, céu, estrela, luz do boneco, sombra do boneco]
export const PAL = {
  verde: ['#1a0a24', '#c8385e', '#86e03a', '#c4e85a', '#fff200', '#ffffff', '#123a8c'],
  mostarda: ['#20140a', '#7a5a10', '#d9a514', '#e8c23a', '#ff5a2a', '#ffd9a0', '#5a18a0'],
  laranja: ['#2a1038', '#0f8f7c', '#ff7a2a', '#ff9d4a', '#ffe23a', '#ffc14a', '#7a1ac8'],
  noite: ['#070618', '#6a1a8c', '#1f5ad0', '#22c4e0', '#ff2a8a', '#7af0f0', '#2a1a9c'],
  rosa: ['#1c0630', '#5a1ac0', '#ff2f86', '#ff86b4', '#20e0e8', '#fff0c8', '#4a10b0'],
};
const raizDe = (H) => H.nos?.b?.raiz ?? H.grupo ?? H;   // herói e turma, ator antigo ou um objeto three.js qualquer
const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const RU = `float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }`;
const srgb = (c) => { const k = new THREE.Color(c).convertLinearToSRGB(); return new THREE.Vector3(k.r, k.g, k.b); };
export class PasseGibi extends Pass {
  constructor(cena, cam, TINTA, L, A, o = {}) {
    super(); Object.assign(this, { cena, cam, TINTA, mescla: !!o.mescla, padrao: o.calma ?? (o.mescla ? 0 : 1), fps: o.fps || 24 }); const UI = Math.min(L, A) / 1080, res = new THREE.Vector2(L, A);
    const rt = (l, a, f, t) => new THREE.WebGLRenderTarget(l, a, { minFilter: f, magFilter: f, type: t }); this.rtM = rt(L, A, THREE.NearestFilter, THREE.HalfFloatType); this.rtK = rt(Math.round(L / 2), Math.round(A / 2), THREE.LinearFilter, THREE.UnsignedByteType);
    this.mM = new THREE.ShaderMaterial({ side: 2, vertexShader: 'varying float z; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); z = -p.z; gl_Position = projectionMatrix * p; }', fragmentShader: 'varying float z; void main(){ gl_FragColor = vec4(1., z, 0., 1.); }' });
    this.kuw = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: VS, uniforms: { t: { value: null }, px: { value: new THREE.Vector2(2 / L, 2 / A) }, e: { value: Math.max(1, 1.25 * UI * (o.pincel ?? 1)) } }, fragmentShader: `uniform sampler2D t; uniform vec2 px; uniform float e; varying vec2 vUv;
      void main(){ vec3 best = vec3(0.); float bv = 9e9; for (int q = 0; q < 4; q++) { vec2 s = vec2(q < 2 ? 1. : -1., q == 0 || q == 2 ? 1. : -1.); vec3 m = vec3(0.), m2 = vec3(0.); for (int i = 0; i < 5; i++) for (int j = 0; j < 5; j++) { vec3 c = texture2D(t, vUv + vec2(float(i), float(j)) * s * px * e).rgb; m += c; m2 += c * c; } m /= 25.; vec3 v = abs(m2 / 25. - m * m); float k = v.r + v.g + v.b; if (k < bv) { bv = k; best = m; } } gl_FragColor = vec4(best, 1.); }` });
    const v3 = () => ({ value: new THREE.Vector3() }), u = { tC: { value: null }, tK: { value: this.rtK.texture }, tM: { value: this.rtM.texture }, tN: { value: TINTA.rt.texture }, tD: { value: TINTA.rt.depthTexture }, res: { value: res }, ui: { value: UI }, near: { value: .1 }, far: { value: 6000 }, inv: { value: new THREE.Matrix4() }, foco: { value: 12 }, sem: { value: 0 }, anc: { value: new THREE.Vector2(.5, .5) },
      ca: { value: 0 }, lim: { value: o.limpo ?? 0 }, cr: { value: 1e9 }, rf: { value: 0 }, rb: { value: 0 }, nvA: { value: srgb((o.nevoa || [])[0] || '#7d5c84') }, nvB: { value: srgb((o.nevoa || [])[1] || '#cf9c98') }, nvC: { value: srgb((o.nevoa || [])[2] || '#f3d3b4') }, pop: { value: 0 }, tr: { value: 0 }, est: v3(), ris: v3(), kir: { value: new THREE.Vector4() }, frio: { value: srgb(o.sombra || '#4a2f9e') }, meio: { value: srgb(o.meio || '#e0708e') }, luz: { value: srgb(o.luz || '#ffe9c4') }, longe: { value: srgb(o.longe || '#a79be6') }, ceuA: { value: srgb(o.ceuAlto || '#8fd0cc') }, ceuB: { value: srgb(o.ceu || '#ffe2b0') }, ceuC: { value: srgb(o.ceuBaixo || '#ff9f94') }, filA: { value: srgb(o.fileteA || '#ff4fb0') }, filB: { value: srgb(o.fileteB || '#35e6ff') } };
    for (let i = 0; i < 7; i++) u['p' + i] = v3(); this.fs = new FullScreenQuad(null);
    this.mat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: VS, uniforms: u, fragmentShader: `uniform sampler2D tC, tK, tM, tN, tD; uniform vec2 res, anc; uniform float ui, near, far, foco, sem, pop, tr, ca, lim, cr, rf, rb; uniform vec3 nvA, nvB, nvC; uniform mat4 inv; uniform vec3 est, ris, frio, meio, luz, longe, ceuA, ceuB, ceuC, filA, filB, p0, p1, p2, p3, p4, p5, p6; uniform vec4 kir; varying vec2 vUv; ${RU}
      float lum(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
      float Z(vec2 u){ float z = texture2D(tD, clamp(u, .001, .999)).x * 2. - 1.; return 2. * near * far / (far + near - z * (far - near)); }
      float M(vec2 u){ vec2 m = texture2D(tM, u).xy; return m.x > .5 && m.y < Z(u) * 1.03 + .15 ? 1. : 0.; }
      float M4(vec2 u){ vec2 e = .5 / res; return (M(u + e) + M(u - e) + M(u + vec2(e.x, -e.y)) + M(u - vec2(e.x, -e.y))) * .25; }
      // pontos de impressão: grade girada, k = 0..1 (tamanho do ponto), devolve 0..1
      float pontos(vec2 q, float cel, float ang, float k){ float c = cos(ang), s = sin(ang); q = mat2(c, -s, s, c) * q / cel; vec2 f = fract(q) - .5; float r = sqrt(clamp(k, 0., 1.)) * .62; return smoothstep(.75 / cel, -.75 / cel, length(f) - r) * step(.03, k); }
      float linhas(vec2 q, float cel, float ang, float k){ float y = (q.x * sin(ang) + q.y * cos(ang)) / cel; y += (n(q * .02 / ui + sem) - .5) * .5; float f = abs(fract(y) - .5); return smoothstep(.75 / cel, -.75 / cel, f - k * .5) * step(.03, k); }
      float traco(vec2 u, float w, float lim){ float d0 = Z(u), e = 0.; vec3 n0 = texture2D(tN, u).xyz * 2. - 1.; for (int i = 0; i < 4; i++) { float a = float(i) * .7854; vec2 o = vec2(cos(a), sin(a)) * w / res; float a1 = Z(u + o), a2 = Z(u - o), m = min(d0, min(a1, a2)); e = max(e, smoothstep(.04, .09, abs(a1 + a2 - 2. * d0) / m)); vec3 n1 = texture2D(tN, u + o).xyz * 2. - 1., n2 = texture2D(tN, u - o).xyz * 2. - 1.; e = max(e, smoothstep(lim, lim + .35, length(n1 - n2))); } return e; }
      // limpo (0..1): devolve a cor de verdade do boneco em cena de luz quente (pele clara, amarelo amarelo)
      vec3 li(vec3 c){ return pow(max(c, 0.), mix(vec3(1.), vec3(.80, .66, .74), lim)) * mix(vec3(1.), vec3(.98, 1.02, 1.), lim); }
      vec3 real(vec3 c, float p){ float l = lum(c); c = mix(vec3(l), c, 1.32); return c * (.94 + .20 * floor(p * 5.) / 4.); }
      vec3 K(vec2 u){ return texture2D(tK, clamp(u, .001, .999)).rgb; }
      void main(){
        vec2 px = 1. / res, P = vUv * res, A = P - anc * res; float asp = res.x / res.y, z = Z(vUv), ceu = step(900., z), m = M4(vUv);
        vec2 tre = (vec2(n(P * .012 / ui + sem * 3.1), n(P * .012 / ui + sem * 5.7 + 40.)) - .5) * 5. * ui;          // a mão do desenhista: o traço treme de uma pose para a outra
        vec3 bruto = texture2D(tC, vUv).rgb; vec2 uF = vUv;
        // ---- velocidade: a tinta estica em riscos de tamanho sorteado
        float riscoCor = 0.; vec3 rc = vec3(0.); if (ris.z > 0.) { vec2 d = (vUv - ris.xy) * vec2(asp, 1.); float r = length(d), an = atan(d.y, d.x), c1 = floor(an * 34.), h1 = h(vec2(c1, sem)), c2 = floor(an * 75.), h2 = h(vec2(c2, sem + 9.)); float f = ris.z * smoothstep(.13, .5, r); uF = ris.xy + (vUv - ris.xy) * (1. - f * (.12 + .42 * h1 * h1 + .12 * h2)); 
          float w = abs(fract(an * 34.) - .5) * 2., ini = .20 + .35 * h(vec2(c1, sem + 3.)); riscoCor = step(.80, h(vec2(c1, sem + 5.))) * smoothstep(ini, ini + .01, r) * step(w, min(.8, (r - ini) * 5.)) * ris.z; float g = h(vec2(c1, sem + 7.)); rc = g < .3 ? vec3(1., .95, .2) : g < .5 ? filA : g < .75 ? filB : vec3(1.); }
        if (ris.z > 0. && M(uF) > .5) uF = vUv;   // o risco não puxa a cor do boneco
        // ---- fundo: pintura com as cores fora de registro (quanto mais longe do foco, mais separa)
        float df = clamp(abs(z - foco) / foco, 0., 1.6) * (1. - ceu * .6); vec2 of = vec2(3.2, 1.2) * ui * df * px; vec3 f = vec3(K(uF + of).r, K(uF).g, K(uF - of).b); float l = lum(f);
        vec3 rampa = l < .34 ? mix(frio * .42, frio, l / .34) : l < .62 ? mix(frio, meio, (l - .34) / .28) : mix(meio, luz, (l - .62) / .38); vec3 g = mix(f, rampa, .52); g = mix(vec3(lum(g)), g, 1.18);
        g = mix(g, mix(longe, longe * 1.12 + .08, l) * (.72 + .5 * l), smoothstep(34., 150., z) * .78);
        float pinc = n(vec2(P.x * .006 + P.y * .002, P.y * .034) / ui) * .6 + n(vec2(P.x * .02, P.y * .09) / ui + 7.) * .4; g *= 1. + (floor(pinc * 5.) / 4. - .5) * .16;
        if (ceu > .5) { vec4 q = inv * vec4(vUv * 2. - 1., 1., 1.); vec3 d = normalize(q.xyz); float y = d.y, x = d.x / (abs(d.z) + .35), t = n(vec2(x * 3.5 + y * 3., (y - x * .3) * 26.)) * .62 + n(vec2(x * 11., (y - x * .3) * 80.)) * .38; vec3 c = mix(ceuC, ceuB, smoothstep(.0, .30, y)); c = mix(c, ceuA, smoothstep(.50, .56, t) * smoothstep(.08, .35, y) * .85); c = mix(c, vec3(.78, .66, .92), smoothstep(.60, .64, n(vec2(x * 4. + 9., (y - x * .3) * 33. + 5.))) * .7); g = c + (f - .55) * .10; }
        if (z > cr) g = real(f, pinc);   // céu de verdade (abrindo, com sol, espaço): só vira pincelada
        // pontos: na luz do fundo aparecem claros; na sombra, hachura
        float zona = smoothstep(.42, .60, n(P * .0035 / ui + 3.)); float pt = pontos(P, 11. * ui, .5, (.30 + .35 * (1. - l)) * zona); g = mix(g, ceu > .5 ? g * vec3(1.0, .90, .93) : mix(g * 1.22 + .03, g * .74, step(.5, l)), pt * .55);
        g = mix(g, frio * .32, linhas(P, 9. * ui, -.6, .34 * smoothstep(.26, .10, l)) * .55 * (1. - ceu));
        float bt = traco(uF + tre * px * 1.2, 1.5 * ui, .55) * (1. - ceu) * smoothstep(.34, .52, n(P * .008 / ui + sem * .13)) * smoothstep(150., 40., z); g = mix(g, frio * .28, bt * .72);
        // ---- boneco: volume em degraus, ponto na meia-sombra, hachura na sombra, filete de cor nas bordas
        vec3 b = li(mix(bruto, K(vUv), .35)); float lb = lum(b); float mo = m;
        vec3 bq = b * (lb < .001 ? 1. : mix(1., (floor(lb * 5.5 + .5 + (n(P * .02 / ui) - .5) * .18) / 5.5 + .04) / lb, .55)); vec3 c = mix(vec3(lum(bq)), bq, 1.30); c = mix(c, c * (frio * 1.5 + .25), smoothstep(.50, .12, lb) * .60); c += frio * .10 * smoothstep(.3, .0, lb);
        c = mix(c, c * (frio * .9 + .32), pontos(A, 8.5 * ui, .4, .62 * smoothstep(.58, .34, lb) * smoothstep(.12, .26, lb)) * .55); c = mix(c, c * .35 + frio * .9 * .5, linhas(A, 7.5 * ui, .75, .32 * smoothstep(.22, .10, lb)) * .75);
        float wf = 7. * ui * (.4 + 1.1 * n(A * .02 / ui + sem)); float fA = 1. - M(vUv + vec2(-wf, wf * .45) * px), fB = 1. - M(vUv + vec2(wf, wf * .45) * px); c = mix(c, filB, fB * .80 * step(.36, n(A * .013 / ui + 4.))); c = mix(c, filA, fA * .72 * step(.40, n(A * .013 / ui + 24.)));
        // ---- MODO CALMO: fundo lavado de valor claro, dupla exposição de cor e pincelada em pé; boneco liso
        if (ca > 0.) {
          float per = smoothstep(.80, .45, z / foco), ra = (2.5 + 40. * per) * ui, dx = (5. + 9. * clamp((z - foco) / foco, 0., 1.)) * ui * (1. - per);   // per = quem está na frente da câmera, fora de foco
          vec2 pv = vec2(0., (n(vec2(P.x * .018, P.y * .004) / ui) - .5) * 9. * ui) * (1. - per); vec3 a = vec3(0.); float w = 0.;
          for (int i = 0; i < 14; i++) { float r = sqrt((float(i) + .5) / 14.) * ra, t = float(i) * 2.4; vec2 q = vUv + (vec2(cos(t), sin(t)) * r + pv) * px; float k = M(q) > .5 ? .04 : 1.; a += k * vec3(K(q + vec2(dx, 0.) * px).r, K(q).g, K(q - vec2(dx, 0.) * px).b); w += k; } a /= w;
          float la = lum(a), lf = smoothstep(.02, .72, la); vec3 nv = lf < .5 ? mix(nvA, nvB, lf * 2.) : mix(nvB, nvC, lf * 2. - 1.); float lg = smoothstep(foco * 1.15, foco * 3.2, z);
          vec3 a2 = K(vUv + vec2(30., -6.) * ui * px * (1. - per)); if (M(vUv + vec2(30., -6.) * ui * px) > .5) a2 = a; vec3 fc = mix(a, nv, mix(.52, .80, lg)); fc = mix(fc, mix(nvB, nvC, .35), .34 * lg); fc = mix(fc, mix(nvB, nvC, .30 + .45 * la), .72 * smoothstep(55., 230., z));   // camadas: quanto mais longe, mais clara e mais lisa
          fc = mix(fc, mix(nvA, nvB, .15 + la * .7), .55 * per); fc += (a - vec3(la)) * mix(.26, .16, max(lg, per)); fc += (a2 - a) * vec3(.10, .04, -.06) * 1.6 * (1. - per);
          float fan = K(vUv + vec2(22., 5.) * ui * px).r - K(vUv + vec2(-20., -4.) * ui * px).r; fc += vec3(.10, .035, -.09) * clamp(fan, -1., 1.) * (1. - per) * .9;          // a segunda impressão, fora do lugar
          float risca = n(vec2(P.x * .055, P.y * .004) / ui + 3.) - .5; fc *= 1. + risca * .11 * (1. - per);
          if (ceu > .5) { vec4 q = inv * vec4(vUv * 2. - 1., 1., 1.); vec3 d = normalize(q.xyz); float x = d.x / (abs(d.z) + .35), t = n(vec2(x * 4., (d.y - x * .12) * 30.)); fc = mix(mix(nvB, nvC, .55), mix(nvA, vec3(.72, .74, .74), .72), smoothstep(.02, .75, d.y)); fc = mix(fc, nvC * 1.02, smoothstep(.58, .74, t) * .30); }
          fc += .035 * pontos(P, 6.5 * ui, .5, .30) * smoothstep(.45, .75, lum(fc)); if (z > cr) fc = real(f, pinc); g = mix(g, fc, ca);
          // boneco: cor cheia, sombra puxada para o vinho/azul, pontinho só na luz, risquinho quase invisível na sombra
          vec3 l0 = li(mix(bruto, K(vUv), .18)); float lc = lum(l0); vec3 cc = mix(vec3(lc), l0, 1.06); cc = mix(cc, cc * mix(nvA * 1.35, vec3(1.), .30), smoothstep(.55, .08, lc) * .62); cc = mix(cc, cc * vec3(1.04, .97, .93), smoothstep(.35, .8, lc)); cc = pow(max(cc, 0.), vec3(1.22, 1.30, 1.18)) * vec3(.93, .87, .92) + nvA * .045; cc = mix(vec3(lum(cc)), cc, .84);
          cc = mix(cc, cc * 1.10 + .035, pontos(A, 6. * ui, .5, .34 * smoothstep(.46, .74, lc)) * .55); cc *= 1. - .10 * linhas(A, 5. * ui, .9, .30 * smoothstep(.40, .20, lc) * smoothstep(.04, .12, lc));
          float wl = 9. * ui, bA = 1. - (M(vUv + vec2(wl, wl * .5) * px) + M(vUv + vec2(wl * .6, wl * .3) * px)) * .5; cc += (nvC * .20 + cc * .30) * bA * (.6 + .4 * n(A * .01 / ui));       // filete da luz do céu, macio
          c = mix(c, cc, ca); }
        // ---- quadro chapado (pop): paleta de impressão, hachura preta, estrela atrás do boneco
        if (pop > 0.) { float lk = lum(K(vUv)); vec3 q; if (ceu > .5) { q = mix(p3, p2, step(.55, n(vec2(P.x * .003, P.y * .02) / ui))); q = mix(q, p0, pontos(P, 17. * ui, .5, .14 + .34 * vUv.y)); }
          else { q = lk > .42 ? p2 : lk > .20 ? p1 : p0; if (lk > .42) q = mix(q, p0, pontos(P, 13. * ui, .5, .36 * (1. - smoothstep(.42, .75, lk)))); else if (lk > .20) q = mix(q, p0, linhas(P, 12. * ui, .06, .42)); else q = mix(q, p1, linhas(P, 12. * ui, .06, .16)); q = mix(q, p0, traco(vUv + tre * px, 2. * ui, .5)); q = mix(q, vec3(K(vUv + vec2(4., 0.) * ui * px).r > .5 ? 1. : 0., .8, .9), .0); }
          if (est.z > 0.) { vec2 d = (vUv - est.xy) * vec2(asp, 1.); float r = length(d) / est.z, a = (atan(d.y, d.x) / 6.2832 + .5) * 9., i = floor(a), lado = fract(a) < .5 ? -1. : 1.; float a1 = ((i + .5 + (h(vec2(i, 8.)) - .5) * .35) / 9. - .5) * 6.2832, a2 = ((i + .5 + lado * .5) / 9. - .5) * 6.2832; vec2 p1a = vec2(cos(a1), sin(a1)) * (.80 + .85 * h(vec2(i, 3.))), p2a = vec2(cos(a2), sin(a2)) * .46, dr = normalize(d + 1e-5), e2 = p2a - p1a; float bo = abs((p1a.x * p2a.y - p1a.y * p2a.x) / (dr.x * e2.y - dr.y * e2.x + 1e-5)); float dentro = smoothstep(.004, .0, r - bo), b1 = smoothstep(.004, .0, r - bo * 1.07 - .03); q = mix(q, p0, b1); q = mix(q, mix(p4, p4 * vec3(1., .86, .55), pontos(P, 13. * ui, .5, .5 * smoothstep(.5, 1.2, r))), dentro); }
          g = mix(g, q, pop);
          vec3 s = b / max(max(b.r, max(b.g, b.b)), .02); s = clamp((s - .5) * 1.5 + .5, 0., 1.); vec3 pc = lb > .50 ? mix(s, p5, .35) * 1.05 : lb > .24 ? s * mix(p6, vec3(1.), .42) : p6 * .55; pc = mix(pc, pc * .55, pontos(A, 9. * ui, .4, .40 * smoothstep(.60, .30, lb))); c = mix(c, pc, tr * pop); }
        // ---- bolhas de energia
        if (kir.w > 0.) { vec2 d = (vUv - kir.xy) * vec2(asp, 1.); float r = length(d) / kir.z; for (int k = 0; k < 3; k++) { float ce = kir.z * (.26 - .07 * float(k)); vec2 q = d / ce + float(k) * 7.3, i = floor(q), o = vec2(h(i + sem + float(k)), h(i + 31. + sem)); float an = atan(d.y, d.x), borda = .62 + .30 * n(vec2(an * 2.2 + 9., sem * 1.7)); float ra = (.05 + .32 * h(i + 11. + sem)) * smoothstep(borda + .10, borda - .12, r) * kir.w, e = length(fract(q) - .5 - (o - .5) * .22) - ra; if (ra > .06) { g = mix(g, k == 1 ? filA : vec3(1., .85, .2), smoothstep(.065, .045, e)); g = mix(g, vec3(.07, .02, .14), smoothstep(.015, -.015, e)); } } }
        g = mix(g, rc, riscoCor * .85);
        // ---- contorno solto rosa/ciano em volta do boneco e traço de tinta
        float so = (5. + 4. * n(vec2(sem, 2.))) * ui; float s1 = M(vUv + vec2(so, -so * .3) * px + tre * px), s2 = M(vUv + vec2(-so, so * .3) * px + tre * px); float sol = .78 * (1. - .5 * pop) * (1. - ca); g = mix(g, filA, s1 * (1. - s2) * sol); g = mix(g, filB, s2 * (1. - s1) * sol);
        vec3 o = mix(g, c, mo);
        float wt = (1.2 + 2.6 * n(A * .010 / ui + sem * .37)) * ui; vec2 ut = vUv + tre * px * .35; float bo = 0.; for (int i = 0; i < 8; i++) { float a = float(i) * .7854; bo += M(ut + vec2(cos(a), sin(a)) * wt * px); } bo = smoothstep(.0, .35, bo / 8.) * smoothstep(1., .65, bo / 8.);
        float den = traco(ut, 1.4 * ui, .80) * mo * smoothstep(.25, .45, n(A * .012 / ui + sem * .29)); vec3 nk = mix(vec3(.05, .015, .12), p0 * .6, pop); nk = mix(nk, o * vec3(.40, .28, .36), ca); o = mix(o, nk, max(bo * mix(.95, .30, ca) * mix(1., mo, ca), den * mix(.80, .50, ca)));
        // ---- REAL: a imagem do vídeo normal (desfoque de lente, cor e nitidez) com pintura leve por cima; rf = fundo, rb = boneco
        float rr = mix(rf, rb, mo) * (1. - pop); if (rr > 0.) { vec3 e = mix(bruto, K(vUv), .42); float le = lum(e); e = mix(vec3(le), e, 1.02); e = pow(max(e, 0.), mix(vec3(.95, .86, .90), vec3(.93, .76, .76), smoothstep(.10, .45, bruto.r - bruto.b) * smoothstep(.0, .3, bruto.r - bruto.g))); e *= .97 + .06 * floor(pinc * 5.) / 4.; e = mix(e, e * 1.10 + .02, pontos(P, 6.5 * ui, .5, .30 * smoothstep(.45, .78, le)) * .45); o = mix(o, e, rr); }
        gl_FragColor = vec4(clamp(o, 0., 1.), 1.); }` });
    this.v = new THREE.Vector3(); this.m4 = new THREE.Matrix4();
  }
  quadro(T, s = {}) { this.s = s; this.enabled = !this.mescla || !!s.liga; if (!this.enabled) return; const U = this.mat.uniforms, c = this.cam, tela = (p) => { this.v.copy(p).project(c); return [this.v.x * .5 + .5, this.v.y * .5 + .5]; }, esc = (p, r) => r * c.projectionMatrix.elements[5] / c.position.distanceTo(p) * .5; c.updateMatrixWorld();
    U.near.value = c.near; U.far.value = c.far; this.m4.copy(c.matrixWorld).setPosition(0, 0, 0); U.inv.value.copy(this.m4).multiply(c.projectionMatrixInverse); U.sem.value = Math.floor(T * this.fps / 2 + 1e-3) % 97; U.pop.value = s.pop ? 1 : 0; U.ca.value = s.pop ? 0 : s.calma ?? (s.risco || s.estala ? 0 : this.padrao); U.tr.value = s.troca ?? 1; { const k = s.real ?? 0, [a, b] = Array.isArray(k) ? k : [k, k]; U.rf.value = a; U.rb.value = b; } U.cr.value = s.ceuReal === true ? 900 : s.ceuReal ?? 1e9; if (s.pop) PAL[s.pop].forEach((k, i) => U['p' + i].value.copy(srgb(k)));
    U.est.value.set(0, 0, 0); U.ris.value.set(0, 0, 0); U.kir.value.set(0, 0, 0, 0); if (s.estrela) U.est.value.set(...tela(s.estrela[0]), esc(...s.estrela)); if (s.risco) U.ris.value.set(...tela(s.risco[0]), s.risco[1]); if (s.estala) U.kir.value.set(...tela(s.estala[0]), esc(s.estala[0], s.estala[1]), s.estala[2]);
    const q = (s.quem || []).map(H => H.nos?.b?.torso ?? raizDe(H)).filter(Boolean); if (q[0]) { q[0].getWorldPosition(this.v); U.foco.value = this.v.distanceTo(c.position); this.v.project(c); U.anc.value.set(this.v.x * .5 + .5, this.v.y * .5 + .5); } }
  render(r, w, read) {
    const c = this.cam, mask = c.layers.mask, L = [], au = r.shadowMap.autoUpdate, f = this.cena.fog; r.shadowMap.autoUpdate = false;
    for (const H of this.s.quem || []) raizDe(H).traverse(o => { if (o.isMesh && !(o.material?.transparent && o.material.blending === THREE.AdditiveBlending)) { o.layers.enable(5); L.push(o); } });
    c.layers.set(5); this.cena.overrideMaterial = this.mM; const a0 = r.getClearAlpha(); r.setRenderTarget(this.rtM); r.setClearColor(0, 0); r.clear(); if (L.length) r.render(this.cena, c); this.cena.overrideMaterial = null; c.layers.mask = mask; r.setClearColor(0, a0); L.forEach(o => o.layers.disable(5));
    this.kuw.uniforms.t.value = read.texture; this.fs.material = this.kuw; r.setRenderTarget(this.rtK); this.fs.render(r);
    this.mat.uniforms.tC.value = read.texture; this.fs.material = this.mat; r.setRenderTarget(this.renderToScreen ? null : w); this.fs.render(r); r.shadowMap.autoUpdate = au; }
}
