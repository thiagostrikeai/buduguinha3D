// r6.js: bonecos Roblox R6 clássicos (corpo de blocos) com os cabelos reais do pacote,
// camisa do Buduguinha pelo template oficial (585x559) e rostos de meme do pack ALTIWYRE.
// Uso na cena:  const R = await criaR6(C);  const b = R.ator('Budu', pes, pose, 'rindo', extra, { doador: 'Buduguinha', camisa: 'budu' });
// O objeto devolvido tem pes, altura() e ponto(), então C.enquadra funciona igual.

// rosto por reação: a 1ª é a principal; se dois na mesma cena fazem a mesma reação, o segundo pega a próxima (vizinhas na cartilha)
export const ROSTO_MEME = {
  feliz: [2, 47, 48, 117, 127], falando: [11, 1, 20, 102, 113], chora: [77, 22, 21, 66], rindo: [59, 58, 95, 34, 10],
  neutro: [1, 14, 23, 91, 38], susto: [18, 19, 52, 74, 26], nervoso: [13, 15, 16, 20, 136], triste: [75, 115, 41, 108, 67],
  bravo: [62, 61, 92, 133, 134], gritando: [28, 27, 29, 104, 87], esperto: [81, 95, 82, 128, 129],
  orgulhoso: [103, 70, 86, 128], desconfiado: [140, 7, 30, 83, 93], maligno: [12, 5, 95, 130], curioso: [20, 91, 25, 100],
  tedio: [83, 8, 17, 6, 93], dormindo: [56, 106, 38, 51],
};

const TPL = { W: 585, H: 559,
  torso: { f: [231, 74, 128, 128], b: [427, 74, 128, 128], r: [361, 74, 64, 128], l: [165, 74, 64, 128], u: [231, 8, 128, 64], d: [231, 204, 128, 64] },
  bDir: { f: [217, 355, 64, 128], b: [85, 355, 64, 128], r: [19, 355, 64, 128], l: [151, 355, 64, 128], u: [217, 289, 64, 64], d: [217, 485, 64, 64] },
  bEsq: { f: [308, 355, 64, 128], b: [440, 355, 64, 128], r: [374, 355, 64, 128], l: [506, 355, 64, 128], u: [308, 289, 64, 64], d: [308, 485, 64, 64] },
};

