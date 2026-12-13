// cena3_sombras.js — falas 19 a 25: Ravi rouba as sombras (Joana, Ryan, Emanuel), vira exército,
// uma semana depois só ele tem poder; Lukas abre o domínio, Ravi abre um maior que engole a cidade.
import { Y, D, sm, nz, pulso, tr, trBack, chicote, elenco, rasengan, objetos, limpaObjetos, dominio, entre, efeitoPoder, N_SOLDADOS } from './comum.js';

export default async function (C) {
  const { plano, olha, V, lerp, clamp, mistura, soma, anda, fx, q } = C;
  const A = elenco(C);
  const nuvens = () => { C.obj('Nuvem1', [-42, 36, -85], { esc: 1.7, id: 'n1' }); C.obj('Nuvem2', [34, 40, -95], { esc: 1.9, id: 'n2' }); C.obj('Nuvem3', [-4, 44, -110], { esc: 1.8, id: 'n3' }); };
  const inicio = (luz = 'dia') => { C.luz(luz); if (luz === 'dia') nuvens(); const O = objetos(C); limpaObjetos(O); return O; };
  // sombra que sobe do chão com fumaça roxa
  const sobe = (nome, x, z, ox, oz, k, pose = 'empe', T = 0) => {
    const s = A(nome, olha(x, z, ox, oz, lerp(Y - 5.5, Y, k)), pose, 'neutro');
    if (k > 0 && k < 1) fx.fogo([x, Y, z], T, { tam: 0.9, cor: '#7c3aed', n: 12 });
    return s;
  };
  // formação do exército atrás do Ravi
  const FORM = []; for (let i = 0; i < N_SOLDADOS; i++) { const col = i % 7, lin = Math.floor(i / 7); FORM.push([(col - 3) * 2.2 + (lin % 2) * 1.1, -4.5 - lin * 2.4]); }

  // =============== FALA 19: Ravi começa a roubar as sombras (travelling lateral, galera fugindo) ===============
  plano(q(19), (u, T) => {
    const O = inicio();
    const t0 = q(19), roubar = q(19, 'roubar');
    const rx = lerp(-10, 6, sm(t0, q(20), T));
    const r = A('Ravi', olha(rx, 0, rx + 10, 0, Y), 'empe', 'maligno', anda(T, 22, 7)); if (r.partes?.Head) efeitoPoder(C, r, 'Ravi', T);
    const s = A('SombraArthur', olha(rx - 2.4, -1.2, rx + 10, -1.2, Y), 'empe', 'neutro', anda(T + 0.3, 22, 7));
    if (s.partes?.Head) { const m = s.ponto('RightHand', [0, -0.58, -0.18]); O.esferaRoxa.position.copy(m); O.esferaRoxa.visible = true; }
    for (let i = 0; i < 6; i++) { const k = (T - t0) * 3.2 + i * 1.7; const x = 4 + i * 2.5 + k, z = -5 + (i % 3) * 3;
      A('Aluno' + i, olha(x, z, x + 10, z, Y), mistura('corre', 'corre2', 0.5 + 0.5 * Math.sin(T * 24 + i)), 'gritando', anda(T + i, 40, 12)); }
    A('Arthur', olha(-14, 3, rx, 0, Y), 'chora', 'triste'); rasengan(null, false);
    A.fecha();
    const pos = V(rx + 2.5, 3.0, 14), alvo = V(rx + 0.5, 3.0, 0);
    const kz = pulso(T, roubar + 0.1, 0.14);
    return { pos, alvo, fov: 50 - kz * 12, roll: Math.sin(T * 0.8) * 0.02, livre: true };
  }, { livre: true });

  // =============== FALA 20: chicotes de câmera — braço da Joana, soco do Ryan, cabelo do Emanuel ===============
  // vítimas em arco, todas a 9 studs da câmera; a sombra sobe ao lado (à direita na tela) e a câmera mira o meio do par
  const C20 = [0, 4.5], R20 = 9;
  const ARCO = { Joana: -40, Ryan: 0, Emanuel: 40 };
  const lugar = (n) => { const y = ARCO[n] * D; const d = [Math.sin(y), -Math.cos(y)], dir = [Math.cos(y), Math.sin(y)];
    const v = [C20[0] + d[0] * R20, C20[1] + d[1] * R20]; return { v, s: [v[0] + dir[0] * 2.4 + d[0] * 0.3, v[1] + dir[1] * 2.4 + d[1] * 0.3], meio: [v[0] + dir[0] * 1.2, v[1] + dir[1] * 1.2] }; };
  const yawPara = (p) => Math.atan2(p[0] - C20[0], -(p[1] - C20[1])) / D;
  plano(q(20), (u, T) => {
    const O = inicio();
    const t0 = q(20), tb = q(20, 'braco'), ts = q(20, 'soco'), tc = q(20, 'cabelo');
    const LJ = lugar('Joana'), LR = lugar('Ryan'), LE = lugar('Emanuel');
    // Joana: a sombra sobe e estica o braço preto pro céu
    { const k = sm(tb - 0.2, tb + 0.5, T);
      A('Joana', olha(LJ.v[0], LJ.v[1], C20[0], C20[1], Y), T > tb + 0.3 ? 'chora' : 'sustoP', T > tb + 0.3 ? 'triste' : 'susto');
      const sj = sobe('SombraJoana', LJ.s[0], LJ.s[1], C20[0], C20[1], k, T > tb + 0.4 ? 'aponta' : 'empe', T);
      if (sj.partes?.Head && T > tb + 0.4) { for (const nm of ['RightUpperArm', 'RightLowerArm', 'RightHand']) if (sj.partes[nm]) sj.partes[nm].visible = false;
        const omb = sj.ponto('RightUpperArm', [0, 0.45, 0]), ponta = omb.clone().add(V(1.5, 7 * sm(tb + 0.4, tb + 1.0, T), 0)); entre(C, O.bracoS, omb, ponta); O.maoS.position.copy(ponta); O.maoS.visible = true; } }
    // Ryan: a sombra sobe socando
    { const k = sm(ts - 0.2, ts + 0.5, T);
      A('Ryan', olha(LR.v[0], LR.v[1], C20[0], C20[1], Y), T > ts + 0.3 ? 'chora' : 'guarda', T > ts + 0.3 ? 'triste' : 'bravo');
      const sr = sobe('SombraRyan', LR.s[0], LR.s[1], C20[0], C20[1], k, T > ts + 0.4 ? 'soco' : 'guarda', T);
      if (sr.partes?.Head && T > ts + 0.4 && T < ts + 1.3) { const m = sr.ponto('RightHand'); fx.anel(m.toArray(), (T - ts - 0.4) / 0.9, { cor: '#8b5cf6', raio: 3, deitado: false }); fx.estrelas(m.toArray(), T, { raio: 1, n: 14, cor: '#a78bfa' }); } }
    // Emanuel: a sombra sobe com o cabelo amarelo; ele fica de cabelo preto
    { const k = sm(tc - 0.2, tc + 0.5, T), perdeu = T > tc + 0.25;
      const e = A(perdeu ? 'EmanuelNormal' : 'Emanuel', olha(LE.v[0], LE.v[1], C20[0], C20[1], Y), perdeu ? 'chora' : 'poder', perdeu ? 'triste' : 'gritando', null, !perdeu && T > tc - 0.8);
      if (!perdeu && e.partes?.Head) efeitoPoder(C, e, 'Emanuel', T);
      sobe('SombraEmanuel', LE.s[0], LE.s[1], C20[0], C20[1], k, 'poder', T);
      if (T > tc + 0.2 && T < tc + 0.5) fx.clarao(0.4 * (1 - (T - tc - 0.2) / 0.3), '#7c3aed'); }
    A.fecha();
    // câmera parada no meio, chicoteando de um par para o outro
    const yJ = yawPara(LJ.meio), yR = yawPara(LR.meio), yE = yawPara(LE.meio);
    const yawI = lerp(yJ + 25, yJ, sm(t0, t0 + 0.4, T));
    const yaw = (T < t0 + 0.4 ? yawI : yJ + (yR - yJ) * chicote(T, ts - 0.15) + (yE - yR) * chicote(T, tc - 0.15)) * D;
    const pos = V(C20[0], 3.4, C20[1]), dir = V(Math.sin(yaw), -0.07, -Math.cos(yaw));
    const vel = Math.abs(chicote(T + 0.02, ts - 0.15) - chicote(T - 0.02, ts - 0.15)) + Math.abs(chicote(T + 0.02, tc - 0.15) - chicote(T - 0.02, tc - 0.15));
    const fov = 58 - pulso(T, tb + 0.45, 0.13) * 8 - pulso(T, ts + 0.45, 0.13) * 8 - pulso(T, tc + 0.3, 0.13) * 9 + vel * 30;
    return { pos, alvo: pos.clone().addScaledVector(dir, 8), fov, roll: Math.sin(T * 0.8) * 0.02, livre: true };
  }, { livre: true });

  // =============== FALA 21: cada sombra vira soldado (exército sobe atrás do Ravi) ===============
  plano(q(21), (u, T) => {
    const O = inicio();
    const t0 = q(21), t1 = q(22), sold = q(21, 'soldado');
    const r = A('Ravi', olha(0, 0, 0, 12, Y), 'bracosCruzados', 'maligno'); if (r.partes?.Head) efeitoPoder(C, r, 'Ravi', T);
    [['SombraArthur', -2.6, -1.6], ['SombraJoana', 2.6, -1.6], ['SombraRyan', -4.6, -2.8], ['SombraEmanuel', 4.6, -2.8]].forEach(([n, x, z]) => A(n, olha(x, z, 0, 12, Y), 'bracosCruzados', 'neutro'));
    FORM.forEach(([x, z], i) => { const ti = lerp(sold - 0.6, t1, i / N_SOLDADOS); const k = sm(ti, ti + 0.45, T); if (k > 0) sobe('Soldado' + i, x, z, 0, 12, k, 'bracosCruzados', T); });
    A.fecha();
    const k = sm(t0, t1, T);
    const pos = V(lerp(6, -5, k), lerp(6.5, 8.5, k), lerp(19, 16, k));   // mais alta e mais longe: mostra a legião inteira
    return { pos, alvo: V(0, lerp(3.0, 2.4, k), -4), fov: lerp(54, 60, k) - pulso(T, sold + 0.1, 0.13) * 8, roll: Math.sin(T * 0.6) * 0.03, livre: true };
  }, { livre: true });

  // =============== FALA 22: uma semana depois — ninguém tem poder; grua sobe e mostra o exército ===============
  plano(q(22), (u, T) => {
    const O = inicio('tarde');
    const t0 = q(22), t1 = q(23), mil = q(22, 'mil');
    const r = A('Ravi', olha(0, 0, 0, 12, Y), 'maosNaCintura', 'rindo'); if (r.partes?.Head) efeitoPoder(C, r, 'Ravi', T);
    [['SombraArthur', -2.6, -1.6], ['SombraJoana', 2.6, -1.6], ['SombraRyan', -4.6, -2.8], ['SombraEmanuel', 4.6, -2.8]].forEach(([n, x, z]) => A(n, olha(x, z, 0, 12, Y), 'bracosCruzados', 'neutro'));
    FORM.forEach(([x, z], i) => { const s = A('Soldado' + i, olha(x, z, 0, 12, Y), 'bracosCruzados', 'neutro'); if (i % 4 === 0 && s.partes?.Head) fx.anel(s.ponto('LowerTorso', [0, -2.1, 0]).toArray(), 0.4, { cor: '#7c3aed', raio: 1.6, deitado: true }); });
    // os amigos sem poder, sentados, tristes
    [['Arthur', -12, 10], ['Joana', -9, 12], ['EmanuelNormal', 9, 12], ['Ryan', 12, 10]].forEach(([n, x, z]) => { const a = A(n, olha(x, z, 0, 0, Y), 'chora', 'triste'); if (n === 'Arthur') rasengan(a, false); });
    A.fecha();
    if (T < t0 + 2.2) C.texto('1 SEMANA DEPOIS', { y: 0.14, tam: 96, cor: '#ffffff', t0 });
    // grua: do rosto do Ravi até o alto, mostrando o exército
    const k = sm(t0 + 0.6, t1, T);
    const pos = V(lerp(2.5, 18, k), lerp(4.4, 38, k), lerp(8, 40, k));
    const alvo = V(0, lerp(4.4, 0, k), lerp(0, -5, k));
    return { pos, alvo, fov: lerp(45, 60, k) - pulso(T, mil + 0.15, 0.15) * 8, roll: Math.sin(T * 0.5) * 0.02, livre: true };
  }, { livre: true });

  // =============== FALAS 23-25: Lukas abre o domínio; o Ravi abre um maior que engole a cidade ===============
  const LUK = [0, 9], RAV = [0, -1];
  function duelo(O, T, { tDom, tJuju, tMaior, tEscuro }) {
    const l = A('Lukas', olha(LUK[0], LUK[1], RAV[0], RAV[1], Y), T > tDom - 0.3 ? 'poder' : 'empe', T > tMaior ? 'susto' : 'esperto');
    if (l.partes?.Head && T > tDom - 0.3 && T < (tMaior ?? 1e9)) efeitoPoder(C, l, 'Lukas', T);
    const r = A('Ravi', olha(RAV[0], RAV[1], LUK[0], LUK[1], Y), tMaior && T > tMaior - 0.3 ? 'poder' : 'bracosCruzados', T > (tJuju ?? 1e9) ? 'rindo' : 'maligno');
    if (r.partes?.Head) efeitoPoder(C, r, 'Ravi', T);
    if (tJuju) { const k = sm(tJuju, tJuju + 0.7, T); if (k > 0) sobe('SombraJujutsu', RAV[0] - 1.8, RAV[1] - 1.6, LUK[0], LUK[1], k, 'poder', T); }
    FORM.slice(0, 14).forEach(([x, z], i) => A('Soldado' + i, olha(x, z - 10, LUK[0], LUK[1], Y), 'bracosCruzados', 'neutro'));
    // domínio do Lukas prende o Ravi
    const rL = 6.5 * sm(tDom, tDom + 0.6, T) * (tMaior ? 1 - sm(tMaior + 0.2, tMaior + 0.8, T) : 1);
    dominio(O, 'L', V(RAV[0], Y, RAV[1]), rL, T);
    // domínio do Ravi: preto, engole tudo
    const rR = tMaior ? 7 * sm(tMaior, tMaior + 0.5, T) + 230 * Math.pow(sm(tMaior + 0.4, tEscuro + 0.2, T), 2.2) : 0;
    dominio(O, 'R', V(RAV[0], Y, RAV[1]), rR, T);
    return { rL, rR };
  }
  plano(q(23), (u, T) => {
    const O = inicio();
    const t0 = q(23), lukas = q(23, 'lukas'), dom = q(23, 'dominio'), prender = q(23, 'prender');
    duelo(O, T, { tDom: dom });
    A.fecha();
    if (T > dom && T < dom + 0.35) fx.clarao(0.3 * (1 - (T - dom) / 0.35), '#6366f1');
    // travelling lateral: começa nas costas do Ravi vendo o Lukas, gira pro perfil dos dois
    const k = sm(t0, prender, T);
    const pos = V(lerp(5.5, 8, k), lerp(3.6, 3.0, k), lerp(-12, -7.5, k));   // por trás do Ravi, vendo o Lukas
    return { pos, alvo: V(0, 3.2, 5), fov: 52 - pulso(T, lukas + 0.1, 0.13) * 8 - pulso(T, dom + 0.2, 0.14) * 10, roll: Math.sin(T * 0.6) * 0.02, livre: true };
  }, { livre: true });
  plano(q(24), (u, T) => {
    const O = inicio();
    const t0 = q(24), juju = q(24, 'jujutsu'), roubado = q(24, 'roubado');
    duelo(O, T, { tDom: q(23, 'dominio'), tJuju: roubado });
    A.fecha();
    // empurra devagar no Ravi de dentro do domínio (rosto rindo)
    const k = sm(t0, q(25), T);
    const pos = V(lerp(4.5, 3.0, k), lerp(3.6, 4.4, k), lerp(7, 4.0, k));
    return { pos, alvo: V(-0.6, 4.0, -1.4), fov: lerp(52, 44, k) - pulso(T, juju + 0.1, 0.13) * 8, roll: -0.04 + Math.sin(T * 0.7) * 0.02, livre: true };
  }, { livre: true });
  plano(q(25), (u, T) => {
    const O = inicio(T > q(25, 'escuro') ? 'breu' : 'dia');
    const t0 = q(25), maior = q(25, 'maior'), cidade = q(25, 'cidade'), escuro = q(25, 'escuro');
    duelo(O, T, { tDom: q(23, 'dominio'), tJuju: q(24, 'roubado') - 3, tMaior: maior, tEscuro: escuro });
    A.fecha();
    if (T > maior && T < maior + 0.06) C.tremor(maior, 0.6);
    if (T > escuro - 0.2) fx.clarao(0.85 * sm(escuro - 0.2, escuro + 0.3, T), '#000000');
    // drone sai voando pra trás e pra cima enquanto a cúpula preta cresce
    const k = Math.pow(sm(maior - 0.3, escuro, T), 0.8);
    const pos = V(lerp(5, 70, k), lerp(4, 120, k), lerp(12, 210, k));
    const alvo = V(0, lerp(3.5, 10, k), lerp(0, -10, k));
    return { pos, alvo, fov: lerp(56, 62, k) - pulso(T, maior + 0.1, 0.13) * 10, roll: Math.sin(T * 0.6) * 0.03, livre: true };
  }, { livre: true });
}
