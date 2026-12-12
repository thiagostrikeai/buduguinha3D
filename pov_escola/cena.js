// Teste POV (primeira pessoa, plano-sequência sem cortes): a câmera é a cabeça do Buduguinha.
// Sala de aula montada com caixas (fx._caixa), alunos e professora do catálogo, simulado de terremoto.
export default async function (C) {
  const { plano, V, ator, pes, olha, fx, lerp, clamp, mistura, soma, anda, THREE } = C;
  const D = Math.PI / 180;
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const tr = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) { const [t1, v1] = K[i], [t0, v0] = K[i - 1]; if (t <= t1) return v0 + (v1 - v0) * (t1 === t0 ? 1 : ease((t - t0) / (t1 - t0))); } return K[K.length - 1][1]; };
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const nz = (t, s) => Math.sin(t * 13.1 + s) * 0.5 + Math.sin(t * 23.7 + s * 2.1) * 0.3 + Math.sin(t * 37.3 + s * 3.7) * 0.2;

  C.chao({ cor: [143, 155, 181] });
  // ---------- texturas (uma vez) ----------
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }); };
  const mLousa = tex(1400, 450, (g, w, h) => { g.fillStyle = '#2f6b4f'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 60; i++) g.fillRect((i * 97) % w, (i * 53) % h, 90, 3);
    g.fillStyle = '#f4f1e6'; g.font = '86px "Luckiest Guy"'; g.fillText('PROVA DE MATEMÁTICA', 60, 120); g.font = '58px "Luckiest Guy"'; g.fillText('10:00 - 11:30', 64, 210); g.fillText('2x + 5 = 17     x = ?', 64, 310); g.fillText('SEM CONVERSA!', 64, 400);
    g.font = '70px "Luckiest Guy"'; g.fillText('BOA SORTE :)', 950, 400); });
  const mProva = tex(512, 680, (g, w, h) => { g.fillStyle = '#ece6d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#222'; g.font = '40px "Luckiest Guy"'; g.fillText('PROVA - MATEMÁTICA', 30, 64); g.font = '30px "Luckiest Guy"'; g.fillText('Nome: Budu', 30, 110);
    g.strokeStyle = '#999'; g.lineWidth = 4; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(30, 160 + i * 62); g.lineTo(290, 160 + i * 62); g.stroke(); for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(340 + j * 40, 155 + i * 62, 13, 0, 7); g.stroke(); if ((i * 3 + j) % 5 === 0) { g.fillStyle = '#222'; g.fill(); } } } });
  const mSaida = tex(256, 96, (g, w, h) => { g.fillStyle = '#2fa36b'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '70px "Luckiest Guy"'; g.textAlign = 'center'; g.fillText('SAÍDA', w / 2, 78); });
  mSaida.emissive = new THREE.Color('#2fa36b'); mSaida.emissiveIntensity = 0.6;
  const mRelogio = tex(256, 256, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = '#222'; g.stroke(); g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 50); g.moveTo(128, 128); g.lineTo(186, 150); g.stroke(); });
  const mCartaz = tex(256, 330, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9433b'; g.fillRect(0, 0, w, 74); g.fillStyle = '#fff'; g.font = '46px "Luckiest Guy"'; g.fillText('REGRAS', 40, 56); g.fillStyle = '#333'; g.font = '30px "Luckiest Guy"'; ['1. Silêncio', '2. Respeito', '3. Mesa limpa'].forEach((s, i) => g.fillText(s, 20, 140 + i * 58)); });

  const S = (c, e) => fx._solido(c, e ? { emissive: e, emissiveIntensity: 0.9 } : {});
  const caixa = (m, x, y, z, sx, sy, sz, sombra = true) => { const o = fx._caixa(m, V(0, 0, 0), 0, x, y, z, sx, sy, sz); if (!sombra) o.castShadow = false; return o; };

  // ---------- sala ----------
  const XL = -15, XR = 15, ZF = -24, ZB = 7, H = 11;
  const COLS = [-10.5, -5.25, 0, 5.25, 10.5], ROWS = [0, -5.5, -11, -16.5];
  const vazio = (x, z) => (x === -10.5 && z === -16.5) || (x === 10.5 && z === -11);
  function sala(T, qa) {
    const parede = S('#efe6cf'), teto = S('#d8d4cb'), rod = S('#7d8aa8'), mad = S('#6b4a2e');
    caixa(parede, 0, H / 2, ZF - 0.2, XR - XL, H, 0.4, false); caixa(parede, 0, H / 2, ZB + 0.2, XR - XL, H, 0.4, false);
    caixa(S('#e8dfc8'), XL - 0.2, H / 2, (ZF + ZB) / 2, 0.4, H, ZB - ZF, false); caixa(S('#e8dfc8'), XR + 0.2, H / 2, (ZF + ZB) / 2, 0.4, H, ZB - ZF, false);
    caixa(teto, 0, H + 0.2, (ZF + ZB) / 2, XR - XL + 1, 0.4, ZB - ZF + 1, false);
    caixa(rod, 0, 0.3, ZF + 0.05, XR - XL, 0.6, 0.1, false); caixa(rod, XL + 0.05, 0.3, (ZF + ZB) / 2, 0.1, 0.6, ZB - ZF, false); caixa(rod, XR - 0.05, 0.3, (ZF + ZB) / 2, 0.1, 0.6, ZB - ZF, false);
    for (let x = -12; x <= 12; x += 4) caixa(S('#7f8aa6'), x, 0.02, (ZF + ZB) / 2, 0.08, 0.04, ZB - ZF, false);
    for (let z = ZF + 3; z < ZB; z += 4) caixa(S('#7f8aa6'), 0, 0.02, z, XR - XL, 0.04, 0.08, false);
    // lâmpadas do teto (piscam no terremoto)
    for (let x = -9; x <= 9; x += 6) for (let z = -20; z <= 4; z += 6) {
      const pisca = qa > 0 && Math.sin(T * 31 + x + z * 1.3) > 0.3 ? 0.45 : 1;
      caixa(S(pisca < 1 ? '#a8a69c' : '#fffbee', pisca < 1 ? null : '#fff6dc'), x, H - 0.05, z, 3.2, 0.12, 1.4, false);
    }
    // frente: lousa, porta, saída, relógio, alto-falante, cartaz
    caixa(mad, -3, 5.8, ZF + 0.1, 15, 5.2, 0.2, false); caixa(mLousa, -3, 5.8, ZF + 0.22, 14.4, 4.6, 0.05, false);
    caixa(mad, -3, 3.15, ZF + 0.45, 15, 0.2, 0.7);
    caixa(S('#4d6fa8'), 9.5, 3.4, ZF + 0.15, 3.2, 6.8, 0.3); caixa(S('#f4f7ff', '#ffffff'), 9.5, 4.6, ZF + 0.32, 0.5, 2.2, 0.05, false); caixa(S('#cfcfcf'), 10.7, 3.2, ZF + 0.4, 0.25, 0.25, 0.25);
    caixa(mSaida, 9.5, 7.6, ZF + 0.1, 1.6, 0.6, 0.06, false);
    caixa(mRelogio, 13, 7.4, ZF + 0.1, 1.4, 1.4, 0.05, false);
    caixa(mCartaz, 12.8, 4.6, ZF + 0.1, 1.5, 1.9, 0.05, false);
    const fala = T > 8.5 && T < 11.3;
    caixa(S('#d9d3c4'), 5.2, 9.2, ZF + 0.3, 1.4, 1.4, 0.4); caixa(S('#55534d'), 5.2, 9.2, ZF + 0.52, 0.9, 0.9, 0.05, false);
    if (fala) { const k = 0.6 + 0.4 * Math.sin(T * 14); caixa(S('#ff8a3c', '#ff8a3c'), 5.2, 9.2, ZF + 0.25, 1.9 + 0.3 * k, 1.9 + 0.3 * k, 0.05, false); }
    // janelas (esquerda), mural e estante (direita)
    for (const z of [-17, -9, -1]) {
      caixa(S('#ffffff'), XL + 0.1, 6.3, z, 0.3, 4.4, 5.2, false); caixa(S('#dcecff', '#cfe4ff'), XL + 0.28, 6.3, z, 0.05, 4.0, 4.8, false);
      for (let i = 0; i < 8; i++) caixa(S('#b9bcc4'), XL + 0.33, 4.6 + i * 0.5, z, 0.05, 0.12, 4.8, false);
    }
    caixa(mad, XR - 0.1, 6, -11, 0.2, 3.2, 5, false); const cs = ['#f2c14e', '#e2706b', '#7cc0e6', '#9ad18b', '#ffffff'];
    for (let i = 0; i < 9; i++) caixa(S(cs[i % 5]), XR - 0.25, 5.1 + Math.floor(i / 3) * 0.95, -12.8 + (i % 3) * 1.8, 0.05, 0.7, 1.3, false);
    caixa(S('#8a5a36'), XR - 0.8, 2, 1.5, 1.4, 4, 6); const bc = ['#d9433b', '#3b6fd9', '#f2c14e', '#6a49c9', '#3fa76a', '#e07b39'];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) caixa(S(bc[(i * 7 + r * 3) % 6]), XR - 1.4, 0.75 + r * 1.25, -1.0 + i * 0.42, 0.1, 1.0, 0.34, false);
    caixa(S('#9aa2ad'), XR - 0.8, 3.3, 5.5, 1.4, 6.6, 2.6);
    // mesa da professora
    caixa(S('#8a5a36'), 4, 1.6, -21, 6, 3.2, 2.6);
  }
  function mesa(x, z, T, qa, i) {
    const jx = nz(T, i) * 0.05 * qa, jz = nz(T, i + 40) * 0.04 * qa;
    const tampo = S('#e2b06a'), ferro = S('#8b939c');
    caixa(tampo, x + jx, 2.35, z - 1.5 + jz, 3.4, 0.18, 2.0);
    for (const [a, b] of [[-1.55, -0.85], [1.55, -0.85], [-1.55, 0.85], [1.55, 0.85]]) caixa(ferro, x + a + jx, 1.13, z - 1.5 + b + jz, 0.14, 2.26, 0.14);
    if (!(z === 0 && (x === 0 || x === 5.25))) caixa(S('#8d97a5'), x + jx, 1.6, z - 1.7 + jz, 3.0, 0.1, 1.4);   // a mesa do Budu fica sem prateleira (a câmera passa embaixo)
    const ass = S('#4a5f8c'); caixa(ass, x, 0.95, z + 0.1, 2.0, 0.16, 1.8); caixa(ass, x, 2.0, z + 1.0, 2.0, 1.9, 0.16);
    for (const [a, b] of [[-0.85, -0.7], [0.85, -0.7], [-0.85, 0.85], [0.85, 0.85]]) caixa(ferro, x + a, 0.47, z + 0.1 + b, 0.1, 0.94, 0.1);
  }

  // ---------- elenco ----------
  const cores = ['#3b8fd9', '#3fa76a', '#d96aa7', '#f2c14e', '#6a49c9', '#e07b39', '#4bb3a6', '#d9433b'];
  const bases = ['Duda', 'Nina', 'Caio', 'Menina', 'Bruno', 'Beto', 'Lia', 'Zeca'];
  const alunos = []; let n = 0;
  for (const z of ROWS) for (const x of COLS) {
    if ((x === 0 && z === 0) || vazio(x, z)) continue;
    let nome, opts = { semLuva: true };
    if (x === 5.25 && z === 0) nome = 'Zeca';
    else if (x === 0 && z === -5.5) nome = 'Lia';
    else { nome = 'Aluno' + n; opts = { semLuva: true, base: bases[n % bases.length], camisa: cores[(n * 3) % cores.length] }; n++; }
    alunos.push({ nome, x, z, opts, s: alunos.length * 1.37 });
  }
  const AG = { RightHip: [115, 0, 10], LeftHip: [115, 0, -10], RightKnee: [-140, 0, 0], LeftKnee: [-140, 0, 0], Waist: [30, 0, 0], Neck: [10, 0, 0],
    RightShoulder: [150, 0, -40], RightElbow: [110, 0, 0], LeftShoulder: [150, 0, 40], LeftElbow: [110, 0, 0] };
  const ESC = { RightShoulder: [45, 0, 0], RightElbow: [35, 0, 0], LeftShoulder: [45, 0, 0], LeftElbow: [35, 0, 0] };
  const ESC_B = { RightShoulder: [38, 0, -48], RightElbow: [32, 0, 0], LeftShoulder: [38, 0, 48], LeftElbow: [32, 0, 0] };   // braços do Budu bem para a frente (aparecem embaixo do quadro)
  const SENTA = soma('senta', ESC);
  const prof = { semLuva: true, escala: 1.15, camisa: '#e3b22e', calca: '#2a3355', mangaLonga: true };

  // ---------- câmera (olho do Budu) ----------
  const K = {
    yaw: [[0, 0], [2.6, 0], [4.55, 0], [5.35, 84], [7.6, 84], [8.3, -4], [11.6, -4], [12.0, 0], [13.7, 0], [14.0, 92], [15.35, 92], [16.0, 0], [20, 0]],
    pitch: [[0, -14], [2.6, -14], [3.0, -45], [4.0, -45], [4.3, -6], [4.55, -8], [5.35, -6], [7.6, -6], [8.3, 16], [11.0, 16], [11.4, 6], [12.0, -6], [13.3, 0], [13.7, 0], [14.0, 7], [15.35, 7], [16.0, 6], [16.4, 6], [17.0, 58], [18.6, 58], [19.3, -25], [20, -25]],
    x: [[0, 0], [13.7, 0], [14.0, 0.3], [15.35, 0.3], [16.0, 0], [20, 0]],
    y: [[0, 3.5], [11.9, 3.5], [12.25, 3.8], [12.9, 1.6], [13.3, 1.55], [16.0, 1.55], [16.9, 1.85], [20, 1.85]],
    z: [[0, 0], [11.9, 0], [12.25, 1.0], [12.6, 1.0], [13.3, -1.2], [16.0, -1.2], [16.9, -2.8], [20, -2.8]],
  };
  const qAmp = (t) => sm(7.6, 8.4, t) * (1 - sm(15.8, 17.0, t));

  plano(0, (u, T) => {
    const qa = qAmp(T);
    sala(T, qa);
    let i = 0; for (const z of ROWS) for (const x of COLS) if (!vazio(x, z)) mesa(x, z, T, qa, i++);

    // olho
    const yaw = tr(K.yaw, T) * D + nz(T * 0.3, 5) * 0.004 + nz(T, 4) * 0.03 * qa;
    const pit = tr(K.pitch, T) * D + Math.sin(T * 1.3) * 0.006 + nz(T, 6) * 0.025 * qa;
    const dir = V(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), -Math.cos(yaw) * Math.cos(pit));
    const olho = V(tr(K.x, T) + nz(T, 1) * 0.06 * qa, tr(K.y, T) + Math.sin(T * 1.7) * 0.02 + nz(T, 2) * 0.08 * qa, tr(K.z, T) + nz(T, 3) * 0.05 * qa);

    // corpo do Budu embaixo da câmera (cabeça escondida): mãos e pernas aparecem quando ele olha para baixo
    const agachado = sm(12.3, 13.0, T), sentado = 1 - agachado;
    const prova = sm(18.5, 19.3, T);
    let pose = mistura(soma('senta', ESC_B), AG, agachado);
    if (T < 4 && T > 3.0) pose = soma(pose, { RightElbow: [Math.sin(T * 38) * 6, 0, 0] });       // escrevendo
    if (agachado > 0.5) pose = mistura(pose, { ...AG, RightShoulder: [15, 0, 20], RightElbow: [70, 0, 0], LeftShoulder: [15, 0, -20], LeftElbow: [70, 0, 0] }, 1);
    if (prova > 0) pose = mistura(pose, { ...AG, RightShoulder: [75, 0, 0], RightElbow: [30, 0, 0], LeftShoulder: [75, 0, 0], LeftElbow: [30, 0, 0] }, prova);
    const yR = lerp(-1.1, -1.6, agachado);
    let b = ator('Buduguinha', pes(0, 0, 0, yR), pose, 'feliz');
    if (b.partes.Head) {
      const h = b.ponto('Head');
      const alvoCab = olho.clone().addScaledVector(dir, -0.55);
      b = ator('Buduguinha', pes(alvoCab.x - h.x, alvoCab.z - h.z, 0, yR + alvoCab.y - h.y), pose, 'feliz');
      b.partes.Head.visible = false; if (b.partes.UpperTorso) b.partes.UpperTorso.visible = false;
    }
    // prova na mesa e, no fim, na mão
    if (T < 12.4) caixa(mProva, 0.15, 2.46, -1.3, 1.1, 0.02, 1.45);
    if (prova > 0) { const p = olho.clone().addScaledVector(dir, 1.25); p.y -= lerp(1.2, 0.15, prova); const o = caixa(mProva, p.x, p.y, p.z, 1.0, 1.35, 0.02, false); o.rotation.set(-0.35, 0, 0.04); }

    // alunos
    for (const a of alunos) {
      const col = a.nome === 'Zeca';
      const c = sm(12.0 + (col ? 0 : (a.s % 1) * 0.6), 12.7 + (col ? 0 : (a.s % 1) * 0.6), T);
      const px = a.x + c * (col ? -2.25 : 2.62), pz = a.z + (col ? -1.2 : 0) * c;
      let pp = pes(px, pz, 0, lerp(-1.1, col ? -2.15 : -1.6, c));
      let ps = mistura(SENTA, col ? { ...AG, Waist: [65, 0, 0], Neck: [-50, 0, 0], RightShoulder: [20, 0, 25], RightElbow: [70, 0, 0], LeftShoulder: [20, 0, -25], LeftElbow: [70, 0, 0] } : AG, c), ex = null, rosto = T > 4.1 ? (T > 7.8 ? 'susto' : 'neutro') : 'neutro';
      if (col && T > 4.3) {
        // o Zeca olha para a câmera (os olhos do Budu)
        const w = sm(4.3, 4.8, T);
        if (c > 0.5) pp = { ...olha(px, pz, olho.x, olho.z, pp.y) };
        else { const angC = Math.atan2(-(olho.x - px), -(olho.z - pz)); pp = { ...pp, ang: angC * w * 0.55 }; ex = { Neck: [-8 * w, angC / D * w * 0.45, 0] }; }
        rosto = T > 7.8 ? 'susto' : (T > 5.4 ? 'susto' : 'neutro');
      } else if (qa > 0) ex = { Neck: [nz(T, a.s) * 6, nz(T, a.s + 9) * 15, 0] };
      ator(a.nome, pp, ps, rosto, ex, col && ((T > 5.5 && T < 7.45) || (T > 14 && T < 15.15)), a.opts);
    }

    // professora: na lousa, aponta "pra baixo", anda até a mesa do Budu e olha para ele lá de cima
    const P = [[0, -6, -20.5], [13.4, -6, -20.5], [14.0, -2.62, -19.5], [15.9, -2.62, -6.5], [16.6, 0.3, -4.3], [20, 0.3, -4.3]];
    const tx = tr(P.map((p) => [p[0], p[1]]), T), tz = tr(P.map((p) => [p[0], p[2]]), T);
    const anda_ = T > 13.4 && T < 16.6;
    const nx = tr(P.map((p) => [p[0], p[1]]), T + 0.08), nz2 = tr(P.map((p) => [p[0], p[2]]), T + 0.08);
    const pr = anda_ ? olha(tx, tz, nx, nz2 + (Math.abs(nz2 - tz) + Math.abs(nx - tx) < 1e-4 ? -1 : 0), 0) : olha(tx, tz, olho.x, olho.z, 0);
    const aponta = T > 11.1 && T < 12.7;
    const dy = 5.76 - olho.y, dh = Math.hypot(olho.x - tx, olho.z - tz);
    const baixo = T > 16.6 ? Math.atan2(dy, dh) / D : 0;
    const pPose = anda_ ? 'empe' : aponta ? 'aponta' : T > 16.6 ? 'maosNaCintura' : 'empe';
    const pEx = anda_ ? anda(T, 30, 9) : { Neck: [-clamp(baixo * 0.6, 0, 40), 0, 0], Waist: [clamp(baixo * 0.3, 0, 20), 0, 0] };
    const falaP = (T > 0.6 && T < 2.85) || (T > 11.2 && T < 12.25) || (T > 17.2 && T < 19.15);
    ator('Rosa', pr, pPose, T > 16.6 ? 'feliz' : (aponta ? 'bravo' : 'neutro'), pEx, falaP, prof);

    // abertura e piscar das luzes
    if (T < 3.2) { C.texto('TERÇA · 10:42', { y: 0.075, tam: 88, fonte: 'Montserrat', t0: 0 }); C.texto('Sala 7 - Prova de Matemática', { y: 0.12, tam: 46, fonte: 'Montserrat', t0: 0.1 }); }
    if (qa > 0) fx.clarao(qa * (0.12 + 0.12 * Math.max(0, Math.sin(T * 17) * Math.sin(T * 7.3))), '#000000');
    if (T > 19.65) fx.clarao(sm(19.65, 20, T), '#000000');

    // zoom rápido no susto e no alarme
    const punch = Math.exp(-Math.pow((T - 4.12) / 0.12, 2)) * 8 + Math.exp(-Math.pow((T - 8.45) / 0.14, 2)) * 6;
    return { pos: olho, alvo: olho.clone().addScaledVector(dir, 6), fov: 92 - punch, roll: Math.sin(T * 0.9) * 0.01 + nz(T, 7) * 0.03 * qa, livre: true };
  }, { livre: true });
}