export async function criaR6(C) {
  const THREE = C.THREE, cena = C.fx.cena, rad = (g) => g * Math.PI / 180;
  const img = (src) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });
  const pack = await (await fetch('/assets/rostos/pack.json')).json();

  // ---------- camisa do Buduguinha: branco do template vira pele ----------
  const PELE = '#e9b891';
  const camisaBudu = await img('/assets/roupas/buduguinha_shirt.jpg');
  const cvC = document.createElement('canvas'); cvC.width = TPL.W; cvC.height = TPL.H; const gC = cvC.getContext('2d'); gC.drawImage(camisaBudu, 0, 0);
  { const d = gC.getImageData(0, 0, TPL.W, TPL.H), p = d.data, pe = new THREE.Color(PELE);
    for (let i = 0; i < p.length; i += 4) { const px = (i / 4) % TPL.W, py = Math.floor(i / 4 / TPL.W); if (!(py >= 440 || (py < 74 && px > 225 && px < 365))) continue; if (p[i] > 228 && p[i + 1] > 228 && p[i + 2] > 228) { p[i] = pe.r * 255; p[i + 1] = pe.g * 255; p[i + 2] = pe.b * 255; } }
    gC.putImageData(d, 0, 0); }
  const texCamisa = new THREE.CanvasTexture(cvC); texCamisa.colorSpace = THREE.SRGBColorSpace; texCamisa.anisotropy = 8;

  // moldes de roupa do Roblox (camisa ou calça), qualquer tamanho: normaliza para 585x559.
  // peleNoBranco: área do molde onde o branco vira pele (ex. { y0: 420 } = punhos e mãos), como a transparência no Roblox
  const MOLDES = {};
  async function carregaMolde(nome, url, { peleNoBranco = null, pele = PELE } = {}) {
    const im = await img(url); const cv = document.createElement('canvas'); cv.width = TPL.W; cv.height = TPL.H; const g = cv.getContext('2d');
    g.drawImage(im, 0, 0, TPL.W, TPL.H);
    if (peleNoBranco) { const d = g.getImageData(0, 0, TPL.W, TPL.H), p = d.data, pe = new THREE.Color(pele);
      for (let i = 0; i < p.length; i += 4) { const px = (i / 4) % TPL.W, py = Math.floor(i / 4 / TPL.W);
        if (py < (peleNoBranco.y0 ?? 0)) continue; if (p[i] > 225 && p[i + 1] > 225 && p[i + 2] > 225) { p[i] = pe.r * 255; p[i + 1] = pe.g * 255; p[i + 2] = pe.b * 255; } }
      g.putImageData(d, 0, 0); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    MOLDES[nome] = new THREE.MeshStandardMaterial({ map: t, roughness: 0.62 });
  }

  // caixa com UV de cada face apontando para um retângulo do template (+X, -X, +Y, -Y, +Z, -Z). O boneco olha para -Z.
  const caixaTpl = (sx, sy, sz, R) => {
    const g = new THREE.BoxGeometry(sx, sy, sz), uv = g.attributes.uv;
    [R.r, R.l, R.u, R.d, R.b, R.f].forEach(([x, y, w, h], f) => {
      const u0 = x / TPL.W, u1 = (x + w) / TPL.W, v0 = 1 - (y + h) / TPL.H, v1 = 1 - y / TPL.H;
      const q = [[u0, v1], [u1, v1], [u0, v0], [u1, v0]]; for (let k = 0; k < 4; k++) uv.setXY(f * 4 + k, ...q[k]);
    });
    return g;
  };
  const GEO = { torsoT: caixaTpl(2, 2, 1, TPL.torso), bDirT: caixaTpl(1, 2, 1, TPL.bDir), bEsqT: caixaTpl(1, 2, 1, TPL.bEsq), bloco2: new THREE.BoxGeometry(2, 2, 1), bloco1: new THREE.BoxGeometry(1, 2, 1) };
  // bordas levemente arredondadas no visual: um chanfro fino por cima (sombra de contato do Roblox)
  // cabeça clássica: cilindro de quinas redondas
  { const pts = [], r = 0.62, h = 0.6, q = 0.2;
    pts.push(new THREE.Vector2(0, -h)); for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI / 2; pts.push(new THREE.Vector2(r - q + Math.cos(a) * q, -h + q + Math.sin(a) * q)); }
    for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; pts.push(new THREE.Vector2(r - q + Math.cos(a) * q, h - q + Math.sin(a) * q)); } pts.push(new THREE.Vector2(0, h));
    GEO.cabeca = new THREE.LatheGeometry(pts, 48); GEO.cabeca.computeVertexNormals();
    GEO.rosto = new THREE.CylinderGeometry(r + 0.004, r + 0.004, 2 * h - 2 * q + 0.02, 32, 1, true, Math.PI - 1.05, 2.1); }

  // ---------- rostos ----------
  const rostos = {};
  const texRosto = async (m) => {
    if (rostos[m]) return rostos[m];
    const im = await img(`/assets/rostos/${pack.MEME[m - 1]}.png`);
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512; const g = cv.getContext('2d');
    g.translate(512, 0); g.scale(-1, 1); g.drawImage(im, -40, 40, 592, 432);   // cilindro lê a imagem espelhada; achata um pouco para a faixa do rosto
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return (rostos[m] = new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }));
  };
  await Promise.all([...new Set(Object.values(ROSTO_MEME).flat())].map(texRosto));
  const escolhe = (nome, quem) => {      // mesma reação no mesmo plano não repete rosto
    if (typeof nome === 'object' && nome.m) return nome.m;
    const lista = ROSTO_MEME[nome] || ROSTO_MEME.neutro;
    const chave = quem + ':' + nome;
    if (!escolhe.mapa[chave]) { const m = lista.find(n => !escolhe.tomados.has(n)) ?? lista[0]; escolhe.tomados.add(m); escolhe.mapa[chave] = m; }
    return escolhe.mapa[chave];
  };
  escolhe.mapa = {}; escolhe.tomados = new Set();
  const novoPlano = () => { escolhe.mapa = {}; escolhe.tomados = new Set(); };

  const mat = (cor) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.55 });
  const bonecos = {};

  function monta(nome, o) {
    const donor = C.ator(o.doador, { x: 0, z: -9999, y: -500, ang: 0 }, 'empe', 'neutro', null, false, { semLuva: true });
    if (!donor.partes?.Head) return null;     // ainda descobrindo
    donor.grupo.visible = false;
    const raiz = new THREE.Group(); raiz.name = 'R6_' + nome; cena.add(raiz);
    const pele = mat(o.pele || PELE);
    const mCam = o.camisa === 'budu' ? new THREE.MeshStandardMaterial({ map: texCamisa, roughness: 0.6 }) : MOLDES[o.camisa];
    const mCal = MOLDES[o.calca];
    // tronco: camisa por cima da calça; sem camisa de molde, a parte de cima da calça (ex. corpo musculoso) aparece
    const camisa = mCam || (o.camisa ? mat(o.camisa) : mCal) || mat('#888');
    const calca = mCal || mat(o.calca || '#18181c');
    const tpl = !!mCam || (!o.camisa && !!mCal);
    const braçoTpl = !!mCam;
    const junta = (x, y, z) => { const j = new THREE.Group(); j.position.set(x, y, z); return j; };
    const malha = (geo, m, y = -1) => { const k = new THREE.Mesh(geo, m); k.position.y = y; k.castShadow = k.receiveShadow = true; return k; };
    // quadril na altura 2 (pernas de 2 studs); torso de 2 a 4; cabeça a partir de 4
    const torso = junta(0, 3, 0); raiz.add(torso); torso.add(malha(tpl ? GEO.torsoT : GEO.bloco2, camisa, 0));
    // braço com manga: em cor lisa, a parte de baixo do braço é pele se mangaCurta
    const braco = (lado) => {
      const j = junta(lado * 1.5, 0.5, 0); torso.add(j);
      if (braçoTpl) j.add(malha(lado > 0 ? GEO.bDirT : GEO.bEsqT, camisa));
      else if (tpl && !mCam) j.add(malha(GEO.bloco1, pele));
      else if (o.mangaCurta) { const a = malha(new THREE.BoxGeometry(1, 0.8, 1), camisa, -0.4); const b = malha(new THREE.BoxGeometry(0.98, 1.2, 0.98), pele, -1.4); j.add(a, b); }
      else j.add(malha(GEO.bloco1, camisa));
      return j;
    };
    const bD = braco(1), bE = braco(-1);
    const perna = (lado) => { const j = junta(lado * 0.5, 2, 0); raiz.add(j); j.add(malha(mCal ? (lado > 0 ? GEO.bDirT : GEO.bEsqT) : GEO.bloco1, calca)); return j; };
    const pD = perna(1), pE = perna(-1);
    const pescoco = junta(0, 1, 0); torso.add(pescoco);
    const cab = new THREE.Group(); cab.position.y = 0.62; pescoco.add(cab);
    cab.add(malha(GEO.cabeca, pele, 0));
    const face = new THREE.Mesh(GEO.rosto, rostos[2]); face.renderOrder = 2; cab.add(face);
    // cabelo real: copia as malhas presas na cabeça do doador, na mesma posição relativa (escala pela cabeça)
    const hs = donor.def.partes.Head.s, k = 1.24 / hs[1];
    const cabelo = new THREE.Group(); cabelo.scale.setScalar(k * (o.escCabelo || 1)); cabelo.position.y = o.cabeloY || 0; cab.add(cabelo);
    donor.partes.Head.children.forEach((m, i) => {
      if (m === donor.placa || (m.isMesh && m.matrixAutoUpdate && i === 0)) return;   // a cabeça R15 e a placa do rosto ficam de fora
      if (m.isMesh && m.matrixAutoUpdate && !m.children.length && m.geometry?.type === 'LatheGeometry') return;
      const c = m.clone(true);
      c.traverse(k => { if (k.isMesh) { k.material = k.material.clone(); k.castShadow = true; if (o.corCabelo) { k.material.vertexColors = false; k.material.color.set(o.corCabelo); } } });
      cabelo.add(c);
    });
    return { nome, raiz, torso, bD, bE, pD, pE, pescoco, cab, face, calca, pes: { x: 0, z: 0, y: 0, ang: 0 } };
  }

  function posa(b, pes, pose, rosto, extra, T, fala) {
    const P = typeof pose === 'string' ? (C.POSES[pose] || C.POSES.empe) : pose;
    const J = {}; for (const src of [P, extra || {}]) for (const n in src) { const v = src[n]; J[n] = (J[n] || [0, 0, 0]).map((x, i) => x + v[i]); }
    const g = (n) => J[n] || [0, 0, 0];
    const s = b.semente, resp = Math.sin(T * 2.2 + s) * 0.5 + 0.5;
    b.raiz.position.set(pes.x, (pes.y || 0) + (pes.pulo || 0), pes.z); b.raiz.rotation.set(pes.inclina || 0, pes.ang || 0, 0, 'YXZ');
    // ombros: X levanta para a frente, Z abre (direito +, esquerdo -). Cotovelo do R15 vira um pouco mais de ombro.
    const ombro = (j, v, cot, lado) => { j.rotation.set(rad(v[0] + cot[0] * 0.45 + Math.sin(T * 1.7 + s + lado) * 2), rad(v[1]), rad(v[2] + lado * (1.5 + resp * 1.5)), 'XYZ'); };
    ombro(b.bD, g('RightShoulder'), g('RightElbow'), 1); ombro(b.bE, g('LeftShoulder'), g('LeftElbow'), -1);
    const quad = (j, v) => j.rotation.set(rad(v[0]), rad(v[1]), rad(v[2]), 'XYZ');
    quad(b.pD, g('RightHip')); quad(b.pE, g('LeftHip'));
    const w = g('Waist'); b.torso.rotation.set(rad(w[0]), rad(w[1]), rad(w[2]));
    b.torso.position.y = 3 + resp * 0.03;
    const n = g('Neck'); b.pescoco.rotation.set(rad(-n[0] * 0.8 + Math.sin(T * 0.9 + s) * 2), rad(n[1] + Math.sin(T * 0.6 + s * 2) * 5), rad(n[2] + Math.sin(T * 1.1 + s) * 1.5), 'YXZ');
    const m = escolhe(rosto, b.nome);
    b.face.material = rostos[fala ? (Math.floor(T * 7) % 2 ? m : ROSTO_MEME.falando[0]) : m] || rostos[m];
  }

  const R = {
    ator(nome, pes, pose = 'empe', rosto = 'neutro', extra = null, o = {}) {
      if (!bonecos[nome]) { const b = monta(nome, o); if (!b) return { pes, altura: () => 5.25, ponto: () => C.V(pes.x, 5, pes.z) }; b.semente = nome.length * 1.7; bonecos[nome] = b; }
      const b = bonecos[nome]; b.raiz.visible = true; b.usado = true; b.pes = pes; const esc = o.escala || 1; b.raiz.scale.setScalar(esc);
      posa(b, pes, pose, rosto, extra, C.T, o.fala);
      { const k = o.sumir || 0, m = b.calca; if (!m.userData.proprio) { b.calca = m.clone(); b.pD.children[0].material = b.calca; b.pE.children[0].material = b.calca; b.calca.userData.proprio = 1; }   // pernas somem (some pelos pés)
        if (b.calca.transparent !== (k > 0)) { b.calca.transparent = k > 0; b.calca.needsUpdate = true; } b.calca.opacity = 1 - k; b.calca.depthWrite = k < 0.5; }
      { // sumirCorpo: tronco e braços ficam transparentes; soCabeca: só a cabeça (e o cabelo/boné) aparece
        const k = o.sumirCorpo || 0;
        if (!b.camProp) { const m0 = b.torso.children[0].material; b.camProp = m0.clone(); b.torso.children[0].material = b.camProp; for (const j of [b.bD, b.bE]) j.traverse(x => { if (x.isMesh) { x.material = x.material === m0 ? b.camProp : x.material.clone(); } }); }
        const mats = new Set([b.camProp]); for (const j of [b.bD, b.bE]) j.traverse(x => { if (x.isMesh) mats.add(x.material); });
        for (const m of mats) { if (m.transparent !== (k > 0)) { m.transparent = k > 0; m.needsUpdate = true; } m.opacity = 1 - k; m.depthWrite = k < 0.5; }
        const v = !o.soCabeca; b.torso.children[0].visible = v; b.bD.visible = v; b.bE.visible = v; b.pD.visible = v; b.pE.visible = v; }
      return { pes, raiz: b.raiz, altura: () => 5.25 * esc, ponto: (parte = 'Head', off = [0, 0, 0]) => { b.raiz.updateMatrixWorld(true); return new THREE.Vector3(...off).applyMatrix4(b.cab.matrixWorld); } };
    },
    // chamar no começo de cada plano: esconde quem não está nele e zera a escolha de rostos
    molde: carregaMolde,
    inicio() { for (const n in bonecos) bonecos[n].raiz.visible = false; novoPlano(); },
  };
  return R;
}
