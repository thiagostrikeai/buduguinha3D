// cena1_abertura.js — Gancho (take único de drone sem corte) + Apresentação (cortes rápidos 1 a 1,5s com câmera contida, céu azul vivo e grama verde)
import { OPTS, equipa, efeitoPoder } from './personagens.js';

export default async function (C) {
  const { THREE, plano, ator, olha, V, lerp, suave, sai, passa, fx } = C;
  C.CAMERA_CALMA = true;
  // Grama verde viva para vídeo infantil
  C.chao({ cor: [56, 184, 62] });
  await C.cenario('cidade_luvas');
  const Y = 0.25;

  const tQ = (fala, palavra, fallback) => {
    try { return C.q(fala, palavra); } catch (e) { return fallback; }
  };

  // Nuvens fofas no céu azul
  const nuvens = () => {
    C.obj('Nuvem1', [-42, 36, -85], { esc: 1.7, id: 'n1' });
    C.obj('Nuvem2', [34, 40, -95], { esc: 1.9, id: 'n2' });
    C.obj('Nuvem3', [-4, 44, -110], { esc: 1.8, id: 'n3' });
  };

  // Mesinha redonda de aniversário + Bolo + Balões de festa coloridos de verdade (sem tampar ninguém!)
  let kitFesta = null;
  function festa10Anos(x, z, T) {
    if (!kitFesta) {
      kitFesta = new THREE.Group();
      const matBranco = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.6 });
      const matToalha = new THREE.MeshStandardMaterial({ color: '#ff4757', roughness: 0.65 });
      const matPau = new THREE.MeshStandardMaterial({ color: '#8b5a2b', roughness: 0.8 });
      const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.35, 2.1, 16), matPau);
      pe.position.y = 1.05;
      const tampo = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.18, 24), matBranco);
      tampo.position.y = 2.15;
      const saia = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.56, 0.42, 24), matToalha);
      saia.position.y = 2.02;
      kitFesta.add(pe, tampo, saia);
      // 3 balões de festa redondos coloridos amarrados atrás da mesinha
      const coresBalao = [['#ff3b5c', -0.9, 5.1, -0.5], ['#ffbe0b', 0.0, 5.6, -0.7], ['#00bbf9', 0.9, 5.2, -0.5]];
      for (const [cor, bx, by, bz] of coresBalao) {
        const bMat = new THREE.MeshStandardMaterial({ color: cor, roughness: 0.25, metalness: 0.05 });
        const bola = new THREE.Mesh(new THREE.SphereGeometry(0.68, 20, 16), bMat);
        bola.scale.set(1, 1.18, 1);
        bola.position.set(bx, by, bz);
        const fio = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, by - 2.1, 6), matBranco);
        fio.position.set(bx * 0.6, 2.1 + (by - 2.1) / 2, bz * 0.6);
        kitFesta.add(bola, fio);
      }
      kitFesta.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    }
    // Anexa na cena na primeira execução real (fora da fase de descoberta)
    const aRef = C.obj('Bolo', [x, Y + 2.52, z], { esc: 1.05, id: 'bolo10' });
    if (aRef && aRef.parent && !kitFesta.parent) aRef.parent.add(kitFesta);
    kitFesta.visible = true;
    kitFesta.position.set(x, Y, z);
    kitFesta.rotation.y = Math.sin(T * 1.5) * 0.03;
  }

  // Esconde a mesinha nos planos em que ela não é usada
  const semFesta = () => { if (kitFesta) kitFesta.visible = false; };

  // Enquadramento padrão aprovado pelo Thiago: mostra o personagem inteiro + céu azul, grama verde e casas coloridas ao fundo
  const quadroCidade = (alvo, ang = 15, distExtra = 1.0) =>
    C.enquadra(alvo, 'corpo', { ang, alt: 2.55, mira: 0.56, fov: 48, dist: 13.8 * distExtra });

  // =========================================================================
  // TAKE 1 (LONGO E SEM CORTE — DRONE DESCENDO ATÉ O INÍCIO DA HISTÓRIA)
  // Falas 1 e 2:
  // "Nessa cidade, o anime que você mais assiste vira o seu poder.
  //  No dia do seu aniversário de 10 anos, o celular conta suas horas de anime e te entrega o poder."
  // =========================================================================
  const T_CORTE1 = tQ(3, null, 6.8);
  plano(0, (u, T) => {
    C.luz('dia');
    nuvens();
    // Posição próxima ao gramado verde da praça para mostrar grama verde + casas coloridas + torre + céu azul!
    festa10Anos(-2.6, 18.0, T);

    const kDescida = suave(Math.min(1, u / 0.56));
    const kPouso = suave(Math.max(0, (u - 0.56) / 0.44));

    const camX = lerp(-26, 2.2, kDescida) + lerp(0, 0.5, kPouso);
    const camY = lerp(34, 2.8, kDescida) + lerp(0, -0.15, kPouso);
    const camZ = lerp(64, 32.5, kDescida) + lerp(0, -1.4, kPouso);

    const alvoX = lerp(-2, -0.2, kDescida);
    const alvoY = lerp(11.0, 3.4, kDescida);
    const alvoZ = lerp(-18, 17.5, kDescida);
    const fov = lerp(58, 49, kDescida);

    const ganhou = T > T_CORTE1 * 0.68;
    const ar = ator(
      'Arthur',
      olha(0.5, 18.2, 2.2, 36, Y),
      ganhou ? 'vitoria' : { RightShoulder: [78, 0, 18], RightElbow: [45, 0, 0], LeftShoulder: [12, 0, -10] },
      ganhou ? 'rindo' : 'curioso',
      null,
      false,
      OPTS.Arthur
    );
    equipa(C, ar, 'Arthur');
    const ras = ar.partes.RightHand?.getObjectByName('Rasengan');
    if (ras) ras.visible = ganhou;

    if (!ganhou) {
      const pMao = ar.ponto('RightHand', [0, -0.25, -0.2]).toArray();
      C.obj('Celular', pMao, { esc: 0.85, ang: 15, id: 'celArthur' });
      if (T > T_CORTE1 * 0.44) fx.estrelas(pMao, T, { raio: 0.8, n: 14, cor: '#38bdf8' });
    } else {
      const uPop = Math.min(1, (T - T_CORTE1 * 0.68) / 0.7);
      const pPeito = ar.ponto('UpperTorso').toArray();
      fx.anel(pPeito, uPop, { cor: '#38bdf8', raio: 4.2, deitado: true });
      efeitoPoder(C, ar, 'Arthur', T);
    }

    const bu = ator('Buduguinha', olha(-5.2, 18.5, 0.5, 18.2, Y), ganhou ? 'acena' : 'empe', ganhou ? 'feliz' : 'curioso', null, false, OPTS.Buduguinha);
    equipa(C, bu, 'Buduguinha');
    const jo = ator('Joana', olha(4.0, 17.2, 0.5, 18.2, Y), ganhou ? 'pula' : 'empe', ganhou ? 'rindo' : 'feliz', null, false, OPTS.Joana);
    equipa(C, jo, 'Joana');
    const lu = ator('Lukas', olha(6.4, 15.8, 0.5, 18.2, Y), 'bracosCruzados', 'esperto', null, false, OPTS.Lukas);
    equipa(C, lu, 'Lukas');

    return [V(camX, camY, camZ), V(alvoX, alvoY, alvoZ), fov];
  }, { livre: true });

  // =========================================================================
  // CORTES RÁPIDOS (1 a 1,5 s por plano, câmera contida, personagem + ambiente vivo)
  // =========================================================================

  plano(T_CORTE1, (u, T) => {
    semFesta(); C.luz('dia'); nuvens();
    const a = ator('Arthur', olha(8, 22, 8, 60, Y), 'maosNaCintura', 'orgulhoso', null, false, OPTS.Arthur);
    equipa(C, a, 'Arthur');
    const ras = a.partes.RightHand?.getObjectByName('Rasengan'); if (ras) ras.visible = false;
    return quadroCidade(a, 15);
  });

  plano(tQ(3, 'ganhou', 8.1), (u, T) => {
    semFesta(); C.luz('dia'); nuvens();
    const a = ator(
      'Arthur',
      olha(8, 22, 8, 60, Y),
      { RightShoulder: [84, 0, 26], RightElbow: [28, 0, 0], LeftShoulder: [18, 0, -18], LeftElbow: [40, 0, 0] },
      'esperto',
      null,
      false,
      OPTS.Arthur
    );
    equipa(C, a, 'Arthur');
    const ras = a.partes.RightHand?.getObjectByName('Rasengan'); if (ras) ras.visible = true;
    efeitoPoder(C, a, 'Arthur', T);
    return quadroCidade(a, -16);
  });

  plano(tQ(4, null, 9.4), (u, T) => {
    semFesta(); C.luz('dia'); nuvens();
    const j = ator('Joana', olha(-8, 22, -8, 60, Y), 'acena', 'feliz', null, false, OPTS.Joana);
    equipa(C, j, 'Joana');
    return quadroCidade(j, 14);
  });

  plano(tQ(4, 'estica', 10.6), (u, T) => {
    semFesta(); C.luz('dia'); nuvens();
    const j = ator('Joana', olha(-8, 22, 0, 42, Y), 'soco', 'rindo', null, false, OPTS.Joana);
    equipa(C, j, 'Joana');
    const ombro = j.ponto('RightUpperArm').toArray();
    const alvo = [ombro[0] + lerp(1.5, 6.2, passa(Math.min(1, u * 2.2))), ombro[1] - 0.1, ombro[2] - lerp(1.5, 5.2, passa(Math.min(1, u * 2.2)))];
    fx.jato(ombro, alvo, 1, { cor: '#eab696', tam: 0.34 });
    return quadroCidade(j, -22, 1.05);
  });

  plano(tQ(5, null, 12.0), (u, T) => {
    semFesta(); C.luz('dia'); nuvens();
    const l = ator(
      'Lukas',
      olha(-4, 20, -4, 60, Y),
      { RightShoulder: [108, 0, 18], RightElbow: [38, 0, 0], LeftShoulder: [8, 0, -14] },
      'esperto',
      null,
      false,
      OPTS.Lukas
    );
    equipa(C, l, 'Lukas');
    efeitoPoder(C, l, 'Lukas', T);
    return quadroCidade(l, 16);
  });

  plano(tQ(5, 'Expansao', 13.3), (u, T) => {
    semFesta(); C.luz('roxo');
    const l = ator('Lukas', olha(-4, 20, -4, 60, Y), 'poder', 'orgulhoso', null, false, OPTS.Lukas);
    equipa(C, l, 'Lukas');
    const c = l.ponto('UpperTorso').toArray();
    fx.anel([c[0], Y + 0.1, c[2]], sai(u), { cor: '#818cf8', raio: 8, deitado: true });
    fx.portal([c[0], c[1] + 1.2, c[2] - 2.5], T, { raio: 4.2, cor: '#6366f1' });
    return quadroCidade(l, -14, 1.05);
  });

  plano(tQ(6, null, 14.6), (u, T) => {
    semFesta(); C.luz('dia'); nuvens();
    const r = ator('Ryan', olha(10, 22, 10, 60, Y), 'guarda', 'bravo', null, false, OPTS.Ryan);
    equipa(C, r, 'Ryan');
    efeitoPoder(C, r, 'Ryan', T);
    return quadroCidade(r, 18);
  });

  plano(tQ(6, 'soco', 15.9), (u, T) => {
    semFesta(); C.luz('dia'); nuvens();
    const r = ator(
      'Ryan',
      olha(10, 22, 15, 50, Y),
      { RightShoulder: [88, 0, 22], RightElbow: [8, 0, 0], LeftShoulder: [20, 0, -24], Waist: [0, -18, 0] },
      'gritando',
      null,
      false,
      OPTS.Ryan
    );
    equipa(C, r, 'Ryan');
    C.obj('Muro', [13.2, Y + 2.0, 27.5], { ang: 25, esc: u > 0.35 ? 0.85 : 1.0, inclina: u > 0.35 ? u * 0.9 : 0, id: 'paredeRyan' });
    if (u > 0.3) fx.estouro([12.4, Y + 2.6, 26.2], Math.min(1, (u - 0.3) * 1.8), { cor: '#34f5b5', tam: 1.8 });
    return quadroCidade(r, -22, 1.06);
  });

  plano(tQ(7, null, 17.2), (u, T) => {
    semFesta(); C.luz('dia'); nuvens();
    const e = ator('EmanuelNormal', olha(6, 22, 6, 60, Y), 'guarda', 'bravo', null, false, OPTS.EmanuelNormal);
    return quadroCidade(e, 14);
  });

  plano(tQ(7, 'amarelo', 18.4), (u, T) => {
    semFesta(); C.luz('dia'); nuvens();
    const e = ator(
      'Emanuel',
      olha(6, 22, 6, 60, Y),
      { RightShoulder: [72, 0, 34], RightElbow: [50, 0, 0], LeftShoulder: [72, 0, -34], LeftElbow: [50, 0, 0] },
      'gritando',
      null,
      true,
      OPTS.Emanuel
    );
    efeitoPoder(C, e, 'Emanuel', T);
    return quadroCidade(e, -12, 1.04);
  });

  plano(tQ(8, null, 19.8), (u, T) => {
    C.luz('dia'); nuvens();
    festa10Anos(-2.4, 21.5, T);
    const b = ator(
      'Buduguinha',
      olha(0.6, 22.0, 0.6, 60, Y),
      { RightShoulder: [76, 0, 22], RightElbow: [45, 0, 0], LeftShoulder: [10, 0, -12] },
      'feliz',
      null,
      false,
      OPTS.Buduguinha
    );
    equipa(C, b, 'Buduguinha');
    return quadroCidade(b, 14);
  });

  plano(tQ(10, null, 21.3), (u, T) => {
    C.luz('dia'); nuvens();
    festa10Anos(-2.4, 21.5, T);
    const b = ator(
      'Buduguinha',
      olha(0.6, 22.0, 0.6, 60, Y),
      u > 0.45 ? 'decepcionado' : { RightShoulder: [78, 0, 24], RightElbow: [45, 0, 0] },
      u > 0.45 ? 'triste' : 'susto',
      null,
      false,
      OPTS.Buduguinha
    );
    equipa(C, b, 'Buduguinha');
    C.texto('ERRO!', { y: 0.22, tam: 110, cor: '#ff3b4a', borda: '#0c0e14', t0: -1, fonte: 'Luckiest Guy' });
    return quadroCidade(b, -10);
  });
}
