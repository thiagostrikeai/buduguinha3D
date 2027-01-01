// Mundo de Trancaforte: grama roxa, chaves gigantes fincadas nos morros, lua com buraco de fechadura, Cofrão
import { LUZ } from '/motor/mundo.js';
import { novoToon } from '/motor/tinta.js';
import { criaNatureza, lago, pedras } from './natureza.js';
LUZ.trancanoite = [16.6, 35, 1.6, [92, 74, 150], [96, 92, 160], -0.12, [20, 40, 90], [150, 90, 130], 60];
LUZ.casadia = [13.5, 40, 2, [150, 120, 120], [170, 160, 170], 0, [90, 170, 230], [190, 220, 240], 28];
LUZ.casanoite = [21, 40, 0.5, [44, 48, 110], [52, 62, 130], 0, [10, 14, 40], [20, 26, 60], 28];
LUZ.trancaforte = [15.2, 35, 3.0, [128, 92, 150], [150, 140, 186], 0.0, [20, 110, 150], [255, 196, 160], 38];

export function criaMundo(C) {
  const { THREE, V } = C, cena = C.fx.cena;
  let sem = 7; const rnd = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
  const bloco = (sx, sy, sz, r = 0.12, k = 3) => {
    r = Math.min(r, sx / 2.01, sy / 2.01, sz / 2.01); const g = new THREE.BoxGeometry(sx, sy, sz, k * 2, k * 2, k * 2), p = g.attributes.position, n = g.attributes.normal, S = [sx, sy, sz];
    // empurra as divisões para as quinas e arredonda
    for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], q = [], d = [];
      for (let a = 0; a < 3; a++) { const h = S[a] / 2, t = v[a] / h, s = Math.sign(t), m = Math.round(Math.abs(t) * k); v[a] = m === 0 ? 0 : s * (h - r + r * (m - 1) / (k - 1)); q[a] = Math.max(-h + r, Math.min(h - r, v[a])); d[a] = v[a] - q[a]; }
      const L = Math.hypot(...d); if (L > 1e-6) { p.setXYZ(i, ...q.map((x, a) => x + d[a] / L * r)); n.setXYZ(i, ...d.map(x => x / L)); } else p.setXYZ(i, ...v); }
    g.computeBoundingSphere(); return g; };
  const malha = (g, m, pai = cena, pos = [0, 0, 0], rot = [0, 0, 0]) => { const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.castShadow = o.receiveShadow = true; pai.add(o); return o; };

  // ---------- terreno ----------
  const altura = (x, z) => { const zc = Math.max(0, Math.min(115, z)), r = Math.hypot(x, z - zc), k = C.suave((r - 34) / 90), b1 = 49 + 1.6 * Math.sin(x * 0.17) + 0.8 * Math.sin(x * 0.51), b2 = 85 + 1.6 * Math.sin(x * 0.14 + 2) + 0.8 * Math.sin(x * 0.47);
    const fundo = Math.abs(x) < 9 ? 1 : 1, gar = C.suave((z - b1) / 3.5) * C.suave((b2 - z) / 3.5) * 46 * fundo;
    return -gar - 3.2 * (1 - C.suave((lago(x, z) - 0.62) / 0.46)) + k * (9 + 9 * Math.sin(x * 0.021 + 1.3) * Math.cos(z * 0.018) + 6 * Math.sin(x * 0.043 + z * 0.031) + 2.5 * Math.sin(x * 0.11) * Math.sin(z * 0.09)) - 4 * k + 0.12 * Math.sin(x * 0.5) * Math.sin(z * 0.4); };
  const trilha = (x, z) => Math.abs(x - C.lerp(7 * Math.sin(z * 0.035) - 2, 2, C.suave((z - 18) / 16)));     // caminho de terra
  { const NZ = 460, g = new THREE.PlaneGeometry(1600, 1600, 400, NZ).rotateX(-Math.PI / 2), p = g.attributes.position, cor = new Float32Array(p.count * 3);
    const a = new THREE.Color('#8a3fd0'), b = new THREE.Color('#5d2aa8'), t = new THREE.Color('#a8745c'), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), z = p.getZ(i); x = Math.sign(x) * Math.pow(Math.abs(x) / 800, 1.7) * 800; { const q = (z + 800) / 1600; z = q < 0.4 ? -1.9 * 800 * Math.pow((0.4 - q) / 0.4, 1.7) * 0.5 : q < 0.8 ? (q - 0.4) / 0.4 * 120 : 120 + Math.pow((q - 0.8) / 0.2, 1.8) * 640; } p.setXYZ(i, x, altura(x, z), z);
      const n = 0.5 + 0.5 * Math.sin(x * 0.09 + Math.sin(z * 0.07) * 2) * Math.cos(z * 0.08); c.copy(b).lerp(a, n); c.lerp(t, 1 - C.suave((trilha(x, z) - 2.6) / 1.6)); const hh = altura(x, z), g0 = altura(x, z > 67 ? 100 : 40); if (z > 45 && z < 89.5 && hh < g0 - 1.2) { const f = Math.sin(hh * 0.9 + Math.sin(x * 0.1) * 1.5); c.set(f > 0.35 ? '#c9707a' : f > -0.4 ? '#8d4a86' : '#5c3a7c'); } cor.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(cor, 3)); g.computeVertexNormals();
    // terreno em ladrilhos: só desenha o que a câmera vê
    const mt = novoToon('#ffffff', { vertexColors: true, pincel: 1.1, forca: 0.42, relevo: 0.26 }), ix = g.index.array, lad = new Map();
    for (let i = 0; i < ix.length; i += 3) { const x = p.getX(ix[i]), z = p.getZ(ix[i]), k = Math.round(Math.sign(x) * Math.sqrt(Math.abs(x) / 9)) + '_' + Math.round(Math.sign(z - 60) * Math.sqrt(Math.abs(z - 60) / 9)); if (!lad.has(k)) lad.set(k, []); lad.get(k).push(ix[i], ix[i + 1], ix[i + 2]); }
    for (const L of lad.values()) { const mapa = new Map(), ps = [], ns = [], cs = [], id = []; for (const v of L) { if (!mapa.has(v)) { mapa.set(v, ps.length / 3); ps.push(p.getX(v), p.getY(v), p.getZ(v)); const n = g.attributes.normal; ns.push(n.getX(v), n.getY(v), n.getZ(v)); cs.push(cor[v * 3], cor[v * 3 + 1], cor[v * 3 + 2]); } id.push(mapa.get(v)); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(ns, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); q.setIndex(id); const o = malha(q, mt); o.castShadow = false; o.renderOrder = 2; } }

  // ---------- grama ----------
  const relogio = { value: 0 }; let grama; const pesU = { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 0, 0)) }, vidaU = { value: C.VIDA ? 1 : 0 }; cena.userData.pesU = pesU;
  { const L = 6, w = 0.085, vs = [], cs = [], ix = []; const c0 = new THREE.Color('#4a1f93'), c1 = new THREE.Color('#d58cf5'), c = new THREE.Color();
    for (let i = 0; i <= L; i++) { const t = i / L, y = t, lar = w * (1 - t * t), curva = t * t * 0.38; vs.push(-lar, y, curva, lar, y, curva); c.copy(c0).lerp(c1, Math.pow(t, 1.3)); cs.push(c.r, c.g, c.b, c.r, c.g, c.b); if (i < L) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(vs, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(vs.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(ix);
    const m = novoToon('#ffffff', { vertexColors: true, side: THREE.DoubleSide, forca: 0 });
    m.onBeforeCompile = (s) => { s.uniforms.uT = relogio; s.uniforms.uPe = pesU; s.uniforms.uVida = vidaU;
      s.vertexShader = 'uniform float uT, uVida; uniform vec4 uPe[3];\n' + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.,1.,0.);').replace('#include <begin_vertex>', `vec3 transformed = position; { vec4 w0 = instanceMatrix * vec4(0.,0.,0.,1.); float o = sin(uT*2.1 + w0.x*.35 + w0.z*.22) + .5*sin(uT*4.7 + w0.x*1.3); transformed.z += o * .13 * position.y * position.y; transformed.x += o * .06 * position.y * position.y;
        if (uVida > .5) { float y2 = position.y * position.y, rj = pow(max(0., sin(w0.x*.09 + w0.z*.05 - uT*1.5)), 3.); vec2 em = vec2(.55, .2) * rj * y2; float ab = 0.; for (int i = 0; i < 3; i++) { vec2 d = w0.xz - uPe[i].xz; float f = exp(-dot(d,d) / 1.5) * uPe[i].w; em += normalize(d + .001) * f * 1.05 * y2; ab = max(ab, f); } transformed += transpose(mat3(instanceMatrix)) * vec3(em.x, 0., em.y); transformed.y *= 1. - .5 * ab; } }`);
      s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize((viewMatrix * vec4(0.,1.,0.,0.)).xyz);'); };
    m.customProgramCacheKey = () => 'grama';
    const planta = (n, cx, cz, R0, R1) => { const grama = new THREE.Group(), cel = new Map(); const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), cc = new THREE.Color();
    for (let i = 0; i < n; i++) { let x, z; do { const r = R0 + R1 * Math.pow(rnd(), 0.72), a = rnd() * Math.PI * 2; x = cx + Math.cos(a) * r; z = cz + Math.sin(a) * r; } while ((trilha(x, z) < 2.6 + rnd() * 1.3 && rnd() > 0.04) || (z > 47 && z < 88 && altura(x, z) < -0.6) || lago(x, z) < 1.06 + rnd() * 0.22);
      const h = 0.55 + rnd() * 0.75; e.set(0, rnd() * 6.28, (rnd() - 0.5) * 0.5); q.setFromEuler(e); M.compose(V(x, altura(x, z) - 0.03, z), q, V(1 + rnd() * 0.6, h, h)); const kc = Math.floor(x / 9) + '_' + Math.floor(z / 9); if (!cel.has(kc)) cel.set(kc, []); const it = [M.clone()]; cel.get(kc).push(it);
      const l = 0.78 + rnd() * 0.36; it.push(l, l * (0.88 + rnd() * 0.18)); }
    for (const L of cel.values()) { const im = new THREE.InstancedMesh(g, m, L.length); L.forEach(([mm, a, b], i) => { im.setMatrixAt(i, mm); im.setColorAt(i, cc.setRGB(a, b, a)); }); im.receiveShadow = true; im.layers.set(1); im.computeBoundingSphere(); im.boundingSphere.radius += 1; im.matrixAutoUpdate = false; celulas.push(im); grama.add(im); } cena.add(grama); return grama; }; const celulas = [];
    // lâminas longe da câmera usam malha mais leve (mesmo desenho, menos divisões)
    const leve = (S) => { const q = g.clone(), id = []; for (let i = 0; i < L; i += S) { const a = i * 2, b = Math.min(L, i + S) * 2; id.push(a, a + 1, b, a + 1, b + 1, b); } q.setIndex(id); return q; };
    const g2 = leve(2), g3 = leve(3); cena.userData.antes = (cam) => { for (const c of celulas) { const d = c.boundingSphere.center.distanceTo(cam.position); c.renderOrder = d * 0.001; c.geometry = d < 24 ? g : d < 45 ? g2 : g3; } }; grama = [planta(95000, 0, 0, 3, 72), planta(60000, 2, 34, 1, 40), planta(60000, 4, 102, 1, 40)]; }

  // ---------- pedras e árvores ----------
  const pedraM = [novoToon('#7d86a8', { pincel: 2.2, forca: 0.35, relevo: 0.3 }), novoToon('#66709a', { pincel: 2.2, forca: 0.35, relevo: 0.3 })];
  const pedraG = pedras(THREE);
  for (let i = 0; i < 90; i++) { const a = rnd() * 6.28, r = 13 + 150 * Math.pow(rnd(), 1.3), x = Math.cos(a) * r, z = Math.sin(a) * r; if (trilha(x, z) < 4 || lago(x, z) < 1.2 || (z > 40 && z < 110 && Math.abs(x) < 30)) continue; const s = 0.6 + rnd() * 1.7 + r * 0.012; malha(pedraG[i % 3], pedraM[i % 2], cena, [x, altura(x, z) + s * 0.1, z], [0, rnd() * 6, 0]).scale.set(s * 1.3, s, s); }

  // ---------- chaves gigantes ----------
  const ferro = [novoToon('#c9a24a', { pincel: 0.6, forca: 0.45, relevo: 0.9 }), novoToon('#9fb0c4', { pincel: 0.6, forca: 0.45, relevo: 0.9 }), novoToon('#c07a52', { pincel: 0.6, forca: 0.45, relevo: 0.9 })], escuro = novoToon('#4d4668', { pincel: 0.4 });
  const gema = ['#35f0d8', '#ff6fd0', '#ffc23a'].map(c => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.7) }));
  const pano = [novoToon('#ff5a4d', { side: 2, pincel: 0.5 }), novoToon('#18a7a0', { side: 2, pincel: 0.5 }), novoToon('#ffc83d', { side: 2, pincel: 0.5 })];
  function chave(x, z, H, inc = 0.1, giro = 0, t = 0, bandeira = true) {     // dente enterrado no morro, argola lá em cima
    const g = new THREE.Group(); g.position.set(x, altura(x, z) - H * 0.03, z); g.rotation.set(0, giro, inc); const m = ferro[t % 3], R = H * 0.028; cena.add(g);
    malha(new THREE.CylinderGeometry(R, R * 1.15, H, 10), m, g, [0, H / 2, 0]);
    for (const y of [0.12, 0.17, 0.72, 0.78, 0.8]) malha(new THREE.CylinderGeometry(R * 1.7, R * 1.7, H * 0.018, 12), y > 0.75 ? escuro : m, g, [0, H * y, 0]);
    malha(bloco(H * 0.15, H * 0.05, R * 1.5, 0.1), m, g, [H * 0.08, H * 0.24, 0]); malha(bloco(H * 0.1, H * 0.045, R * 1.5, 0.1), m, g, [H * 0.06, H * 0.33, 0]); malha(bloco(H * 0.035, H * 0.09, R * 1.5, 0.1), m, g, [H * 0.145, H * 0.27, 0]);
    const ar = new THREE.TorusGeometry(H * 0.062, R * 0.85, 10, 28); for (const [ax, ay] of [[-0.075, 0.875], [0.075, 0.875], [0, 0.985]]) malha(ar, m, g, [H * ax, H * ay, 0]);
    malha(new THREE.SphereGeometry(R * 1.7, 14, 10), gema[t % 3], g, [0, H * 0.905, 0]);
    if (bandeira) { const q = new THREE.PlaneGeometry(H * 0.075, H * 0.26, 4, 10), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) / H; p.setZ(i, Math.sin(v * 22 + p.getX(i)) * H * 0.008); if (p.getY(i) < -H * 0.125 && Math.abs(p.getX(i)) < H * 0.01) p.setY(i, -H * 0.1); } q.computeVertexNormals(); malha(q, pano[t % 3], g, [H * 0.09, H * 0.62, R * 1.3]); malha(new THREE.CylinderGeometry(R * 0.35, R * 0.35, H * 0.17, 6), escuro, g, [H * 0.05, H * 0.75, R * 0.8], [0, 0, Math.PI / 2]); }
    return g; }
  chave(-34, -78, 92, 0.1, 0.35, 0); chave(38, -120, 120, -0.14, -0.3, 1); chave(-105, -150, 110, 0.2, 0.2, 2); chave(98, -190, 130, 0.09, 0.4, 0); chave(-10, -260, 120, -0.18, 0.1, 1); chave(-190, -230, 130, -0.1, 0.5, 0); chave(190, -260, 140, -0.2, 0, 2);
  chave(70, 70, 90, 0.15, 2.4, 1); chave(-80, 60, 95, -0.12, 2.8, 2); chave(-30, 170, 110, 0.12, 3, 0); chave(130, 160, 120, 0.1, 3.4, 1);

  const noite = { value: 0 };
  // ---------- céu pintado, luas e nuvens ----------
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(3000, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uT: relogio, uN: noite },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform float uT, uN; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float fb(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+vec2(3.1,1.7); a*=.5; } return s; }
      void main(){ vec3 v = normalize(d); float y = v.y; vec3 c = mix(vec3(1.,.55,.36), vec3(.98,.46,.44), smoothstep(-.02,.12,y)); c = mix(c, vec3(.22,.62,.66), smoothstep(.08,.34,y)); c = mix(c, vec3(.02,.22,.36), smoothstep(.3,.95,y));
        vec2 p = v.xz/(abs(y)+.18); p = mat2(.86,.5,-.5,.86)*p; float s = fb(vec2(p.x*.55+uT*.012, p.y*2.6)+fb(p*1.3)*.6); c = mix(c, vec3(1.,.86,.78), smoothstep(.5,.78,s)*.55*smoothstep(.02,.2,y));
        { vec3 e = mix(vec3(.95,.4,.42), vec3(.3,.2,.5), smoothstep(-.02,.2,y)); e = mix(e, vec3(.05,.07,.24), smoothstep(.15,.7,y)); e = mix(e, vec3(.75,.4,.6), smoothstep(.5,.78,s)*.35*smoothstep(.02,.2,y)); c = mix(c, e, uN); }
        float st = step(.9985, h(floor(v.xy*420.)))*smoothstep(.35,.7,y); c += st*.8; gl_FragColor = vec4(c,1.); }` }));
  ceu.layers.set(1); ceu.layers.enable(2); ceu.renderOrder = 999; ceu.frustumCulled = false; cena.add(ceu);
  const lua = (x, y, z, R, cor, fechadura) => { const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d'); g.fillStyle = cor[0]; g.beginPath(); g.arc(256, 256, 232, 0, 7); g.fill(); g.save(); g.clip();
    g.fillStyle = cor[1]; for (let i = 0; i < 26; i++) { g.globalAlpha = 0.5; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 14 + rnd() * 46, 10 + rnd() * 34, rnd() * 3, 0, 7); g.fill(); } g.globalAlpha = 0.35; g.beginPath(); g.arc(330, 300, 250, 0, 7); g.arc(215, 225, 250, 0, 7, true); g.fill(); g.globalAlpha = 1; g.restore();
    if (fechadura) { g.fillStyle = '#153a55'; g.strokeStyle = '#c99a6a'; g.lineWidth = 12; g.beginPath(); g.moveTo(226, 268); g.lineTo(196, 392); g.lineTo(316, 392); g.lineTo(286, 268); g.arc(256, 210, 66, 1.1, Math.PI - 1.1, true); g.closePath(); g.stroke(); g.fill(); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, R * 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, fog: false, depthWrite: false })); m.position.set(x, y, z); m.lookAt(0, 0, 0); m.layers.set(1); m.layers.enable(2); m.renderOrder = -5; cena.add(m); return m; };
  const luas = [lua(930, 640, -1500, 265, ['#ffeccb', '#eac59a'], true), lua(-560, 700, -1500, 85, ['#ffb3d0', '#e88bb4'], false)];
  // nuvens presas nas chaves
  const nuv = novoToon('#ffe3ea', { forca: 0.06, emissive: new THREE.Color('#7a4a78'), emissiveIntensity: 0.35 }), bola = new THREE.SphereGeometry(1, 14, 10), nuvens = [];
  for (const [x, y, z, k] of [[-46, 72, -88, 1.1], [56, 96, -128, 1.5], [-120, 90, -160, 1.6], [84, 108, -200, 1.8], [10, 100, -270, 2], [-190, 110, -240, 2.2]]) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(k); cena.add(g); nuvens.push(g); for (let i = 0; i < 7; i++) { const s = 2.6 + 2 * Math.abs(Math.sin(i * 2.1 + x)); const o = malha(bola, nuv, g, [(i - 3) * 2.7, Math.sin(i * 1.7) * 1.1, Math.cos(i * 2.3) * 1.5]); o.scale.set(s * 1.25, s * 0.72, s); o.castShadow = false; } }

  // ---------- COFRÃO: gigante feito de cofres ----------
  const aco = [novoToon('#7c83b8', { pincel: 0.9, forca: 0.4, relevo: 0.5 }), novoToon('#666ca3', { pincel: 0.9, forca: 0.4, relevo: 0.5 }), novoToon('#8f97c6', { pincel: 0.9, forca: 0.4, relevo: 0.5 })], ouro = novoToon('#f0b63a', { pincel: 0.7 }), musgo = novoToon('#2bbf8f', { pincel: 1 }), madeira = novoToon('#7a4634', { pincel: 1.4 }), preto = novoToon('#231a33', { forca: 0.05 });
  const brilho = (c) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(2.3) }); const olhoM = brilho('#ffd21f'), fogoM = brilho('#ff7a1a');
  const cof = new THREE.Group(); cena.add(cof); const J = (x, y, z, pai) => { const g = new THREE.Group(); g.position.set(x, y, z); pai.add(g); return g; };
  const paredao = (pai, cx, cy, cz, W, H, D, nx, ny, sm) => { malha(bloco(W * 0.95, H * 0.96, D * 0.92, 0.3), preto, pai, [cx, cy, cz]); const s0 = sm; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const h = Math.abs(Math.sin(i * 12.9 + j * 78.2 + s0) * 43758.5) % 1, bw = W / nx, bh = H / ny, des = (j % 2) * bw * 0.18 * (i ? 1 : -1) * (nx > 1 ? 1 : 0); malha(bloco(bw * 0.97, bh * 0.94, D * (1 + h * 0.1), 0.28), aco[Math.floor(h * 3)], pai, [cx - W / 2 + bw * (i + 0.5) + des, cy - H / 2 + bh * (j + 0.5), cz]); } };
  const tr = J(0, 13.5, 0, cof); paredao(tr, 0, 5.5, 0, 14, 11, 8, 4, 5, 1); paredao(tr, 0, -0.8, 0, 9.5, 2.6, 6.4, 3, 1, 3);
  // porta de cofre no peito
  malha(new THREE.CylinderGeometry(4.1, 4.1, 1, 36), ouro, tr, [0, 5.6, 4.4], [Math.PI / 2, 0, 0]); malha(new THREE.CylinderGeometry(3.4, 3.4, 1.3, 36), aco[1], tr, [0, 5.6, 4.5], [Math.PI / 2, 0, 0]);
  const vol = J(0, 5.6, 5.5, tr); malha(new THREE.TorusGeometry(1.5, 0.24, 8, 28), ouro, vol); malha(new THREE.SphereGeometry(0.55, 14, 10), ouro, vol); for (let i = 0; i < 3; i++) malha(new THREE.CylinderGeometry(0.17, 0.17, 4.6, 8), ouro, vol, [0, 0, 0], [0, 0, i * Math.PI / 3]);
  for (let i = 0; i < 10; i++) malha(new THREE.SphereGeometry(0.24, 8, 6), ouro, tr, [Math.cos(i * 0.6283) * 2.95, 5.6 + Math.sin(i * 0.6283) * 2.95, 5.2]);
  for (const [x, y, z, s] of [[-6.6, 11, 3, 1.5], [5.8, 11.1, 2, 1.8], [-3, 10.9, 4, 1], [6.9, 6, 3.6, 0.8]]) malha(pedraG[1], musgo, tr, [x, y, z]).scale.set(s, s * 0.6, s);
  // cabeça
  const cb = J(0, 11.2, 1.2, tr); paredao(cb, 0, 3.1, 0, 8.6, 6.2, 6.4, 3, 4, 5); malha(bloco(9.6, 1.1, 7.2, 0.25), madeira, cb, [0, 6.4, 0]); for (const x of [-3.8, -1.3, 1.3, 3.8]) malha(bloco(1.5, 1.5, 1.7, 0.2), aco[2], cb, [x, 7.5, 2.4]);
  const sobr = []; for (const l of [-1, 1]) { malha(bloco(2.1, 1.35, 0.7, 0.2), preto, cb, [l * 2.05, 3.7, 3.35]); malha(bloco(1.55, 0.9, 0.4, 0.2), olhoM, cb, [l * 2.0, 3.65, 3.62]); malha(bloco(0.4, 0.66, 0.2, 0.1), preto, cb, [l * 1.72, 3.6, 3.84]); sobr.push(malha(bloco(3.1, 0.85, 1.3, 0.2), madeira, cb, [l * 2.05, 4.7, 3.6], [0, 0, l * 0.36])); }
  const boca = J(0, 1.35, 3.3, cb); malha(bloco(5.2, 1.9, 0.6, 0.3), preto, boca); malha(bloco(4.3, 1.1, 0.5, 0.25), fogoM, boca, [0, -0.1, 0.12]); for (let i = 0; i < 5; i++) { malha(bloco(0.62, 0.75, 0.4, 0.12), aco[2], boca, [-1.8 + i * 0.9, 0.65, 0.42]); if (i < 4) malha(bloco(0.62, 0.6, 0.4, 0.12), aco[2], boca, [-1.35 + i * 0.9, -0.75, 0.42]); }
  // alça de cadeado na cabeça
  malha(new THREE.TorusGeometry(2.3, 0.55, 10, 20, Math.PI), ouro, cb, [0, 7.4, -0.8]);
  const membros = {}; for (const l of [-1, 1]) {
    const b = membros[l > 0 ? 'bD' : 'bE'] = J(l * 8.9, 9.6, 0, tr); malha(new THREE.SphereGeometry(2.7, 18, 14), ouro, b, [0, 0, 0]); paredao(b, l * 0.5, -4, 0, 3.6, 5.2, 3.8, 1, 3, l + 7); const c = b.userData.cot = J(l * 0.5, -6.9, 0, b); malha(new THREE.SphereGeometry(1.6, 14, 10), ouro, c); paredao(c, 0, -3.6, 0, 4.4, 5, 4.6, 2, 3, l + 9); const mm = J(0, -6.8, 0.6, c); malha(bloco(4.4, 2.6, 4, 0.4), aco[2], mm); for (let i = 0; i < 4; i++) malha(bloco(0.98, 2.5, 1.5, 0.3), aco[i % 2], mm, [-1.65 + i * 1.1, -1.5, 1.4], [-0.35, 0, 0]);
    const p = membros[l > 0 ? 'pD' : 'pE'] = J(l * 3.5, 12.6, 0, cof); paredao(p, 0, -3, 0, 4, 5, 4.6, 2, 3, l + 11); paredao(p, 0, -8, 0.2, 4.7, 4.8, 5.2, 2, 3, l + 13); malha(bloco(5.6, 2.4, 8, 0.5), aco[1], p, [0, -11.3, 1.2]); for (let i = 0; i < 3; i++) malha(bloco(1.7, 1.7, 1.8, 0.35), aco[2], p, [-1.8 + i * 1.8, -11.6, 5.2]);
    // corrente (cadarço!) no tornozelo
    for (let i = 0; i < 9; i++) malha(new THREE.TorusGeometry(0.62, 0.2, 6, 12), ouro, p, [-2.6 + i * 0.65, -9.7 + Math.abs(i - 4) * 0.12, 3.2], [i % 2 ? Math.PI / 2 : 0, 0.3, 0]); for (let i = 0; i < 6; i++) malha(new THREE.TorusGeometry(0.62, 0.2, 6, 12), ouro, p, [l * (2.6 + i * 0.35), -9.9 - i * 0.42, 3.4 + i * 0.5], [i % 2 ? Math.PI / 2 : 0, 0, 0.6]); }
  function cofrao({ x, z, ang = 0, fase = 0, amp = 1, bracos = 0, abre = 0.6, olha = 0, y = null, vira = 0, junto = 0 }) {
    cof.visible = true; const s = Math.sin(fase), k = Math.abs(Math.cos(fase)); cof.position.set(x, (y ?? altura(x, z)) + k * 0.5 * amp, z); membros.pD.position.x = 3.5 - junto * 0.7; membros.pE.position.x = -membros.pD.position.x; cof.rotation.set(0, ang, s * 0.05 * amp);
    membros.pD.rotation.x = -s * 0.5 * amp; membros.pE.rotation.x = s * 0.5 * amp; membros.pD.position.y = 12.6 + Math.max(0, s) * 1.3 * amp; membros.pE.position.y = 12.6 + Math.max(0, -s) * 1.3 * amp;
    for (const [n, l] of [['bD', 1], ['bE', -1]]) { membros[n].rotation.set(l * s * 0.45 * amp - bracos * 1.1, 0, l * (0.22 + bracos * 0.75)); membros[n].userData.cot.rotation.set(-0.5 - bracos * 0.5, 0, 0); }
    tr.rotation.set(0.1 + bracos * -0.1, s * 0.1 * amp, 0); cb.rotation.set(olha, vira - s * 0.1 * amp, 0); boca.scale.set(1, 0.5 + abre, 1); vol.rotation.z = fase * 0.7; sobr[0].position.y = sobr[1].position.y = 4.7 - 0.15 * abre; return cof; }

  // poeira em desenho (bolinhas chapadas que crescem e somem) e riscos de vento
  const poV = novoToon('#a5e04a', { forca: 0.1, emissive: new THREE.Color('#3c6a10'), emissiveIntensity: 0.35 }), poM = novoToon('#e6b6c4', { forca: 0.05, emissive: new THREE.Color('#7a4a5a'), emissiveIntensity: 0.3 }); const po = Array.from({ length: 60 }, () => { const o = malha(bola, poM); o.castShadow = false; return o; });
  const ventoM = new THREE.MeshBasicMaterial({ color: '#fff3ea', transparent: true, opacity: 0.55, fog: false, depthWrite: false }); const vento = Array.from({ length: 26 }, () => { const o = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), ventoM); o.layers.set(1); cena.add(o); return o; });
  const nat = criaNatureza(C, { altura, trilha, relogio });
  cena.userData.pro = (PRO, cam, T, alvo) => { const fora = Math.abs(alvo.x) > 600; nat.particulas(T, alvo, cam, !fora); nat.U.uN.value = noite.value; PRO.U.noite.value = noite.value; PRO.U.vol.value = fora ? 0 : PRO.o.volume ?? 1;
    const l = luas[0], q = l.position.clone().sub(cam.position), fr = q.clone().applyQuaternion(cam.quaternion.clone().invert()), z = -fr.z; if (z > 0 && !fora) { q.copy(l.position).project(cam); PRO.U.lua.value.set((q.x + 1) / 2, (q.y + 1) / 2, 265 / z / Math.tan(cam.fov * Math.PI / 360) / 2, Math.max(0, 1 - Math.max(0, Math.max(Math.abs(q.x), Math.abs(q.y)) - 1) * 1.6)); } else PRO.U.lua.value.w = 0; };
  return { altura, nat, cofrao, chave, malha, bloco, relogio, luas, ceu, V, novoToon,
    inicio(T, n = 0) { relogio.value = T; noite.value = n; cof.visible = false; let ip = 0; for (const o of po) o.visible = false; for (const o of vento) o.visible = false; this._ip = 0; nuvens.forEach((n, i) => n.position.x += 0); grama.forEach(g => g.visible = true); ceu.position.copy(cena.userData.cam.position); },
    grama(...q) { grama.forEach((g, i) => g.visible = q.includes(i)); }, trilha, bola, aco, ouro, preto, madeira, pedraG, J,
    poeira(x, y, z, idade, R = 6, n = 16, sm = 1, verde = false) { if (idade < 0 || idade > 0.9) return; for (let i = 0; i < n && this._ip < po.length; i++) { const o = po[this._ip++], a = verde ? Math.PI + ((i * 0.618 + sm * 0.37) % 1) * Math.PI : i / n * 6.283 + sm, r = R * (0.45 + C.sai(idade / 0.8) * (0.8 + 0.5 * Math.abs(Math.sin(i * 5.3 + sm)))), s = (0.8 + Math.abs(Math.sin(i * 3.7)) * 1.4) * R * 0.2 * Math.sin(Math.min(1, idade / 0.9) * Math.PI) ; o.visible = s > 0.05; o.material = verde ? poV : poM; o.position.set(x + Math.cos(a) * r, y + (verde ? (i % 4) * R * 0.3 + Math.sin(idade * 9 + i) * 0.12 : idade * 2.2 * (1 + (i % 3))), z + Math.sin(a) * r); o.scale.setScalar(s); } },
    ventos(pos, T, vel = 60, raio = 13) { vento.forEach((o, i) => { const h = (k) => { const x = Math.sin(i * 91.7 + k * 17.3) * 43758.5; return x - Math.floor(x); }; o.visible = true; const a = h(1) * 6.283, r = raio * (0.55 + h(2) * 0.7); o.position.set(pos.x + Math.cos(a) * r, pos.y - 26 + ((T * vel * (0.7 + h(4) * 0.6) + h(3) * 60) % 60), pos.z + Math.sin(a) * r); o.scale.set(0.05, 5 + h(5) * 6, 0.05); }); },
  };
}

