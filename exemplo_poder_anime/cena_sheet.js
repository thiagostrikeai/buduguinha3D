// cena_sheet.js — Character Sheets com céu azul vivo, grama verde e cores vivas infantis
import { OPTS, equipa, efeitoPoder } from './personagens.js';

export default async function (C) {
  const { plano, ator, olha } = C;
  C.CAMERA_CALMA = false;
  C.chao({ cor: [64, 186, 68] });
  await C.cenario('cidade_luvas');
  const Y = 0.25;

  const X = 0, Z = 16;
  const olhaFrente = () => olha(X, Z, X, 60, Y);

  function card(t0, cfg) {
    plano(t0, (u, T) => {
      C.luz(cfg.luz || 'dia');
      const a = ator(cfg.nome, olhaFrente(), cfg.pose, cfg.rosto, cfg.extra || null, false, OPTS[cfg.nome]);
      equipa(C, a, cfg.nome);
      if (cfg.fx) efeitoPoder(C, a, cfg.nome, T + 0.45);
      C.texto(cfg.titulo, { y: 0.085, tam: 106, cor: cfg.cor || '#ffe03a', borda: '#0c0e14', t0: -1, fonte: 'Luckiest Guy' });
      C.texto(cfg.sub, { y: 0.148, tam: 42, cor: '#ffffff', borda: '#0c0e14', t0: -1, fonte: 'Montserrat' });
      C.texto(cfg.rodape, { y: 0.925, tam: 38, cor: '#f1f5f9', borda: '#0c0e14', t0: -1, fonte: 'Montserrat' });
      return C.enquadra(a, 'corpo', { ang: cfg.ang ?? 16, dist: cfg.dist ?? 14.2, mira: 0.52, fov: 46, alt: 3.1 });
    }, { livre: true });
  }

  card(0.0, {
    nome: 'Buduguinha',
    titulo: 'BUDUGUINHA',
    sub: 'PROTAGONISTA',
    rodape: 'Anime: ERRO (sem poder)',
    cor: '#ffde3a',
    pose: { RightShoulder: [78, 0, 26], RightElbow: [45, 0, 0], LeftShoulder: [0, 0, -10], LeftElbow: [15, 0, 0] },
    rosto: 'padrao',
    ang: 14,
  });

  card(1.0, {
    nome: 'Arthur',
    titulo: 'ARTHUR',
    sub: 'NARUTO',
    rodape: 'Poder: Rasengan',
    cor: '#ff8a2a',
    pose: { RightShoulder: [78, 0, 28], RightElbow: [32, 0, 0], LeftShoulder: [12, 0, -18], LeftElbow: [35, 0, 0], Waist: [0, -8, 0] },
    rosto: 'padrao',
    fx: true,
    ang: 18,
  });

  card(2.0, {
    nome: 'Joana',
    titulo: 'JOANA',
    sub: 'ONE PIECE',
    rodape: 'Poder: Braço de Borracha',
    cor: '#ff5252',
    pose: 'acena',
    rosto: 'padrao',
    ang: 14,
  });

  card(3.0, {
    nome: 'Lukas',
    titulo: 'LUKAS',
    sub: 'JUJUTSU KAISEN',
    rodape: 'Poder: Expansão de Domínio',
    cor: '#8ab4ff',
    pose: { RightShoulder: [108, 0, 22], RightElbow: [35, 0, 0], LeftShoulder: [6, 0, -14], LeftElbow: [20, 0, 0] },
    rosto: 'padrao',
    fx: true,
    ang: 16,
  });

  card(4.0, {
    nome: 'Ryan',
    titulo: 'RYAN',
    sub: 'BOKU NO HERO',
    rodape: 'Poder: Super Soco',
    cor: '#34f5b5',
    pose: { RightShoulder: [82, 0, 32], RightElbow: [12, 0, 0], LeftShoulder: [18, 0, -22], LeftElbow: [55, 0, 0], Waist: [0, -14, 0] },
    rosto: 'padrao',
    fx: true,
    ang: 18,
  });

  card(5.0, {
    nome: 'Emanuel',
    titulo: 'EMANUEL',
    sub: 'DRAGON BALL',
    rodape: 'Cabelo amarelo ao gritar!',
    cor: '#ffe03a',
    pose: { RightShoulder: [72, 0, 34], RightElbow: [50, 0, 0], LeftShoulder: [72, 0, -34], LeftElbow: [50, 0, 0], Waist: [-6, 0, 0] },
    rosto: 'padrao',
    fx: true,
    ang: 14,
    dist: 14.8,
  });

  card(6.0, {
    nome: 'Ravi',
    titulo: 'RAVI (VILÃO)',
    sub: 'SOLO LEVELING',
    rodape: 'Poder: "Levante." (Sombras)',
    cor: '#b784ff',
    luz: 'roxo',
    pose: { RightShoulder: [76, 0, 18], RightElbow: [12, 0, 0], LeftShoulder: [-6, 0, -12], LeftElbow: [15, 0, 0] },
    rosto: 'padrao',
    fx: true,
    ang: 18,
    dist: 15.0,
  });

  card(7.0, {
    nome: 'SoldadoSombra',
    titulo: 'SOLDADO',
    sub: 'EXÉRCITO DO RAVI',
    rodape: 'Sombra roubada',
    cor: '#5ceeff',
    luz: 'noite',
    pose: { RightShoulder: [58, 0, 26], RightElbow: [55, 0, 0], LeftShoulder: [58, 0, -26], LeftElbow: [55, 0, 0] },
    rosto: 'bravo',
    fx: true,
    ang: 16,
    dist: 14.5,
  });
}
