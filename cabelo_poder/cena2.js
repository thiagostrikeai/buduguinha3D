// cena2.js — 30,0 a 69,5 s: árvore, Lara, barbearia do Seu Navalha, like, a luta da Lara e a peruca
import { kit, RANK, chave, golpe, snap, ease, vivo } from './comum.js';
export default async function (C) {
  const { plano, V, pes, THREE, clamp } = C;
  const suave = (u) => u * u * (3 - 2 * u), pop = (T, t, d = 0.18) => (C.passa ? C.passa(clamp((T - t) / d)) : clamp((T - t) / d));
  const k = await kit(C); const { R } = k; const B = k.barb;
  const HEROI = { careca: true, camisa: 'farda', calca: 'fardaCalca' };
  const LARA = { doador: 'Lara', camisa: 'farda_lara', calca: 'calca_lara' };
  const NAV = { doador: 'Pai', camisa: 'barbeiro', calca: 'barbeiroCalca', corCabelo: '#3a2416' };
  // ---- objetos desta parte ----
  const vass = k.vassoura(), tes = k.tesoura(1.4), maq = k.maquininha(), placa = k.placaAberto(), foto = k.polaroid('LARA, 3 ANOS');
  const cal = k.calendario('QUI'), like = k.botaoLike(), insc = k.botaoInscrever(), inscOk = k.botaoInscrever(true), per = k.peruca();
  const tagNav = k.etiqueta('SEU NAVALHA', '#f2d27a', { larg: 3.6, alt: 0.9, tam: 140, fundo: 'rgba(20,16,14,0.9)', borda: '#f2d27a' });
  const mecha = new THREE.Group(); { const m = new THREE.Mesh(new THREE.ConeGeometry(0.25, 1.4, 5), new THREE.MeshStandardMaterial({ color: RANK.dourado, emissive: RANK.dourado, emissiveIntensity: 1.4 })); mecha.add(m); C.fx.cena.add(mecha); }
  const capa = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 2.2, 3.0, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#f4f4f6', roughness: 0.8, side: THREE.DoubleSide })); C.fx.cena.add(capa);
  const anel = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 8, 48), new THREE.MeshBasicMaterial({ color: '#ffd84a', transparent: true, toneMapped: false })); C.fx.cena.add(anel);
  const chama = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.6, 8), new THREE.MeshStandardMaterial({ color: '#ffb31a', emissive: '#ff9a1a', emissiveIntensity: 2 })); C.fx.cena.add(chama);
  const fumaca = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), new THREE.MeshStandardMaterial({ color: '#cfcfd4', transparent: true, opacity: 0.5, roughness: 1 })); C.fx.cena.add(fumaca);
  const PROPS = (k.PROPS ||= []); PROPS.push(vass, tes, maq, placa, foto, cal, like, insc, inscOk, per, tagNav, mecha, capa, anel, chama, fumaca);
  const so = (...vis) => { for (const p of PROPS) p.visible = false; for (const p of vis) p.visible = true; };
  const AF = 1.28;
  const empurra = (p0, p1, a0, a1, fov, u, af = AF) => { const a = a0.clone().lerp(a1 || a0, suave(u)); const p = p0.clone().lerp(p1, suave(u)); const d = p.sub(a), k = af * 1.35; const pos = V(a.x + d.x * k, Math.max(1.0, a.y + d.y * (1 + (k - 1) * 0.35)), a.z + d.z * k); return [pos, a, fov]; };   // +35% de distância (pedido do Thiago)
  const dentro = (T) => { C.luz('salao'); for (const p of k.potes) p.material.emissiveIntensity = 1.2 * (0.9 + 0.1 * Math.sin(T * 3 + p.position.x)); };
  const P = (t0, fn, interior = false) => plano(t0, (u, T) => { R.inicio(); so(); if (interior) dentro(T); else C.luz('solbaixo'); B.fios.visible = interior; return fn(u, T); }, { livre: true });
  const fogo = (a, n, cor, T, o) => k.cabeloFogo(a, n, cor, T, o);
  const lara = (x, z, ang, pose, rosto, extra, T, { poder = 0, careca = false, fala = false, y = 0.05, inclina = 0 } = {}) => {
    const a = R.ator('Lara', { ...pes(x, z, ang, y), inclina }, pose, rosto, extra, { ...LARA, fala }); fogo(a, 'Lara', RANK.dourado, T, { liga: poder, luz: poder > 0 });
    if (a.cab?.userData.cabelo) a.cab.userData.cabelo.visible = !careca && poder < 0.5; return a; };
  const navalha = (x, z, ang, pose, rosto, extra, T, { careca = false, fala = false } = {}) => {
    const a = R.ator('Navalha', pes(x, z, ang, 0.05), pose, rosto, extra, { ...NAV, fala }); if (a.cab?.userData.cabelo) a.cab.userData.cabelo.visible = !careca; return a; };
  const budu = (x, z, ang, pose, rosto, extra, T, o = {}) => R.ator('Budu', pes(x, z, ang, 0.05), pose, rosto, extra, { ...HEROI, ...o });
  const naMao = (obj, a, off = [0, -1.05, 0], mao = 'RightHand') => { const p = a.ponto(mao, off); obj.position.copy(p); };
  const soma = (...xs) => { const o = {}; for (const x of xs) if (x) for (const j in x) o[j] = (o[j] || [0, 0, 0]).map((v, i) => v + x[j][i]); return o; };
  const pente = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 0.06), new THREE.MeshStandardMaterial({ color: '#222', roughness: 0.4 })); C.fx.cena.add(pente); PROPS.push(pente);
  const faisca = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff3c0', transparent: true, toneMapped: false })); C.fx.cena.add(faisca); PROPS.push(faisca);
  // ===== COREOGRAFIA DA LUTA (52,82 → 61,4): a Lara ataca, o Navalha desvia, abaixa, recua e defende =====
  // devolve as poses dos dois no instante T; os planos só mudam a câmera
  const C0 = { x: 300, z: -6 + 3.4 };
  const ATQ = [   // [tempo do impacto, tipo, defesa]
    [53.45, 'direto', 'desvia'], [54.05, 'cruzado', 'desviaOutro'], [54.7, 'chute', 'recua'], [55.35, 'deCima', 'abaixa'], [56.0, 'giro', 'bloqueia'],
    [56.95, 'direto', 'cabeca'], [57.35, 'cruzado', 'cabeca'], [57.75, 'direto', 'cabeca'], [58.55, 'deCima', 'corta'], [59.2, 'cruzado', 'desvia']];
  function luta(T) {
    let L = { x: C0.x - 1.7, z: C0.z, extra: {}, y: 0.05, rosto: 'bravo' }, N = { x: C0.x + 1.1, z: C0.z, extra: {}, y: 0.05, rosto: 'tedio' };
    // guarda de boxe da Lara e balanço
    L.extra = soma({ RightShoulder: [70, 0, 15], LeftShoulder: [80, 0, -15], Waist: [8, 0, 0], RightHip: [-15, 0, 0], LeftHip: [15, 0, 0] }, vivo(T, 1.2, 2));
    N.extra = soma(vivo(T, 0.8, 1.4), { RightShoulder: [10, 0, 5], LeftShoulder: [10, 0, -5] });
    let atual = null; for (const a of ATQ) if (T > a[0] - 0.3 && T < a[0] + 0.45) atual = a;
    if (atual) { const [t0, tipo, def] = atual; const g = golpe(T, t0, { prep: 0.22, solta: 0.08, assenta: 0.3 }); const gp = Math.max(0, g), gn = Math.min(0, g);
      L.rosto = gp > 0.3 ? 'gritando' : 'bravo'; L.x += gp * 0.6;
      if (tipo === 'direto') L.extra = soma(L.extra, { RightShoulder: [20 + gp * 10 + gn * 40, gn * -30, -15], Waist: [gp * 10, -gp * 25 - gn * 30, 0] });
      if (tipo === 'cruzado') L.extra = soma(L.extra, { LeftShoulder: [10 + gp * 10, 40 * gp - gn * 40, 15], Waist: [gp * 10, gp * 35 + gn * 30, 0] });
      if (tipo === 'chute') L.extra = soma(L.extra, { RightHip: [-gp * 95 + gn * -30, 0, 0], Waist: [-gp * 20, 0, gp * 10], LeftShoulder: [0, 0, -gp * 50] });
      if (tipo === 'deCima') L.extra = soma(L.extra, { RightShoulder: [110 * (1 - gp) + 30 + gn * -60, 0, 0], Waist: [gp * 30, 0, 0] });
      if (tipo === 'giro') { L.extra = soma(L.extra, { RightShoulder: [10, 0, 70 * gp], Waist: [0, gp * 160 + gn * 60, 0] }); }
      const d = ease.out(clamp((T - (t0 - 0.06)) / 0.14)) * (1 - ease.inOut(clamp((T - t0 - 0.2) / 0.3)));
      if (def === 'desvia') N.extra = soma(N.extra, { Waist: [-10 * d, 0, -30 * d], Neck: [0, 0, -15 * d] });
      if (def === 'desviaOutro') N.extra = soma(N.extra, { Waist: [-10 * d, 0, 30 * d], Neck: [0, 0, 15 * d] });
      if (def === 'recua') N.x += d * 1.2;
      if (def === 'abaixa') { N.y = 0.05 - d * 0.9; N.extra = soma(N.extra, { Waist: [35 * d, 0, 0], RightHip: [-50 * d, 0, 0], LeftHip: [-50 * d, 0, 0] }); }
      if (def === 'bloqueia') N.extra = soma(N.extra, { LeftShoulder: [100 * d, 0, -40 * d], RightShoulder: [60 * d, 0, 20 * d] });
      if (def === 'cabeca') N.extra = soma(N.extra, { Neck: [0, 0, (tipo === 'cruzado' ? 1 : -1) * 22 * d], Waist: [0, 0, (tipo === 'cruzado' ? 1 : -1) * 10 * d] });
      if (def === 'corta') N.extra = soma(N.extra, { Waist: [0, 0, -25 * d], RightShoulder: [140 * d, 0, -20] });
      N.rosto = def === 'bloqueia' || def === 'corta' ? 'esperto' : 'tedio'; L.impacto = def === 'bloqueia' && T > t0 && T < t0 + 0.1 ? t0 : 0; }
    if (T > 59.6) { const c = ease.inOut(clamp((T - 59.6) / 0.4)); L.extra = soma({ Waist: [35 * c, 0, 0], RightShoulder: [30, 0, 10], LeftShoulder: [30, 0, -10] }, vivo(T, 1.5, 3)); L.rosto = 'triste'; }
    return { L, N };
  }
  const lutaAtores = (T, { poder = 1 } = {}) => { const { L, N } = luta(T); lara(L.x, L.z, 245, 'empe', L.rosto, L.extra, T, { poder, y: L.y }); const n = navalha(N.x, N.z, 115, 'empe', N.rosto, N.extra, T);
    if (L.impacto) { so(faisca); faisca.position.set((L.x + N.x) / 2 + 0.3, 4.8, C0.z + 0.5); faisca.scale.setScalar(1 + (T - L.impacto) * 10); faisca.material.opacity = 1 - (T - L.impacto) * 9; C.tremor?.(L.impacto, 0.5); }
    return n; };
  // ===== árvore com os engraçadinhos =====
  const ARV = { x: -22, z: 12 };
  if (!k._arvoreGrande) { k._arvoreGrande = true; k.arvore(ARV.x, ARV.z, 2.1); }
  const presos = [[-3.6, 5.6, 0.9, 'Zeca', 'vermelho', 160], [3.8, 6.4, 0.3, 'Enzo', 'azul', 200], [0.4, 7.4, 1.3, 'Caio', 'vermelho', 180]];
  const presosNaArvore = (T) => presos.forEach(([dx, y, inc, d, cor, ang], i) => R.ator('Preso' + i, { ...pes(ARV.x + dx, ARV.z + 8.2 - i * 0.3, ang, y), inclina: inc }, i === 1 ? 'acena' : 'caido', ['chora', 'nervoso', 'triste'][i], null, { doador: d, camisa: 'farda_' + cor, calca: 'calca_' + cor }));

  // A 30,00 — "Quem ri da minha cabeça…" árvore com alunos presos, Lara acesa embaixo
  P(30.0, (u, T) => { presosNaArvore(T); lara(ARV.x + 1, ARV.z + 7, 180, 'maosNaCintura', 'esperto', null, T, { poder: 1 });
    return empurra(V(ARV.x + 1, 3.4, ARV.z + 36), V(ARV.x + 1, 3.6, ARV.z + 33), V(ARV.x, 9.0, ARV.z + 5), null, 46, u, 1); });
  // B 31,04 — "…em cima de uma árvore" perto dos presos
  P(31.04, (u, T) => { presosNaArvore(T);
    return empurra(V(ARV.x + 2, 7.5, ARV.z + 22), V(ARV.x + 1.6, 7.7, ARV.z + 20.5), V(ARV.x, 7.4, ARV.z + 8), null, 40, u, 1); });
  // C 32,04 — Lara esfrega a cabeça do Buduguinha (frente da academia)
  P(32.04, (u, T) => { budu(0, 4, 180, 'empe', 'feliz', null, T); const a = lara(0.3, 2.6, 180, 'empe', 'feliz', { RightShoulder: [150, 0, -10] }, T);
    return empurra(V(0, 5.0, 13.5), V(0, 5.0, 12.4), V(0, 4.9, 3.5), null, 36, u); });
  // D 32,90 — close: a mão esfregando, ele rindo
  P(32.9, (u, T) => { const esf = Math.sin(T * 14) * 12; budu(0, 4, 180, 'empe', 'rindo', null, T); lara(0.3, 2.6, 180, 'empe', 'rindo', { RightShoulder: [150, esf, -10] }, T);
    return empurra(V(0.4, 5.6, 9.6), V(0.4, 5.6, 9.0), V(0.1, 5.3, 3.8), null, 32, u, 1.1); });
  // E 34,32 — barbearia: o Seu Navalha rindo com o Buduguinha
  P(34.32, (u, T) => { navalha(B.x + 1.6, B.z - 1, 195, 'empe', 'rindo', null, T); budu(B.x - 1.6, B.z - 0.6, 165, 'empe', 'rindo', null, T);
    return empurra(V(B.x, 4.6, B.z + 10.5), V(B.x, 4.7, B.z + 9.4), V(B.x, 4.4, B.z - 1), null, 38, u); }, true);
  // F 35,56 — close no Seu Navalha + nome
  P(35.56, (u, T) => { navalha(B.x + 1.6, B.z - 1, 190, 'maosNaCintura', 'feliz', null, T); budu(B.x - 1.6, B.z - 0.6, 165, 'empe', 'feliz', null, T);
    const cam = empurra(V(B.x + 1.6, 5.0, B.z + 6.6), V(B.x + 1.6, 5.0, B.z + 6.0), V(B.x + 1.6, 4.6, B.z - 1), null, 34, u, 1.1);
    so(tagNav); k.naTela(tagNav, cam[0], cam[1], 0, -0.25, 4, 0.55, pop(T, 35.75)); return cam; }, true);
  // G 36,66 — varrendo de verdade: duas mãos no cabo, a vassoura vai e vem no chão, o corpo acompanha e os fios andam
  P(36.66, (u, T) => { const v = Math.sin((T - 36.66) * 9); const x = B.x - 1 + (T - 36.66) * 1.2;
    const a = budu(x, B.z + 3.5, 160, 'empe', 'feliz', soma({ RightShoulder: [55 + v * 10, 0, 20], LeftShoulder: [35 + v * 10, 0, -10], Waist: [18, v * 22, 0], RightHip: [-8, 0, 0], LeftHip: [10, 0, 0] }, vivo(T, 0.6)), T);
    so(vass); const mao = a.ponto('RightHand', [0, -0.8, 0]); const chao = V(x + 0.6 + v * 1.3, 0.05, B.z + 5.3); k.aponta(vass, chao, mao); vass.translateY(0);
    B.fios.position.set(Math.max(0, (T - 36.66) * 0.8) + v * 0.15, 0, 0);
    return empurra(V(B.x + 2.5, 3.4, B.z + 13), V(B.x + 2.8, 3.5, B.z + 12), V(x, 2.6, B.z + 4), null, 40, u); }, true);
  // H 37,76 — "Toda cabeça tem uma história, garoto."
  P(37.76, (u, T) => { navalha(B.x + 1.6, B.z - 0.4, 200, 'aponta', 'esperto', null, T, { fala: true }); budu(B.x - 1.6, B.z, 160, 'empe', 'curioso', null, T);
    return empurra(V(B.x - 0.3, 4.6, B.z + 10), V(B.x - 0.3, 4.7, B.z + 9), V(B.x, 4.4, B.z - 0.5), null, 36, u); }, true);
  // I 39,10 — "A sua só é curtinha." ele ri
  P(39.1, (u, T) => { navalha(B.x + 1.6, B.z - 0.4, 200, 'empe', 'rindo', null, T, { fala: T < 39.9 }); budu(B.x - 1.6, B.z, 160, 'empe', 'rindo', null, T);
    return empurra(V(B.x - 1.8, 5.0, B.z + 6.8), V(B.x - 1.8, 5.0, B.z + 6.2), V(B.x - 1.6, 4.7, B.z), null, 34, u, 1.1); }, true);
  // J 40,04 — os potes de cabelo (de baixo, ele olhando)
  P(40.04, (u, T) => { budu(B.x - 2, B.z - 5, 20, 'empe', 'curioso', { Neck: [-25, 0, 0] }, T);
    return empurra(V(B.x - 5, 3.2, B.z - 1), V(B.x - 4.4, 3.4, B.z - 1.6), V(B.x - 2, 11.5, B.z - 12), null, 50, u, 1); }, true);
  // K 41,40 — pan pelos potes separados por cor
  P(41.4, (u, T) => empurra(V(B.x - 8, 12.6, B.z - 1.5), V(B.x + 6, 12.6, B.z - 1.5), V(B.x - 8, 12.4, B.z - 12), V(B.x + 6, 12.4, B.z - 12), 40, u, 1), true);
  // L 42,54 — "Perde o brilho até de manhã." os potes apagam
  P(42.54, (u, T) => { navalha(B.x, B.z - 6, 0, 'empe', 'neutro', null, T); for (const p of k.potes) p.material.emissiveIntensity = 1.2 * (1 - 0.85 * suave(u));
    return empurra(V(B.x, 6, B.z + 8), V(B.x, 6.2, B.z + 6.5), V(B.x, 9, B.z - 12), null, 46, u, 1); }, true);
  // M 43,58 — like e inscrição: ele olha pra câmera e aponta
  P(43.58, (u, T) => { budu(0, 4, 180, 'aponta', 'feliz', { RightShoulder: [160, 0, 10] }, T);
    const cam = empurra(V(0, 4.9, 12.6), V(0, 4.9, 11.4), V(0, 4.9, 4), null, 36, u);
    so(like, T < 44.55 ? insc : inscOk); k.naTela(like, cam[0], cam[1], -0.38, 0.55, 5, 0.55 * (1 + 0.12 * Math.sin(T * 12)), pop(T, 43.78));
    k.naTela(T < 44.55 ? insc : inscOk, cam[0], cam[1], 0.15, 0.32, 5, 0.6, pop(T, 44.1)); return cam; });
  // N 44,62 — "…porque depois ficou bizarro." close desconfiado
  P(44.62, (u, T) => { budu(0, 4, 180, 'empe', 'desconfiado', null, T);
    return empurra(V(0, 5.2, 9.6), V(0, 5.2, 8.6), V(0, 5.0, 4), null, 30, u, 1.1); });
  // O 45,66 — "Num sábado, a Lara foi lá cortar o cabelo."
  P(45.66, (u, T) => { lara(B.x - 3, B.z + 3 - u * 1.2, 165, 'acena', 'feliz', null, T); navalha(B.x + 2.4, B.z - 2, 210, 'empe', 'feliz', null, T);
    return empurra(V(B.x - 0.5, 4.6, B.z + 13), V(B.x - 0.5, 4.7, B.z + 12), V(B.x - 0.5, 4.4, B.z), null, 38, u); }, true);
  // P 47,30 — polaroid "LARA, 3 ANOS" no espelho
  P(47.3, (u, T) => { so(foto); foto.position.set(B.x + 9 + 2.2, 6.4, B.z - 12.2); foto.rotation.set(0, 0, 0.06);
    return empurra(V(B.x + 11.2, 6.4, B.z - 2.6), V(B.x + 11.2, 6.4, B.z - 3.6), V(B.x + 11.2, 6.4, B.z - 12.2), null, 40, u, 1); }, true);
  // Q 49,02 — "Pode ativar, querida." vira a placa ABERTO → FECHADO
  P(49.02, (u, T) => { navalha(B.x - 13, B.z + 5, 160, 'empe', 'esperto', { RightShoulder: [80, 0, 10] }, T, { fala: true });
    so(placa); placa.position.set(B.x - 14.2, 5.4, B.z + 5.6); placa.rotation.y = Math.PI * suave(clamp((T - 49.35) / 0.35));
    return empurra(V(B.x - 12.2, 5.0, B.z + 14), V(B.x - 12.4, 5.0, B.z + 13), V(B.x - 13.0, 4.8, B.z + 5.2), null, 40, u, 1); }, true);
  // S 50,10 — Lara na cadeira de capa, ele atrás com a tesoura
  const CAD = { x: B.x, z: B.z - 6 };
  const sentada = (T, rosto, poder = 0, extra = null, o = {}) => { const a = lara(CAD.x, CAD.z + 0.2, 180, 'senta', rosto, extra, T, { poder, y: 0.55, ...o }); so(capa, ...(o.vis || [])); capa.position.set(CAD.x, 2.7, CAD.z + 0.35); return a; };
  P(50.1, (u, T) => { const a = sentada(T, 'feliz', 0, null, { vis: [tes, pente] }); const lev = chave(T, [[50.15, 0], [50.45, 1, 'back']]);
    const n = navalha(CAD.x + 1.2, CAD.z - 1.5, 200, 'empe', 'feliz', soma({ RightShoulder: [100 * lev, 0, 25], LeftShoulder: [105 * lev, 0, -25], Waist: [12 * lev, 0, 0] }, vivo(T, 0.4)), T, { fala: true });
    naMao(tes, n, [0, -1.2, 0]); tes.rotation.set(Math.PI / 2, 0, 0.4 + Math.sin(T * 14) * 0.15); naMao(pente, n, [0, -1.15, 0], 'LeftHand'); pente.rotation.set(0, 0, 0.3);
    return empurra(V(CAD.x + 2.5, 6.4, CAD.z + 11), V(CAD.x + 2.2, 6.4, CAD.z + 10), V(CAD.x, 5.6, CAD.z - 0.8), null, 40, u); }, true);
  // T 51,14 — "Uma tesourada." ela acende; a tesoura fecha NA ponta do cabelo dourado — anel de luz, snap
  P(51.14, (u, T) => { const a = sentada(T, 'feliz', 1, null, { vis: [tes, anel, pente] }); const g = golpe(T, 51.3, { prep: 0.12, solta: 0.06 });
    const n = navalha(CAD.x + 1.2, CAD.z - 1.5, 200, 'empe', 'maligno', { RightShoulder: [125 + g * 10, 0, 18], LeftShoulder: [120, 0, -22], Waist: [14, 0, 0] }, T);
    naMao(tes, n, [0, -1.2, 0]); tes.rotation.set(Math.PI / 2, 0, g > 0.5 ? 0 : 0.6); naMao(pente, n, [0, -1.15, 0], 'LeftHand');
    const r = clamp((T - 51.3) / 0.4); anel.position.copy(a.ponto('Head', [0.6, 1.2, 0])); anel.rotation.x = Math.PI / 2; anel.scale.setScalar(0.5 + r * 4); anel.material.opacity = 1 - r;
    if (T > 51.3 && T < 51.4) C.fx.clarao?.(0.35, '#ffd84a');
    const c = empurra(V(CAD.x + 2.4, 6.2, CAD.z + 9), V(CAD.x + 2.2, 6.2, CAD.z + 8.4), V(CAD.x + 0.3, 6.0, CAD.z), null, 40, u); c[2] *= snap(T, 51.3, 51.7, 0.72); return c; }, true);
  // U 51,82 — "E sugou o poder dela." a mecha cortada brilha na mão dele; ela olha assustada pra cima
  P(51.82, (u, T) => { const a = sentada(T, 'susto', 1 - 0.6 * u, { Neck: [-15, chave(T, [[51.9, 0], [52.2, 30, 'back']]), 0] }, { vis: [tes, mecha] });
    const n = navalha(CAD.x + 1.2, CAD.z - 1.5, 200, 'empe', 'maligno', { RightShoulder: [140 + u * 20, 0, 20] }, T);
    const m = n.ponto('RightHand', [0, -1.2, 0]); mecha.position.copy(m).add(V(0, 0.4 + u * 0.6, 0)); mecha.rotation.z = T * 6; mecha.scale.setScalar(1 + u * 0.5);
    return empurra(V(CAD.x - 0.6, 5.8, CAD.z + 10), V(CAD.x - 0.6, 5.8, CAD.z + 9.2), V(CAD.x, 5.4, CAD.z - 0.5), null, 40, u, 1.2); }, true);
  // V 52,82 — "Ela saiu daquela cadeira na porrada." pulo da cadeira (antecipação: encolhe e salta), capa voando
  P(52.82, (u, T) => { const enc = chave(T, [[52.82, 0], [52.95, 1, 'out']]), sal = ease.out(clamp((T - 52.95) / 0.35)); const pulo = Math.sin(sal * Math.PI) * 2.2;
    lara(CAD.x - 0.4 - sal * 1.3, CAD.z + 0.2 + sal * 3.2, 200, sal > 0 ? 'pula' : 'senta', 'gritando', { Waist: [25 * enc * (1 - sal), 0, 0] }, T, { poder: 1, y: 0.55 - enc * 0.2 + pulo - sal * 0.5 });
    so(capa); capa.position.set(CAD.x + 1.8 * sal, 2.7 + sal * 4, CAD.z + 0.35 + sal * 1.5); capa.rotation.set(sal, 0, sal * 2);
    navalha(C0.x + 1.1, C0.z, 140, 'empe', 'susto', soma(vivo(T), { Neck: [0, -25, 0] }), T);
    const c = empurra(V(CAD.x + 2.5, 4.2, CAD.z + 13), V(CAD.x + 1.5, 4.8, CAD.z + 12), V(CAD.x, 4.2, CAD.z + 1), V(CAD.x - 0.6, 5.2, CAD.z + 2.5), 42, u); c[2] *= snap(T, 53.0, 53.3, 0.8); return c; }, true);
  // W 53,68 → AB 59,68: a luta (mesma coreografia; a câmera muda a cada plano e gira em volta)
  const camLuta = (u, T, a0, a1, alt, raio, fov) => { const ang = (a0 + (a1 - a0) * ease.inOut(u)) * Math.PI / 180; const c = V(C0.x - 0.3, 4.6, C0.z);
    let f = fov; for (const [t0] of ATQ) f *= snap(T, t0, t0 + 0.16, 0.9); return [V(c.x + Math.sin(ang) * raio, alt, c.z + Math.cos(ang) * raio), c, f]; };
  P(53.68, (u, T) => { lutaAtores(T); return camLuta(u, T, -20, 10, 5.0, 16, 40); }, true);
  P(54.2, (u, T) => { lutaAtores(T); return camLuta(u, T, 30, 55, 3.8, 15, 42); }, true);
  P(55.55, (u, T) => { lutaAtores(T); return camLuta(u, T, -50, -25, 5.4, 16, 40); }, true);
  P(56.88, (u, T) => { lutaAtores(T); return camLuta(u, T, 15, -5, 5.0, 13, 38); }, true);
  // AA 58,42 — "Cada erro custava uma mecha": a tesoura corta uma mecha a cada golpe dela
  P(58.42, (u, T) => { const n = lutaAtores(T); so(tes, mecha); naMao(tes, n, [0, -1.2, 0]); tes.rotation.set(Math.PI / 2, 0, Math.sin(T * 30) * 0.3);
    const q = clamp((T - 58.6) / 0.8); mecha.position.set(C0.x - 1.2 + q * 1.5, 7 + q * 2 - q * q * 5, C0.z + q * 1.5); mecha.rotation.set(T * 5, 0, T * 7);
    return camLuta(u, T, 35, 15, 4.8, 14, 40); }, true);
  // AB 59,68 — "…mas só os restos não bastavam." ela cansa, cabelo mais fraco
  P(59.68, (u, T) => { lutaAtores(T, { poder: 0.75 }); return camLuta(u, T, -10, 0, 4.8, 15, 40); }, true);
  // AC 60,88 — "Fica parada." close nele com a maquininha
  P(60.88, (u, T) => { const n = navalha(CAD.x + 1.2, CAD.z + 3.2, 200, 'empe', 'maligno', { RightShoulder: [90, 0, 10] }, T, { fala: true }); so(maq); naMao(maq, n, [0, -1.15, 0]);
    return empurra(V(CAD.x + 1.4, 5.2, CAD.z + 9.4), V(CAD.x + 1.4, 5.2, CAD.z + 8.6), V(CAD.x + 1.2, 4.8, CAD.z + 3.2), null, 30, u, 1.1); }, true);
  // AD 61,42 — "Ele raspou ela no meio do brilho." a maquininha passa e o cabelo some
  P(61.42, (u, T) => { const r = suave(clamp((T - 61.6) / 0.9)); const a = lara(CAD.x - 0.6, CAD.z + 3.4, 160, 'empe', 'gritando', null, T, { poder: 1 - r, careca: r > 0.5 });
    const n = navalha(CAD.x + 1.0, CAD.z + 2.2, 200, 'empe', 'maligno', { RightShoulder: [170, 0, -30] }, T); so(maq); const h = a.ponto('Head', [0.3 - r * 0.6, 0.9, 0]); maq.position.copy(h); maq.rotation.set(0, 0, Math.PI / 2);
    if (T > 61.6) C.tremor?.(61.6, 0.25);
    return empurra(V(CAD.x - 0.6, 5.8, CAD.z + 12), V(CAD.x - 0.6, 5.8, CAD.z + 11.2), V(CAD.x - 0.6, 5.3, CAD.z + 3.4), null, 38, u, 1.15); }, true);
  // AE 62,70 — "Isso leva tudo." clarão
  P(62.7, (u, T) => { lara(CAD.x - 0.6, CAD.z + 3.4, 170, 'empe', 'susto', null, T, { careca: true });
    if (T < 62.95) C.fx.clarao?.(0.9 * (1 - (T - 62.7) / 0.25), '#ffffff');
    return empurra(V(CAD.x - 0.6, 5.2, CAD.z + 9.8), V(CAD.x - 0.6, 5.2, CAD.z + 9.2), V(CAD.x - 0.6, 4.9, CAD.z + 3.4), null, 32, u, 1.1); }, true);
  // AF 63,44 — "Ela apagou que nem uma vela." careca, olhos fechados, chaminha some e vira fumaça
  P(63.44, (u, T) => { const a = lara(CAD.x - 0.6, CAD.z + 3.4, 175, 'empe', 'dormindo', { Neck: [10, 0, 0] }, T, { careca: true });
    const h = a.ponto('Head', [0, 0.85, 0]); const s = 1 - suave(clamp((T - 63.6) / 0.5)); so(chama, fumaca);
    chama.position.copy(h).add(V(0, 0.3 * s, 0)); chama.scale.set(s, s * (1 + 0.2 * Math.sin(T * 30)), s); chama.visible = s > 0.02;
    const f = clamp((T - 64.0) / 0.5); fumaca.position.copy(h).add(V(0.1, 0.4 + f * 1.4, 0)); fumaca.scale.setScalar(0.5 + f * 1.5); fumaca.material.opacity = 0.5 * (1 - f); fumaca.visible = f > 0;
    return empurra(V(CAD.x - 0.6, 5.6, CAD.z + 8.4), V(CAD.x - 0.6, 5.6, CAD.z + 7.8), V(CAD.x - 0.6, 5.2, CAD.z + 3.4), null, 30, u, 1.1); }, true);
  // AG 64,58 — "Próximo." ele sorri pra câmera, ela caída
  P(64.58, (u, T) => { lara(CAD.x - 2.2, CAD.z + 3.4, 100, 'caido', 'dormindo', null, T, { careca: true, y: 0.6, inclina: -1.5 }); navalha(CAD.x + 0.8, CAD.z + 2.6, 180, 'maosNaCintura', 'feliz', null, T, { fala: true });
    return empurra(V(CAD.x - 0.6, 4.6, CAD.z + 13), V(CAD.x - 0.6, 4.6, CAD.z + 12.4), V(CAD.x - 0.6, 3.4, CAD.z + 2.8), null, 40, u); }, true);
  // AH 65,00 — "Aí ele tirou o próprio cabelo." era peruca
  P(65.0, (u, T) => { const r = suave(clamp((T - 65.2) / 0.5)); const n = navalha(B.x, B.z - 1, 180, 'empe', r > 0.5 ? 'neutro' : 'esperto', { RightShoulder: [170 - r * 40, 0, -15] }, T, { careca: r > 0.15 });
    so(per); const h = n.ponto('Head', [0, 0.2, 0]); per.position.copy(h).add(V(r * 1.6, r * 1.4, 0)); per.rotation.set(0, Math.PI, r * -0.6); per.visible = r > 0.15;
    return empurra(V(B.x, 5.0, B.z + 8.4), V(B.x, 5.0, B.z + 7.6), V(B.x, 4.8, B.z - 1), null, 34, u); }, true);
  // AI 66,18 — "O de verdade caiu ano passado…" close careca
  P(66.18, (u, T) => { navalha(B.x, B.z - 1, 180, 'empe', 'triste', null, T, { careca: true });
    return empurra(V(B.x, 5.0, B.z + 5.6), V(B.x, 5.0, B.z + 5.0), V(B.x, 4.8, B.z - 1), null, 32, u, 1.1); }, true);
  // AJ 67,42 — "…e levou o poder dele junto." olha pros potes
  P(67.42, (u, T) => { navalha(B.x, B.z - 1, 10, 'empe', 'triste', { Neck: [-20, 0, 0] }, T, { careca: true });
    return empurra(V(B.x + 2.8, 5.0, B.z + 6.5), V(B.x + 2.5, 5.2, B.z + 5.8), V(B.x, 6.4, B.z - 6), null, 46, u, 1); }, true);
  // AK 68,48 — "Careca não é ninguém, garoto." de baixo, ameaçador
  P(68.48, (u, T) => { navalha(B.x, B.z - 1, 180, 'empe', 'maligno', null, T, { careca: true, fala: true });
    return empurra(V(B.x, 3.4, B.z + 6.2), V(B.x, 3.6, B.z + 5.2), V(B.x, 5.0, B.z - 1), null, 40, u, 1.05); }, true);
}
