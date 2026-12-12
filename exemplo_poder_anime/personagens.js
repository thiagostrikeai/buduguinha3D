// personagens.js — Elenco e acessórios 3D da história "Nessa cidade, o anime que você mais assiste vira o seu poder"
// Qualquer ajuste aprovado nas Character Sheets aqui vale automaticamente para o vídeo inteiro.

export const OPTS = {
  Buduguinha: {
    semLuva: true,
    // Mantém o Buduguinha oficial do catálogo (camiseta vermelha BUDUGA, calça azul, MessyHair castanho com pontas claras)
  },
  Arthur: {
    base: 'Zeca',
    semLuva: true,
    semEstampa: true,
    semEnfeites: true,
    pele: '#edb68f',
    skinAtlas: 'Naruto1_diff.png',
    cabeloNaruto: true,
  },
  Joana: {
    base: 'Nina',
    fem: true,
    semLuva: true,
    semEstampa: true,
    semEnfeites: true,
    trocaCabelo: '319354652',
    corCabelo: '#1f1514',
    camisa: '#d92626',
    calca: '#2754ba',
    faixa: '#f5c52b',
    sapato: '#6e4726',
  },
  Lukas: {
    base: 'Bruno',
    semLuva: true,
    semEstampa: true,
    semEnfeites: true,
    trocaCabelo: '319337852',
    pontasCabelo: ['#c4d0e3', '#ffffff'],
    camisa: '#171c30',
    calca: '#111524',
    mangaLonga: true,
    sapato: '#0f1118',
  },
  Ryan: {
    base: 'Zeca',
    semLuva: true,
    semEstampa: true,
    semEnfeites: true,
    trocaCabelo: '319337852',
    pontasCabelo: ['#0a2116', '#249458'],
    camisa: '#19785d',
    calca: '#135c47',
    mangaLonga: true,
    faixa: '#c92a2a',
    sapato: '#c92a2a',
  },
  Emanuel: {
    base: 'Zeca',
    semLuva: true,
    semEstampa: true,
    semEnfeites: true,
    pele: '#fcc89b',
    skinAtlas: 'Gokussj1_diff.png',
    cabeloGoku: 'ssj',
  },
  EmanuelNormal: {
    base: 'Zeca',
    semLuva: true,
    semEstampa: true,
    semEnfeites: true,
    pele: '#fcc89b',
    skinAtlas: 'Gokussj1_diff.png',
    cabeloGoku: 'preto',
  },
  Ravi: {
    base: 'Enzo',
    escala: 1.05,
    semLuva: true,
    semEstampa: true,
    semEnfeites: true,
    pele: '#f5c294',
    skinSolo: 'solo_diff.png',
    cabeloSolo: true,
  },
  SoldadoSombra: {
    base: 'Sombra',
    semLuva: true,
    semEstampa: true,
    semRosto: true,
    pele: '#090812',
    camisa: '#0a0914',
    calca: '#080710',
    mangaLonga: true,
    sapato: '#07060d',
    corCabelo: '#0c0a1a',
  },
};

function matPadrao(THREE, cor, extra = {}) {
  return new THREE.MeshStandardMaterial({ color: cor, roughness: 0.65, ...extra });
}

