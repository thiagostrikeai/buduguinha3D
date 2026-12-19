// Character sheet do Buduguinha HD: cada segundo é um quadro da folha
import { criaR6HD } from '/vizinhos/motor_hd/r6hd.js';
export default async function (C) {
  const { plano, V, pes, THREE } = C;
  const cena = C.fx.cena;
  C.chao({ cor: [86, 160, 64] });
  // ---- parque simples de fundo (fica desfocado, como na referência) ----
  const M = (cor, r = 0.8) => new THREE.MeshStandardMaterial({ color: cor, roughness: r });
  const add = (geo, mat, x, y, z, s = [1, 1, 1]) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(...s); m.castShadow = m.receiveShadow = true; cena.add(m); return m; };
  const folha = [M('#3f9a3a'), M('#4fae42'), M('#368a34')];
  const arvore = (x, z, k = 1) => {
    add(new THREE.CylinderGeometry(0.45 * k, 0.6 * k, 5 * k, 10), M('#7a5232'), x, 2.5 * k, z);
    const esf = new THREE.SphereGeometry(1, 20, 14);
    [[0, 6.2, 0, 3.2], [-2, 5.2, 0.6, 2.3], [2.1, 5.4, -0.4, 2.4], [0.4, 7.8, 0.2, 2.2], [-0.8, 5.6, -1.6, 2.1]].forEach(([a, b, c, r], i) => add(esf, folha[i % 3], x + a * k, b * k, z + c * k, [r * k, r * k, r * k]));
  };
  [[-13, -8, 1.1], [14, -12, 1.2], [-24, -30, 1.3], [26, -34, 1.4], [-6, -46, 1.2], [9, -52, 1.3], [-36, -14, 1.2], [38, -18, 1.1]].forEach(([x, z, k]) => arvore(x, 14 + z, k));
  // prédio da "academia" ao fundo: creme com telhados azuis
  const creme = M('#efe2c2', 0.7), azul = M('#3b4f86', 0.6), dour = M('#d9a632', 0.4);
  const zf = 14 - 85;
  add(new THREE.BoxGeometry(46, 16, 10), creme, 0, 8, zf);
  add(new THREE.BoxGeometry(14, 24, 12), creme, 0, 12, zf + 2);
  add(new THREE.ConeGeometry(9, 7, 4), azul, 0, 27.5, zf + 2, [1, 1, 0.75]).rotation.y = Math.PI / 4;
  for (const x of [-26, 26]) { add(new THREE.CylinderGeometry(4.2, 4.2, 22, 20), creme, x, 11, zf + 1); add(new THREE.ConeGeometry(5, 9, 20), azul, x, 26.5, zf + 1); add(new THREE.SphereGeometry(0.7, 12, 8), dour, x, 31.3, zf + 1); }
  for (let i = -4; i <= 4; i++) add(new THREE.BoxGeometry(2.4, 3.6, 0.4), M('#6d86b8', 0.3), i * 4.6, 9, zf + 5.2);
  add(new THREE.BoxGeometry(80, 1.6, 1.6), M('#3a8a3a'), 0, 0.8, 14 - 30, [1, 1, 1]);   // cerca viva
  // luz de recorte (rim) e de preenchimento quente, como na referência
  const rim = new THREE.DirectionalLight(0xeef4ff, 2.4); rim.position.set(6, 9, 14 - 12); rim.target.position.set(0, 3, 14); cena.add(rim, rim.target);
  const key = new THREE.DirectionalLight(0xfff0dc, 1.5); key.position.set(-7, 8, 14 + 10); key.target.position.set(0, 3.5, 14); cena.add(key, key.target);

  // nuvens fofas no céu
  const nuv = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#dfe9f7', emissiveIntensity: 0.55, fog: false });
  const bola = new THREE.SphereGeometry(1, 18, 12);
  [[-120, 55, -260, 1], [-30, 75, -300, 1.3], [90, 60, -280, 1.1], [190, 85, -330, 1.4], [-220, 90, -340, 1.2], [20, 40, -230, 0.8]].forEach(([x, y, z, k], j) => {
    for (let i = 0; i < 9; i++) { const a = Math.sin(i * 12.9 + j * 7.1), b = Math.cos(i * 4.3 + j); const r = (9 + 6 * Math.abs(b)) * k;
      const m = new THREE.Mesh(bola, nuv); m.position.set(x + (i - 4) * 9 * k, y + Math.abs(a) * 8 * k - (i % 3 === 0 ? 4 : 0), z + b * 8); m.scale.set(r * 1.2, r * 0.8, r); cena.add(m); } });
  const R = await criaR6HD(C);
  const Z = 14, BUDU = { doador: 'Buduguinha', camisa: 'budu', calca: '#17171b', piscar: false };
  const P = (t0, fn) => plano(t0, (u, T) => { R.inicio(); C.luz('solbaixo'); return fn(u, T); }, { livre: true });
  const corpo = () => [V(0, 2.7, Z + 12.5), V(0, 3.0, Z), 34];
  const close = (x = 0) => [V(x, 4.75, Z + 7.0), V(0, 4.5, Z), 30];
  // 0-3: giro (frente, 3/4, lado, costas)
  [180, 145, 90, 0].forEach((g, i) => P(i, () => { R.ator('Budu', pes(0, Z, g, 0.05), 'empe', 'neutro', null, { ...BUDU, vivo: 0 }); return corpo(); }));
  // 4: pose acenando
  P(4, () => { R.ator('Budu', pes(0, Z, 165, 0.05), 'acena', 'feliz', null, BUDU); return [V(1.5, 3.0, Z + 13), V(0, 3.2, Z), 36]; });
  // 24..41: expressões de meme em close
  const EXP = ['neutro', 'feliz', 'rindo', 'falando', 'bravo', 'gritando', 'susto', 'nervoso', 'triste', 'chora', 'esperto', 'orgulhoso', 'desconfiado', 'maligno', 'curioso', 'tedio', 'dormindo', ['feliz', 1]];
  EXP.forEach((e, i) => P(24 + i, () => { R.ator('Budu', pes(0, Z, 172, 0.05), 'empe', e, null, BUDU); return close(0.6); }));
  for (let i = 5; i < 19; i++) P(i, () => { R.ator('Budu', pes(0, Z, 172, 0.05), 'empe', 'neutro', null, BUDU); return close(0.6); });
  // 19-20: versão careca (como o protagonista da referência)
  P(19, () => { R.ator('Careca', pes(0, Z, 172, 0.05), 'empe', 'bravo', null, { ...BUDU, careca: true }); return close(0.6); });
  P(20, () => { R.ator('Careca', pes(0, Z, 180, 0.05), 'empe', 'neutro', null, { ...BUDU, careca: true, vivo: 0 }); return corpo(); });
  // 21: plano médio de baixo (como 103 s da referência)
  P(21, () => { R.ator('Budu', pes(0, Z, 180, 0.05), 'empe', 'determinado', null, BUDU); return [V(0, 3.6, Z + 6.4), V(0, 4.3, Z), 40]; });
  // 22: 3/4 do cabelo em close
  P(22, () => { R.ator('Budu', pes(0, Z, 135, 0.05), 'empe', 'esperto', null, BUDU); return close(0.2); });
  // 23: pose de vitória
  P(23, () => { R.ator('Budu', pes(0, Z, 180, 0.05), 'vitoria', 'rindo', null, BUDU); return [V(0, 2.4, Z + 14), V(0, 3.6, Z), 38]; });
}
