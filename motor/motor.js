// motor.js: o "PortalCena" em three.js. Tudo é função do tempo: render(T) dá sempre a mesma imagem.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { json, montaPecas, criaCeu, LUZ, cor8, geoMalha, setRealista } from './mundo.js';
import { carregaAtores, criaAtor, POSES, mistura, anda, soma, ficha, recursos, materialExtra } from './ator.js';
import { Efeitos } from './fx.js';
import { montaVisual } from './visual.js';
import { PasseTinta } from './tinta.js';
import { ligaPCSS, PassePro, Espelho } from './pro.js';
import { montaCinema } from './cinema.js';
import { PasseGibi } from './gibi.js';
import { CAM, RITMO, congela, paradaImpacto, atrasado } from './camera.js';

const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const suave = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const sai = (u) => { u = clamp(u); return 1 - (1 - u) * (1 - u) * (1 - u); };
const entra = (u) => { u = clamp(u); return u * u * u; };
const passa = (u) => { u = clamp(u); const c = 1.70158 * 1.4; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const ruidoC = (x, s) => { const h = (n) => { const v = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; }; const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return h(i) + (h(i + 1) - h(i)) * k; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
const QUADRO = { // tamanho do plano (boneco de 5 studs): distância, lente, altura da mira no corpo
  aberto: [21, 58, 0.5], corpo: [12, 52, 0.55], medio: [9, 47, 0.74], quase: [7, 42, 0.86], close: [5, 30, 0.9], inserto: [4, 40, 0.5],
};
const POVO_ELENCO = ['Nina', 'Caio', 'Mae', 'Ivo', 'Lia', 'Duda', 'Rosa', 'Davi', 'Zeca', 'Beto', 'Bruno', 'Pai', 'Vizinho', 'Padeiro', 'Prefeito', 'Senhor'];

export async function iniciar({ assets = '../assets', projeto = '../projeto', largura = 1080, altura = 1920, saida, gravando = false }) {
  for (const [f, u] of [['Montserrat', 'vendor/fontes/montserrat-latin-900-normal.woff2'], ['Luckiest Guy', 'vendor/fontes/luckiest-guy-latin-400-normal.woff2']]) {
    const ff = new FontFace(f, `url(${u})`, { weight: f === 'Montserrat' ? '900' : '400' }); await ff.load(); document.fonts.add(ff);
  }
  const P = await json(projeto + '/projeto.json');
  let tempos = null; try { tempos = await json(projeto + '/tempos.json'); } catch (e) { console.warn('sem tempos.json: legenda e q() desligados'); }
  let BOCA = null; if (P.vida) { try { BOCA = await json(projeto + '/boca.json'); } catch (e) { console.log('sem boca.json: a boca mexe de forma genérica (rode scripts/boca.py)'); } }
  if (P.horizontal) [largura, altura] = [Math.round(altura), Math.round(largura)];   // "horizontal": true = 16:9
  if (P.pro) ligaPCSS(P.pro.pcss || {});
  setRealista(P.realista); await carregaAtores(assets);

  // ---------- renderizador ----------
  const gl = new THREE.WebGLRenderer({ antialias: !P.tinta, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  gl.setPixelRatio(1); gl.setSize(largura, altura, false);
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  gl.toneMapping = THREE.NeutralToneMapping; gl.outputColorSpace = THREE.SRGBColorSpace;
  const cena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(60, largura / altura, 0.1, 6000);
  const ceu = criaCeu(); cena.add(ceu);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1.4); cena.add(hemi);
  const sol = new THREE.DirectionalLight(0xffffff, 2.5); sol.castShadow = true; sol.shadow.mapSize.set(P.sombraMapa || 4096, P.sombraMapa || 4096);
  Object.assign(sol.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 800 }); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.04; sol.shadow.radius = 3;
  cena.add(sol); cena.add(sol.target);
  cena.fog = new THREE.Fog(0xcfe6ff, 220, 1400);
  const comp = new EffectComposer(gl); comp.setPixelRatio(1); comp.setSize(largura, altura);
  cena.userData.cam = cam;   // efeitos que olham para a câmera (fx.sol)
  comp.addPass(new RenderPass(cena, cam));
  const VIS = P.visual === false ? null : montaVisual(comp, gl, cam, largura, altura, P);   // estilo RTX (visual.js); "visual": false desliga
  const TINTA = P.tinta ? new PasseTinta(cena, cam, largura, altura, P.tinta) : null; if (TINTA) { comp.addPass(TINTA); gl.toneMapping = THREE.NeutralToneMapping; if (VIS) VIS.prof = TINTA.rt.depthTexture; }
  const PRO = P.pro && TINTA ? new PassePro(cam, sol, TINTA, largura, altura, P.pro) : null; if (PRO) comp.addPass(PRO);
  if (VIS) comp.addPass(VIS.dof);
  // "olhoPeixe": 0.3 no projeto.json = lente de olho de peixe (vídeos em primeira pessoa / POV)
  if (P.olhoPeixe) comp.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null }, k: { value: P.olhoPeixe }, asp: { value: largura / altura } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform float k, asp; varying vec2 vUv;
      void main(){ vec2 p = vUv * 2.0 - 1.0; vec2 q = vec2(p.x * asp, p.y); float r2 = dot(q, q);
        vec2 s = p * (1.0 + k * r2) / (1.0 + k * (asp * asp + 1.0)); gl_FragColor = texture2D(tDiffuse, s * 0.5 + 0.5); }` }));
  // olhoPeixe que muda no tempo: C.lente(k) dentro do plano (0 = sem lente)
  if (P.olhoPeixe) { const pass = comp.passes[comp.passes.length - 1]; window.__lente = (k) => { pass.uniforms.k.value = k; pass.enabled = k > 0.001; }; }
  const CINE = P.cinema && TINTA ? montaCinema(largura, altura, P.cinema) : null; if (CINE) comp.addPass(CINE.lente);   // raios de sol, onda no ar, velocidade e cor de filme (cinema.js)
  const bloom = new UnrealBloomPass(new THREE.Vector2(largura / 2, altura / 2), 0.55, 0.45, 0.92); comp.addPass(bloom);
  comp.addPass(new OutputPass());
  if (VIS) comp.addPass(VIS.grade);
  if (CINE) comp.addPass(CINE.cor);
  if (P.suaviza) comp.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null }, px: { value: new THREE.Vector2(1 / largura, 1 / altura) } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 px; varying vec2 vUv; float L(vec3 c){ return dot(c, vec3(.299,.587,.114)); }
      void main(){ vec3 m = texture2D(tDiffuse, vUv).rgb; float a = L(texture2D(tDiffuse, vUv + vec2(-.5,-.5)*px*2.).rgb), b = L(texture2D(tDiffuse, vUv + vec2(.5,-.5)*px*2.).rgb), c = L(texture2D(tDiffuse, vUv + vec2(-.5,.5)*px*2.).rgb), d = L(texture2D(tDiffuse, vUv + vec2(.5,.5)*px*2.).rgb), M = L(m);
        float mn = min(M, min(min(a,b), min(c,d))), mx = max(M, max(max(a,b), max(c,d))); if (mx - mn < max(.03, mx*.08)) { gl_FragColor = vec4(m, 1.); return; }
        vec2 dir = vec2(-((a+b)-(c+d)), (a+c)-(b+d)); float rd = max((a+b+c+d)*.03125, .0078); dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + rd), -8., 8.) * px;
        vec3 A = .5*(texture2D(tDiffuse, vUv + dir*(-1./6.)).rgb + texture2D(tDiffuse, vUv + dir*(1./6.)).rgb), B = A*.5 + .25*(texture2D(tDiffuse, vUv - dir*.5).rgb + texture2D(tDiffuse, vUv + dir*.5).rgb); float lb = L(B);
        gl_FragColor = vec4((lb < mn || lb > mx) ? A : B, 1.); }` }));
  const GIBI = P.gibi && TINTA ? new PasseGibi(cena, cam, TINTA, largura, altura, { fps: P.fps, ...P.gibi }) : null; if (GIBI) comp.addPass(GIBI);   // visual de quadrinho pintado (gibi.js)
  const out = saida || document.createElement('canvas'); out.width = largura; out.height = altura; const g2 = out.getContext('2d', { willReadFrequently: !!P.leituraDireta }); let S_px, S_im;
  const fx = new Efeitos(cena); const UI = Math.min(largura, altura) / 1080;

  // ---------- estado da cena ----------
  const planos = []; const atores = {}; const pedidosAtor = new Map(); const objetos = {}; const cenarios = {};
  let objDefs = null; const malhaNome = {};
  const S = { T: 0, u: 0, luz: 'dia', usados: new Set(), objsUsados: new Set(), textos: [], huds: [], baloes: [], tremores: [], descobrindo: false, plano: null, idx: 0, emTempo: false, povo: [] };

  const C = { projeto: P,
    gl, cena, CAM, RITMO, congela, paradaImpacto, atrasado, THREE, V, lerp, clamp, suave, sai, entra, passa, mistura, anda, soma, POSES, FIM: P.fim, CAMERA_CALMA: true, LIVRE: new Set(),
    get T() { return S.T; }, VIDA: !!P.vida, get HIST() { return !!S.hist; },
    boca(T) { if (!BOCA) { const a = Math.max(0, Math.sin(T * 21) * 0.5 + Math.sin(T * 13.7) * 0.4 + 0.25); return { a, l: 0.5 + 0.3 * Math.sin(T * 9), r: Math.max(0, Math.sin(T * 7.3)) * 0.6, d: 0.4, li: 0.3, v: a }; }
      const x = clamp(T * BOCA.fps, 0, BOCA.q.length - 1.001), i = Math.floor(x), f = x - i, p = BOCA.q[i], q = BOCA.q[i + 1] || p, m = p.map((v, j) => (v + (q[j] - v) * f) / 100); return { a: m[0], l: m[1], r: m[2], d: m[3], li: m[4], v: m[5] }; },
    plano(t0, fn, opts = {}) { planos.push({ t0, fn, opts }); },
    rampa: (t0, t1) => clamp((S.T - t0) / (t1 - t0)),
    olha: (x, z, ox, oz, y = 0) => ({ x, z, y, ang: Math.atan2(-((ox ?? x) - x), -((oz ?? z - 1) - z)) }),
    pes: (x, z, angGraus = 0, y = 0) => ({ x, z, y, ang: angGraus * Math.PI / 180 }),
    // ator(nome, pés, pose, rosto, extra, fala, opções de montagem)
    ator(nome, pes, pose = 'empe', rosto = 'neutro', extra = null, fala = false, opts = {}) {
      if (S.descobrindo) { if (!pedidosAtor.has(nome)) pedidosAtor.set(nome, opts); return falso(nome, pes); }
      const a = atores[nome]; if (!a) throw new Error('ator não carregado: ' + nome);
      a.grupo.visible = true; S.usados.add(nome); a.pes = pes;
      a.posa(pes, pose, extra, S.emTempo ? 0 : S.T, !S.emTempo);
      a.rosto(ficha(rosto, fala), S.emTempo ? S.congelado : S.T);
      return a;
    },
    luz(n) { S.luz = n; },
    gibi(o) { Object.assign(S.gibi ??= {}, o); },   // quadrinho: quem, pop, estrela, risco, estala (gibi.js)
    cinema(o) { Object.assign(S.cinema ??= {}, o); },   // lente do plano: sol, onda e corre (cinema.js)
    tres(o) { S.tres = o; },   // desvia a luz de 3 pontos só neste plano: C.tres({ principal: [20, 30] })
    async cenario(nome, { esconde = [] } = {}) {
      const d = await json(`${assets}/cenarios/${nome}.json`);
      const g = montaPecas(d.pecas, { pular: (p) => esconde.includes(p.n) }); g.name = nome; cena.add(g); cenarios[nome] = g; return d.caixa;
    },
    // chão (Baseplate/terreno do Roblox não vem nas peças): cor, tamanho, altura do topo e material
    chao({ cor = [92, 158, 78], tam = 4000, y = 0, mat = 1280, centro = [0, 0] } = {}) {
      const g = montaPecas([{ f: 'bloco', s: [tam, 1, tam], c: [centro[0], y - 0.5, centro[1], 1, 0, 0, 0, 1, 0, 0, 0, 1], cor, mat }], {}); g.name = 'chao'; cena.add(g); return g;
    },
    mostraCenario(nome, v = true) { if (cenarios[nome]) cenarios[nome].visible = v; },
    obj(nome, pos, { ang = 0, esc = 1, id = '', inclina = 0 } = {}) {
      const k = nome + (id ? '#' + id : '');
      if (S.descobrindo) { objetos[k] = objetos[k] || null; return; }
      const o = objetos[k]; if (!o) throw new Error('objeto não carregado: ' + nome);
      o.visible = true; S.objsUsados.add(k); o.position.set(...(pos.isVector3 ? pos.toArray() : pos)); o.rotation.set(inclina, ang * Math.PI / 180, 0); o.scale.setScalar(esc);
      return o;
    },
    // malhas soltas do pacote: pedra, luvaGalaxia, luvaFogo, vestido, coroa, cabeloSaiyan...
    malha(nome, pos, { ang = 0, esc = 1, cor = null, id = '', gira = [0, 0, 0] } = {}) {
      const k = 'm:' + nome + id;
      if (S.descobrindo) { objetos[k] = objetos[k] || null; malhaNome[k] = nome; return; }
      const o = objetos[k]; o.visible = true; S.objsUsados.add(k); o.position.set(...(pos.isVector3 ? pos.toArray() : pos)); o.rotation.set(gira[0], ang * Math.PI / 180 + gira[1], gira[2]); o.scale.setScalar(esc);
      if (cor) { o.material.map = null; o.material.color.set(cor); o.material.needsUpdate = true; }
      return o;
    },
    fx,
    tremor(t, forca = 0.35) { S.tremores.push([t, forca]); },
    texto(txt, { y = 0.22, tam = 120, cor = '#ffffff', borda = '#111', t0 = null, fonte = 'Luckiest Guy' } = {}) { S.textos.push({ txt, y, tam, cor, borda, t0: t0 ?? S.plano?.t0 ?? 0, fonte }); },
    hud(fn) { S.huds.push(fn); },   // desenho 2D livre por cima: fn(g2, largura, altura, UI)
    balao(ator, txt, { t0 = null } = {}) { S.baloes.push({ ator, txt, t0: t0 ?? S.plano?.t0 ?? 0 }); },
    povo(modo = 'mudo', { centro = [0, 0], raio = 10, n = 14, olhaPara = null, semente = 1, y = 0, buraco = 3 } = {}) {
      for (let i = 0; i < n; i++) {
        const nome = `Povo${semente}_${i}`; const base = POVO_ELENCO[(i * 7 + semente * 3) % POVO_ELENCO.length];
        const h = (k) => { const x = Math.sin((i + 1) * 91.7 + semente * 13.1 + k * 7.3) * 43758.5; return x - Math.floor(x); };
        const ang = h(1) * Math.PI * 2, r = buraco + Math.sqrt(h(2)) * (raio - buraco);
        let x = centro[0] + Math.cos(ang) * r, z = centro[1] + Math.sin(ang) * r;
        const alvo = olhaPara || centro; let pose = 'empe', rosto = 'neutro', extra = null; const T = S.T + h(3) * 3;
        if (modo === 'festa') { pose = mistura('vitoria', 'acena', h(4)); rosto = h(5) > 0.5 ? 'rindo' : 'feliz'; extra = { Waist: [0, Math.sin(T * 5) * 8, 0], RightShoulder: [Math.sin(T * 9) * 20, 0, 0] }; y += Math.abs(Math.sin(T * 6)) * 0.6 * (h(6) > 0.5 ? 1 : 0); }
        else if (modo === 'ri') { const ap = h(4) > 0.5; pose = ap ? 'aponta' : { RightShoulder: [40, 0, 20], RightElbow: [90, 0, 0], LeftShoulder: [40, 0, -20], LeftElbow: [90, 0, 0] }; rosto = 'rindo'; extra = { Waist: [12 + Math.abs(Math.sin(T * 12)) * 14, 0, 0], Neck: [-10 + Math.sin(T * 12) * 6, 0, 0] }; }   // gargalhada, metade aponta
        else if (modo === 'susto') { pose = 'sustoP'; rosto = h(4) > 0.5 ? 'susto' : 'gritando'; extra = { Neck: [Math.sin(T * 30) * 2, 0, 0] }; }
        else if (modo === 'foge') { const d = Math.atan2(x - alvo[0], z - alvo[1]); const k = (S.T * 6 + h(7) * 4); x += Math.sin(d) * k; z += Math.cos(d) * k; pose = 'corre'; rosto = 'gritando'; extra = anda(T, 40, 12); C.ator(nome, { x, z, y, ang: Math.atan2(-Math.sin(d), -Math.cos(d)) + Math.PI }, pose, rosto, extra, false, { base }); continue; }
        else if (modo === 'aplaude') { pose = { RightShoulder: [70, 0, -10], LeftShoulder: [70, 0, 10], RightElbow: [60, 0, 0], LeftElbow: [60, 0, 0] }; extra = { RightShoulder: [0, 0, -10 * Math.abs(Math.sin(T * 14))], LeftShoulder: [0, 0, 10 * Math.abs(Math.sin(T * 14))] }; rosto = 'feliz'; }
        C.ator(nome, C.olha(x, z, alvo[0], alvo[1], y), pose, rosto, extra, false, { base });
      }
    },
    // câmera pronta pela tabela de enquadramento (references/camera.md)
    enquadra(alvos, tipo = 'corpo', { ang = 0, alt = null, lado = 0, mira = null, fov = null, dist = null } = {}) {
      alvos = [].concat(alvos); const Q = QUADRO[tipo] || QUADRO.corpo;
      const c = new THREE.Vector3(); let h = 0, chao = 0, fs = 0, fc = 0; const pts = [];
      for (const a of alvos) {
        if (a.isVector3) { c.add(a); pts.push(a); h = Math.max(h, 2); chao += a.y; continue; }
        const p = V(a.pes?.x || 0, a.pes?.y || 0, a.pes?.z || 0); pts.push(p); c.add(p); h = Math.max(h, a.altura ? a.altura() : 5); chao += p.y; fs += Math.sin(a.pes?.ang || 0); fc += Math.cos(a.pes?.ang || 0);
      }
      c.divideScalar(alvos.length); chao /= alvos.length; const fr = (fs || fc) ? Math.atan2(fs, fc) : 0;
      let esp = 0; for (const p of pts) esp = Math.max(esp, Math.hypot(p.x - c.x, p.z - c.z) * 2);
      const k = h / 5; let d = dist ?? (Q[0] * k + esp * 0.85) * (P.afasta || 1);   // projeto.json "afasta": 1.4 = câmera mais longe em todos os enquadramentos
      const a = fr + ang * Math.PI / 180; const dir = V(-Math.sin(a), 0, -Math.cos(a));
      const alvoY = chao + h * (mira ?? Q[2]);
      const alvo = V(c.x, alvoY, c.z).add(V(Math.cos(a), 0, -Math.sin(a)).multiplyScalar(-lado));
      const camY = alt != null ? chao + alt : alvoY + Math.max(1.2 * k, d * Math.tan(17 * Math.PI / 180));
      const pos = V(c.x, camY, c.z).addScaledVector(dir, d);
      return [pos, alvo, fov ?? Q[1]];
    },
    // tempo da palavra: q(5, "pedra") = quando a fala 5 diz "pedra". q(5) = começo da fala 5
    q(n, palavra = null, depois = 0) {
      if (!tempos) throw new Error('q() precisa do tempos.json');
      const L = tempos.find(l => l.n === n); if (!L) throw new Error('fala ' + n + ' não existe');
      if (!palavra) return L.t + depois;
      const w = L.w.find(w => norm(w[0]).startsWith(norm(palavra))); if (!w) throw new Error(`"${palavra}" não está na fala ${n}: ${L.txt}`);
      return w[1] + depois;
    },
    emTempo(v, congelado = 0) { S.emTempo = v; S.congelado = congelado; },
  };
  const falso = (nome, pes) => ({ nome, pes, ponto: () => V(pes?.x || 0, 3, pes?.z || 0), altura: () => 5, grupo: { visible: true }, partes: {} });

  // ---------- carrega as cenas do projeto ----------
  for (const arq of P.cenas || ['cena.js']) {
    const m = await import(`${projeto}/${arq}?v=${Date.now()}`);
    await m.default(C);
  }
  planos.sort((a, b) => a.t0 - b.t0);
  planos.forEach((p, i) => { p.t1 = i + 1 < planos.length ? planos[i + 1].t0 : P.fim; p.i = i; });
  // descobre quem e o que aparece (roda cada plano em 3 tempos sem desenhar)
  S.descobrindo = true;
  for (const p of planos) for (const u of [0, 0.5, 0.999]) { S.T = lerp(p.t0, p.t1, u); S.plano = p; try { p.fn(u, S.T); } catch (e) { } }
  S.descobrindo = false;
  for (const [nome, opts] of pedidosAtor) { const a = await criaAtor(nome, opts); atores[nome] = a; cena.add(a.grupo); }
  objDefs = Object.keys(objetos).some(k => !k.startsWith('m:')) ? await json(`${assets}/cenarios/objetos.json`) : {};
  for (const k of Object.keys(objetos)) {
    if (k.startsWith('m:')) {
      const nome = malhaNome[k]; const X = recursos.extras[nome]; if (!X) throw new Error('malha não existe: ' + nome + ' (tem: ' + Object.keys(recursos.extras).join(', ') + ')');
      const m = new THREE.Mesh(X.geo, materialExtra(nome)); m.castShadow = m.receiveShadow = true;
      if (!X.noChao) { const bb = X.geo.boundingBox, cc = new THREE.Vector3(); bb.getCenter(cc); X.geo = X.geo.clone(); X.geo.translate(-cc.x, -bb.min.y, -cc.z); X.geo.computeBoundingBox(); X.noChao = true; m.geometry = X.geo; }
      objetos[k] = m; cena.add(m); continue;
    }
    const nome = k.split('#')[0]; const d = objDefs[nome]; if (!d) throw new Error('objeto não existe em objetos.json: ' + nome);
    const g = montaPecas(d.pecas); const o = new THREE.Group(); o.add(g); objetos[k] = o; cena.add(o);
  }
  if (montaPecas.faltam.size) console.log('peças com malha do Roblox fora do pacote (puladas):', montaPecas.faltam.size);

  // ---------- legenda (1 ou 2 palavras, branca com contorno, a 70% da altura) ----------
  const pedacos = [];
  if (tempos && P.legenda !== false) {
    for (const L of tempos) {
      const ws = L.w; let i = 0;
      while (i < ws.length) {
        let n = 1; if (i + 1 < ws.length && !/[.,!?…:]["”]?$/.test(ws[i][0]) && (norm(ws[i][0]).length <= 3 || norm(ws[i + 1][0]).length <= 2) && (ws[i][0] + ws[i + 1][0]).length < 13) n = 2;
        const t0 = ws[i][1], t1 = i + n < ws.length ? ws[i + n][1] : Math.min(L.fim + 0.25, L.fim + 1);
        pedacos.push({ cor: L.cor, t0, t1, txt: ws.slice(i, i + n).map(w => w[0]).join(' ').replace(/\?[.…]+$/, '?').replace(P.legendaPergunta ? /[.,;:!]+$/g : /[.,;:!?]+$/g, '').replace(/[.,;:]/g, '').replace(/Ri[āa]n/g, 'Ryan').replace(/["“”]/g, '') }); i += n;
      }
    }
  }
  pedacos.sort((a, b) => a.t0 - b.t0); for (let i = 0; i + 1 < pedacos.length; i++) pedacos[i].t1 = Math.min(pedacos[i].t1, pedacos[i + 1].t0, pedacos[i].t0 + 1.5);   // legenda nunca atrasa a próxima palavra
  const destaque = new Set((P.destaque || []).map(norm));
  function legenda(t) {
    const p = pedacos.find(p => t >= p.t0 && t < p.t1); if (!p) return;
    const k = passa(clamp((t - p.t0) / 0.14)); let tam = (P.tamLegenda || 104) * UI * (0.6 + 0.4 * k);
    const FL = P.fonteLegenda === 'luckiest' ? '"Luckiest Guy"' : '900 Montserrat'; const caixa = (x) => P.fonteLegenda === 'luckiest' ? x.toLowerCase() : x.toUpperCase();   // "fonteLegenda": "luckiest" = estilo R6 (minúsculas)
    const fnt = (z) => FL.startsWith('900') ? `900 ${z}px Montserrat` : `${z}px "Luckiest Guy"`;
    g2.save(); g2.font = fnt(tam); const larg = g2.measureText(caixa(p.txt)).width; if (larg > largura * 0.9) { tam *= largura * 0.9 / larg; g2.font = fnt(tam); } g2.textAlign = 'center'; g2.textBaseline = 'middle';
    const txt = caixa(p.txt); const y = altura * (P.alturaLegenda || 0.7);
    g2.lineJoin = 'round'; g2.lineWidth = tam * 0.2; g2.strokeStyle = '#0b0b0f'; g2.strokeText(txt, largura / 2, y);
    g2.fillStyle = p.cor || (p.txt.split(' ').some(w => destaque.has(norm(w))) ? '#ffe03a' : '#ffffff'); g2.fillText(txt, largura / 2, y); g2.restore();
  }

  // ---------- desenha um quadro ----------
  const calmaModo = ['in', 'out', 'in', 'out', 'arco']; let envLuz = null;
  function quadro(T) {
    if (P.pro?.tres) {   // a luz é presa à câmera do começo do plano: não gira enquanto a câmera anda
      let p = planos[0]; for (const q of planos) if (q.t0 <= T + 1e-6) p = q;
      if (p.baseTres === undefined) { S.T = p.t0; S.plano = p; S.usados.clear(); S.objsUsados.clear(); S.textos = []; S.huds = []; S.baloes = []; S.tremores = []; fx.inicio(); let r = p.fn(0, p.t0) || [V(0, 10, 20), V(0, 4, 0)]; if (!Array.isArray(r)) r = [r.pos, r.alvo]; p.baseTres = Math.atan2(r[0].x - r[1].x, r[0].z - r[1].z); fx.fim(); }
    }
    S.tres = null; S.cinema = {}; S.gibi = {}; S.T = T; S.usados.clear(); S.objsUsados.clear(); S.textos = []; S.huds = []; S.baloes = []; S.tremores = []; S.luz = P.luz || 'dia'; S.emTempo = false;
    fx.inicio();
    let p = planos[0]; for (const q of planos) if (q.t0 <= T + 1e-6) p = q;
    S.plano = p; const u = clamp((T - p.t0) / Math.max(0.001, p.t1 - p.t0));
    const FIS = P.vida ? cena.userData.fisica : null;   // física: refaz o último meio segundo sem desenhar, para saber de onde cabelo, capa e manga vêm
    if (FIS?.length) { S.hist = true; for (const f of FIS) f.limpa(); for (let k = 14; k >= 1; k--) { const Th = T - k / 30; S.T = Th; S.usados.clear(); S.objsUsados.clear(); S.textos = []; S.huds = []; S.baloes = []; S.tremores = []; fx.inicio(); try { p.fn(clamp((Th - p.t0) / Math.max(0.001, p.t1 - p.t0)), Th); } catch (e) { } fx.fim(); for (const f of FIS) f.amostra(Th); }
      S.hist = false; S.T = T; S.tres = null; S.cinema = {}; S.gibi = {}; S.luz = P.luz || 'dia'; S.usados.clear(); S.objsUsados.clear(); S.textos = []; S.huds = []; S.baloes = []; S.tremores = []; fx.inicio(); }
    let r = p.fn(u, T) || [V(0, 10, 20), V(0, 4, 0), 60];
    if (!Array.isArray(r)) r = [r.pos, r.alvo, r.fov, r];
    if (FIS) for (const f of FIS) { f.amostra(T); f.aplica(T); }
    let [pos, alvo, fov] = r; pos = pos.clone(); alvo = alvo.clone();
    for (const n in atores) if (!S.usados.has(n)) atores[n].grupo.visible = false;
    for (const k in objetos) if (!S.objsUsados.has(k)) objetos[k].visible = false;
    fx.fim();
    // câmera calma: slow push in / slow push out / arco bem curto (ajustável por P.movCamera, padrão 0.32 = suave e contido)
    const livre = p.opts.livre || C.LIVRE.has(p.t0) || r[3]?.livre;
    const kMov = P.movCamera ?? 0.32;
    if (C.CAMERA_CALMA && !livre && kMov > 0) {
      const m = calmaModo[p.i % 5], d = pos.distanceTo(alvo), us = suave(u);
      const dir = alvo.clone().sub(pos).normalize();
      if (m === 'in') pos.addScaledVector(dir, d * (0.07 * kMov) * us);
      else if (m === 'out') pos.addScaledVector(dir, -d * (0.07 * kMov) * (1 - us)).addScaledVector(dir, d * (0.035 * kMov));
      else { const a = (us - 0.5) * (0.15 * kMov) * (p.i % 2 ? 1 : -1); const o = pos.clone().sub(alvo); o.applyAxisAngle(V(0, 1, 0), a); pos.copy(alvo).add(o); }
    }
    // mão (micro-respiração quase imperceptível) e tremor de impacto
    const kMao = P.maoCamera ?? 0.15;
    if (kMao > 0 && !r[3]?.tripe) {
      const mao = V((Math.sin(T * 1.1) * 0.05 + Math.sin(T * 2.3) * 0.02) * kMao, Math.sin(T * 1.4) * 0.04 * kMao, Math.cos(T * 0.9) * 0.03 * kMao);
      pos.add(mao);
    }
    if (!P.cine) for (const [t, f] of S.tremores) if (T >= t) { const k = Math.exp(-(T - t) * 9) * Math.sin(T * 70) * f; pos.y += k; alvo.x += k * 0.6; }
    cam.position.copy(pos); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(alvo); if (r[3]?.roll) cam.rotateZ(r[3].roll);
    if (P.cine) {   // câmera de operador: ruído suave na rotação (nunca repete) + tremor de impacto que gira a lente em vez de só subir e descer
      const g = Math.PI / 180, mao = r[3]?.tripe ? 0 : P.cine.mao ?? 0.35; let ax = ruidoC(T * 1.1, 1) * mao + ruidoC(T * 4.3, 2) * mao * 0.22, ay = ruidoC(T * 0.9, 3) * mao + ruidoC(T * 3.7, 4) * mao * 0.22, az = ruidoC(T * 0.7, 5) * mao * 0.6;
      for (const [t, f] of S.tremores) if (T >= t) { const k = Math.exp(-(T - t) * 7) * f * (P.cine.impacto ?? 3.2); ax += ruidoC(T * 17, 6) * k; ay += ruidoC(T * 15, 7) * k; az += ruidoC(T * 13, 8) * k * 0.8; }
      cam.rotateX(ax * g); cam.rotateY(ay * g); cam.rotateZ(az * g);
    }
    // luz
    const L = LUZ[S.luz] || LUZ.dia; const [hora, lat, brilho, amb, ext, expo, topo, horiz] = L;
    const dia = hora >= 6 && hora <= 18.5;
    const elev = dia ? Math.max(6, Math.sin(Math.PI * (hora - 6) / 12) * (90 - lat * 0.45)) : 42; const azi = L[8] ?? (dia ? (hora - 12) * 15 + 30 : 140);
    const e = elev * Math.PI / 180, az = azi * Math.PI / 180; const sd = V(Math.cos(e) * Math.sin(az), Math.sin(e), Math.cos(e) * Math.cos(az)); const sdCeu = sd.clone();
    // iluminação de 3 pontos ("pro": {"tres": {...}}): os ângulos são medidos em volta da pessoa, a partir da câmera (+ = direita)
    const TRES = P.pro?.tres && { ...P.pro.tres, ...S.tres }; let dirTres = null; if (TRES) { const g = Math.PI / 180, base = p.baseTres; dirTres = (a, el) => V(Math.cos(el * g) * Math.sin(base + a * g), Math.sin(el * g), Math.cos(el * g) * Math.cos(base + a * g)); sd.copy(dirTres(TRES.principal?.[0] ?? 48, TRES.principal?.[1] ?? 38)); }
    // sombra: área cresce em planos abertos (drone) para a borda não passar pelas casas, e o centro anda em
    // degraus de um texel do mapa de sombra (sem isso os telhados "piscam" quando a câmera se move)
    let extS = P.sombraAlcance || Math.min(200, (pos.distanceTo(alvo) + Math.max(0, pos.y)) * 1.1);
    extS = extS <= 45 ? 45 : Math.ceil(extS / 25) * 25;
    const sc = sol.shadow.camera;
    if (sc.right !== extS) { Object.assign(sc, { left: -extS, right: extS, top: extS, bottom: -extS }); sc.updateProjectionMatrix(); sol.shadow.normalBias = 0.04 * extS / 45; }
    const centroS = extS > 45 ? alvo.clone().lerp(V(pos.x, alvo.y, pos.z), 0.5) : alvo.clone();
    { const fw = sd.clone().negate(), dir = V(0, 1, 0).cross(fw).normalize(), cima = fw.clone().cross(dir).normalize(), tx = 2 * extS / sol.shadow.mapSize.x;
      const a1 = centroS.dot(dir), a2 = centroS.dot(cima); centroS.addScaledVector(dir, Math.round(a1 / tx) * tx - a1).addScaledVector(cima, Math.round(a2 / tx) * tx - a2); }
    sol.position.copy(centroS).addScaledVector(sd, 300); sol.target.position.copy(centroS); sol.target.updateMatrixWorld();
    sol.color.set(P.corSol || (dia ? (hora > 16 ? '#ffd2a0' : '#fff6e8') : '#9fb2ff'));   // "corSol": "#fff8ee" no projeto.json deixa o sol branco em qualquer hora sol.intensity = brilho * (dia ? 1.15 : 0.7);
    hemi.color.copy(cor8(ext)); hemi.groundColor.copy(cor8(amb)); hemi.intensity = 2.1;
    if (TRES) { const F = cena.userData.preenche ??= (() => { const l = new THREE.DirectionalLight('#ffffff', 1); cena.add(l); cena.add(l.target); return l; })(); F.target.position.copy(alvo); F.target.updateMatrixWorld(); F.position.copy(alvo).addScaledVector(dirTres(TRES.preenche?.[0] ?? -60, TRES.preenche?.[1] ?? 18), 100); F.color.set(TRES.corPreenche || '#b9c8ff'); F.intensity = sol.intensity * (TRES.forcaPreenche ?? 0.32); hemi.intensity = 2.1 * (TRES.ambiente ?? 0.72); }
    if (PRO) { PRO.U.rim.value = TRES ? (TRES.contra ?? 1) * Math.min(1, 0.35 + sol.intensity * 0.26) : 0; if (TRES) { PRO.U.corR.value.set(TRES.corContra || '#ffe6bd'); PRO.U.dR.value = pos.distanceTo(alvo); PRO.U.lR.value.copy(dirTres(TRES.contraluz?.[0] ?? -140, TRES.contraluz?.[1] ?? 40)).transformDirection(cam.matrixWorldInverse); } }
    gl.toneMappingExposure = 1 + expo * 0.8;
    ceu.material.uniforms.topo.value.copy(cor8(topo)); ceu.material.uniforms.horiz.value.copy(cor8(horiz)); ceu.material.uniforms.estrelas.value = dia ? 0 : 1; ceu.material.uniforms.sol.value.copy(sdCeu);
    ceu.material.uniforms.corSol.value.set(dia ? '#fff2c0' : '#c8d4ff'); ceu.position.copy(cam.position);
    // "ceu": { "topo": "#3aa8f9", "horiz": "#9cd0f5", "brilho": 1.6 } no projeto.json: cor do céu igual a uma referência (em sRGB)
    if (P.ceu && S.luz === (P.luz || 'dia')) { const kb = P.ceu.brilho ?? 1; if (P.ceu.topo) ceu.material.uniforms.topo.value.set(P.ceu.topo).multiplyScalar(kb); if (P.ceu.horiz) ceu.material.uniforms.horiz.value.set(P.ceu.horiz).multiplyScalar(kb); }
    if (P.neblina === false) cena.fog.far = 1e6; else if (P.neblina) { cena.fog.near = P.neblina[0]; cena.fog.far = P.neblina[1]; }
    cena.fog.color.copy(cor8(horiz));
    if (P.realista) {   // reflexo: o céu de cada luz vira mapa de ambiente (PMREM) para todos os materiais; preenchimento vem do céu (azulado)
      ceu.material.uniforms.real.value = 1;
      if (envLuz !== S.luz) {
        envLuz = S.luz; const sc = new THREE.Scene(); const c2 = new THREE.Mesh(ceu.geometry, ceu.material); sc.add(c2);
        const chaoEnv = new THREE.Mesh(new THREE.CircleGeometry(3000, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: cor8(amb).multiplyScalar(0.55) })); chaoEnv.position.y = -2; sc.add(chaoEnv);
        const pm = new THREE.PMREMGenerator(gl); if (cena.environment) cena.environment.dispose(); cena.environment = pm.fromScene(sc, 0.02, 0.1, 5000).texture; pm.dispose();
      }
      cena.environmentIntensity = P.reflexo ?? 0.75; hemi.intensity = P.preenchimento ?? 0.9;
    }
    if (VIS) { const cr = cena.userData.cor, br = cena.userData.brilho; if (cr) { const u = VIS.grade.uniforms; u.lift.value.set(...cr.lift); u.ganho.value.set(...cr.ganho); u.gama.value = cr.gama; } if (br !== undefined) { VIS.v0 ??= { b: VIS.v.bloom, l: VIS.v.limiarBloom }; VIS.v.bloom = br?.bloom ?? VIS.v0.b; VIS.v.limiarBloom = br?.limiar ?? VIS.v0.l; } }
    if (VIS) VIS.quadro(T, cam.position, alvo, bloom, S.luz, r[3]?.foco, r[3]?.desfoco);
    if (TINTA) TINTA.antes(); cena.userData.antes?.(cam); if (GIBI) GIBI.quadro(T, S.gibi); if (CINE) CINE.quadro(T, cam, TINTA.rt.depthTexture, S.cinema);
    if (PRO) { cena.userData.pro?.(PRO, cam, T, alvo); const ag = cena.userData.aguas; if (ag) { cena.userData.espelho ??= new Espelho(largura, altura, ag.y); const e = cena.userData.espelho; gl.shadowMap.autoUpdate = true; const fez = e.desenha(gl, cena, cam, ag.malhas); ag.uniforms.tR.value = e.rt.texture; ag.uniforms.mR.value = e.mat; gl.shadowMap.autoUpdate = !fez; } }
    comp.render(); gl.shadowMap.autoUpdate = true;
    // 2D por cima: imagem, clarão, letreiros, balões, legenda
    if (P.leituraDireta) {   // gravação sem placa de vídeo: ler os pixels direto é bem mais rápido que drawImage
      const g = gl.getContext(), n = largura * 4; if (!S_px) { S_px = new Uint8Array(n * altura); S_im = new ImageData(largura, altura); }
      gl.setRenderTarget(null); g.readPixels(0, 0, largura, altura, g.RGBA, g.UNSIGNED_BYTE, S_px); for (let y = 0; y < altura; y++) S_im.data.set(S_px.subarray(y * n, y * n + n), (altura - 1 - y) * n); g2.putImageData(S_im, 0, 0);
    } else g2.drawImage(gl.domElement, 0, 0);
    const doisD = () => {   // letreiro, placar e legenda: desenhados uma vez só, sem borrar
    if (fx.flash > 0) { g2.globalAlpha = clamp(fx.flash); g2.fillStyle = fx.corFlash; g2.fillRect(0, 0, largura, altura); g2.globalAlpha = 1; }
    for (const f of S.huds) { g2.save(); f(g2, largura, altura, UI, cam); g2.restore(); }
    for (const t of S.textos) {
      const k = passa(clamp((T - t.t0) / 0.2)); const tam = t.tam * UI * (0.5 + 0.5 * k);
      g2.save(); g2.font = `${t.fonte === 'Montserrat' ? '900 ' : ''}${tam}px "${t.fonte}"`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.lineJoin = 'round';
      t.txt.split('\n').forEach((l, i) => { const y = altura * t.y + i * tam * 1.05; g2.lineWidth = tam * 0.18; g2.strokeStyle = t.borda; g2.strokeText(l, largura / 2, y); g2.fillStyle = t.cor; g2.fillText(l, largura / 2, y); });
      g2.restore();
    }
    for (const b of S.baloes) {
      const a = atores[b.ator]; if (!a) continue; const p3 = a.ponto('Head', [0, 1.3, 0]).project(cam);
      const x = (p3.x + 1) / 2 * largura, y = (1 - p3.y) / 2 * altura; const k = passa(clamp((T - b.t0) / 0.2));
      g2.save(); g2.translate(x, y); g2.scale(k * UI, k * UI); g2.font = '900 54px Montserrat'; const w = Math.min(760, g2.measureText(b.txt).width + 70);
      g2.fillStyle = '#fff'; g2.strokeStyle = '#111'; g2.lineWidth = 8; g2.beginPath(); g2.roundRect(-w / 2, -120, w, 96, 40); g2.moveTo(-20, -26); g2.lineTo(0, 10); g2.lineTo(22, -26); g2.fill(); g2.stroke();
      g2.fillStyle = '#111'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(b.txt, 0, -72, w - 40); g2.restore();
    }
    legenda(T);
    };
    if (S.semTexto) S.doisD = doisD; else doisD();
    return { plano: p.i, t0: p.t0, atores: [...S.usados] };
  }
  // ---------- obturador de cinema: soma várias posições dentro do mesmo quadro ("cine": { "sub": 6, "obturador": 0.5 }) ----------
  let soma2, ultPlano = null;
  function quadroCine(T) {
    { let p = planos[0]; for (const q of planos) if (q.t0 <= T + 1e-6) p = q; if (p !== ultPlano) { ultPlano = p; const k = S.semTexto; S.semTexto = true; quadro(T); S.semTexto = k; } }   // 1º quadro do plano: a luz e a sombra vinham do plano anterior e piscavam claro; desenha duas vezes
    let n = P.cine?.sub ?? 1; for (const [a, b, m] of P.cine?.rapido || []) if (T >= a && T < b) n = m;   // "rapido": [[de, até, amostras]] = borrão de movimento só nos golpes
    if (n < 2) return quadro(T);
    let p = planos[0]; for (const q of planos) if (q.t0 <= T + 1e-6) p = q;
    const dur = (P.cine.obturador ?? 0.5) / (P.fps || 30), N = largura * altura * 4; soma2 ??= new Uint32Array(N); soma2.fill(0); let info;
    S.semTexto = true; for (let i = 0; i < n; i++) { info = quadro(clamp(T + ((i + 0.5) / n - 0.5) * dur, p.t0 + 1e-4, p.t1 - 1e-4)); const d = g2.getImageData(0, 0, largura, altura).data; for (let j = 0; j < N; j++) soma2[j] += d[j] * d[j]; }
    const im = g2.getImageData(0, 0, largura, altura); for (let j = 0; j < N; j++) im.data[j] = Math.sqrt(soma2[j] / n); g2.putImageData(im, 0, 0); S.semTexto = false; if (!S.soImagem) S.doisD(); return info;
  }
  // para a gravação final: devolve a imagem sem texto e, separado, a camada 2D (clarão, cartelas e legenda) com fundo transparente. n = posições somadas no quadro
  function camadas(T, n = 1, q = 0.95) {
    const c = (P.cine ??= {}), v = c.sub; c.sub = n; S.soImagem = true; S.semTexto = n < 2; quadroCine(T); S.semTexto = false; S.soImagem = false; c.sub = v; const imagem = out.toDataURL('image/jpeg', q);
    g2.clearRect(0, 0, largura, altura); S.doisD(); return [imagem, out.toDataURL('image/png')];
  }
  return { gl, comp, sol, quadro: quadroCine, camadas, planos, C, out, P, cam, atores, cena };
}
