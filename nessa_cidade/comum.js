// comum.js: elenco R6, roupas e ajudantes do vídeo "Nessa cidade, se alguém fala seu nome, você ganha 1 real"
import { criaR6 } from './r6.js';

export async function prepara(C) {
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
  return { R, E, W, Y, P, placa, cabeca, povo, pilhaReais, papagaio, bikeOuro, tempos };
}