function criaTelaCelular(THREE, texto1 = 'ANIME:', texto2 = 'ERRO') {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 440;
  const g = cv.getContext('2d');
  g.fillStyle = '#0e111a';
  g.fillRect(0, 0, 256, 440);
  g.strokeStyle = '#ff3b4a';
  g.lineWidth = 14;
  g.strokeRect(12, 12, 232, 416);
  g.fillStyle = '#cbd5e1';
  g.font = '900 32px Montserrat, sans-serif';
  g.textAlign = 'center';
  g.fillText(texto1, 128, 120);
  g.fillStyle = '#ff3b4a';
  g.font = '900 72px Montserrat, sans-serif';
  g.fillText(texto2, 128, 228);
  g.fillStyle = '#ff3b4a';
  g.beginPath(); g.arc(128, 330, 40, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffffff';
  g.font = '900 54px sans-serif';
  g.fillText('!', 128, 349);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Acopla acessórios exclusivos (uma única vez por ator)
export function equipa(C, ator, tipo) {
  if (!ator || !ator.partes || !ator.partes.Head || ator._equipado === tipo) return ator;
  ator._equipado = tipo;
  const { THREE } = C;
  const P = ator.partes;
  const S = (n) => ator.def.partes[n]?.s || [1, 1, 1];
  const caixa = (s, mat, pos, rot = null) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...s), mat);
    m.position.set(...pos);
    if (rot) m.rotation.set(...rot);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };

  if (tipo === 'Buduguinha' && P.RightHand) {
    // Celular na mão direita com a tela "ERRO" virada para a frente/câmera
    const cel = new THREE.Group();
    const corpo = caixa([0.52, 0.92, 0.08], matPadrao(THREE, '#1a1c24', { metalness: 0.4, roughness: 0.3 }), [0, 0, 0]);
    const telaMat = new THREE.MeshBasicMaterial({ map: criaTelaCelular(THREE, 'ANIME:', 'ERRO'), side: THREE.DoubleSide });
    // Tela nos dois lados ou orientada para +Z / -Z (com pose 'mostra', o braço aponta para frente e cima)
    const telaF = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.82), telaMat);
    telaF.position.set(0, 0, 0.046);
    const telaB = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.82), telaMat);
    telaB.position.set(0, 0, -0.046);
    telaB.rotation.y = Math.PI;
    cel.add(corpo, telaF, telaB);
    cel.position.set(0.0, -0.35, -0.14);
    cel.rotation.set(0.35, 0.2, 0.0);
    P.RightHand.add(cel);
  }

  if (tipo === 'Arthur') {
    // Arthur já usa o cabelo loiro + bandana de Konoha 3D + roupa oficial Naruto1_diff.png no ator.js;
    // aqui acoplamos apenas a esfera 3D do Rasengan na mão direita
    if (P.RightHand) {
      const ras = new THREE.Group();
      ras.name = 'Rasengan';
      const nucleo = new THREE.Mesh(
        new THREE.SphereGeometry(0.36, 20, 16),
        new THREE.MeshStandardMaterial({ color: '#e0f7ff', emissive: '#38bdf8', emissiveIntensity: 0.9, roughness: 0.1 })
      );
      const casca = new THREE.Mesh(
        new THREE.SphereGeometry(0.56, 24, 16),
        new THREE.MeshStandardMaterial({ color: '#0ea5e9', emissive: '#0284c7', emissiveIntensity: 0.65, transparent: true, opacity: 0.55, roughness: 0.1 })
      );
      const anelMat = new THREE.MeshBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.8 });
      const a1 = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.03, 8, 32), anelMat);
      a1.rotation.set(0.7, 0.3, 0);
      const a2 = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.028, 8, 32), anelMat);
      a2.rotation.set(-0.6, 0.9, 0.4);
      ras.add(nucleo, casca, a1, a2);
      ras.position.set(0, -0.58, -0.18);
      P.RightHand.add(ras);
    }
  }

  if (tipo === 'Joana') {
    // Chapéu de palha clássico One Piece com fita vermelha bem visível
    const [hw, hh, hd] = S('Head');
    const chapeu = new THREE.Group();
    const palha = matPadrao(THREE, '#f0c44d', { roughness: 0.82 });
    const fita = matPadrao(THREE, '#d62828', { roughness: 0.6 });
    const aba = new THREE.Mesh(new THREE.CylinderGeometry(hw * 1.12, hw * 1.18, 0.09, 36), palha);
    const copa = new THREE.Mesh(new THREE.SphereGeometry(hw * 0.63, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), palha);
    copa.position.set(0, 0.02, 0);
    const faixa = new THREE.Mesh(new THREE.CylinderGeometry(hw * 0.64, hw * 0.65, hh * 0.2, 32), fita);
    faixa.position.set(0, hh * 0.12, 0);
    chapeu.add(aba, copa, faixa);
    chapeu.position.set(0, hh * 0.43, 0.05);
    chapeu.rotation.set(0.12, 0, -0.04);
    chapeu.traverse((m) => { if (m.isMesh) m.castShadow = true; });
    P.Head.add(chapeu);

    // Colete vermelho aberto com blusa branca ajustada por baixo + botões dourados
    if (P.UpperTorso) {
      const [tw, th, td] = S('UpperTorso');
      const branco = matPadrao(THREE, '#f7f7fa', { roughness: 0.78 });
      const ouro = matPadrao(THREE, '#f7c931', { metalness: 0.55, roughness: 0.35 });
      P.UpperTorso.add(caixa([tw * 0.28, th * 0.94, 0.05], branco, [0, 0, -td / 2 - 0.02]));
      for (const y of [-0.32, 0.0, 0.32]) {
        P.UpperTorso.add(caixa([0.09, 0.09, 0.07], ouro, [-tw * 0.2, y, -td / 2 - 0.03]));
      }
    }
  }

  if (tipo === 'Lukas') {
    // Óculos redondos escuros estilo Gojo (rosto vivo continua visível!)
    const [hw, hh, hd] = S('Head');
    const oculos = new THREE.Group();
    const aro = matPadrao(THREE, '#11131a', { metalness: 0.7, roughness: 0.25 });
    const lente = new THREE.MeshStandardMaterial({
      color: '#0a0f1f',
      roughness: 0.1,
      metalness: 0.35,
      transparent: true,
      opacity: 0.72,
    });
    for (const sx of [-1, 1]) {
      const x = sx * hw * 0.23;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(hw * 0.17, 0.028, 10, 24), aro);
      ring.position.set(x, hh * 0.04, -hd * 0.54);
      const disc = new THREE.Mesh(new THREE.CircleGeometry(hw * 0.165, 24), lente);
      disc.position.set(x, hh * 0.04, -hd * 0.542);
      disc.rotation.y = Math.PI;
      oculos.add(ring, disc);
    }
    oculos.add(caixa([hw * 0.14, 0.035, 0.035], aro, [0, hh * 0.05, -hd * 0.54]));
    P.Head.add(oculos);

    // Gola alta e botões dourados do uniforme Jujutsu
    if (P.UpperTorso) {
      const [tw, th, td] = S('UpperTorso');
      const azulEsc = matPadrao(THREE, '#13182b', { roughness: 0.65 });
      const ouro = matPadrao(THREE, '#e8bc43', { metalness: 0.75, roughness: 0.25 });
      P.UpperTorso.add(caixa([tw * 0.58, 0.26, td * 0.78], azulEsc, [0, th * 0.53, 0]));
      P.UpperTorso.add(caixa([0.11, 0.11, 0.06], ouro, [0, th * 0.53, -td * 0.41]));
      for (const y of [-0.25, 0.18]) {
        P.UpperTorso.add(caixa([0.1, 0.1, 0.06], ouro, [-tw * 0.12, y, -td / 2 - 0.03]));
      }
    }
    // Orbe de energia azul-índigo na ponta da mão erguida
    if (P.RightHand) {
      const orb = new THREE.Group();
      const nuc = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 18, 14),
        new THREE.MeshStandardMaterial({ color: '#c7d2fe', emissive: '#6366f1', emissiveIntensity: 0.95 })
      );
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.03, 8, 28),
        new THREE.MeshBasicMaterial({ color: '#818cf8', transparent: true, opacity: 0.85 })
      );
      halo.rotation.x = 0.6;
      orb.add(nuc, halo);
      orb.position.set(0, -0.45, -0.1);
      P.RightHand.add(orb);
    }
  }

  if (tipo === 'Ryan') {
    // Detalhes do traje de herói estilo Boku no Hero: gola/lenço vermelho, faixas pretas, luvas brancas justas
    if (P.UpperTorso) {
      const [tw, th, td] = S('UpperTorso');
      const verm = matPadrao(THREE, '#cc2929', { roughness: 0.7 });
      const preto = matPadrao(THREE, '#1a1d24', { roughness: 0.65 });
      const metal = matPadrao(THREE, '#d1d9e6', { metalness: 0.6, roughness: 0.3 });
      P.UpperTorso.add(caixa([tw * 0.68, 0.24, td * 0.84], verm, [0, th * 0.5, 0]));
      for (const sx of [-1, 1]) {
        P.UpperTorso.add(caixa([0.14, th * 0.86, 0.05], preto, [sx * tw * 0.2, 0, -td / 2 - 0.02], [0, 0, sx * 0.22]));
      }
      P.UpperTorso.add(caixa([0.28, 0.22, 0.1], metal, [0, -th * 0.44, -td / 2 - 0.04]));
    }
    const luvaMat = matPadrao(THREE, '#f2f5f8', { roughness: 0.55 });
    const azulMat = matPadrao(THREE, '#2563eb', { roughness: 0.5 });
    for (const lado of ['Left', 'Right']) {
      const hand = P[lado + 'Hand'];
      const arm = P[lado + 'LowerArm'];
      if (hand) {
        const [w, h, d] = S(lado + 'Hand');
        hand.add(caixa([w * 0.92, h * 0.92, d * 0.92], luvaMat, [0, 0, 0]));
      }
      if (arm) {
        const [w, h, d] = S(lado + 'LowerArm');
        arm.add(caixa([w * 0.94, h * 0.28, d * 0.94], luvaMat, [0, -h * 0.36, 0]));
        arm.add(caixa([w * 0.98, h * 0.1, d * 0.98], azulMat, [0, -h * 0.18, 0]));
      }
    }
  }

  // Emanuel usa 100% o modelo/atlas oficial do Goku (Gokussj1_diff.png + malha goku_ssj.json no ator.js)

  // Ravi usa 100% o modelo/skin oficial de Solo Leveling (solo_diff.png + cabelo 3D solo_jinwoo.json no ator.js)

  if (tipo === 'SoldadoSombra') {
    if (P.Head) {
      const [hw, hh, hd] = S('Head');
      const olhoMat = new THREE.MeshBasicMaterial({ color: '#38f8ff' });
      for (const sx of [-1, 1]) {
        const o = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), olhoMat);
        o.scale.set(1.3, 0.65, 0.5);
        o.position.set(sx * hw * 0.2, hh * 0.05, -hd * 0.5);
        o.rotation.z = sx * -0.18;
        P.Head.add(o);
      }
      const plumaMat = new THREE.MeshBasicMaterial({ color: '#7c3aed', transparent: true, opacity: 0.85 });
      const pluma = new THREE.Mesh(new THREE.ConeGeometry(hw * 0.3, hh * 1.1, 7), plumaMat);
      pluma.position.set(0, hh * 0.86, hd * 0.12);
      pluma.rotation.x = 0.35;
      P.Head.add(pluma);
    }
  }

  return ator;
}

