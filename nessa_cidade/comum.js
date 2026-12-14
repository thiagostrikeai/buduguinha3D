// comum.js: elenco R6, roupas e ajudantes do vídeo "Nessa cidade, se alguém fala seu nome, você ganha 1 real"
import { criaR6 } from './r6.js';

let PRONTO = null;
export function prepara(C) { return PRONTO || (PRONTO = monta(C)); }   // todas as cenas dividem o mesmo mundo e o mesmo elenco
async function monta(C) {
  const { plano, olha, V, passa, rampa, sai, fx } = C;
  C.chao({ cor: [96, 160, 80] });
  await C.cenario('cidade_luvas');
  const R = await criaR6(C);
  await Promise.all([
    R.molde('terno', '/projeto/roupas/terno.jpg', { peleNoBranco: { y0: 480 } }),
    R.molde('moletom', '/projeto/roupas/moletom.jpg', { peleNoBranco: { y0: 355 } }),
    R.molde('corrente', '/projeto/roupas/corrente.jpg', { peleNoBranco: { y0: 484 } }),
  ]);
  const tempos = await (await fetch('/projeto/tempos.json')).json();
  // W(fala, k): começo da k-ésima palavra (0 = primeira) da fala; útil quando a palavra se repete (plim, plim, plim)
  const W = (n, k = 0) => tempos[n - 1].w[Math.min(k, tempos[n - 1].w.length - 1)][1];

  const Y = 0.25, LUZ = 'solbaixo';
  const E = {
    BUDU: { doador: 'Buduguinha', camisa: 'budu', calca: '#141418' },
    NORA: { doador: 'Lia', camisa: 'corrente', calca: '#1c1c22' },
    ZECA: { doador: 'Zeca', camisa: 'moletom', calca: '#26262c' },
    MAX: { doador: 'Beto', camisa: 'terno', calca: '#141416', corCabelo: '#e3b45e' },
    PROF: { doador: 'Senhor', camisa: '#f2f2f2', calca: '#2a2a32' },
    OK: { doador: 'Mae', camisa: '#2f9a4a', calca: '#1e1e24', mangaCurta: true },
    MANO: { doador: 'Bruno', camisa: '#d63031', calca: '#2d3436' },
    PAI: { doador: 'Vizinho', camisa: '#ffffff', calca: '#3b6fd8' },
    MAE: { doador: 'Rosa', camisa: '#e17055', calca: '#2d3436' },
    VO: { doador: 'Vo', camisa: '#a29bfe', calca: '#636e72' },
    MOCO: { doador: 'Padeiro', camisa: '#fdcb6e', calca: '#2d3436' },
    GERARDO: { doador: 'Ivo', camisa: '#00b894', calca: '#2d3436' },
    PROFA: { doador: 'Nina', camisa: '#8e44ad', calca: '#2d3436' },
    BEBE: { doador: 'BuduKid', camisa: '#ffffff', calca: '#ffffff', escala: 0.45, mangaCurta: true },
    MAEMAX: { doador: 'Mae', camisa: '#9b59b6', calca: '#2d3436' },
    PAIPIZZA: { doador: 'Prefeito', camisa: '#0984e3', calca: '#2d3436' },
    MAEPIZZA: { doador: 'Menina', camisa: '#fd79a8', calca: '#2d3436' },
  };
  // figurantes R6 (o povo do motor é R15, então aqui o povo também é de blocos)
  const FIG = [['Nina', '#e85d75', '#2b3a67'], ['Caio', '#3fa34d', '#222'], ['Ivo', '#f2b134', '#3a3a44'], ['Rosa', '#7d5fff', '#1c1c22'], ['Davi', '#ff7f3f', '#2c3e50'],
    ['Duda', '#22a6b3', '#30336b'], ['Davi', '#eb4d4b', '#130f40'], ['Nina', '#f9ca24', '#535c68'], ['Caio', '#6ab04c', '#2d3436'], ['Rosa', '#e056fd', '#222']];
  const povo = (modo, { centro = [0, 14], raio = 9, n = 8, buraco = 4, olhaPara = null, T = C.T, semente = 1 } = {}) => {
    for (let i = 0; i < n; i++) {
      const h = (k) => { const x = Math.sin((i + 1) * 91.7 + semente * 13.1 + k * 7.3) * 43758.5; return x - Math.floor(x); };
      const a = h(1) * Math.PI * 2, r = buraco + Math.sqrt(h(2)) * (raio - buraco);
      const x = centro[0] + Math.cos(a) * r, z = centro[1] + Math.sin(a) * r * 0.6 - 2;
      const [d, cam, cal] = FIG[(i + semente) % FIG.length]; const alvo = olhaPara || centro; const t = T + h(3) * 3;
      let pose = 'empe', rosto = 'neutro', extra = null, pulo = 0;
      if (modo === 'festa') { pose = h(4) > 0.5 ? 'vitoria' : 'acena'; rosto = h(5) > 0.5 ? 'rindo' : 'feliz'; pulo = Math.abs(Math.sin(t * 6)) * 0.5 * (h(6) > 0.5 ? 1 : 0); extra = { RightShoulder: [Math.sin(t * 9) * 15, 0, 0] }; }
      else if (modo === 'fala') { pose = h(4) > 0.5 ? 'aponta' : 'acena'; rosto = 'falando'; }
      else if (modo === 'aplaude') { pose = { RightShoulder: [70, 0, -25 + 10 * Math.abs(Math.sin(t * 14))], LeftShoulder: [70, 0, 25 - 10 * Math.abs(Math.sin(t * 14))] }; rosto = 'feliz'; }
      else if (modo === 'susto') { pose = 'sustoP'; rosto = 'susto'; }
      R.ator('Fig' + semente + '_' + i, { ...olha(x, z, alvo[0], alvo[1], Y), pulo }, pose, rosto, extra, { doador: d, camisa: cam, calca: cal, fala: modo === 'fala' });
    }
  };

  // plano com o padrão do Thiago: snap zoom no corte (a lente abre 14% e fecha em 0,2 s), luz e elenco limpos
  const P = (t0, fn, o) => plano(t0, (u, T) => {
    R.inicio(); C.luz(LUZ);
    let r = fn(u, T); if (!Array.isArray(r)) return r;
    const k = 1 + 0.14 * (1 - sai(rampa(t0, t0 + 0.22)));
    return [r[0], r[1], r[2] * k];
  }, o);
  // placa neon virada para a câmera, com pulo de entrada no segundo t0
  const placa = (cam, pos, txt, o = {}) => {
    const u = o.t0 != null ? rampa(o.t0, o.t0 + 0.25) : 1;
    fx.placaNeon(pos, Math.atan2(cam[0].x - pos[0], cam[0].z - pos[2]), txt, { ...o, pop: o.t0 != null ? passa(u) : 1 });
    return cam;
  };
  const cabeca = (a, h = 2.2) => a.ponto('Head', [0, h, 0]).toArray();
  // placa que cresce +R$1 a cada palavra (lista de segundos)
  const pilhaReais = (ts, T) => { const n = ts.filter(t => T >= t).length; return { n, t0: ts[Math.max(0, n - 1)] }; };
  // papagaio de blocos (não há papagaio no pacote)
  const papagaio = (pos, yaw, T, fala = false, e = 1) => {
    const p = new C.THREE.Vector3(...pos), cx = (m, x, y, z, sx, sy, sz) => fx._caixa(m, p, yaw, x * e, y * e, z * e, sx * e, sy * e, sz * e), verde = fx._solido('#2ecc40'), verm = fx._solido('#e74c3c'), ama = fx._solido('#f1c40f'), azul = fx._solido('#2e86de'), preto = fx._solido('#111');
    const b = Math.sin(T * 4) * 0.04, bico = fala ? Math.abs(Math.sin(T * 18)) * 0.08 : 0;
    cx(verde, 0, 0.35 + b, 0, 0.42, 0.55, 0.42);
    cx(azul, 0, 0.15 + b, -0.25, 0.3, 0.5, 0.12);
    cx(verm, 0, 0.78 + b, 0.02, 0.38, 0.36, 0.38);
    cx(ama, 0, 0.75 + b, 0.27, 0.14, 0.1, 0.16);
    cx(ama, 0, 0.66 + b - bico, 0.25, 0.1, 0.06, 0.12);
    for (const s of [-1, 1]) { cx(preto, s * 0.12, 0.84 + b, 0.2, 0.06, 0.06, 0.02); cx(verde, s * 0.24, 0.38 + b, -0.02, 0.08, 0.42, 0.32); }
  };
  const bikeOuro = (pos, ang, id = '') => {
    const bike = C.obj('Bicicleta', pos, { ang, esc: 1.2, id }); if (!bike) return;
    bike.traverse(o => { if (o.isMesh && !o.userData.ouro) { o.material = o.material.clone(); o.material.color.set('#ffd23a'); o.material.vertexColors = false; o.material.emissive?.set('#a06a00'); o.material.metalness = 0.6; o.material.roughness = 0.3; o.material.map = null; o.material.needsUpdate = true; o.userData.ouro = 1; } });
    return bike;
  };
  // ---------- lugares feitos de blocos (o pacote não tem casa por dentro nem estádio) ----------
  const CASA = [0, 300], EST = [0, -420];
  const cx = (cor, x, y, z, sx, sy, sz, yaw = 0) => fx._caixa(fx._solido(cor), new C.THREE.Vector3(0, 0, 0), yaw, x, y, z, sx, sy, sz);
  const casa = (T, { tv = true, sofa = false } = {}) => {
    const [x0, z0] = CASA;
    cx('#b98a5a', x0, Y + 0.05, z0, 20, 0.2, 16);                 // piso de madeira
    cx('#f3e3c3', x0, Y + 4, z0 - 8, 20, 8, 0.4);                  // parede do fundo
    cx('#e8d2ad', x0 - 10, Y + 4, z0, 0.4, 8, 16); cx('#e8d2ad', x0 + 10, Y + 4, z0, 0.4, 8, 16);
    cx('#9fd3ff', x0 - 5, Y + 4.6, z0 - 7.75, 3.2, 2.4, 0.1); cx('#ffffff', x0 - 5, Y + 4.6, z0 - 7.7, 0.15, 2.4, 0.12); // janela
    cx('#7a5230', x0 + 6.5, Y + 1.5, z0 - 6.6, 5, 3, 2); cx('#d9d9d9', x0 + 6.5, Y + 3.05, z0 - 6.6, 5.1, 0.12, 2.1);    // bancada da cozinha
    cx('#c0392b', x0 + 5.6, Y + 3.4, z0 - 6.8, 0.7, 0.5, 0.7); cx('#2c3e50', x0 + 7.6, Y + 3.3, z0 - 6.9, 0.9, 0.35, 0.9);
    if (tv) { cx('#111', x0 - 4.5, Y + 3.6, z0 - 7.6, 4.2, 2.6, 0.25); cx('#2f6fff', x0 - 4.5, Y + 3.6, z0 - 7.45, 3.8, 2.2, 0.05); cx('#5a3d24', x0 - 4.5, Y + 1.1, z0 - 7.2, 4.6, 1.2, 1); }
    if (sofa) C.obj('Sofa', [x0 - 1, Y + 0.15, z0 - 2.5], { ang: sofa === true ? 180 : sofa, id: 'casa' });
  };
  const estadio = (T) => {
    const [x0, z0] = EST;
    cx('#3fa34d', x0, Y + 0.05, z0, 70, 0.2, 110);                 // gramado
    for (let i = -5; i <= 5; i++) cx(i % 2 ? '#47b357' : '#3a9a47', x0, Y + 0.08, z0 + i * 10, 70, 0.12, 5);
    cx('#ffffff', x0, Y + 0.16, z0, 70, 0.05, 0.4); cx('#ffffff', x0 - 34.8, Y + 0.16, z0, 0.4, 0.05, 110); cx('#ffffff', x0 + 34.8, Y + 0.16, z0, 0.4, 0.05, 110);
    for (let k = 0; k < 6; k++) cx(['#c8c8c8', '#2e86de', '#c8c8c8', '#e74c3c', '#c8c8c8', '#2e86de'][k], x0, Y + 1 + k * 1.6, z0 - 58 - k * 2.4, 90, 1.6, 2.4); // arquibancada do fundo
    for (const s of [-1, 1]) for (let k = 0; k < 6; k++) cx(k % 2 ? '#bdbdbd' : '#d4d4d4', x0 + s * (40 + k * 2.4), Y + 1 + k * 1.6, z0 - 10, 2.4, 1.6, 100);
    C.obj('Placar', [x0 + 22, Y + 16, z0 - 72], { esc: 2.2, id: 'est' });
    for (const s of [-1, 1]) { cx('#555', x0 + s * 44, Y + 15, z0 - 66, 0.8, 30, 0.8); cx('#fffbe0', x0 + s * 44, Y + 30, z0 - 66, 6, 3, 1); }
  };
  // torcida R6 na arquibancada do fundo (olhando para o campo)
  const torcida = (modo, { n = 26, T = C.T, semente = 5, olhaPara = null } = {}) => {
    const [x0, z0] = EST;
    for (let i = 0; i < n; i++) {
      const fila = i % 4, col = Math.floor(i / 4), x = x0 - 22 + col * 6.6 + (fila % 2) * 3.3, z = z0 - 58.5 - fila * 2.4 * 1.5, y = Y + 1.8 + fila * 1.6 * 1.5;
      const [d, cam, cal] = FIG[(i + semente) % FIG.length]; const t = T + (i % 7) * 0.37; const alvo = olhaPara || [x, z + 20];
      let pose = 'empe', rosto = 'neutro', extra = null, pulo = 0;
      if (modo === 'festa' || modo === 'grita') { pose = i % 2 ? 'vitoria' : 'acena'; rosto = modo === 'grita' ? 'gritando' : (i % 3 ? 'rindo' : 'feliz'); pulo = Math.abs(Math.sin(t * 6)) * 0.5 * (i % 3 ? 1 : 0); }
      else if (modo === 'susto') { pose = 'sustoP'; rosto = 'susto'; }
      else if (modo === 'vira') { rosto = 'curioso'; }
      R.ator('Tor' + i, { ...olha(x, z, alvo[0], alvo[1], y), pulo }, pose, rosto, extra, { doador: d, camisa: cam, calca: cal, fala: modo === 'grita' });
    }
  };
  // caminhão de sorvete feito de blocos (baú ao longo de X, cabine em +X; o teto fica em Y + 5.8)
  const caminhao = (pos, ang = 0, id = '') => {
    const [x, , z] = pos, y = Y;
    cx('#fdfdfd', x - 1, y + 3.3, z, 8, 4.6, 4.2);                       // baú
    cx('#ff7eb6', x - 1, y + 2.2, z, 8.05, 0.7, 4.25);                   // faixa rosa
    cx('#ff7eb6', x - 1, y + 5.65, z, 8.1, 0.25, 4.3);                   // borda do teto
    cx('#9fd3ff', x - 1.5, y + 3.9, z + 2.12, 3.6, 1.6, 0.06);           // janela de atendimento
    cx('#fdfdfd', x + 4.4, y + 2.4, z, 2.8, 2.8, 4);                     // cabine
    cx('#9fd3ff', x + 5.81, y + 2.9, z, 0.06, 1.3, 3.2);                 // para-brisa
    cx('#9fd3ff', x + 4.5, y + 3.0, z + 2.02, 1.6, 1.1, 0.06);           // janela da porta
    cx('#2d3436', x - 1, y + 0.75, z, 10.4, 0.5, 4);                     // chassi
    for (const wx of [-3.6, 3.8]) for (const s of [-1, 1]) cx('#1e1e1e', x + wx, y + 0.75, z + s * 2.05, 1.5, 1.5, 0.5);
    cx('#c58b4a', x - 1, y + 6.6, z, 0.9, 1.5, 0.9); cx('#ff9fc8', x - 1, y + 7.7, z, 1.4, 1, 1.4); cx('#fff5e8', x - 1, y + 8.5, z, 1.1, 0.8, 1.1); // casquinha no teto
  };
  // cofrinho de porquinho de blocos
  const cofrinho = (pos, yaw = 0, e = 1) => {
    const p = new C.THREE.Vector3(...pos), rosa = fx._solido('#ff8fb1'), esc = fx._solido('#e0607e'), q = (m, x, y, z, sx, sy, sz) => fx._caixa(m, p, yaw, x * e, y * e, z * e, sx * e, sy * e, sz * e);
    q(rosa, 0, 0.55, 0, 1.2, 0.9, 0.9); q(esc, 0, 0.55, 0.5, 0.45, 0.35, 0.15); for (const s of [-1, 1]) { q(esc, s * 0.32, 1.08, 0.2, 0.22, 0.22, 0.1); q(rosa, s * 0.35, 0.1, 0.25, 0.2, 0.2, 0.2); q(rosa, s * 0.35, 0.1, -0.25, 0.2, 0.2, 0.2); }
    q(fx._solido('#222'), 0, 1.01, -0.1, 0.4, 0.04, 0.08);
  };
  const piscinaOuro = (pos, T) => {
    const [x, y, z] = pos; cx('#d4a017', x, y + 0.4, z, 9, 0.8, 6); cx('#ffd84d', x, y + 0.72, z, 8.2, 0.1, 5.2);
    for (let i = 0; i < 8; i++) cx('#fff2a8', x - 3.5 + i, y + 0.78 + 0.03 * Math.sin(T * 4 + i), z + Math.sin(i * 1.7 + T) * 2, 0.6, 0.02, 0.15);
  };
  const meias = (x, z, T) => { for (const s of [-1, 1]) { const ph = Math.sin(T * 9 + (s > 0 ? 0 : Math.PI)); cx('#ffffff', x + s * 0.5, Y + 0.45 + Math.max(0, ph) * 0.35, z + ph * 0.3, 0.9, 0.9, 0.9); cx('#ffffff', x + s * 0.5, Y + 0.2 + Math.max(0, ph) * 0.35, z - 0.35 + ph * 0.3, 0.9, 0.35, 1.3); } };
  // contador do Geraldo no alto da tela
  const contador = (n) => C.texto(`contador do geraldo: ${n}`, { y: 0.16, tam: 74, cor: '#ffe03a' });

  return { R, E, W, Y, P, placa, cabeca, povo, pilhaReais, papagaio, bikeOuro, tempos, FIG, CASA, EST, casa, estadio, torcida, caminhao, cofrinho, piscinaOuro, meias, contador, cx };
}