// ---------- HUD de jogo ----------
export const passa = (u) => { u = Math.max(0, Math.min(1, u)); const c = 2.4; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
export function placa(g, x, y, linhas, t, UI, { cor = '#ffe6b0', chip = null } = {}) {   // placa de madeira com borda dourada
  if (t < 0) return; const k = passa(t / 0.22); g.save(); g.translate(x, y); g.scale(k * UI, k * UI); g.textAlign = 'center'; g.textBaseline = 'middle';
  const tam = [58, 38]; let W = 0; linhas.forEach((l, i) => { g.font = `${tam[i]}px "Luckiest Guy"`; W = Math.max(W, g.measureText(l).width); }); if (chip) { g.font = '46px "Luckiest Guy"'; W += g.measureText(chip).width + 60; }
  W += 64; const H = linhas.length > 1 ? 134 : 92; const ret = (d, r) => { g.beginPath(); g.roundRect(-W / 2 + d, -H / 2 + d, W - d * 2, H - d * 2, r); };
  g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 18; g.shadowOffsetY = 8; g.fillStyle = '#1b0f16'; ret(0, 18); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = '#d9a441'; ret(5, 14); g.fill(); const gr = g.createLinearGradient(0, -H / 2, 0, H / 2); gr.addColorStop(0, '#5a3548'); gr.addColorStop(1, '#38202f'); g.fillStyle = gr; ret(10, 10); g.fill();
  g.lineJoin = 'round'; linhas.forEach((l, i) => { g.font = `${tam[i]}px "Luckiest Guy"`; const yy = linhas.length > 1 ? (i ? 34 : -20) : 6; let xx = 0; if (chip) { g.font = '46px "Luckiest Guy"'; const cw = g.measureText(chip).width + 34; xx = -cw / 2 - 8; g.fillStyle = '#e23b3b'; g.beginPath(); g.roundRect(W / 2 - 32 - cw, -30, cw, 60, 10); g.fill(); g.fillStyle = '#fff'; g.fillText(chip, W / 2 - 32 - cw / 2, 5); g.font = `${tam[i]}px "Luckiest Guy"`; } g.fillStyle = i ? '#ffffff' : cor; g.fillText(l, xx, yy); if (l[0] === '♥') { g.textAlign = 'left'; g.fillStyle = '#ff4a4a'; g.fillText('♥', xx - g.measureText(l).width / 2, yy); g.textAlign = 'center'; } }); g.restore(); }
export function legenda(g, L, A, UI, T, itens, alt = 0.86) {   // [t0, t1, texto, palavra amarela]
  const p = itens.find(p => T >= p[0] && T < p[1]); if (!p) return; const k = 0.8 + 0.2 * passa((T - p[0]) / 0.13), tam = 84 * UI * k; g.font = `900 ${tam}px Montserrat`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round'; g.lineWidth = tam * 0.24; g.strokeStyle = '#0d0810';
  const ws = p[2].toUpperCase().split(' '), sp = tam * 0.3, W = ws.reduce((s, w) => s + g.measureText(w).width + sp, -sp); const y = A * alt; if (W > L * 0.92) { const e = L * 0.92 / W; g.translate(L / 2 * (1 - e), y * (1 - e)); g.scale(e, e); } let x = L / 2 - W / 2; const xs = ws.map(w => { const r = x; x += g.measureText(w).width + sp; return r; });
  ws.forEach((w, i) => g.strokeText(w, xs[i], y)); ws.forEach((w, i) => { g.fillStyle = p[3] && p[3].toUpperCase().split(' ').includes(w) ? '#ffd91f' : '#fff'; g.fillText(w, xs[i], y); }); }
export function tituloCeu(g, L, A, UI, t, l1, l2, y = 0.2) {   // letras douradas que se formam de poeira
  if (t < 0) return; g.textAlign = 'center'; g.textBaseline = 'middle'; const u = Math.min(1, t / 0.7), x1 = L * (0.12 + 0.76 * u);
  g.save(); g.beginPath(); g.rect(0, 0, x1, A); g.clip(); [[l1, 78, 0], [l2, 128, 112]].forEach(([s, tam, dy]) => { g.font = `${tam * UI}px "Luckiest Guy"`; g.lineJoin = 'round'; const yy = A * y + dy * UI; g.lineWidth = 16 * UI; g.strokeStyle = '#7a3412'; g.strokeText(s, L / 2, yy + 5 * UI); const gr = g.createLinearGradient(0, yy - tam * UI / 2, 0, yy + tam * UI / 2); gr.addColorStop(0, '#fff0a8'); gr.addColorStop(0.55, '#ffc23a'); gr.addColorStop(1, '#f08a1c'); g.fillStyle = gr; g.fillText(s, L / 2, yy); }); g.restore();
  if (u < 1) for (let i = 0; i < 70; i++) { const h = (k) => { const x = Math.sin(i * 12.9 + k * 78.2) * 43758.5; return x - Math.floor(x); }; g.globalAlpha = 1 - h(1) * 0.7; g.fillStyle = h(4) > 0.5 ? '#ffe27a' : '#ffb02e'; g.beginPath(); g.arc(x1 + (h(1) * 190 - 20) * UI, A * y + (h(2) * 260 - 80) * UI, (2 + h(3) * 7) * UI, 0, 7); g.fill(); } }
