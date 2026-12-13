// cena4_final.js — falas 26 a 40: o Ravi vem buscar o Budu, "LEVANTE!" duas vezes, a sombra dá tchauzinho,
// celular: anime mais assistido = BUDUGUINHA, flashback da cidade assistindo escondido, protagonista,
// estalo de dedos devolve as sombras, poderes de volta, Ravi tremendo, quarta parede e corte seco.
import { Y, D, sm, nz, pulso, tr, trBack, chicote, elenco, rasengan, olhoPOV, corpoPOV, corpoInteiro, objetos, limpaObjetos, dominio, tela, entre, efeitoPoder, N_SOLDADOS } from './comum.js';

export default async function (C) {
  const { plano, olha, V, lerp, clamp, mistura, soma, anda, fx, q } = C;
  const A = elenco(C);
  const nuvens = () => { C.obj('Nuvem1', [-42, 36, -85], { esc: 1.7, id: 'n1' }); C.obj('Nuvem2', [34, 40, -95], { esc: 1.9, id: 'n2' }); C.obj('Nuvem3', [-4, 44, -110], { esc: 1.8, id: 'n3' }); };
  const inicio = (luz) => { C.luz(luz); if (luz === 'dia') nuvens(); const O = objetos(C); limpaObjetos(O); return O; };
  const FORM = []; for (let i = 0; i < N_SOLDADOS; i++) { const col = i % 7, lin = Math.floor(i / 7); FORM.push([(col - 3) * 2.2 + (lin % 2) * 1.1, -2.5 - lin * 2.4]); }
  const BUDU = [0, 20];                         // onde o Budu está no escuro
  const brasas = (T) => fx.estrelas([0, 6, 8], T, { raio: 26, n: 60, cor: '#8b5cf6' });   // brilho roxo no ar (domínio)
  // sombra do Budu deitada no chão, na frente dele
  const sombraBudu = (pose = 'empe') => A('SombraBudu', { x: BUDU[0], z: BUDU[1] - 3.0, ang: Math.PI, y: Y + 0.15, inclina: -1.5 }, pose, 'neutro');
  const CEL_ALTO = { RightShoulder: [62, 0, -42], RightElbow: [40, 0, 0] };

  // =============== FALA 26: no escuro, o exército vem; "...eu." (primeira pessoa) ===============
  plano(q(26), (u, T) => {
    const O = inicio('noite'); brasas(T);
    const t0 = q(26), buscar = q(26, 'buscar'), eu = q(26, 'eu');
    const avanca = sm(t0, q(27), T);
    const rz = lerp(-6, 9, avanca);
    const r = A('Ravi', olha(0, rz, BUDU[0], BUDU[1], Y), 'empe', 'maligno', anda(T, 20, 6)); if (r.partes?.Head) efeitoPoder(C, r, 'Ravi', T);
    FORM.forEach(([x, z], i) => { const s = A('Soldado' + i, olha(x, z + rz - 1, BUDU[0], BUDU[1], Y), 'empe', 'neutro', anda(T + i * 0.3, 18, 6)); });
    sombraBudu();
    const yaw = trBack([[t0, 0], [t0 + 1.0, 0], [t0 + 1.3, -35], [t0 + 2.0, -35], [t0 + 2.3, 30], [buscar, 30], [buscar + 0.3, 0], [eu, 0]], T);
    const pit = tr([[t0, -2], [eu - 0.25, -2], [eu, -48], [q(27), -48]], T);
    const P = olhoPOV(C, T, V(BUDU[0], Y + 4.62, BUDU[1]), yaw, pit, { sustos: [[eu, 0, -4]], olhadas: [[t0 + 3.2, 6, 3, 0.6]] });
    corpoPOV(C, A, P.olho, P.dir, soma('empe', { RightShoulder: [55, 0, -25], RightElbow: [45, 0, 0], LeftShoulder: [55, 0, 25], LeftElbow: [45, 0, 0] }));
    A.fecha();
    if (T < t0 + 0.25) fx.clarao(1 - (T - t0) / 0.25, '#000000');
    return P.cam(92 - pulso(T, eu + 0.1, 0.14) * 12);
  }, { livre: true });

  // =============== FALAS 27-30: "LEVANTE!" ... nada ... "LEVANTE!" ... a sombra dá tchauzinho ===============
  function levante(T, O, { t1, t2, tchau, pisou }) {
    brasas(T);
    const rz = BUDU[1] - 6.6 + 1.4 * sm(pisou - 0.2, pisou + 0.3, T);   // ele dá um passo e pisa na cabeça da sombra
    const grita = (t) => t && T > t - 0.15 && T < t + 0.9;
    const r = A('Ravi', olha(0, rz, BUDU[0], BUDU[1], Y), grita(t1) || grita(t2) ? 'aponta' : T > (tchau ?? 1e9) ? 'sustoP' : 'maosNaCintura',
      grita(t1) || grita(t2) ? 'gritando' : T > (tchau ?? 1e9) ? 'susto' : (t1 && T > t1 + 0.9 ? 'desconfiado' : 'maligno'), { Neck: [-18, 0, 0] }, grita(t1) || grita(t2));
    if (r.partes?.Head) efeitoPoder(C, r, 'Ravi', T);
    FORM.forEach(([x, z], i) => A('Soldado' + i, olha(x, z + 6, BUDU[0], BUDU[1], Y), 'bracosCruzados', 'neutro'));
    const s = sombraBudu(tchau && T > tchau - 0.1 ? 'acena' : 'empe');
    for (const [t, f] of [[t1, 0.45], [t2, 0.7]]) if (t && T > t && T < t + 0.5) { fx.clarao(f * (1 - (T - t) / 0.5), '#7c3aed'); fx.anel([0, Y + 0.1, BUDU[1] - 3.2], (T - t) / 0.5, { cor: '#8b5cf6', raio: 5 + f * 6, deitado: true }); }
    for (const t of [t1, t2]) if (t && T > t && T < t + 0.05) C.tremor(t, 0.5);
  }
  const cabecaPOV = (T, O, yawK, pitK, sustos) => { const P = olhoPOV(C, T, V(BUDU[0], Y + 4.62, BUDU[1]), tr(yawK, T), tr(pitK, T), { sustos });
    corpoPOV(C, A, P.olho, P.dir, soma('empe', { RightShoulder: [20, 0, -10], LeftShoulder: [20, 0, 10] })); return P; };
  plano(q(27), (u, T) => {
    const O = inicio('noite'); const t0 = q(27), pisou = q(27, 'pisou'), lev = q(27, 'levante');
    levante(T, O, { t1: lev, pisou });
    const P = cabecaPOV(T, O, [[t0, 0]], [[t0, -10], [pisou, -10], [pisou + 0.3, -45], [lev - 0.4, -45], [lev - 0.15, 12], [q(28), 12]], [[lev, 0, 9]]);
    A.fecha();
    return P.cam(90 - pulso(T, lev + 0.1, 0.13) * 16);
  }, { livre: true });
  plano(q(28), (u, T) => {
    const O = inicio('noite'); const t0 = q(28);
    levante(T, O, { t1: q(27, 'levante'), pisou: q(27, 'pisou') });
    const P = cabecaPOV(T, O, [[t0, 0], [t0 + 0.6, 4]], [[t0, 12], [t0 + 0.3, -48], [q(29) - 0.3, -48], [q(29), 10]], []);
    A.fecha();
    return P.cam(90);
  }, { livre: true });
  plano(q(29), (u, T) => {
    const O = inicio('noite'); const t0 = q(29), lev = q(29, 'levante');
    levante(T, O, { t1: q(27, 'levante'), t2: lev, pisou: q(27, 'pisou') });
    const P = cabecaPOV(T, O, [[t0, 0]], [[t0, 10], [q(30), 14]], [[lev, -5, 12]]);
    A.fecha();
    return P.cam(88 - pulso(T, lev + 0.1, 0.13) * 20);
  }, { livre: true });
  plano(q(30), (u, T) => {
    const O = inicio('noite'); const t0 = q(30), tchau = q(30, 'tchauzinho');
    levante(T, O, { t1: q(27, 'levante'), t2: q(29, 'levante'), tchau, pisou: q(27, 'pisou') });
    const P = cabecaPOV(T, O, [[t0, 0], [tchau + 0.8, 6]], [[t0, 12], [t0 + 0.4, -50], [tchau + 0.6, -50], [tchau + 1.0, 12], [q(31), 12]], [[tchau, 0, -3]]);
    A.fecha();
    return P.cam(90 - pulso(T, tchau + 0.2, 0.15) * 12);
  }, { livre: true });

  // =============== FALA 31: o celular vibra — ERRO CORRIGIDO — BUDUGUINHA ===============
  plano(q(31), (u, T) => {
    const O = inicio('noite'); brasas(T);
    const t0 = q(31), vibrou = q(31, 'vibrou'), erro = q(31, 'erro'), budu = q(31, 'buduguinha');
    const r = A('Ravi', olha(0, BUDU[1] - 5.2, BUDU[0], BUDU[1], Y), 'sustoP', 'susto'); if (r.partes?.Head) efeitoPoder(C, r, 'Ravi', T);
    const P = olhoPOV(C, T, V(BUDU[0], Y + 4.62, BUDU[1]), 0, tr([[t0, 8], [vibrou + 0.1, -24], [q(32), -24]], T), { sustos: [[vibrou, 3, 2], [budu, 0, -4]] });
    corpoPOV(C, A, P.olho, P.dir, soma('empe', CEL_ALTO));
    const sobe = sm(vibrou - 0.2, vibrou + 0.4, T);
    const cp = V(BUDU[0] + lerp(0.3, 0.08, sobe), Y + 4.62 + lerp(-1.3, -0.6, sobe), BUDU[1] - 1.15);
    const tre = T > vibrou && T < erro ? Math.sin(T * 70) * 0.03 : 0;
    O.cel.position.copy(cp).add(V(tre, 0, 0)); O.cel.lookAt(P.olho); O.cel.visible = true;
    if (T < erro) { tela(O, T, 'solo'); const g = O.telaCv.getContext('2d'); g.fillStyle = '#0e111a'; g.fillRect(0, 0, 256, 448); g.fillStyle = '#facc15'; g.font = '900 30px Montserrat'; g.textAlign = 'center'; g.fillText('NOVA', 128, 200); g.fillText('NOTIFICAÇÃO', 128, 240); g.textAlign = 'left'; O.telaTex.needsUpdate = true; }
    else tela(O, T, 'corrigido');
    if (T > budu && T < budu + 0.4) fx.clarao(0.5 * (1 - (T - budu) / 0.4), '#ffd400');
    A.fecha();
    return P.cam(90 - pulso(T, erro + 0.1, 0.12) * 7 - pulso(T, budu + 0.1, 0.14) * 14);
  }, { livre: true });

  // =============== FALAS 32-33: flashback — toda noite, todo mundo assistindo o anime do Budu escondido ===============
  const BANCOS = [['Arthur', -9, 6], ['Joana', -3, 6], ['Ryan', 3, 6], ['Ravi', 11, 6]];
  plano(q(32), (u, T) => {
    const O = inicio('noite');
    const t0 = q(32), escondido = q(32, 'escondido'), ravi = q(33, 'ravi'), vida = q(33, 'vida');
    tela(O, T, 'budu', true);
    BANCOS.forEach(([n, x, z], i) => {
      const susp = T > escondido - 0.1 && T < escondido + 1.2;
      const a = A(n, olha(x, z, x, z + 10, Y - 1.1), soma('senta', { RightShoulder: [70, 0, -20], RightElbow: [55, 0, 0], Neck: [-15, susp ? Math.sin(T * 6 + i) * 35 : 0, 0] }), susp ? 'desconfiado' : 'rindo');
      if (n === 'Arthur') rasengan(a, false);
      fx._caixa(fx._solido('#8a5a36'), V(0, 0, 0), 0, x, Y + 0.85, z + 0.1, 2.4, 0.2, 1.2);
      if (a.partes?.Head) { const m = a.ponto('Head', [0.15, -0.55, -1.0]); O.cels[i].position.copy(m); O.cels[i].lookAt(a.ponto('Head')); O.cels[i].visible = true; if (n === 'Ravi') { O._raviCel = m.clone(); O._raviCab = a.ponto('Head'); }
      }
    });
    A.fecha();
    if (T < t0 + 2) C.texto('TODA NOITE...', { y: 0.14, tam: 90, cor: '#93c5fd', t0 });
    // travelling pelos bancos (da esquerda pra direita); no "Ravi" para nele; no "vida" vai até o celular dele
    const k = sm(t0, ravi, T);
    let pos = V(lerp(-12, 9, k), 3.6, 12.5), alvo = V(lerp(-9, 11, k), 3.2, 6);
    const kv = sm(vida - 0.6, vida + 0.2, T);
    if (O._raviCel) { pos = pos.lerp(O._raviCel.clone().add(V(0.6, 0.3, 2.6)), kv); alvo = alvo.lerp(O._raviCel.clone().add(V(0, 0.3, 0)), kv); if (kv > 0) { O.cels[3].lookAt(pos); } }
    return { pos, alvo, fov: lerp(56, 44, kv) - pulso(T, ravi + 0.1, 0.13) * 8, roll: Math.sin(T * 0.6) * 0.02, livre: true };
  }, { livre: true });

  // =============== FALAS 34-35: "eu sou o protagonista" — aura dourada, órbita, olha pra câmera ===============
  plano(q(34), (u, T) => {
    const O = inicio('noite'); brasas(T);
    const t0 = q(34), prot = q(34, 'protagonista'), assist = q(35, 'assistindo');
    const b = A('Buduguinha', olha(BUDU[0], BUDU[1], BUDU[0], BUDU[1] - 10, Y), T > prot ? 'maosNaCintura' : 'empe', T > prot ? 'esperto' : 'neutro', T > assist - 0.2 ? { Neck: [0, 25 * sm(assist - 0.2, assist + 0.2, T), 0] } : null, true);
    corpoInteiro(b);
    if (b.partes?.Head) { const f = sm(t0 + 0.5, prot, T) * (1 - sm(assist - 1.2, assist - 0.6, T)); fx.aura(b, T, { cor: '#facc15', forca: 0.12 + 0.28 * f }); fx.estrelas(b.ponto('UpperTorso').toArray(), T, { raio: 2.8, n: Math.round(6 + 14 * f), cor: '#fde68a' });
      if (T > prot && T < prot + 0.6) fx.anel(b.ponto('LowerTorso', [0, -2.1, 0]).toArray(), (T - prot) / 0.6, { cor: '#facc15', raio: 7, deitado: true }); }
    const r = A('Ravi', olha(0, BUDU[1] - 5.2, BUDU[0], BUDU[1], Y), 'sustoP', 'susto');
    FORM.slice(0, 14).forEach(([x, z], i) => A('Soldado' + i, olha(x, z + 6, BUDU[0], BUDU[1], Y), 'empe', 'neutro'));
    A.fecha();
    if (T > prot) C.texto('PROTAGONISTA', { y: 0.15, tam: 110, cor: '#facc15', t0: prot });
    // órbita baixa de 200° em volta dele; perto do "assistindo" fecha no rosto
    const ang = lerp(-30, -165, sm(t0, assist, T)) * D, dist = lerp(9, 6, sm(t0, assist, T));
    let pos = V(BUDU[0] + Math.sin(ang) * dist, lerp(1.3, 3.2, sm(t0, assist, T)), BUDU[1] + Math.cos(ang) * dist), alvo = V(BUDU[0], 3.8, BUDU[1]);
    let fov = 55;
    { const kq = sm(assist - 0.8, assist + 0.2, T); pos = pos.lerp(V(BUDU[0] + 1.4, 4.7, BUDU[1] - 4.2), kq); alvo = alvo.lerp(V(BUDU[0], 4.5, BUDU[1]), kq); fov = lerp(55, 40, kq); }
    return { pos, alvo, fov: fov - pulso(T, prot + 0.1, 0.14) * 10, roll: Math.sin(T * 0.6) * 0.03, livre: true };
  }, { livre: true });

  // =============== FALA 36: estalo de dedos (primeira pessoa) — as sombras voltam, o domínio quebra ===============
  plano(q(36), (u, T) => {
    const t0 = q(36), estalo = q(36, 'estalei'), voltaram = q(36, 'voltaram');
    const O = inicio(T > estalo + 0.25 ? 'dia' : 'noite'); if (T < estalo) brasas(T);
    const mao = sm(t0, estalo - 0.3, T);
    const P = olhoPOV(C, T, V(BUDU[0], Y + 4.62, BUDU[1]), 0, tr([[t0, 0], [estalo - 0.3, 2], [estalo + 0.6, 6], [q(37), 4]], T), { sustos: [[estalo, 0, 6]] });
    const bE = corpoPOV(C, A, P.olho, P.dir, soma('empe', { RightShoulder: [lerp(10, 66, mao), 0, lerp(0, -44, mao)], RightElbow: [lerp(0, 46, mao), 0, 0] }));
    if (bE.partes?.Head && T > estalo - 0.1 && T < estalo + 0.5) fx.estrelas(bE.ponto('RightHand').toArray(), T, { raio: 0.6, n: 16, cor: '#fde68a' });
    const r = A('Ravi', olha(0, BUDU[1] - 5.2, BUDU[0], BUDU[1], Y), T > estalo ? 'sustoP' : 'aponta', T > estalo ? 'susto' : 'maligno'); if (r.partes?.Head && T < estalo) efeitoPoder(C, r, 'Ravi', T);
    FORM.forEach(([x, z], i) => { const ti = estalo + 0.1 + (i % 7) * 0.05; if (T < ti) A('Soldado' + i, olha(x, z + 6, BUDU[0], BUDU[1], Y), 'bracosCruzados', 'neutro');
      else if (T < ti + 0.7) fx.estouro([x, Y + 2.5, z + 6], (T - ti) / 0.7, { tam: 2.4, cor: '#a78bfa' }); });
    if (T > estalo && T < estalo + 0.8) { fx.clarao(0.9 * (1 - (T - estalo) / 0.8), '#ffffff'); fx.anel([BUDU[0], Y + 3, BUDU[1] - 2], (T - estalo) / 0.8, { cor: '#facc15', raio: 30, deitado: true }); }
    if (T > estalo && T < estalo + 0.05) C.tremor(estalo, 0.7);
    A.fecha();
    return P.cam(90 - pulso(T, estalo + 0.05, 0.12) * 16);
  }, { livre: true });

  // =============== FALA 37: tudo de volta — chicotes de câmera pelos cinco poderes ===============
  const VOLTA = { Arthur: [-7, 10], Joana: [-3.5, 6.5], Ryan: [3.5, 6.5], Lukas: [7, 10], Emanuel: [0, 5] };
  plano(q(37), (u, T) => {
    const O = inicio('dia');
    const t0 = q(37), tr1 = q(37, 'rasengan'), tb = q(37, 'braco'), ts = q(37, 'soco'), td = q(37, 'dominio'), tc = q(37, 'amarelo'), tv = q(37, 'volta');
    const C0 = V(0, 3.6, 15.5);
    const olhaC = (n) => olha(VOLTA[n][0], VOLTA[n][1], C0.x, C0.z, Y);
    const a = A('Arthur', olhaC('Arthur'), T > tr1 ? 'vitoria' : 'empe', T > tr1 ? 'rindo' : 'curioso'); rasengan(a, T > tr1); if (T > tr1 && a.partes?.Head) efeitoPoder(C, a, 'Arthur', T);
    const j = A('Joana', olhaC('Joana'), T > tb ? 'aponta' : 'empe', T > tb ? 'rindo' : 'curioso');
    if (j.partes?.Head) { const est = sm(tb, tb + 0.4, T) * (1 - sm(tv, tv + 0.5, T)); const vis = est > 0.02; for (const nm of ['RightUpperArm', 'RightLowerArm', 'RightHand']) if (j.partes[nm]) j.partes[nm].visible = !vis;
      if (vis) { const omb = j.ponto('RightUpperArm', [0, 0.45, 0]), ponta = omb.clone().add(V(1, 10 * est, -1)); entre(C, O.bracoJ, omb, ponta); O.maoJ.position.copy(ponta); O.maoJ.visible = true; } }
    const ry = A('Ryan', olhaC('Ryan'), T > ts && T < ts + 1.2 ? 'soco' : T > ts ? 'vitoria' : 'empe', T > ts ? 'bravo' : 'curioso');
    if (ry.partes?.Head && T > ts && T < ts + 1.0) { efeitoPoder(C, ry, 'Ryan', T); fx.anel(ry.ponto('RightHand').toArray(), (T - ts) / 1.0, { cor: '#34f5b5', raio: 5, deitado: false }); }
    const l = A('Lukas', olhaC('Lukas'), T > td ? 'poder' : 'empe', T > td ? 'esperto' : 'curioso'); if (l.partes?.Head && T > td) efeitoPoder(C, l, 'Lukas', T);
    dominio(O, 'L', V(VOLTA.Lukas[0], Y, VOLTA.Lukas[1]), 3.2 * sm(td, td + 0.4, T) * (1 - sm(tv, tv + 0.5, T)), T);
    const ssj = T > tc; const e = A(ssj ? 'Emanuel' : 'EmanuelNormal', olhaC('Emanuel'), ssj ? 'poder' : 'empe', ssj ? 'gritando' : 'curioso', null, ssj && T < tc + 0.8); if (ssj && e.partes?.Head) efeitoPoder(C, e, 'Emanuel', T);
    if (T > tc && T < tc + 0.4) fx.clarao(0.5 * (1 - (T - tc) / 0.4), '#fff7c2');
    for (const t of [tr1, tb, ts, td, tc]) if (T > t && T < t + 0.05) C.tremor(t, 0.25);
    A.fecha();
    // câmera parada, girando rápido de um para o outro; no "volta" recua mostrando todos
    const ya = (n) => Math.atan2(VOLTA[n][0] - C0.x, -(VOLTA[n][1] - C0.z)) / D;
    let yaw = ya('Arthur'); for (const [t, n] of [[tb, 'Joana'], [ts, 'Ryan'], [td, 'Lukas'], [tc, 'Emanuel']]) { const k = chicote(T, t - 0.12, 0.26); yaw = lerp(yaw, ya(n), k); }
    const kv = sm(tv - 0.3, tv + 0.6, T);
    const pos = C0.clone().add(V(0, kv * 2, kv * 6)); const y = yaw * (1 - kv) * D;
    const dir = V(Math.sin(y), -0.06 - kv * 0.12, -Math.cos(y));
    const fov = lerp(50, 62, kv) - [tr1, tb, ts, td, tc].reduce((s0, t) => s0 + pulso(T, t + 0.15, 0.12) * 8, 0);
    return { pos, alvo: pos.clone().addScaledVector(dir, 8), fov, roll: Math.sin(T * 0.8) * 0.02, livre: true };
  }, { livre: true });

  // =============== FALA 38: Ravi sozinho com a própria sombra, tremendo ===============
  plano(q(38), (u, T) => {
    const O = inicio('dia');
    const t0 = q(38), tremendo = q(38, 'tremendo');
    const tre = Math.sin(T * 41) * 0.05;
    A('Ravi', { ...olha(tre, 0, 0, 12, Y) }, { ...soma('sustoP', { Neck: [0, Math.sin(T * 30) * 6, 0] }) }, 'nervoso');
    for (const [n, x, z] of [['Arthur', -5, 7], ['Joana', -2, 8.5], ['Ryan', 2.5, 8.5], ['Lukas', 5.5, 7]]) { const a = A(n, olha(x, z, 0, 0, Y), 'bracosCruzados', 'bravo'); if (n === 'Arthur') { rasengan(a, true); if (a.partes?.Head) efeitoPoder(C, a, 'Arthur', T); } }
    const e = A('Emanuel', olha(0, 9.5, 0, 0, Y), 'maosNaCintura', 'bravo'); if (e.partes?.Head) efeitoPoder(C, e, 'Emanuel', T);
    A.fecha();
    const k = sm(t0, q(39), T);
    const pos = V(lerp(-2.5, -0.8, k), lerp(5.5, 4.6, k), lerp(-9, -5.2, k));   // por trás/acima do Ravi pequeno, os amigos na frente dele
    return { pos, alvo: V(0, 3.2, 3), fov: 58 - pulso(T, tremendo + 0.1, 0.14) * 8, roll: Math.sin(T * 0.7) * 0.03, livre: true };
  }, { livre: true });

  // =============== FALAS 39-40: quarta parede — "VOCÊ continua assistindo" — "ANTES QUE O RAVI VOL—" ===============
  plano(q(39), (u, T) => {
    const O = inicio('dia');
    const voce = q(39, 'voce'), perco = q(39, 'perco'), insc = q(40, 'inscreve'), antes = q(40, 'antes'), vol = q(40, 'vol');
    const pose = T > antes ? 'sustoP' : T > insc - 0.2 ? 'acena' : T > voce - 0.15 && T < voce + 1.2 ? 'aponta' : 'maosNaCintura';
    const rosto = T > antes ? 'susto' : T > perco - 0.1 && T < perco + 0.8 ? 'susto' : T > insc ? 'rindo' : 'esperto';
    const b = A('Buduguinha', olha(0, 12, 0, 30, Y), pose, rosto, T > antes ? { Neck: [0, -60 * sm(antes, antes + 0.3, T), 0] } : null, true);
    corpoInteiro(b);
    // o Ravi aparece atrás, levantando com fogo roxo
    const kr = sm(insc, antes, T);
    if (kr > 0) { const r = A('Ravi', olha(-3.2, 7, 0, 12, lerp(Y - 5.5, Y, kr)), 'poder', 'maligno'); if (r.partes?.Head) efeitoPoder(C, r, 'Ravi', T); fx.fogo([-3.2, Y, 7], T, { tam: 1.0, cor: '#7c3aed', n: 14 }); }
    A.fecha();
    if (T > vol + 0.12) fx.clarao(1, '#000000');   // corte seco no "VOL—"
    let pos = V(1.2, 4.4, 19.5), alvo = V(0, 4.2, 12), fov = 50;
    if (b.partes?.Head) { const E = C.enquadra(b, 'medio', { ang: 8 }); pos = E[0]; alvo = E[1]; fov = E[2]; }
    const kv = sm(voce - 0.1, voce + 0.2, T) * (1 - sm(voce + 1.0, voce + 1.5, T));
    const ka = sm(antes - 0.2, antes + 0.4, T);
    pos = pos.clone().lerp(V(2.5, 4.6, 21), ka); alvo = alvo.clone().lerp(V(-1.6, 4.0, 9.5), ka);
    return { pos, alvo, fov: fov - kv * 10 - pulso(T, perco + 0.1, 0.13) * 6 + ka * 6, roll: Math.sin(T * 0.7) * 0.02, livre: true };
  }, { livre: true });
}
