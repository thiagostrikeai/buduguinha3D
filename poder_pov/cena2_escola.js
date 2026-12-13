// cena2_escola.js — falas 11 a 18: escola (todo mundo voa, Budu de escada), educação física 67 x 0,
// Kamehameha manda a bola pra Lua, chega o Ravi (Solo Leveling) e levanta a sombra do Arthur.
import { Y, D, sm, nz, pulso, tr, trBack, chicote, elenco, rasengan, olhoPOV, corpoPOV, corpoInteiro, objetos, limpaObjetos, tela, entre, efeitoPoder, OPTS } from './comum.js';

export default async function (C) {
  const { plano, olha, V, lerp, clamp, mistura, soma, anda, fx, q } = C;
  const A = elenco(C);
  const nuvens = () => { C.obj('Nuvem1', [-42, 36, -85], { esc: 1.7, id: 'n1' }); C.obj('Nuvem2', [34, 40, -95], { esc: 1.9, id: 'n2' }); C.obj('Nuvem3', [-4, 44, -110], { esc: 1.8, id: 'n3' }); };
  const S = (c, e) => fx._solido(c, e ? { emissive: e, emissiveIntensity: 0.8 } : {});
  const caixa = (m, x, y, z, sx, sy, sz) => fx._caixa(m, V(0, 0, 0), 0, x, y, z, sx, sy, sz);
  const arco = (a, b, k, alt) => V(lerp(a.x, b.x, k), lerp(a.y, b.y, k) + Math.sin(Math.PI * k) * alt, lerp(a.z, b.z, k));
  const inicio = (T) => { C.luz('dia'); nuvens(); const O = objetos(C); limpaObjetos(O); return O; };

  // ---------- escola: plataforma do 2º andar + escada ----------
  const PY = 8;  // altura do piso de cima
  function escola() {
    const piso = S('#d6cfc2'), borda = S('#8a5a36'), pilar = S('#e9e2d4'), corrimao = S('#3b82f6'), degrau = S('#c9bfae');
    caixa(piso, 1.75, PY - 0.3, -16, 15.5, 0.6, 8);
    for (const [x, z] of [[-5.5, -12.5], [9, -12.5], [-5.5, -19.5], [9, -19.5], [1.75, -12.5]]) caixa(pilar, x, PY / 2 - 0.3, z, 0.8, PY - 0.6, 0.8);
    for (let x = -5.6; x <= 9.1; x += 1.3) if (x < 5.8) caixa(corrimao, x, PY + 0.55, -12.15, 0.12, 1.1, 0.12);
    caixa(corrimao, 0.2, PY + 1.1, -12.15, 11.8, 0.14, 0.14);
    caixa(S('#efe6cf'), 1.75, PY + 3.5, -20.2, 15.5, 7, 0.5);                        // parede da sala de cima
    for (const x of [-3, 1.75, 6.5]) caixa(S('#bfe3ff', '#9fd3ff'), x, PY + 3.6, -19.9, 2.6, 2.4, 0.1);
    for (let i = 0; i < 10; i++) { caixa(degrau, 7.6, Y + 0.4 * (i + 1), -2.5 - i, 3, 0.8 * (i + 1), 1.0); }
    for (let i = 0; i <= 10; i += 2) caixa(corrimao, 9.2, 1.0 + i * 0.8, -2.5 - i, 0.12, 1.8, 0.12);
    fx.placa([1.75, PY + 8.2, -20.0], 0, 'ESCOLA', { larg: 9, alt: 2.4 });
  }
  const degrauY = (z) => Y + 0.8 * clamp(Math.floor(-(z + 2.0)) + 1, 0, 10) * (z < -1.9 ? 1 : 0);

  // =============== FALA 11: todo mundo voa, solta raio, estica o braço ===============
  plano(q(11), (u, T) => {
    const O = inicio(T); escola();
    const t0 = q(11), t1 = q(12);
    const voa = q(11, 'voa'), raio = q(11, 'raio'), estica = q(11, 'estica');
    // Emanuel voa até o 2º andar
    const kE = sm(voa - 0.5, voa + 1.2, T);
    const pe = arco(V(-1, Y, 3), V(-2.5, PY, -14.5), kE, 3);
    A(T < voa + 1.2 && T > voa - 0.5 ? 'EmanuelNormal' : 'EmanuelNormal', (kE > 0.05 && kE < 0.95 ? { ...olha(pe.x, pe.z, -2.5, -14.5, pe.y), inclina: -1.1 } : olha(pe.x, pe.z, 0, 20, pe.y)), kE > 0.05 && kE < 0.95 ? 'voa' : 'maosNaCintura', 'orgulhoso');
    // Ryan dá um pulo gigante
    const kR = sm(voa + 0.1, voa + 1.1, T);
    const pr = arco(V(3.5, Y, 2.5), V(3.0, PY, -15), kR, 6);
    A('Ryan', olha(pr.x, pr.z, 0, 20, pr.y), kR > 0.02 && kR < 0.98 ? 'pula' : 'vitoria', 'rindo');
    if (T > voa + 0.1 && T < voa + 0.6) fx.anel([3.5, Y + 0.2, 2.5], (T - voa - 0.1) / 0.5, { cor: '#34f5b5', raio: 4, deitado: true });
    // Lukas solta raio pro céu e sobe flutuando
    const kL = sm(raio + 0.3, raio + 1.3, T);
    const pl = arco(V(-4.5, Y, 1), V(-4.6, PY, -14.2), kL, 2);
    const l = A('Lukas', olha(pl.x, pl.z, 0, 20, pl.y), T > raio - 0.3 && kL < 0.9 ? 'poder' : 'bracosCruzados', 'esperto');
    if (l.partes?.Head && T > raio - 0.3 && T < raio + 0.6) { const m = l.ponto('RightHand'); fx.raio(m.toArray(), [m.x + 3, m.y + 30, m.z - 6], T, { cor: '#a5b4fc', grosso: 0.22 }); fx.clarao(0.15, '#c7d2fe'); }
    // Joana estica o braço até o corrimão e se puxa
    const kJ = sm(estica + 0.1, estica + 0.5, T), kJ2 = sm(estica + 0.55, estica + 1.2, T);
    const pj = arco(V(1.2, Y, 4), V(0.8, PY, -14), kJ2, 2.5);
    const j = A('Joana', olha(pj.x, pj.z, 0, 20, pj.y), kJ > 0 && kJ2 < 0.95 ? 'aponta' : 'acena', 'rindo');
    if (j.partes?.Head && kJ > 0.02 && kJ2 < 0.95) {
      for (const nm of ['RightUpperArm', 'RightLowerArm', 'RightHand']) if (j.partes[nm]) j.partes[nm].visible = false;
      const omb = j.ponto('RightUpperArm', [0, 0.45, 0]), alvo = V(0.8, PY + 1.1, -12.15), ponta = omb.clone().lerp(alvo, kJ);
      entre(C, O.bracoJ, omb, ponta); O.maoJ.position.copy(ponta); O.maoJ.visible = true;
    } else if (j.partes?.Head) for (const nm of ['RightUpperArm', 'RightLowerArm', 'RightHand']) if (j.partes[nm]) j.partes[nm].visible = true;
    // Arthur: um clone joga ele lá pra cima
    const kA = sm(voa + 0.4, voa + 1.3, T);
    const pa = arco(V(-7.5, Y, 3), V(-4.0, PY, -16.5), kA, 5);
    const a = A('Arthur', olha(pa.x, pa.z, 0, 20, pa.y), kA > 0.02 && kA < 0.98 ? 'pula' : 'vitoria', 'rindo'); rasengan(a, false);
    if (T < voa + 0.9) { const c = A('SombraArthur', { x: 0, z: 0, ang: 0, y: -80 }); }
    if (T > voa + 0.25 && T < voa + 0.85) fx.estouro([-7.5, Y + 1.5, 3], (T - voa - 0.25) / 0.6, { tam: 2.2, cor: '#f8fafc' });
    // mais alunos voando no céu
    for (let i = 0; i < 3; i++) { const k = ((T - t0) * 0.35 + i * 0.33) % 1; A('Aluno' + i, { ...olha(lerp(-30, 30, k), -6 - i * 5, lerp(-30, 30, k) + 5, -6 - i * 5, 14 + i * 4 + Math.sin(T * 2 + i) * 0.5), inclina: -1.35 }, 'voa', 'rindo'); }
    // Budu no pé da escada, olhando pra cima (de costas pra câmera)
    const b = A('Buduguinha', olha(7.6, 1.5, 7.6, -12, Y), soma('empe', { Neck: [30, 0, 0] }), 'triste'); corpoInteiro(b);
    A.fecha();
    // grua: começa baixo atrás da galera e sobe até o 2º andar, terminando atrás do Budu
    const k = sm(t0, t1, T);
    const pos = V(lerp(-10, 11.5, k), lerp(2.0, 5.6, sm(0, 0.6, k)), lerp(14, 9.5, k));
    const alvo = V(lerp(-1, 7.6, sm(0.55, 1, k)), lerp(4, 7.5, sm(0, 0.5, k)) - sm(0.7, 1, k) * 2.5, lerp(-6, -6, k));
    return { pos, alvo, fov: 62 - pulso(T, voa, 0.12) * 6 - pulso(T, estica + 0.5, 0.12) * 6, roll: Math.sin(T * 0.7) * 0.02, livre: true };
  }, { livre: true });

  // =============== FALA 12: "E eu... vou de escada." (primeira pessoa subindo degrau por degrau) ===============
  plano(q(12), (u, T) => {
    const O = inicio(T); escola();
    const t0 = q(12), esc = q(12, 'escada');
    const z = lerp(-1.8, -6.6, sm(t0 + 0.4, q(13) - 0.1, T));
    const subida = (zz) => Y + 0.8 * clamp((-(zz + 2.0)) + 0.5, 0, 10);
    const passo = Math.abs(Math.sin((T - t0) * 6));
    const base = V(7.6, subida(z) + 4.62 + passo * 0.12, z);
    const yaw0 = lerp(-70, 0, sm(t0, t0 + 0.32, T));   // chegou com chicote (whip) da grua
    const P = olhoPOV(C, T, base, yaw0, tr([[t0, 8], [t0 + 0.5, 14], [esc, 14], [esc + 0.3, 24], [q(13), 24]], T), { anda: 1, sustos: [[esc, 0, -4]] });
    corpoPOV(C, A, P.olho, P.dir, soma('empe', { RightShoulder: [70, 0, 15], RightElbow: [20, 0, 0] }), anda(T, 24, 6));
    // galera lá em cima esperando, olhando pra baixo
    A('EmanuelNormal', olha(5.4, -12.6, 7.6, z, PY), 'bracosCruzados', 'tedio');
    A('Ryan', olha(7.2, -12.8, 7.6, z, PY), 'maosNaCintura', 'rindo', { Neck: [-25, 0, 0] });
    A('Joana', olha(9.0, -12.5, 7.6, z, PY), T > esc ? 'acena' : 'empe', 'rindo', { Neck: [-25, 0, 0] });
    A('Lukas', olha(3.6, -13.0, 7.6, z, PY), 'bracosCruzados', 'esperto');
    const a = A('Arthur', olha(6.2, -14.0, 7.6, z, PY), 'aponta', 'rindo'); rasengan(a, false);
    A.fecha();
    if (T < t0 + 0.2) fx.clarao(0.4 * (1 - (T - t0) / 0.2), '#ffffff');
    return P.cam(88 - pulso(T, esc + 0.15, 0.13) * 10);
  }, { livre: true });

  // =============== FALA 13: educação física, perdendo de 67 a 0 (Budu no gol, em primeira pessoa) ===============
  const CHUTES = (t0) => [t0 + 0.5, t0 + 1.4, t0 + 2.3, t0 + 3.2];
  function campo() {
    const linha = S('#f8fafc'), trave = S('#f1f5f9'), rede = S('#cbd5e1');
    caixa(S('#3fae4a'), 0, Y + 0.02, 22, 22, 0.04, 26);
    caixa(linha, 0, Y + 0.06, 22, 22, 0.02, 0.25); caixa(linha, -11, Y + 0.06, 22, 0.25, 0.02, 26); caixa(linha, 11, Y + 0.06, 22, 0.25, 0.02, 26);
    caixa(linha, 0, Y + 0.06, 9, 22, 0.02, 0.25); caixa(linha, 0, Y + 0.06, 35, 22, 0.02, 0.25);
    for (const zz of [35.2, 8.8]) { const s = zz > 20 ? 1 : -1; caixa(trave, -3.6, Y + 2.2, zz, 0.3, 4.4, 0.3); caixa(trave, 3.6, Y + 2.2, zz, 0.3, 4.4, 0.3); caixa(trave, 0, Y + 4.4, zz, 7.5, 0.3, 0.3);
      caixa(rede, 0, Y + 2.2, zz + s * 1.6, 7.2, 4.3, 0.06); caixa(rede, 0, Y + 4.3, zz + s * 0.8, 7.2, 0.06, 1.6); }
  }
  plano(q(13), (u, T) => {
    const O = inicio(T); campo();
    const t0 = q(13); const ch = CHUTES(t0);
    const gols = ch.filter((c) => T > c + 0.55).length;
    fx.placa([-8, 10, 12], 0.5, `PLACAR\n${64 + gols} x 0`, { larg: 7, alt: 4 });
    // time adversário chutando
    const shooters = [['Ryan', -3, 23], ['Arthur', 3, 22], ['Joana', -1, 21], ['Lukas', 2, 24]];
    shooters.forEach(([n, x, z], i) => { const chutando = T > ch[i] - 0.35 && T < ch[i] + 0.2; const comemora = T > ch[i] + 0.6;
      const a = A(n, olha(x, z, 0, 35, Y), chutando ? 'soco' : comemora ? 'vitoria' : 'empe', comemora ? 'rindo' : 'esperto', chutando ? { RightHip: [-60, 0, 0], RightKnee: [-20, 0, 0] } : null); if (n === 'Arthur') rasengan(a, false); });
    A('EmanuelNormal', olha(0, 17, 0, 35, Y), 'maosNaCintura', 'rindo');
    // bolas: cada chute vai pra rede passando do lado do goleiro
    const alvos = [[-2.6, 2.2], [2.8, 3.4], [-1.2, 4.0], [2.0, 1.2]];
    ch.forEach((c, i) => { const bola = O.bolas[i]; const k = clamp((T - c) / 0.55);
      if (T > c && T < c + 1.6) { const [sx, sz] = [shooters[i][1], shooters[i][2] + 1.2]; const fimP = V(alvos[i][0], Y + alvos[i][1], 36.4);
        const p = k < 1 ? V(lerp(sx, fimP.x, k), lerp(Y + 0.6, fimP.y, k) + Math.sin(Math.PI * k) * 1.2, lerp(sz, fimP.z, k)) : V(fimP.x, Math.max(Y + 0.55, fimP.y - (T - c - 0.55) * 4), 36.4);
        bola.position.copy(p); bola.rotation.set(T * 9, T * 7, 0); bola.visible = true; } });
    // Budu goleiro em primeira pessoa: pula atrasado pros lados
    let lado = 0; ch.forEach((c, i) => { lado += Math.sign(alvos[i][0]) * sm(c + 0.25, c + 0.5, T) * (1 - sm(c + 0.7, c + 0.95, T)); });
    const base = V(lado * 1.6, Y + 4.4 - Math.abs(lado) * 1.2, 34.2);
    const P = olhoPOV(C, T, base, lado * 25, -8, { roll: lado * 0.25, sustos: ch.map((c, i) => [c + 0.55, -Math.sign(alvos[i][0]) * 6, 3]) });
    corpoPOV(C, A, P.olho, P.dir, { ...soma('empe', { RightShoulder: [90, 0, 60], LeftShoulder: [90, 0, -60] }) }, null, 0);
    A.fecha();
    if (T < t0 + 0.15) fx.clarao(0.5, '#ffffff');
    const punch = ch.reduce((s, c) => s + pulso(T, c + 0.56, 0.1) * 7, 0) + pulso(T, q(13, 'sessenta') + 0.1, 0.12) * 8;
    return P.cam(90 - punch);
  }, { livre: true });

  // =============== FALA 14: Kamehameha na bola, bola vai pra Lua ===============
  plano(q(14), (u, T) => {
    const O = inicio(T); campo();
    fx.placa([-8, 10, 12], 0.5, 'PLACAR\n67 x 0', { larg: 7, alt: 4 });
    const t0 = q(14), kame = q(14, 'kamehameha'), tiro = q(14, 'bola'), lua = q(14, 'lua');
    const LUA = V(40, 150, 300);
    fx.sol(LUA.toArray(), { tam: 16, cor: '#e2e8f0', nucleo: '#ffffff', forca: 0.55 });
    const ssj = T > kame;
    const e = A(ssj ? 'Emanuel' : 'EmanuelNormal', olha(0, 17.5, 0, 40, Y), T > kame - 0.1 ? { RightShoulder: [90, 0, -20], LeftShoulder: [90, 0, 20], RightElbow: [10, 0, 0], LeftElbow: [10, 0, 0], Waist: [-10, 0, 0] } : 'maosNaCintura', T > kame - 0.1 && T < tiro + 0.6 ? 'gritando' : 'rindo', null, T > kame && T < tiro + 0.4);
    const maos = e.partes?.Head ? e.ponto('RightHand').lerp(e.ponto('LeftHand'), 0.5).add(V(0, 0, 0.6)) : V(0, 3, 18.5);
    if (ssj) efeitoPoder(C, e, 'Emanuel', T);
    if (T > kame && T < tiro) { const k = sm(kame, tiro, T); fx.estouro(maos.toArray(), 0.35, { tam: 0.8 + k * 1.6, cor: '#7dd3fc' }); fx.estrelas(maos.toArray(), T, { raio: 1.5, n: 20, cor: '#bae6fd' }); }
    const bola0 = V(0, Y + 0.55, 21.5);
    let pb = bola0;
    if (T > tiro) { const k = Math.pow(clamp((T - tiro) / (lua - tiro)), 1.6); pb = bola0.clone().lerp(LUA, k); }
    O.bolas[0].position.copy(pb); O.bolas[0].rotation.set(T * 14, T * 11, 0); O.bolas[0].visible = true; O.bolas[0].scale.setScalar(T > tiro ? 1 + clamp((T - tiro) / (lua - tiro)) * 7 : 1);
    if (T > tiro && T < tiro + 0.9) fx.jato(maos.toArray(), pb.toArray(), clamp((T - tiro) / 0.25), { cor: '#7dd3fc', tam: 1.3 });
    if (T > tiro && T < tiro + 0.12) C.tremor(tiro, 0.6);
    if (T > lua && T < lua + 0.9) { fx.estouro(LUA.toArray(), (T - lua) / 0.9, { tam: 40, cor: '#ffffff' }); }
    if (T > lua) O.bolas[0].visible = false;
    A('Ryan', olha(-4, 23, 0, 17.5, Y), T > tiro ? 'sustoP' : 'empe', T > tiro ? 'susto' : 'neutro'); A('Joana', olha(4, 24, 0, 17.5, Y), T > tiro ? 'sustoP' : 'empe', T > tiro ? 'susto' : 'neutro');
    A.fecha();
    // câmera: baixa na frente do Emanuel; no tiro acompanha a bola subindo até a Lua
    const kUp = sm(tiro + 0.1, lua, T);
    // começa na frente dele (carregando) e, no tiro, gira para trás do ombro e sobe olhando a bola até a Lua
    const kv = sm(tiro - 0.5, tiro + 0.15, T);
    const frente = V(2.6, 2.0, 24.0), costas = V(-3.4, 1.7, 9.6);
    const pos = frente.clone().lerp(costas, kv).add(V(0, -kUp * 1.0, -kUp * 1.5));
    const alvo = kv < 1 ? V(0, 3.4, 17.5).lerp(V(1.2, 3.0, 22), kv) : V(1.2, 3.0, 22).lerp(pb, sm(0, 0.3, kUp)).lerp(LUA, sm(0.55, 1, kUp));
    const fov = lerp(56, 36, sm(0.5, 1, kUp)) - pulso(T, tiro + 0.05, 0.12) * 8 - pulso(T, lua + 0.1, 0.15) * 10;
    return { pos, alvo, fov, roll: Math.sin(T * 0.9) * 0.02, livre: true };
  }, { livre: true });

  // =============== FALA 15: chega o Ravi (câmera baixa recuando na frente dele) ===============
  const ALUNOS_LADO = [[-4.2, -14], [4.4, -12], [-4.6, -9], [4.2, -6.5], [-4.0, -4], [4.5, -2]];
  plano(q(15), (u, T) => {
    const O = inicio(T);
    const t0 = q(15), t1 = q(16), ravi = q(15, 'ravi');
    const rz = lerp(-22, -7, sm(t0, t1 + 0.3, T));
    const r = A('Ravi', olha(0, rz, 0, rz + 10, Y), 'empe', 'maligno', anda(T, 22, 7));
    if (r.partes?.Head) efeitoPoder(C, r, 'Ravi', T);
    ALUNOS_LADO.forEach(([x, z], i) => A('Aluno' + i, olha(x, z, 0, rz, Y), 'sustoP', 'susto', { Neck: [0, 0, 0] }));
    A('Arthur', olha(-6.5, -1, 0, rz, Y), 'empe', 'curioso'); A('Joana', olha(6.5, 0, 0, rz, Y), 'empe', 'curioso');
    A.fecha();
    if (T > ravi) C.texto('ALUNO NOVO', { y: 0.16, tam: 110, cor: '#c084fc', t0: ravi });
    const pos = V(Math.sin(T * 0.6) * 0.8, 1.3, rz + 7.5 - sm(ravi, ravi + 0.4, T) * 2.5);
    return { pos, alvo: V(0, 3.6, rz), fov: 60 - pulso(T, ravi + 0.1, 0.13) * 10, roll: Math.sin(T * 0.8) * 0.03, livre: true };
  }, { livre: true });

  // =============== FALA 16: Solo Leveling no celular dele (arco em volta) ===============
  plano(q(16), (u, T) => {
    const O = inicio(T);
    const t0 = q(16), solo = q(16, 'solo');
    const r = A('Ravi', olha(0, -7, 0, 6, Y), 'mostra', 'maligno');
    if (r.partes?.Head) { efeitoPoder(C, r, 'Ravi', T); const m = r.ponto('RightHand', [0, -0.5, -0.4]); O.cel.position.copy(m); O.cel.lookAt(V(0, 3.5, 6)); O.cel.visible = true; tela(O, T, 'solo'); }
    ALUNOS_LADO.slice(0, 4).forEach(([x, z], i) => A('Aluno' + i, olha(x, z + 3, 0, -7, Y), 'sustoP', 'susto'));
    A.fecha();
    if (T > solo) C.texto('SOLO LEVELING', { y: 0.16, tam: 104, cor: '#a78bfa', t0: solo });
    const ang = lerp(-50, 25, sm(t0, q(17), T)) * D, dist = lerp(9, 7, sm(t0, q(17), T));
    const pos = V(Math.sin(ang) * dist, 3.2, -7 + Math.cos(ang) * dist);
    return { pos, alvo: V(0, 4.8, -7), fov: 58 - pulso(T, solo + 0.1, 0.13) * 9, livre: true };
  }, { livre: true });

  // =============== FALA 17: primeira pessoa — Ravi olha a sombra do Arthur: "Levante." ===============
  plano(q(17), (u, T) => {
    const O = inicio(T);
    const t0 = q(17), sombra = q(17, 'sombra'), lev = q(17, 'levante');
    const r = A('Ravi', olha(0, -7, T > sombra ? -2.6 : 1, T > sombra ? -3.2 : 5, Y), T > lev - 0.2 ? 'aponta' : 'empe', T > lev - 0.2 ? 'gritando' : 'maligno', T > sombra ? { Neck: [-25, 0, 0] } : null, T > lev - 0.1 && T < lev + 0.6);
    if (r.partes?.Head) efeitoPoder(C, r, 'Ravi', T);
    const a = A('Arthur', olha(-3, -3, 0, -7, Y), 'vitoria', T > lev ? 'susto' : 'orgulhoso'); rasengan(a, true); if (a.partes?.Head) efeitoPoder(C, a, 'Arthur', T);
    A('Joana', olha(4, -2.5, 0, -7, Y), 'empe', 'curioso');
    if (T > lev) { fx.anel([-3, Y + 0.1, -2.2], sm(lev, lev + 0.6, T), { cor: '#8b5cf6', raio: 3.5, deitado: true }); fx.fogo([-3, Y, -2], T, { tam: 0.8, cor: '#7c3aed', n: 14 }); }
    if (T > lev && T < lev + 0.4) fx.clarao(0.35 * (1 - (T - lev) / 0.4), '#7c3aed');
    if (T > lev && T < lev + 0.05) C.tremor(lev, 0.4);
    // olho do Budu, um pouco atrás, no meio dos dois
    const yaw = trBack([[t0, -5], [sombra - 0.2, -5], [sombra + 0.25, -32], [lev - 0.5, -32], [lev - 0.25, -6], [q(18), -6]], T);
    const pit = tr([[t0, 2], [sombra + 0.25, -16], [lev - 0.5, -16], [lev - 0.25, 3], [q(18), 3]], T);
    const P = olhoPOV(C, T, V(0.8, Y + 4.62, 3.5), yaw, pit, { sustos: [[lev, 3, 6]] });
    corpoPOV(C, A, P.olho, P.dir, 'empe');
    A.fecha();
    return P.cam(90 - pulso(T, lev + 0.1, 0.13) * 14);
  }, { livre: true });

  // =============== FALA 18: a sombra do Arthur levanta com o Rasengan; Arthur perde o poder ===============
  plano(q(18), (u, T) => {
    const O = inicio(T);
    const t0 = q(18), lev = q(18, 'levantou'), ras = q(18, 'rasengan'), perdeu = q(18, 'perdeu');
    const ky = sm(t0, lev + 0.4, T);
    const s = A('SombraArthur', olha(-0.8, -2.6, 0, -7, lerp(Y - 5.5, Y, ky)), T > ras ? 'vitoria' : 'empe', 'neutro');
    if (s.partes?.Head) { fx.fogo([-0.8, Y, -2.6], T, { tam: 0.9 * (1 - sm(lev + 0.4, lev + 1.2, T)), cor: '#7c3aed', n: 14 }); fx.estrelas([-0.8, Y + 2.5, -2.6], T, { raio: 2, n: 16, cor: '#a78bfa' });
      if (T > ras) { const m = s.ponto('RightHand', [0, -0.58, -0.18]); O.esferaRoxa.position.copy(m); O.esferaRoxa.scale.setScalar(1.2 + 0.08 * Math.sin(T * 20)); O.esferaRoxa.visible = true; fx.estrelas(m.toArray(), T, { raio: 1, n: 14, cor: '#c4b5fd' }); } }
    const a = A('Arthur', olha(-3.4, -2.2, -0.8, -2.6, Y), T > perdeu ? 'chora' : T > ras ? 'sustoP' : 'vitoria', T > perdeu ? 'triste' : T > lev ? 'susto' : 'curioso');
    rasengan(a, T < ras); if (a.partes?.Head && T < ras) efeitoPoder(C, a, 'Arthur', T);
    if (T > ras && T < ras + 0.5) fx.estouro((a.partes?.Head ? a.ponto('RightHand') : V(-3, 3, -3)).toArray(), (T - ras) / 0.5, { tam: 2, cor: '#7dd3fc' });
    const r = A('Ravi', olha(0, -7, -0.8, -2.6, Y), 'aponta', 'maligno'); if (r.partes?.Head) efeitoPoder(C, r, 'Ravi', T);
    A.fecha();
    // órbita baixa em volta da sombra; no "perdeu" empurra na mão vazia do Arthur
    const ang = lerp(20, 75, sm(t0, perdeu, T)) * D;
    let pos = V(-1.6 + Math.sin(ang) * 8, lerp(1.4, 2.6, sm(t0, lev, T)), -2.4 + Math.cos(ang) * 8);
    let alvo = V(-1.6, lerp(1.5, 3.4, ky), -2.8);
    const kp = sm(perdeu - 0.2, perdeu + 0.4, T);
    let fovQ = 56; if (a.partes?.Head) { const E = C.enquadra(a, 'quase', { ang: 25 }); pos = pos.lerp(E[0], kp); alvo = alvo.lerp(E[1], kp); fovQ = lerp(56, E[2], kp); }
    return { pos, alvo, fov: fovQ - pulso(T, ras + 0.1, 0.13) * 9, roll: Math.sin(T * 0.7) * 0.02, livre: true };
  }, { livre: true });
}
