// cena1.js — 0 a 30,6 s: apresentação do mundo (cortes iguais aos da referência)
import { kit, RANK, chave, golpe, snap, ease, vivo } from './comum.js';
export default async function (C) {
  const { plano, V, pes, THREE, lerp, clamp } = C;
  const suave = (u) => u * u * (3 - 2 * u);
  const k = await kit(C); const { R } = k;
  // ---- elenco ----
  const HEROI = { careca: true, camisa: 'farda', calca: 'fardaCalca' };
  const aluno = (cor, extra = {}) => ({ careca: true, camisa: 'farda_' + cor, calca: 'calca_' + cor, ...extra });
  const PELE = '#efc6a0', VERM = new THREE.Color('#e8483a');
  function budu(x, z, ang, pose, rosto, extra, T, { vermelho = 0, fala = false } = {}) {
    const a = R.ator('Budu', pes(x, z, ang, 0.05), pose, rosto, extra, { ...HEROI, fala });
    if (a.pele) a.pele.color.set(PELE).lerp(VERM, vermelho);
    return a;
  }
  // ---- objetos ----
  const carroAzul = k.carro('#3a8fe0'), taxi = k.carro('#f2c21a', { taxi: true }), bus = k.onibus(), placa = k.placaGinasio();
  const caixa = k.caixaMacanetas(), pilha = k.pilhaMacanetas(140, 30), retrato = k.retratoBebe(), pomba = k.pombo(); C.fx.cena.add(pomba);
  const macMao = k.macaneta(true); C.fx.cena.add(macMao);
  const tagV = k.etiqueta('VERMELHO', RANK.vermelho, { larg: 2.9, alt: 0.8, tam: 170 }), tagD = k.etiqueta('DOURADO', RANK.dourado, { larg: 2.9, alt: 0.8, tam: 170 }), tagA = k.etiqueta('AZUL', RANK.azul, { larg: 2.1, alt: 0.8, tam: 170 });
  const lista = k.listaRank(), tagNivel = k.etiqueta('NÍVEL: NENHUM', '#ffffff', { larg: 4.2, alt: 1.0, tam: 130, fundo: 'rgba(20,22,30,0.92)', borda: '#ffffff' });
  const zs = Array.from({ length: 6 }, () => k.zzz());
  const PROPS = (k.PROPS ||= []); PROPS.push(carroAzul, taxi, bus, placa, caixa, pilha, retrato, pomba, macMao, tagV, tagD, tagA, lista, tagNivel, ...zs);
  const so = (...vis) => { for (const p of PROPS) p.visible = false; for (const p of vis) p.visible = true; };
  // plano com câmera escrita: cam(u, T) devolve [pos, alvo, fov]
  const P = (t0, fn) => plano(t0, (u, T) => { R.inicio(); so(); C.luz('solbaixo'); return fn(u, T); }, { livre: true });
  const AF = 1.28;   // câmera um nível mais aberta (regra do Thiago)
  const empurra = (p0, p1, a0, a1, fov, u, af = AF) => { const a = a0.clone().lerp(a1 || a0, suave(u)); const p = p0.clone().lerp(p1, suave(u)); const d = p.sub(a), k = af * 1.35; const pos = V(a.x + d.x * k, Math.max(1.0, a.y + d.y * (1 + (k - 1) * 0.35)), a.z + d.z * k); return [pos, a, fov]; };   // +35% de distância (pedido do Thiago)
  const fogo = (ator, nome, cor, T, o) => k.cabeloFogo(ator, nome, cor, T, o);

  // multidão de alunos com cabelo aceso atrás do herói (plano 0)
  const MULT = [['vermelho', -2.6, -3.5], ['vermelho', 2.8, -3.2], ['azul', -5.4, -6], ['dourado', 0.4, -7.5], ['azul', 4.6, -6.5], ['vermelho', -7.5, -9], ['azul', 7.8, -9.5], ['vermelho', -1.8, -11], ['dourado', 3, -12]];
  function multidao(T, cx = 0, cz = 0) {
    MULT.forEach(([cor, x, z], i) => { const a = R.ator('Al' + i, pes(cx + x, cz + z, 180 - x * 2, 0.05), 'empe', ['neutro', 'bravo', 'esperto', 'feliz'][i % 4], null, aluno(cor)); fogo(a, 'Al' + i, RANK[cor], T); });
  }

  // #0 0,00 — herói no meio dos alunos acesos, fazendo força
  P(0, (u, T) => { multidao(T); budu(0, 0, 180, 'empe', 'bravo', { Neck: [-4, 0, 0] }, T);
    return empurra(V(0, 4.3, 8.6), V(0, 4.5, 7.2), V(0, 3.7, 0), V(0, 3.9, 0), 36, u); });
  // #1 2,04 — close: nervoso → tédio
  P(1.6, (u, T) => { multidao(T); budu(0, 0, 180, 'empe', T < 2.15 ? 'nervoso' : 'tedio', null, T);
    return empurra(V(0, 4.85, 5.4), V(0, 4.85, 4.4), V(0, 4.6, 0), null, 32, u, 1.1); });
  // #2 3,46 — menina de cabelo comprido, fica brava (vai ativar)
  P(2.4, (u, T) => { const a = R.ator('Mina', pes(30, 4, 180, 0.05), 'empe', T < 2.8 ? 'neutro' : 'bravo', null, { doador: 'Lia', camisa: 'farda_azul', calca: 'calca_azul', corCabelo: '#4a2c1a' }); fogo(a, 'Mina', RANK.azul, T, { liga: 0 });
    return empurra(V(30, 4.4, 12.5), V(30, 4.6, 10.4), V(30, 4.1, 4), null, 34, u); });
  // #3 4,54 — explode o cabelo azul (câmera baixa, olhando pra cima)
  P(3.4, (u, T) => { const a = R.ator('Mina', pes(30, 4, 180, 0.05), 'poder', 'gritando', null, {}); fogo(a, 'Mina', RANK.azul, T, { liga: Math.max(0.6, clamp((T - 3.4) / 0.12)), forca: 1.1 }); if (a.cab?.userData.cabelo) a.cab.userData.cabelo.visible = false;
    if (T < 3.61) C.fx.clarao?.(0.35 * (1 - (T - 3.4) / 0.21), RANK.azul);
    return empurra(V(30, 3.6, 9.4), V(30, 3.8, 8.6), V(30, 5.6, 4), V(30, 5.4, 4), 40, u); });
  // #4 5,29 — vermelho, dourado e azul lado a lado; etiquetas aparecem
  P(4.1, (u, T) => {
    const t3 = [['vermelho', -2.5, 0, 'R1'], ['dourado', 0, -2.2, 'D1'], ['azul', 2.5, 0, 'A1']];
    const pos = [], cam = empurra(V(0, 4.6, 16.5), V(0, 4.7, 14.8), V(0, 5.0, -1), null, 36, u);
    t3.forEach(([cor, x, z, n]) => { const a = R.ator(n, pes(x, z, 180, 0.05), 'empe', cor === 'azul' ? 'esperto' : 'feliz', null, aluno(cor)); fogo(a, n, RANK[cor], T); pos.push(V(x * 1.05, 7.7 + (z < 0 ? 0.9 : 0), z + 0.5)); });
    const pop = (t) => C.passa ? C.passa(clamp((T - t) / 0.18)) : clamp((T - t) / 0.18);
    [[tagV, 4.25], [tagD, 4.45], [tagA, 4.65]].forEach(([tg, t], i) => { tg.position.copy(pos[i]); tg.lookAt(cam[0]); tg.scale.setScalar(pop(t)); tg.visible = T > t; });
    return cam; });
  const soma = (...xs) => { const o = {}; for (const x of xs) if (x) for (const j in x) o[j] = (o[j] || [0, 0, 0]).map((v, i) => v + x[j][i]); return o; };
  // #5 5,14 — "Vermelho levanta um carro.": agacha (antecipação), pega o carro do chão e ergue passando do ponto — snap in/out
  P(5.14, (u, T) => { const ag = chave(T, [[5.14, 0], [5.42, 1, 'out'], [5.5, 1]]), ergue = ease.back(clamp((T - 5.5) / 0.32)); const s = Math.max(0, ergue);
    const a = R.ator('R2', pes(70, 0, 180, 0.05 - ag * 0.6 * (1 - s)), 'empe', s > 0.5 ? 'gritando' : 'bravo', soma({ Waist: [40 * ag * (1 - s), 0, 0], RightShoulder: [60 + 120 * s, 0, 25 - 10 * s], LeftShoulder: [60 + 120 * s, 0, -25 + 10 * s], RightHip: [-30 * ag * (1 - s), 0, 0], LeftHip: [-30 * ag * (1 - s), 0, 0] }, vivo(T, 0.5)), aluno('vermelho')); fogo(a, 'R2', RANK.vermelho, T, { forca: 1 + s * 0.4 });
    so(carroAzul); const topo = a.ponto('Head', [0, 1.9, 0]); carroAzul.position.set(70, Math.max(0.02, (topo.y - 1.2) * s), 2.4 * (1 - s) + 0.2); carroAzul.rotation.set(0, 0.12, (1 - s) * 0.1 + Math.sin(T * 9) * 0.02 * s);
    if (T > 5.82) C.tremor?.(5.82, 0.35);
    return empurra(V(73, 3.2, 17), V(72, 3.4, 15.5), V(70, 3.6, 0.6), V(70, 4.6, 0.4), 42, u, 1, ) .map((x, i) => i === 2 ? x * snap(T, 5.82, 6.05, 0.72) : x); });
  // #6 6,16 — azul segura o táxi lá em cima, balançando o peso
  P(6.16, (u, T) => { const bal = Math.sin(T * 7) * 6; const a = R.ator('A2', pes(70, 0, 180, 0.05), 'empe', 'esperto', soma({ RightShoulder: [175, 0, 12 + bal * 0.3], LeftShoulder: [175, 0, -12 + bal * 0.3], Waist: [0, 0, bal] }, vivo(T, 0.6)), aluno('azul')); fogo(a, 'A2', RANK.azul, T, { forca: 1.2 });
    so(taxi); const topo = a.ponto('Head', [0, 2.0, 0]); taxi.position.set(topo.x, topo.y - 1.0, topo.z); taxi.rotation.set(0, 0.05, bal * 0.01);
    return empurra(V(72, 3.0, 12), V(71.4, 3.2, 11.2), V(70, 5.2, 0), null, 46, u); });
  // #7 6,82 — joga longe: inclina pra trás (antecipação), arremessa pra frente, câmera segue o táxi subindo — snap
  P(6.82, (u, T) => { const g = golpe(T, 7.02, { prep: 0.2, solta: 0.1 });
    const a = R.ator('A2', pes(70, 0, 0, 0.05), 'empe', 'gritando', { RightShoulder: [175 - g * 90, 0, 12], LeftShoulder: [175 - g * 90, 0, -12], Waist: [g * 35, 0, 0] }, aluno('azul')); fogo(a, 'A2', RANK.azul, T, { forca: 1.3 });
    so(taxi); const v = clamp((T - 7.02) / 0.42); const topo = a.ponto('Head', [0, 2.0, 0]);
    if (T < 7.02) { taxi.position.set(topo.x, topo.y - 1.0 - Math.min(0, g) * 0.6, topo.z + Math.min(0, g) * -0.8); taxi.rotation.set(0, 0, 0); }
    else { taxi.position.set(70 - 2 * v, topo.y + 14 * v - 6 * v * v, -2 - 45 * v); taxi.rotation.set(v * 5, 0.4, v * 3); }
    if (T > 7.02) C.tremor?.(7.02, 0.4);
    const alvo = V(70, 5, 0).lerp(V(taxi.position.x, taxi.position.y, taxi.position.z), T < 7.02 ? 0 : 0.45 * ease.out(v));
    return [V(80, 5.0, 19), alvo, 48 * snap(T, 7.02, 7.25, 0.85)]; });
  // #8 8,67 — o dono do carro (fecha os olhos)
  P(7.42, (u, T) => { R.ator('Dono', pes(100, 0, 180, 0.05), 'empe', T < 7.75 ? 'neutro' : 'triste', null, { doador: 'Bruno', camisa: 'terno', calca: 'fardaCalca', corCabelo: '#5a3620' });
    return empurra(V(100, 4.4, 9.2), V(100, 4.5, 7.8), V(100, 4.1, 0), null, 34, u); });
  // #9 9,75 — dourado na frente do ginásio, boca em "o"
  P(8.34, (u, T) => { const a = R.ator('D2', pes(-80, 0, 172, 0.05), 'empe', 'susto', { Neck: [8, 0, 0] }, aluno('dourado')); fogo(a, 'D2', RANK.dourado, T, { forca: 1.15 });
    if (T > 8.95) C.tremor?.(8.95, 0.6);
    return empurra(V(-78.6, 4.4, 9.4), V(-78.8, 4.5, 8.0), V(-80, 5.2, -2), null, 38, u); });
  // #10 11,08 — aluno sorrindo com a placa GINÁSIO 4 (câmera anda pra direita)
  P(9.42, (u, T) => { R.ator('Cacho', pes(-82, 4, 180, 0.05), 'empe', 'feliz', null, { doador: 'Davi', camisa: 'farda', calca: 'fardaCalca' });
    so(placa); placa.position.set(-79.6, 0, 3.0);
    return empurra(V(-82.0, 5.0, 13), V(-80.6, 5.2, 12.6), V(-81.2, 5.4, 3), V(-80.4, 6.0, 3), 40, u); });
  // #11 12,79 — de costas pros alunos, olhando a estátua do cabelo branco; aparece a lista de níveis
  P(10.9, (u, T) => {
    const s = R.ator('Estatua', pes(k.estatua.x, k.estatua.z, 180, 4.5), 'bracosCruzados', 'determinado', null, { careca: true, pele: '#cfcbc0', camisa: '#c8c4b8', calca: '#c8c4b8', cinto: false, tenis: false, escala: 1.9, desenhado: true, vivo: 0 });
    fogo(s, 'Estatua', RANK.branco, T, { forca: 1.2 });
    [['vermelho', -3, -12], ['azul', 2.6, -12.5], ['vermelho', 6.5, -11.5], ['azul', -6.8, -11]].forEach(([cor, x, z], i) => R.ator('Cost' + i, pes(x, z, 0, 0.05), 'empe', 'neutro', null, { doador: ['Zeca', 'Nina', 'Enzo', 'Duda'][i], camisa: 'farda_' + cor, calca: 'calca_' + cor }));
    const cam = empurra(V(0.5, 4.2, -2.5), V(0.5, 4.6, -4.2), V(0, 12, -26), V(0, 13, -26), 44, u);
    if (T > 11.44) { so(lista); k.naTela(lista, cam[0], cam[1], 0.52, 0.5, 6, 0.36, C.passa ? C.passa(clamp((T - 11.44) / 0.2)) : 1); }
    return cam; });
  // #12 14,92 — herói na frente da academia: neutro → força, cabeça fica vermelha
  P(12.94, (u, T) => { const v = clamp((T - 13.44) / 0.5); budu(0, 4, 180, v > 0 ? 'poder' : 'empe', v > 0 ? 'bravo' : 'neutro', null, T, { vermelho: v });
    if (v > 0) C.tremor?.(13.44, 0.25);
    return empurra(V(0, 4.3, 12.2), V(0, 4.5, 10.8), V(0, 4.3, 4), null, 34, u); });
  // #13 16,96 — close: vermelho volta ao normal, um pombo pousa na cabeça
  P(14.86, (u, T) => { const v = 1 - clamp((T - 15.1) / 0.5); const a = budu(0, 4, 180, 'empe', v > 0.4 ? 'bravo' : 'curioso', null, T, { vermelho: v });
    const pz = clamp((T - 15.45) / 0.35); so(pomba); const top = a.ponto('Head', [0, 0.73, 0]); pomba.position.set(top.x + (1 - pz) * 3, top.y + (1 - pz) * 4 + Math.sin(pz * 3.14) * 0.6, top.z); pomba.rotation.y = Math.PI;
    return empurra(V(0, 5.0, 10.6), V(0, 5.0, 9.8), V(0, 4.7, 4), null, 32, u, 1.15); });
  // #14 18,50 — foto de bebê na parede (com pente) + NÍVEL: NENHUM
  P(16.06, (u, T) => { so(retrato); retrato.position.set(k.casa.x + 2, 7, k.casa.z - 5.3);
    const cam = empurra(V(k.casa.x + 2.4, 7.0, 3.6), V(k.casa.x + 2.2, 7.0, 2.6), V(k.casa.x + 2, 7, -5), null, 52, u);
    if (T > 17.36) { tagNivel.visible = true; k.naTela(tagNivel, cam[0], cam[1], 0.0, 0.8, 4, 0.48, C.passa ? C.passa(clamp((T - 17.36) / 0.2)) : 1); }
    return cam; });
  // #15 19,62 — herói entre a mãe e outro aluno, na frente da academia
  P(17.84, (u, T) => { budu(0, 4, 180, 'empe', 'tedio', null, T);
    R.ator('Mae', pes(-2.9, 4.4, 175, 0.05), 'empe', 'feliz', null, { doador: 'Mae', camisa: 'farda_azul', calca: 'calca_azul' });
    R.ator('Davi', pes(3.0, 4.2, 190, 0.05), 'empe', 'feliz', null, { doador: 'Davi', camisa: 'farda_azul', calca: 'calca_azul' });
    return empurra(V(0, 4.4, 13.5), V(0, 4.5, 12.2), V(0, 4.3, 4), null, 34, u); });
  // #16 18,68 — anda até a porta, puxa a maçaneta (antecipação) e ela SAI na mão — snap, ele olha pra ela e dá de ombros
  P(18.68, (u, T) => { const cx = k.casa.x, cz = k.casa.z; const andar = ease.inOut(clamp((T - 18.68) / 0.45)); const x = cx - 1.5 - andar * 2.6;
    const puxa = chave(T, [[19.15, 0], [19.3, -1, 'out'], [19.36, 1.3, 'out'], [19.6, 0.4, 'inOut']]); const saiu = T > 19.36;
    const ombro = chave(T, [[19.75, 0], [19.9, 1, 'back'], [20.15, 0]]);
    const a = budu(x, cz - 3.3, andar < 1 ? 270 : 205, 'empe', saiu ? (T < 19.75 ? 'susto' : 'tedio') : 'neutro', soma(andar < 1 ? C.anda(T, 1, 1.3) : null,
      { RightShoulder: [T > 19.0 ? 85 + (saiu ? 40 : 0) : 10, 0, 10], Waist: [-puxa * 14, 0, 0], Neck: [saiu ? 12 : 0, saiu && T < 19.75 ? 25 : 0, 0], LeftShoulder: [0, 0, -ombro * 25] }), T);
    so(caixa, macMao); caixa.position.set(cx + 2.2, 0.2, cz - 2.0); caixa.rotation.y = -0.2; caixa.scale.setScalar(0.8);
    const portaK = V(cx - 6 + 1.6, 4.1, cz - 5.0); const mao = a.ponto('RightHand', [0, -1.05, 0]);
    if (!saiu) macMao.position.copy(portaK); else macMao.position.copy(mao); macMao.rotation.set(Math.PI / 2, 0, saiu ? T * 3 : 0);
    if (saiu && T < 19.45) C.tremor?.(19.36, 0.3);
    return [V(cx - 1.0, 4.4, cz + 8.5), V(cx - 3.6, 3.9, cz - 3), 44 * snap(T, 19.36, 19.7, 0.7)]; });
  // #17 20,22 — o pai atrás da caixa MAÇANETAS x500 (o pai aponta a caixa, o Budu olha)
  P(20.22, (u, T) => { budu(k.casa.x - 5.0, k.casa.z - 1.4, 160, 'empe', 'neutro', soma(vivo(T), { Neck: [0, chave(T, [[20.3, 0], [20.5, -30, 'back']]), 0] }), T);
    R.ator('Pai', pes(k.casa.x + 0.6, k.casa.z - 3.4, 180, 0.05), 'aponta', 'feliz', soma(vivo(T), { RightShoulder: [chave(T, [[20.3, 0], [20.5, 30, 'back']]), 0, 0] }), { doador: 'Pai', camisa: '#8a2f2f', calca: '#2a3550' });
    so(caixa); caixa.position.set(k.casa.x + 0.6, 0.2, k.casa.z - 0.6); caixa.rotation.y = 0; caixa.scale.setScalar(0.72);
    return empurra(V(k.casa.x - 2.0, 4.0, k.casa.z + 15), V(k.casa.x - 2.0, 4.1, k.casa.z + 14), V(k.casa.x - 2.0, 3.6, k.casa.z - 1.5), null, 40, u); });
  // #18 21,20 — "fazem tudo vagabundo": ele pega maçanetas da caixa, aperta, elas amassam e voam pra pilha
  const voa = [k.macaneta(true), k.macaneta(false), k.macaneta(true)]; voa.forEach((m) => { C.fx.cena.add(m); PROPS.push(m); });
  P(21.2, (u, T) => { const cx = k.casa.x, pz = 30; so(pilha, ...voa);
    const ciclo = (T - 21.2) / 0.52, n = Math.floor(ciclo), f = ciclo - n;   // a cada ~0,5 s: pega (0-0,3), aperta (0,3-0,45), joga (0,45-1)
    const ap = f < 0.3 ? 0 : f < 0.45 ? ease.out((f - 0.3) / 0.15) : 1, joga = f < 0.45 ? 0 : ease.out((f - 0.45) / 0.3);
    const a = budu(cx - 5, pz + 1.5, 165, 'empe', ap > 0.5 && joga < 0.3 ? 'bravo' : 'tedio', { RightShoulder: [60 + joga * 90 - (f < 0.3 ? 30 * Math.sin(f / 0.3 * Math.PI) : 0), 0, 10], Waist: [ap * 10, -joga * 30, 0] }, T);
    voa.forEach((m, i) => { if (i !== n % 3) { m.visible = false; return; } const mao = a.ponto('RightHand', [0, -1.05, 0]);
      if (joga <= 0) { m.position.copy(mao); m.scale.set(1 + ap * 0.5, 1 - ap * 0.55, 1 + ap * 0.5); m.rotation.set(0, 0, 0); }
      else { const de = mao, para = V(cx - 1 + (n % 3), 2.2, pz - 0.5); m.position.lerpVectors(de, para, joga); m.position.y += Math.sin(joga * Math.PI) * 2.5; m.rotation.set(joga * 8, joga * 4, 0); } });
    if (ap > 0 && ap < 1) C.tremor?.(21.2 + n * 0.52 + 0.17, 0.15);
    return empurra(V(cx - 2.5, 4.6, pz + 12), V(cx - 2.0, 4.6, pz + 11.2), V(cx - 2.5, 3.0, pz + 0.6), null, 44, u); });
  // #19 25,12 — de cima: herói em pé, todos dormindo na grama (Zzz)
  P(22.84, (u, T) => { budu(0, 22, 180, 'empe', 'tedio', null, T);
    const caidos = [[-4, 19, 40, 'Zeca', 'vermelho'], [4.2, 19.5, -30, 'Nina', 'azul'], [-3.5, 25.8, 120, 'Enzo', 'azul'], [3.8, 26, 200, 'Duda', 'vermelho'], [-7, 22.5, 80, 'Caio', 'azul'], [7.2, 22, 260, 'Beto', 'vermelho'], [0.5, 27.8, 10, 'Ivo', 'azul']];
    caidos.forEach(([x, z, ang, d, cor], i) => { R.ator('Dorme' + i, { ...pes(x, z, ang, 0.6), inclina: -1.5 }, 'caido', 'dormindo', null, { doador: d, camisa: 'farda_' + cor, calca: 'calca_' + cor });
      if (i < zs.length) { zs[i].visible = true; zs[i].position.set(x + 0.8, 2.2 + ((T * 0.8 + i * 0.37) % 1) * 1.6, z); zs[i].lookAt(V(0, 15, 34)); zs[i].scale.setScalar(0.9); } });
    return empurra(V(0, 15.5, 34.5), V(0, 14.6, 33.0), V(0, 1.5, 22), null, 44, u); });
  // #20 27,00 — herói no portão da academia: tédio
  P(24.8, (u, T) => { budu(0, -11.5, 180, 'empe', T < 25.3 ? 'neutro' : 'tedio', null, T);
    return empurra(V(0, 4.4, -2.2), V(0, 4.5, -3.6), V(0, 4.3, -11.5), null, 38, u); });
  // #21 28,33 — Lara (dourada) segura o ônibus ATRASADO em cima da cabeça
  P(25.92, (u, T) => { const a = R.ator('Lara', pes(k.rua.x, k.rua.z, 180, 0.05), 'ergue', 'bravo', null, { doador: 'Lara', camisa: 'farda_lara', calca: 'calca_lara' }); fogo(a, 'Lara', RANK.dourado, T, { forca: 1.1 });
    so(bus); bus.position.set(k.rua.x, 6.3, k.rua.z - 0.4); bus.rotation.set(0, 0, 0.02);
    return empurra(V(k.rua.x, 2.2, 11.5), V(k.rua.x, 2.3, 10.6), V(k.rua.x, 5.6, 0), null, 54, u); });
  // #22 30,17 — o ônibus vai embora voando
  P(27.59, (u, T) => { const a = R.ator('Lara', pes(k.rua.x, k.rua.z, 180, 0.05), 'aponta', 'esperto', null, {}); fogo(a, 'Lara', RANK.dourado, T, { forca: 1.1 });
    so(bus); const k2 = (T - 27.59) / 0.6; bus.position.set(k.rua.x - 3 * k2, 6.5 + 14 * k2, k.rua.z - 0.4 - 30 * k2); bus.rotation.set(-k2 * 0.8, k2 * 0.6, 0);
    return empurra(V(k.rua.x + 0.4, 4.2, 11.5), V(k.rua.x + 0.4, 4.4, 10.8), V(k.rua.x, 5.0, 0), V(k.rua.x, 6.0, -4), 42, u); });
  // #23 28,84 — dormiu até quinta: Lara capotada na calçada, com Zzz
  P(28.84, (u, T) => { R.ator('Lara', { ...pes(k.rua.x + 1, k.rua.z - 6, 100, 0.75), inclina: -1.5 }, 'caido', 'dormindo', null, {});
    zs.slice(0, 3).forEach((z, i) => { z.visible = true; z.position.set(k.rua.x + 1.5 + i * 0.5, 1.8 + ((T * 0.9 + i * 0.33) % 1) * 1.8, k.rua.z - 6); z.lookAt(V(k.rua.x - 2, 5, 6)); z.scale.setScalar(0.7 + i * 0.15); });
    return empurra(V(k.rua.x - 1, 6.5, k.rua.z + 1.5), V(k.rua.x - 0.8, 6.0, k.rua.z + 0.8), V(k.rua.x + 0.6, 0.8, k.rua.z - 6), null, 44, u, 1); });
}
