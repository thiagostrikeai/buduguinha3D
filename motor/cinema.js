// cinema.js: lente e cor de filme. Liga com "cinema": {...} no projeto.json; dentro do plano use C.cinema({...}).
//   C.cinema({ sol: [direção V, força] })            raios de sol saindo de trás dos prédios (precisa de "tinta" + "pro")
//   C.cinema({ onda: [ponto V, raio, força] })       o ar dobra em volta do impacto (raio em studs)
//   C.cinema({ tinta: [ponto V, força 0..1] })      quadro de impacto: preto, contorno branco e riscos saindo do ponto; o que brilha em cor continua colorido
//   C.cinema({ corre: [ponto V, força 0..1] })       borrão radial de velocidade, com foco no ponto
// cor no projeto.json: "cinema": { "sombra": "#1d3550", "luz": "#ffcf95", "forca": 0.55, "curva": 0.35, "halo": 0.25 }
import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
export function montaCinema(L, A, o = {}) {
  const asp = L / A, lente = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tD: { value: null }, asp: { value: asp }, sol: { value: new THREE.Vector3() }, corS: { value: new THREE.Color(o.corRaio || '#ffb469') }, onda: { value: new THREE.Vector4() }, corre: { value: new THREE.Vector3() } }, vertexShader: VS,
    fragmentShader: `uniform sampler2D tDiffuse, tD; uniform float asp; uniform vec3 sol, corS, corre; uniform vec4 onda; varying vec2 vUv;
      float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
      void main(){ float g = ign(gl_FragCoord.xy); vec2 u = vUv;
        if (onda.w > 0.) { vec2 q = (u - onda.xy) * vec2(asp, 1.); float r = length(q), k = (r - onda.z) / (onda.z * .22 + .012); u -= normalize(q + 1e-5) / vec2(asp, 1.) * exp(-k * k) * onda.w * .05; }
        vec3 c;
        if (corre.z > 0.) { vec2 d = corre.xy - u; float f = corre.z * smoothstep(.12, .75, length(d * vec2(asp, 1.) * 1.6)); c = vec3(0.); for (int i = 0; i < 12; i++) c += texture2D(tDiffuse, u + d * f * .16 * (float(i) + g) / 12.).rgb; c /= 12.; }
        else if (onda.w > 0.) { vec2 e = (u - onda.xy) * onda.w * .010; c = vec3(texture2D(tDiffuse, u + e).r, texture2D(tDiffuse, u).g, texture2D(tDiffuse, u - e).b); }
        else c = texture2D(tDiffuse, u).rgb;
        if (sol.z > 0.) { vec2 d = sol.xy - vUv; float s = 0.; for (int i = 0; i < 22; i++) { float t = (float(i) + g) / 22.; vec2 q = vUv + d * t; vec2 e = (q - sol.xy) * vec2(asp, 1.); s += step(.99995, texture2D(tD, clamp(q, .001, .999)).x) * smoothstep(.55, .0, length(e)) * (1. - t * .35); }
          s /= 22.; c += corS * s * s * sol.z * (1.1 - .5 * min(1., length(d * vec2(asp, 1.)))); }
        gl_FragColor = vec4(c, 1.); }` });
  const h = (c) => new THREE.Vector3(...new THREE.Color(c).convertLinearToSRGB().toArray());
  const cor = new ShaderPass({ uniforms: { tDiffuse: { value: null }, px: { value: new THREE.Vector2(1 / L, 1 / A) }, sombra: { value: h(o.sombra || '#1d3550') }, luz: { value: h(o.luz || '#ffcf95') }, forca: { value: o.forca ?? 0.55 }, curva: { value: o.curva ?? 0.35 }, halo: { value: o.halo ?? 0.25 }, grao: { value: o.grao ?? 0.02 }, T: { value: 0 }, nq: { value: new THREE.Vector3() }, asp: { value: asp } }, vertexShader: VS,
    fragmentShader: `uniform vec3 nq; uniform float asp; float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); } uniform sampler2D tDiffuse; uniform vec2 px; uniform vec3 sombra, luz; uniform float forca, curva, halo, grao, T; varying vec2 vUv;
      void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; vec3 b = vec3(0.); for (int i = 0; i < 8; i++) { float a = float(i) * .7854; b += max(vec3(0.), texture2D(tDiffuse, vUv + vec2(cos(a), sin(a)) * px * 9.).rgb - .78); } c += b / 8. * vec3(1., .42, .18) * halo * 2.;   // halo avermelhado de película em volta do que brilha
        float l = dot(c, vec3(.2126, .7152, .0722)); vec3 s = mix(vec3(l), sombra * (.35 + l * 1.6), .8), q = c * (luz * 1.12);
        c = mix(c, mix(mix(c, s, .55), q, smoothstep(.12, .62, l)), forca);                          // sombra puxa para o frio, luz para o quente
        c = clamp(c, 0., 1.); c = mix(c, c * c * (3. - 2. * c), curva);                              // curva em S
        c = c * .985 + .012; c += (fract(sin(dot(vUv + T, vec2(12.9898, 78.233))) * 43758.5453) - .5) * grao;
        if (nq.z > 0.) { vec2 e = px * 2.2; vec3 k = vec3(.3, .59, .11); float a = dot(texture2D(tDiffuse, vUv + e * vec2(-1., -1.)).rgb, k), b2 = dot(texture2D(tDiffuse, vUv + e * vec2(1., -1.)).rgb, k), d = dot(texture2D(tDiffuse, vUv + e * vec2(-1., 1.)).rgb, k), f = dot(texture2D(tDiffuse, vUv + e).rgb, k);
          float bo = smoothstep(.07, .20, length(vec2(b2 + f - a - d, d + f - a - b2)));
          vec2 q = (vUv - nq.xy) * vec2(asp, 1.); float an = atan(q.y, q.x) * 26., i = floor(an), w = abs(fract(an) - .5) * 2., raio = length(q), ini = .30 + h1(i + floor(T * 97.)) * .34, ri = step(.45, h1(i * 1.7 + 3.)) * smoothstep(ini, ini + .02, raio) * step(w, min(.95, (raio - ini) * 3.2));
          vec3 o = texture2D(tDiffuse, vUv).rgb; float mx = max(o.r, max(o.g, o.b)), sa = (mx - min(o.r, min(o.g, o.b))) / max(mx, .01), viva = smoothstep(.55, .8, sa) * smoothstep(.55, .85, mx) * smoothstep(.16, .06, raio); vec3 t = mix(vec3(max(bo, ri)), o * 1.15, viva); c = mix(c, t, nq.z); }
        gl_FragColor = vec4(clamp(c, 0., 1.), 1.); }` });
  const v = new THREE.Vector3(), tela = (p, cam) => { v.copy(p).project(cam); return [v.x * .5 + .5, v.y * .5 + .5, v.z < 1]; };
  return { lente, cor, quadro(T, cam, prof, s = {}) { const U = lente.uniforms; cam.updateMatrixWorld(); U.tD.value = prof; cor.uniforms.T.value = (T * 7.3) % 1; U.sol.value.z = U.onda.value.w = U.corre.value.z = 0; cor.uniforms.nq.value.z = 0; if (s.tinta) { const [x, y] = tela(s.tinta[0], cam); cor.uniforms.nq.value.set(x, y, s.tinta[1]); }
    if (s.sol) { const d = s.sol[0]; const f = cam.getWorldDirection(new THREE.Vector3()).dot(d); if (f > .15) { const [x, y] = tela(cam.position.clone().addScaledVector(d, 500), cam); U.sol.value.set(x, y, s.sol[1] * Math.min(1, (f - .15) * 3)); } }
    if (s.onda && s.onda[2] > 0) { const [x, y, ok] = tela(s.onda[0], cam), dist = cam.position.distanceTo(s.onda[0]); if (ok) U.onda.value.set(x, y, s.onda[1] * cam.projectionMatrix.elements[5] / dist * .5, s.onda[2]); }
    if (s.corre && s.corre[1] > 0) { const [x, y] = tela(s.corre[0], cam); U.corre.value.set(x, y, s.corre[1]); } } };
}
