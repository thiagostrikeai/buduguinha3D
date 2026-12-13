// cena1_pov.js — Abertura do "anime que você mais assiste vira o seu poder" em DRONE + PRIMEIRA PESSOA, sem cortes.
// 0 a 9,4 s: drone desce pela cidade passando perto dos poderes (Goku voando, Deku socando a parede, clones do Naruto).
// 9,4 s: o drone entra na cabeça do Buduguinha e vira primeira pessoa: ele anda com o celular passando anime,
//        olha para cada amigo e apresenta o poder dele. No fim abre o app do aniversário: ERRO.
import { OPTS, equipa, efeitoPoder } from '/vizinhos/exemplo_poder_anime/personagens.js';

export default async function (C) {
  const { THREE, plano, olha, V, lerp, clamp, mistura, soma, anda, fx } = C;
  // todo ator que aparece só depois precisa ser chamado em todo quadro (o motor só carrega quem ele vê);
  // quem não está em cena no quadro fica escondido embaixo do chão
  const ELENCO = { Buduguinha: OPTS.Buduguinha, Emanuel: OPTS.Emanuel, EmanuelNormal: OPTS.EmanuelNormal, Ryan: OPTS.Ryan, Arthur: OPTS.Arthur, Lukas: OPTS.Lukas, Joana: OPTS.Joana };
  for (let i = 0; i < 7; i++) ELENCO['ArthurClone' + i] = OPTS.Arthur;
  const usados = new Set();
  const ator = (nome, ...r) => { usados.add(nome); return C.ator(nome, ...r); };
  const escondeResto = () => { for (const n in ELENCO) if (!usados.has(n)) C.ator(n, { x: 0, z: 0, ang: 0, y: -80 }, 'empe', 'neutro', null, false, ELENCO[n]); usados.clear(); };
  C.CAMERA_CALMA = true;
  C.chao({ cor: [56, 184, 62] });
  await C.cenario('cidade_luvas');
  const Y = 0.25, D = Math.PI / 180;
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const tr = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) { const [t1, v1] = K[i], [t0, v0] = K[i - 1]; if (t <= t1) return v0 + (v1 - v0) * (t1 === t0 ? 1 : ease((t - t0) / (t1 - t0))); } return K[K.length - 1][1]; };
  const lin = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) { const [t1, v1] = K[i], [t0, v0] = K[i - 1]; if (t <= t1) return v0 + (v1 - v0) * (t - t0) / (t1 - t0); } return K[K.length - 1][1]; };
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const nz = (t, s) => Math.sin(t * 13.1 + s) * 0.5 + Math.sin(t * 23.7 + s * 2.1) * 0.3 + Math.sin(t * 37.3 + s * 3.7) * 0.2;
  const pulso = (t, t0, w = 0.13) => Math.exp(-Math.pow((t - t0) / w, 2));
  const nuvens = () => { C.obj('Nuvem1', [-42, 36, -85], { esc: 1.7, id: 'n1' }); C.obj('Nuvem2', [34, 40, -95], { esc: 1.9, id: 'n2' }); C.obj('Nuvem3', [-4, 44, -110], { esc: 1.8, id: 'n3' }); };

  const T_POV = 9.4;
  // ---------- Buduguinha anda pela praça (de z 27 até z 13) ----------
  const bz = (T) => tr([[0, 29], [4.5, 29], [12.8, 13]], T);
  const andando = (T) => sm(4.4, 4.9, T) * (1 - sm(12.4, 12.9, T));

  // ---------- estações dos amigos no POV (todos olhando para o Budu em z 13) ----------
  const EST = { Emanuel: [0, 7.6], Arthur: [-3.4, 9.2], Joana: [3.4, 9.0], Lukas: [-6.0, 11.8], Ryan: [6.0, 11.6] };

  // ---------- objetos próprios (criados uma vez) ----------
  let O = null;
  const telaCv = document.createElement('canvas'); telaCv.width = 256; telaCv.height = 448;
  const telaG = telaCv.getContext('2d'); const telaTex = new THREE.CanvasTexture(telaCv); telaTex.colorSpace = THREE.SRGBColorSpace;
  function criaObjetos(cena) {
    O = {};
    const cel = new THREE.Group();
    const corpo = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.0, 0.07), new THREE.MeshStandardMaterial({ color: '#16181f', roughness: 0.35, metalness: 0.4 }));
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.9), new THREE.MeshBasicMaterial({ map: telaTex, toneMapped: false }));
    tela.position.z = 0.04; cel.add(corpo, tela); cena.add(cel); O.cel = cel;
    // braço de borracha da Joana
    const pele = new THREE.MeshStandardMaterial({ color: '#f6d2b0', roughness: 0.7 });
    const braco = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1, 14), pele);
    const manga = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1, 14), new THREE.MeshStandardMaterial({ color: '#d92626', roughness: 0.6 }));
    const mao = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), pele);
    for (const m of [braco, manga, mao]) { m.castShadow = true; cena.add(m); m.visible = false; }
    O.braco = braco; O.manga = manga; O.mao = mao;
    // Expansão de Domínio do Lukas
    const dom = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), new THREE.MeshBasicMaterial({ color: '#1a1240', transparent: true, opacity: 0.86, side: THREE.DoubleSide, depthWrite: false }));
    const domBorda = new THREE.Mesh(new THREE.SphereGeometry(1.01, 40, 24), new THREE.MeshBasicMaterial({ color: '#8b7cff', transparent: true, opacity: 0.35, side: THREE.FrontSide, depthWrite: false, wireframe: true }));
    dom.renderOrder = 5; domBorda.renderOrder = 6; cena.add(dom, domBorda); dom.visible = domBorda.visible = false; O.dom = dom; O.domBorda = domBorda;
  }
  function domino(pos, r, T) {
    const on = r > 0.05; O.dom.visible = O.domBorda.visible = on; if (!on) return;
    O.dom.position.copy(pos); O.domBorda.position.copy(pos); O.dom.scale.setScalar(r); O.domBorda.scale.setScalar(r * (1 + 0.01 * Math.sin(T * 9)));
    O.domBorda.rotation.y = T * 0.6;
  }
  const _a = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
  function entre(m, a, b, r = 1) { _a.copy(b).sub(a); const L = _a.length(); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(_up, _a.normalize()); m.scale.set(r, L, r); }

  // tela do celular: anime passando, depois o app do aniversário (ERRO)
  function desenhaTela(T) {
    const g = telaG, w = 256, h = 448;
    if (T < 27.4) {
      const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#ff9a3c'); sky.addColorStop(1, '#ffd36b'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3;
      for (let i = 0; i < 26; i++) { const a = i * 0.7 + T * 0.4, r0 = 60 + ((i * 37 + T * 400) % 140); g.beginPath(); g.moveTo(128 + Math.cos(a) * r0, 190 + Math.sin(a) * r0); g.lineTo(128 + Math.cos(a) * (r0 + 70), 190 + Math.sin(a) * (r0 + 70)); g.stroke(); }
      const bx = 128 + Math.sin(T * 3) * 30, by = 220 + Math.abs(Math.sin(T * 6)) * -14;
      g.fillStyle = '#ff7a00'; g.fillRect(bx - 26, by, 52, 70);                // corpo laranja
      g.fillStyle = '#f2c79c'; g.beginPath(); g.arc(bx, by - 20, 24, 0, 7); g.fill(); // cabeça
      g.fillStyle = '#ffd400'; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(bx + k * 10 - 8, by - 34); g.lineTo(bx + k * 12, by - 64 - Math.abs(k) * -6); g.lineTo(bx + k * 10 + 8, by - 34); g.fill(); }
      g.fillStyle = '#7dd3fc'; g.beginPath(); g.arc(bx + 44, by + 10, 18 + 3 * Math.sin(T * 20), 0, 7); g.fill();
      g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, h - 70, w, 70); g.fillStyle = '#fff'; g.font = '900 22px Montserrat'; g.fillText('EP. 128 - O CLONE', 14, h - 40);
      g.fillStyle = '#ff3b4a'; g.fillRect(14, h - 24, (w - 28) * ((T * 0.03) % 1), 6);
    } else {
      g.fillStyle = '#0e111a'; g.fillRect(0, 0, w, h); g.textAlign = 'center';
      g.fillStyle = '#ffd400'; g.font = '900 30px Montserrat'; g.fillText('PARABÉNS!', w / 2, 70); g.fillText('10 ANOS', w / 2, 106);
      g.fillStyle = '#cbd5e1'; g.font = '900 19px Montserrat'; g.fillText('ANIME MAIS ASSISTIDO:', w / 2, 170);
      if (T < 29.6) { g.strokeStyle = '#38bdf8'; g.lineWidth = 10; g.beginPath(); g.arc(w / 2, 260, 40, T * 8, T * 8 + 4.2); g.stroke(); g.fillStyle = '#94a3b8'; g.font = '900 18px Montserrat'; g.fillText('calculando...', w / 2, 340); }
      else { const sh = Math.sin(T * 60) * 6 * (1 - sm(29.6, 30.4, T)); g.strokeStyle = '#ff3b4a'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#ff3b4a'; g.font = '900 78px Montserrat'; g.fillText('ERRO', w / 2 + sh, 270); g.font = '900 20px Montserrat'; g.fillText('NENHUM PODER', w / 2, 330); }
      g.textAlign = 'left';
    }
    telaTex.needsUpdate = true;
  }

  // ---------- braço do Budu segurando o celular (pose achada medindo a mão) ----------
  const CEL = { RightShoulder: [40, 0, -40], RightElbow: [48, 0, 0] };
  const CEL_ALTO = { RightShoulder: [62, 0, -42], RightElbow: [40, 0, 0] };

  // ---------- câmera ----------
  const PK = { // POV: olho do Budu (yaw + = direita)
    yaw: [[T_POV, 0], [12.8, 0], [13.2, -40], [15.6, -40], [16.0, 40], [18.4, 40], [18.8, -74], [21.2, -74], [21.6, 74], [23.8, 74], [24.2, 0], [32, 0]],
    pitch: [[T_POV, -28], [10.3, -28], [10.9, -3], [12.8, -3], [13.2, -1], [24.2, -1], [25.6, 3], [27.0, 3], [27.5, -30], [28.8, -30], [29.3, -22], [32, -22]],
  };
  const DRONE_T = [0, 2.2, 3.6, 4.6, 6.6, 8.4, T_POV];
  // olhadinhas rápidas no POV: [início, graus para o lado, graus para cima, duração]
  const OLHADAS = [[10.0, 6, 2, 0.8], [11.0, 9, 1, 0.7], [11.9, -8, 2, 0.6], [14.5, -9, 3, 0.7], [15.0, 7, 0, 0.5], [17.8, -5, 2, 0.6],
    [19.5, 4, 12, 1.1], [22.0, -5, 3, 0.5], [24.8, 6, 2, 0.6], [25.3, -6, 1, 0.5], [28.0, 3, 2, 0.6]];
  const ACENOS = [9.6, 12.9, 15.9, 18.8, 21.6, 24.2, 27.3];                       // começo de cada fala: aceninho de cabeça
  const SUSTOS = [[17.15, 7, 5], [22.85, -6, 9], [26.32, 4, 6], [29.62, 0, -5]];  // braço da Joana, soco do Ryan, grito, ERRO
  // virada de cabeça com pequena sobra (passa um pouco e volta)
  const trBack = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) { const [t1, v1] = K[i], [t0, v0] = K[i - 1]; if (t <= t1) { const x = t1 === t0 ? 1 : (t - t0) / (t1 - t0); const c = 1.25, k2 = c * 1.525;
    const e = x < 0.5 ? (Math.pow(2 * x, 2) * ((k2 + 1) * 2 * x - k2)) / 2 : (Math.pow(2 * x - 2, 2) * ((k2 + 1) * (x * 2 - 2) + k2) + 2) / 2; return v0 + (v1 - v0) * e; } } return K[K.length - 1][1]; };

  plano(0, (u, T) => {
    C.luz('dia'); nuvens();
    const pov = T >= T_POV;
    if (window.__lente) window.__lente(pov ? 0.22 * sm(T_POV, T_POV + 0.4, T) : 0);

    // ===== Buduguinha (corpo; no POV a cabeça e o tronco somem porque a câmera está dentro) =====
    const zB = bz(T), w = andando(T);
    const passo = Math.abs(Math.sin(T * 7));
    const olhoAlt = Y + 4.62 + (pov ? passo * 0.07 * w : 0);
    // olho no POV
    // cabeça viva: viradas com um pouquinho de sobra, olhar que passeia, olhadinhas, aceno ao falar, balanço do passo e sustos
    const wan = pov ? 1 : 0;
    const passeiaY = 2.2 * Math.sin(T * 0.37 + 1) + 1.3 * Math.sin(T * 0.83 + 2) + 0.6 * Math.sin(T * 1.9 + 0.5);
    const passeiaP = 1.2 * Math.sin(T * 0.51) + 0.7 * Math.sin(T * 1.13 + 1) + 0.3 * Math.sin(T * 2.3);
    let olhY = 0, olhP = 0;
    for (const [t0, dy, dp, du] of OLHADAS) { const k = sm(t0, t0 + du * 0.3, T) * (1 - sm(t0 + du * 0.7, t0 + du, T)); olhY += dy * k; olhP += dp * k; }
    const aceno = ACENOS.reduce((s0, t0) => s0 + pulso(T, t0 + 0.15, 0.16), 0) * -3.2;
    let sY = 0, sP = 0; for (const [t0, dy, dp] of SUSTOS) { const k = T > t0 ? Math.exp(-(T - t0) * 5) * Math.sin(Math.min(Math.PI / 2, (T - t0) * 20)) : 0; sY += dy * k; sP += dp * k; }
    const passoP = 0.9 * Math.abs(Math.sin(T * 7)) * w;
    const yaw = (trBack(PK.yaw, T) + wan * (passeiaY + olhY + sY)) * D;
    const pit = (tr(PK.pitch, T) + wan * (passeiaP + olhP + aceno + sP - passoP)) * D;
    const dir = V(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), -Math.cos(yaw) * Math.cos(pit));
    const olho = V(Math.sin(T * 3.5) * 0.04 * w, olhoAlt, zB - 0.45);
    const alto = sm(28.8, 29.3, T);
    let poseB = soma(soma('empe', mistura(CEL, CEL_ALTO, alto)), { Neck: [pov ? 0 : -28, 0, 0] });
    const exB = w > 0 ? anda(T, 26 * w, 7) : null;
    let b = ator('Buduguinha', pes(0, zB, 0, Y), poseB, 'curioso', exB, false, OPTS.Buduguinha);
    if (b.partes.Head) {
      if (!O) criaObjetos(b.grupo.parent);
      if (pov) { // corpo embaixo do olho
        const h = b.ponto('Head'), alvoCab = olho.clone().addScaledVector(dir, -0.55);
        b = ator('Buduguinha', { ...pes(alvoCab.x - h.x, zB + (alvoCab.z - h.z), 0, Y + alvoCab.y - h.y) }, poseB, 'curioso', exB, false, OPTS.Buduguinha);
        b.partes.Head.visible = false; if (b.partes.UpperTorso) b.partes.UpperTorso.visible = false;
      } else { b.partes.Head.visible = true; if (b.partes.UpperTorso) b.partes.UpperTorso.visible = true; }
      // celular: preso ao corpo, um pouco à direita e abaixo do olho, tela virada para o rosto
      desenhaTela(T);
      const cp = V(lerp(0.17, 0.06, alto), Y + 4.62 + lerp(-1.0, -0.62, alto), zB - 0.45 - lerp(1.3, 1.15, alto));
      if (pov) cp.y += passo * 0.05 * w;
      O.cel.position.copy(cp); O.cel.visible = T < 31.95;   // some antes do próximo plano
      O.cel.lookAt(pov ? olho : V(0, Y + 4.7, zB - 0.2));
      if (T > 29.6) O.cel.rotateZ(Math.sin(T * 50) * 0.05 * (1 - sm(29.6, 30.3, T)));
    }

    // ===== DRONE: Goku voando perto da câmera =====
    if (T < 3.6) {
      const k = clamp((T - 0.5) / 2.9);
      const gx = lerp(40, -46, k), gz = lerp(63, 59, k), gy = 30 + Math.sin(T * 2) * 0.6;
      const em = ator('Emanuel', { ...olha(gx, gz, gx - 5, gz + 0.3, gy), inclina: -1.3 }, 'voa', 'gritando', null, false, OPTS.Emanuel);
      if (em.partes.Head) { fx.aura(em, T, { cor: '#facc15', forca: 0.9 }); fx.estrelas(em.ponto('LowerTorso', [0, 0, 2.5]).toArray(), T, { raio: 1.6, n: 18, cor: '#fde047' }); }
    } else {
      // Emanuel já na estação, ainda de cabelo preto (vira SSJ no grito)
      const ssj = T > 26.3;
      const [ex, ez] = EST.Emanuel;
      const grito = T > 25.4 && T < 27.2;
      const poseE = grito ? 'poder' : (T > 11 && T < 12.6 ? 'acena' : 'empe');
      const e = ator(ssj ? 'Emanuel' : 'EmanuelNormal', olha(ex, ez, 0, zB, Y), poseE, grito ? 'gritando' : (ssj ? 'orgulhoso' : 'feliz'), null, grito, ssj ? OPTS.Emanuel : OPTS.EmanuelNormal);
      if (e.partes.Head) {
        if (grito && !ssj) { fx.aura(e, T, { cor: '#fde047', forca: sm(25.4, 26.3, T) }); fx.estrelas(e.ponto('UpperTorso').toArray(), T, { raio: 2.2, n: 20, cor: '#fde047' }); }
        if (ssj) efeitoPoder(C, e, 'Emanuel', T);
        if (T > 26.2 && T < 26.8) { fx.clarao(0.75 * (1 - sm(26.3, 26.8, T)), '#fff7c2'); fx.anel(e.ponto('UpperTorso').toArray(), sm(26.3, 26.9, T), { cor: '#facc15', raio: 6, deitado: true }); }
        if (T > 26.3 && T < 26.4) C.tremor(26.3, 0.5);
      }
    }

    // ===== DRONE: Ryan (Deku) soca uma parede de caixotes =====
    const IMP = 4.45;
    {
      const crate = fx._solido('#c58b4a'), crateE = fx._solido('#8a5a2b');
      let n = 0;
      for (const yy of [0.8, 2.4, 4.0]) for (const zz of [42.3, 44, 45.7]) {
        const p0 = V(-17.2, Y + yy, zz - 20);
        let p = p0, rot = 0;
        if (T > IMP) { const dt = T - IMP, s = n * 1.7; p = V(p0.x - (10 + 4 * Math.sin(s)) * dt, p0.y + (6 + 3 * Math.cos(s * 1.3)) * dt - 9 * dt * dt, p0.z + (zz - 44) * 4 * dt + Math.sin(s * 2) * 2 * dt); rot = dt * (4 + n); }
        if (p.y > -2) { fx._caixa(crate, V(0, 0, 0), rot, p.x, p.y, p.z, 1.55, 1.55, 1.55); fx._caixa(crateE, V(0, 0, 0), rot, p.x, p.y, p.z, 1.6, 0.25, 1.6); }
        n++;
      }
      if (T < 7.0) {
        const pr = olha(-12.5, 24, -17, 24, Y);
        const ry = ator('Ryan', pr, T < 3.4 ? 'empe' : T < IMP - 0.1 ? 'guarda' : 'soco', T < IMP + 0.6 ? 'bravo' : 'rindo', null, T > IMP - 0.4 && T < IMP + 0.3, OPTS.Ryan);
        equipa(C, ry, 'Ryan');
        if (ry.partes.Head && T > 3.6 && T < 5.6) efeitoPoder(C, ry, 'Ryan', T);
        if (T > IMP && T < IMP + 0.8) { const uu = (T - IMP) / 0.8; fx.estouro([-16.6, Y + 2.4, 24], uu, { tam: 2.6, cor: '#d1fae5' }); fx.anel([-16.6, Y + 2.4, 24], uu, { raio: 7, cor: '#34f5b5' }); }
        if (T > IMP && T < IMP + 0.05) C.tremor(IMP, 0.45);
      }
    }

    // ===== DRONE: Arthur (Naruto) faz clones das sombras =====
    if (T < 8.0) {
      const [ax, az] = [11, 21];
      const a = ator('Arthur', olha(ax, az, ax - 4, az + 9, Y), T > 5.0 ? 'poder' : 'maosNaCintura', T > 5.0 ? 'gritando' : 'orgulhoso', null, T > 5.0 && T < 5.6, OPTS.Arthur);
      equipa(C, a, 'Arthur'); const r0 = a.partes.RightHand?.getObjectByName('Rasengan'); if (r0) r0.visible = false;
      const CL = [[-3.2, -1.2], [3.2, -1.0], [-1.8, -3.4], [1.9, -3.5], [-4.4, -4.0], [4.6, -3.6], [0, -5.4]];
      CL.forEach(([dx, dz], i) => {
        const tp = 5.3 + i * 0.22;
        if (T > tp) {
          const c = ator('ArthurClone' + i, olha(ax + dx, az + dz, ax - 4, az + 9, Y), i % 2 ? 'vitoria' : 'maosNaCintura', i % 3 ? 'rindo' : 'orgulhoso', null, false, OPTS.Arthur);
          equipa(C, c, 'Arthur'); const rr = c.partes.RightHand?.getObjectByName('Rasengan'); if (rr) rr.visible = false;
        }
        if (T > tp - 0.05 && T < tp + 0.6) fx.estouro([ax + dx, Y + 2.5, az + dz], (T - tp + 0.05) / 0.65, { tam: 2.0, cor: '#f8fafc' });
      });
    } else {
      // Arthur na estação: Rasengan na hora da apresentação + 2 clones
      const [ax, az] = EST.Arthur;
      const ras = T > 13.6;
      const a = ator('Arthur', olha(ax, az, 0, zB, Y), T > 11 && T < 12.6 ? 'acena' : ras ? 'vitoria' : 'empe', ras ? 'rindo' : 'feliz', null, false, OPTS.Arthur);
      equipa(C, a, 'Arthur'); const r0 = a.partes.RightHand?.getObjectByName('Rasengan'); if (r0) r0.visible = ras;
      if (a.partes.Head && ras) { efeitoPoder(C, a, 'Arthur', T); if (T < 14.3) fx.anel(a.ponto('UpperTorso').toArray(), (T - 13.6) / 0.7, { cor: '#38bdf8', raio: 4.2, deitado: true }); }
      for (const [i, dx] of [[0, -1.9], [1, 1.9]]) {
        const tp = 14.4 + i * 0.2;
        if (T > tp && T < 24) { const c = ator('ArthurClone' + i, olha(ax + dx, az - 1.0, 0, zB, Y), 'maosNaCintura', 'rindo', null, false, OPTS.Arthur); equipa(C, c, 'Arthur'); const rr = c.partes.RightHand?.getObjectByName('Rasengan'); if (rr) rr.visible = false; }
        if (T > tp - 0.05 && T < tp + 0.6) fx.estouro([ax + dx, Y + 2.5, az - 1.0], (T - tp + 0.05) / 0.65, { tam: 3.0, cor: '#f8fafc' });
      }
    }

    // ===== Lukas: domínio ao fundo no drone; no POV o domínio engole a câmera =====
    {
      const droneLukas = T < 7.0;
      const [lx, lz] = droneLukas ? [-22, 2] : EST.Lukas;
      const ativa = droneLukas ? T > 0.8 : (T > 19.4 && T < 21.4);
      const l = ator('Lukas', olha(lx, lz, droneLukas ? 0 : 0, droneLukas ? 40 : zB, Y), ativa ? 'poder' : (T > 11 && T < 12.6 ? 'acena' : 'bracosCruzados'), ativa ? 'esperto' : 'feliz', null, false, OPTS.Lukas);
      equipa(C, l, 'Lukas');
      if (l.partes.Head && O) {
        let r = 0;
        if (droneLukas) r = 6.5 * sm(0.8, 1.8, T) * (1 - sm(6.0, 6.8, T)) * (1 + 0.04 * Math.sin(T * 5));
        else r = 11 * sm(19.6, 20.3, T) * (1 - sm(20.9, 21.4, T));
        domino(V(lx, Y + 1.2, lz), r, T);
        if (ativa) efeitoPoder(C, l, 'Lukas', T);
        if (!droneLukas && r > 6.5) { fx.estrelas(olho.toArray(), T, { raio: 5, n: 40, cor: '#c4b5fd' }); fx.clarao(0.18, '#2e1065'); }
      }
    }

    // ===== Joana: braço de borracha que estica até a cara do Budu =====
    if (T > 3.0) {
      const [jx, jz] = EST.Joana;
      const est = sm(16.6, 17.2, T) * (1 - sm(17.7, 18.3, T));
      const j = ator('Joana', olha(jx, jz, 0, zB, Y), T > 11 && T < 12.6 ? 'acena' : est > 0 ? 'aponta' : (T > 15.8 && T < 18.4 ? 'feliz' : 'empe'), est > 0 ? 'rindo' : 'feliz', null, false, OPTS.Joana);
      equipa(C, j, 'Joana');
      if (j.partes.Head && O) {
        const vis = est > 0.02;
        for (const nm of ['RightUpperArm', 'RightLowerArm', 'RightHand']) if (j.partes[nm]) j.partes[nm].visible = !vis;
        O.braco.visible = O.manga.visible = O.mao.visible = vis;
        if (vis) {
          const omb = j.ponto('RightUpperArm', [0, 0.45, 0]);
          const alvo = O.cel.position.clone().add(V(0.05, 0.25, 0.08));   // a mão de borracha vai pegar o celular do Budu
          const ponta = omb.clone().lerp(alvo, est);
          const meio = omb.clone().lerp(ponta, 0.12);
          entre(O.manga, omb, meio, 1); entre(O.braco, meio, ponta, 1);
          O.mao.position.copy(ponta); O.mao.lookAt(olho);
        }
        if (T > 17.15 && T < 17.25) C.tremor(17.2, 0.3);
      }
    }

    // ===== Ryan na estação: soco que manda a onda até a câmera =====
    if (T >= 7.0) {
      const [rx, rz] = EST.Ryan, S2 = 22.6;
      const r = ator('Ryan', olha(rx, rz, 0, zB, Y), T > 11 && T < 12.6 ? 'acena' : T > 21.7 && T < S2 - 0.1 ? 'guarda' : T >= S2 - 0.1 && T < 23.6 ? 'soco' : 'maosNaCintura', T > 21.7 && T < 23.6 ? 'bravo' : 'feliz', null, false, OPTS.Ryan);
      equipa(C, r, 'Ryan');
      if (r.partes.Head && T > 21.7 && T < 23.6) efeitoPoder(C, r, 'Ryan', T);
      if (T > S2 && T < S2 + 0.7) { const uu = (T - S2) / 0.7; const de = r.ponto('RightHand'); const p = de.clone().lerp(olho, uu * 0.85); fx.anel(p.toArray(), 0.3 + uu * 0.5, { raio: 1.5 + uu * 3, cor: '#34f5b5' }); fx.estouro(de.toArray(), uu, { tam: 2.2, cor: '#d1fae5' }); }
      if (T > S2 + 0.25 && T < S2 + 0.35) { C.tremor(S2 + 0.3, 0.6); }
      if (T > S2 + 0.25 && T < S2 + 0.6) fx.clarao(0.35 * (1 - sm(S2 + 0.25, S2 + 0.6, T)), '#ffffff');
    }

    // ===== transição drone → cabeça (clarão rápido) e ERRO =====
    if (T > T_POV - 0.15 && T < T_POV + 0.35) fx.clarao(0.55 * (1 - sm(T_POV - 0.05, T_POV + 0.35, T)), '#ffffff');
    if (T > 29.6 && T < 29.7) C.tremor(29.6, 0.35);
    if (T > 31.4) fx.clarao(sm(31.4, 32, T), '#000000');

    // ===== câmera =====
    if (!pov) {
      const f = lin(DRONE_T.map((t, i) => [t, i / (DRONE_T.length - 1)]), T);
      const fe = f < 0.8 ? f : 0.8 + 0.2 * ease((f - 0.8) / 0.2);
      const fimDir = V(0, Math.sin(-28 * D), -Math.cos(-28 * D));
      const olhoFim = V(0, olhoAlt, bz(T_POV) - 0.45);
      const pos = new THREE.CatmullRomCurve3([V(10, 58, 112), V(3, 42, 68), V(-1, 28, 42), V(-3, 12, 32), V(8, 6.5, 28.5), V(0.4, 5.6, bz(8.4) + 3.4), olhoFim], false, 'centripetal').getPoint(fe);
      const alvo = new THREE.CatmullRomCurve3([V(0, 18, 30), V(-8, 30, 58), V(-12, 6, 26), V(-15.5, 3, 24), V(11, 3, 20), V(0, 4.2, bz(8.4) - 6), olhoFim.clone().addScaledVector(fimDir, 6)], false, 'centripetal').getPoint(fe);
      const fov = lerp(58, 72, sm(6.6, T_POV, T)) - pulso(T, 2.0) * 6 - pulso(T, IMP + 0.08) * 8 - pulso(T, 5.4) * 5;
      escondeResto();
      return { pos, alvo, fov, roll: Math.sin(T * 0.8) * 0.03 * (1 - f), livre: true };
    }
    escondeResto();
    const punch = pulso(T, 13.7) * 7 + pulso(T, 17.2) * 9 + pulso(T, 20.1, 0.2) * 6 + pulso(T, 22.9) * 9 + pulso(T, 26.35) * 10 + pulso(T, 29.65) * 12;
    return { pos: olho, alvo: olho.clone().addScaledVector(dir, 6), fov: 92 - punch, roll: Math.sin(T * 1.1) * 0.014 + Math.sin(T * 0.43 + 2) * 0.01 + Math.sin(T * 3.5) * 0.02 * w + (sY * -0.004), livre: true };
  }, { livre: true });
}

function pes(x, z, ang, y) { return { x, z, ang, y }; }
