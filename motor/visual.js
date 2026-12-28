// visual.js: pós-processamento "estilo RTX" feito só em código.
//  1) desfoco por profundidade (fundo levemente borrado, foco no alvo da câmera)
//  2) bloom forte só no que é bem claro (fogo, raio, lanternas, sol)
//  3) correção de cor de cinema: contraste, saturação, sombras frias e luzes quentes, vinheta e grão fino
// Ajuste por projeto em projeto.json: "visual": { "desfoco": 1, "bloom": 0.9, "contraste": 1.08, "saturacao": 1.12, "vinheta": 0.35 }
import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const DOF = {
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, perto: { value: 0.1 }, longe: { value: 6000 }, foco: { value: 12 },
    faixa: { value: 10 }, maxRaio: { value: 7 }, frente: { value: -0.35 }, res: { value: new THREE.Vector2(1080, 1920) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform sampler2D tDepth; uniform float perto, longe, foco, faixa, maxRaio, frente; uniform vec2 res; varying vec2 vUv;
    float dist(vec2 uv){ float z = texture2D(tDepth, uv).x * 2.0 - 1.0; return 2.0 * perto * longe / (longe + perto - z * (longe - perto)); }
    float coc(float d){ float k = (d - foco) / faixa; return clamp(k, frente, 1.0); }   // fundo desfoca mais que a frente
    void main(){
      float c = coc(dist(vUv)); float r = abs(c) * maxRaio;
      vec4 base = texture2D(tDiffuse, vUv);
      if (r < 0.6) { gl_FragColor = base; return; }
      vec3 soma = base.rgb; float peso = 1.0;
      for (int i = 0; i < AMOSTRAS; i++) {                       // disco de Vogel (bokeh redondo)
        float fi = float(i); float rr = sqrt((fi + 0.5) / float(AMOSTRAS)) * r; float a = fi * 2.39996;
        vec2 o = vec2(cos(a), sin(a)) * rr / res;
        float cs = abs(coc(dist(vUv + o))) * maxRaio;      // não deixa o fundo borrado "vazar" por cima do que está em foco
        float w = smoothstep(rr - 1.0, rr + 1.0, cs + 0.5);
        vec3 s = texture2D(tDiffuse, vUv + o).rgb; w *= 1.0 + dot(s, vec3(0.3)) * 0.6;   // pontos claros viram bolinhas de bokeh
        soma += s * w; peso += w;
      }
      gl_FragColor = vec4(soma / peso, base.a);
    }`,
};

const GRADE = {
  uniforms: { tDiffuse: { value: null }, contraste: { value: 1.08 }, saturacao: { value: 1.12 }, vinheta: { value: 0.35 },
    lift: { value: new THREE.Vector3(0, 0, 0) }, ganho: { value: new THREE.Vector3(1, 1, 1) }, gama: { value: 1 }, sombra: { value: new THREE.Color('#1c2a44') }, luz: { value: new THREE.Color('#ffd8a8') }, tom: { value: 0.12 }, grao: { value: 0.025 }, T: { value: 0 }, res: { value: new THREE.Vector2(1080, 1920) } },
  vertexShader: DOF.vertexShader,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float contraste, saturacao, vinheta, tom, grao, T; uniform vec3 sombra, luz, lift, ganho; uniform float gama; uniform vec2 res; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + T * 7.0) * 43758.5453); }
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(l), c, saturacao);                                       // saturação
      c = (c - 0.5) * contraste + 0.5;                                      // contraste
      c = mix(c, c * mix(sombra * 2.2, luz * 1.15, smoothstep(0.05, 0.75, l)), tom);   // sombras frias, luzes quentes
      c = pow(max(c * ganho + lift * (1.0 - c), 0.0), vec3(1.0 / gama));      // lift, ganho e gama (cena.userData.cor)
      vec2 q = vUv - 0.5; q.x *= res.x / res.y;
      c *= 1.0 - vinheta * smoothstep(0.35, 0.95, length(q) * 1.25);       // vinheta
      c += (hash(vUv * res) - 0.5) * grao;                                  // grão fino de filme
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
    }`,
};

export function montaVisual(comp, gl, cam, largura, altura, P) {
  const v = Object.assign({ desfoco: 0.25, bloom: 0.22, limiarBloom: 1.35, exposicao: 0.85, contraste: 1.07, saturacao: 1.18, vinheta: 0.1, tom: 0.03, grao: 0.0 }, P.visual || {});
  for (const rt of [comp.renderTarget1, comp.renderTarget2]) { rt.depthTexture = new THREE.DepthTexture(largura, altura); rt.depthTexture.type = THREE.UnsignedIntType; }
  const dof = new ShaderPass({ defines: { AMOSTRAS: v.amostras || 24 }, ...DOF }); dof.uniforms.res.value.set(largura, altura); dof.uniforms.maxRaio.value = 7 * v.desfoco * largura / 1080;
  const r0 = dof.render.bind(dof);
  const api = {};
  dof.render = (r, w, read, dt, m) => { dof.uniforms.tDepth.value = api.prof || read.depthTexture; r0(r, w, read, dt, m); };
  const grade = new ShaderPass(GRADE); grade.uniforms.res.value.set(largura, altura);
  for (const k of ['contraste', 'saturacao', 'vinheta', 'tom', 'grao']) grade.uniforms[k].value = v[k];
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  return Object.assign(api, {
    dof, grade, v,
    // a cada quadro: foco na distância do alvo; faixa nítida cresce com a distância (plano aberto quase sem desfoco)
    quadro(T, pos, alvo, bloom, luz, foco, forca) { const DF = forca ?? v.desfoco;   // forca: "desfoco" devolvido pelo plano
      const d = foco ?? pos.distanceTo(alvo);   // foco: rack focus (CAM.foco)
      const perto = Math.min(2, Math.max(0.1, pos.y * 0.04, d * 0.015));   // near maior em plano aberto/drone: mais precisão de profundidade, sem telhado piscando
      if (Math.abs(cam.near - perto) > 1e-3) { cam.near = perto; cam.updateProjectionMatrix(); }
      dof.uniforms.foco.value = d; dof.uniforms.faixa.value = foco ? Math.max(2.5, d * 0.35) : Math.max(6, d * 1.1);
      dof.uniforms.frente.value = foco ? -1 : -0.35; dof.uniforms.maxRaio.value = 7 * (foco ? Math.max(1.6, DF) : DF) * largura / 1080;   // mudança de foco pede desfoque de verdade
      dof.uniforms.perto.value = cam.near; dof.uniforms.longe.value = cam.far;   // sem isto a distância do foco sai errada
      dof.enabled = DF > 0;
      gl.toneMappingExposure *= v.exposicao;   // o ACES clareia mais que o tonemapping antigo
      grade.uniforms.T.value = T;
      bloom.strength = v.bloom; bloom.radius = 0.55; bloom.threshold = v.limiarBloom ?? 1.35;
      const noite = /noite|breu|penumbra|roxo|fogo/.test(luz);
      grade.uniforms.tom.value = v.tom * (noite ? 1.6 : 1);
    },
  });
}