// Efeitos sutis e bem definidos de cada personagem (sem ofuscar o rosto!)
export function efeitoPoder(C, ator, tipo, T) {
  const { fx } = C;
  if (tipo === 'Arthur') {
    // Faíscas sutis em volta do Rasengan 3D
    const p = ator.ponto('RightHand', [0, -0.58, -0.18]).toArray();
    fx.estrelas(p, T, { raio: 0.95, n: 14, cor: '#38bdf8' });
  } else if (tipo === 'Lukas') {
    const p = ator.ponto('RightHand', [0, -0.45, -0.1]).toArray();
    fx.estrelas(p, T, { raio: 0.85, n: 12, cor: '#818cf8' });
    const pe = ator.ponto('LowerTorso', [0, -2.0, 0]).toArray();
    fx.anel(pe, 0.35, { cor: '#6366f1', raio: 2.2, deitado: true });
  } else if (tipo === 'Ryan') {
    // Faíscas verde-turquesa concentradas no punho direito
    const p = ator.ponto('RightHand', [0, -0.2, -0.2]).toArray();
    fx.estrelas(p, T, { raio: 1.0, n: 18, cor: '#10b981' });
    fx.anel(p, 0.35, { cor: '#34f5b5', raio: 0.85, deitado: false });
  } else if (tipo === 'Emanuel') {
    // Chamas douradas subindo do chão ao redor dele (sem tapar o rosto!)
    const pe = ator.ponto('LowerTorso', [0, -2.1, 0]).toArray();
    fx.anel(pe, 0.4, { cor: '#facc15', raio: 2.4, deitado: true });
    fx.fogo([pe[0] - 1.1, pe[1], pe[2] + 0.5], T, { tam: 0.65, cor: '#f59e0b', n: 8 });
    fx.fogo([pe[0] + 1.1, pe[1], pe[2] + 0.5], T + 0.4, { tam: 0.65, cor: '#f59e0b', n: 8 });
    fx.estrelas([pe[0], pe[1] + 2.5, pe[2]], T, { raio: 2.0, n: 16, cor: '#fde047' });
  } else if (tipo === 'Ravi') {
    // Sombras e chamas roxas saindo da mão + anel de invocação no chão
    const mao = ator.ponto('RightHand', [0, -0.25, -0.3]).toArray();
    fx.fogo(mao, T, { tam: 0.42, cor: '#7c3aed', n: 12 });
    const chao = ator.ponto('LowerTorso', [0, -2.2, 0]).toArray();
    fx.anel(chao, 0.35, { cor: '#8b5cf6', raio: 2.6, deitado: true });
    fx.anel(chao, 0.72, { cor: '#6366f1', raio: 2.8, deitado: true });
    fx.estrelas([chao[0], chao[1] + 2.2, chao[2]], T, { raio: 2.2, n: 18, cor: '#a78bfa' });
  } else if (tipo === 'SoldadoSombra') {
    // Chamas ciano e roxas subindo dos ombros e anel sombrio no chão
    const chao = ator.ponto('LowerTorso', [0, -2.1, 0]).toArray();
    fx.anel(chao, 0.4, { cor: '#7c3aed', raio: 2.2, deitado: true });
    const cab = ator.ponto('Head', [0, 0.25, 0.1]).toArray();
    fx.fogo(cab, T, { tam: 0.45, cor: '#38bdf8', n: 10 });
    fx.estrelas([chao[0], chao[1] + 2.3, chao[2]], T, { raio: 1.9, n: 16, cor: '#8b5cf6' });
  }
}
