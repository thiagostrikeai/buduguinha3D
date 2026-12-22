import { criaR6HD } from '/vizinhos/motor_hd/r6hd.js';
import { criaMundo, placa, legenda, tituloCeu } from './mundo.js';
export default async function (C) {
  const { V, pes, THREE, suave, sai, clamp, lerp, passa } = C, W = criaMundo(C), R = await criaR6HD(C), cena = C.fx.cena;
  // ---------- roupa de aventura do Buduguinha: capa e lenço vermelhos + mochila ----------
  const capaM = W.novoToon('#ff4b3e', { side: 2, pincel: 0.9, forca: 0.15 }), couro = W.novoToon('#7a4630', { pincel: 1.5 }), ouro = W.novoToon('#f2b53a', { pincel: 1.5 });
  const capaG = new THREE.PlaneGeometry(1, 1, 10, 16); let veste = null;
  function roupa(a, T, voo = 0, forca = 1) {
    if (!a.b) return; if (!veste) { veste = new THREE.Group();
      const l = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.24, 10, 26).rotateX(Math.PI / 2).scale(1.12, 0.95, 0.86), capaM); l.position.y = 0.93; const nó = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), capaM); nó.position.set(0.32, 0.82, -0.58); const pt = new THREE.Mesh(W.bloco(0.36, 0.85, 0.12, 0.05), capaM); pt.position.set(0.4, 0.38, -0.6); pt.rotation.z = 0.12;
      const mo = new THREE.Mesh(W.bloco(1.3, 1.35, 0.6, 0.16), couro); mo.position.set(0, 0.0, 0.92); const ro = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 1.7, 14).rotateZ(Math.PI / 2), W.novoToon('#1fa89a')); ro.position.set(0, 0.82, 0.95); const fi = new THREE.Mesh(W.bloco(0.3, 0.26, 0.1, 0.04), ouro); fi.position.set(0, 0.05, 1.25);
      const c = new THREE.Mesh(capaG, capaM); c.name = 'capa'; veste.add(l, nó, pt, mo, ro, fi, c); veste.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); veste.userData.c = c; a.b.torso.add(veste); }
    const p = capaG.attributes.position; for (let j = 0; j <= 16; j++) for (let i = 0; i <= 10; i++) { const v = j / 16, u = i / 10 - 0.5, on = Math.sin(T * 11 - v * 6 + u * 2) * 0.22 * v * forca; const comp = 2.6; p.setXYZ(j * 11 + i, u * (1.5 + v * 1.3), 0.95 - v * comp * Math.cos(voo) , 0.62 + v * 0.75 + v * comp * Math.sin(voo) + on); }
    p.needsUpdate = true; capaG.computeVertexNormals(); }
  const BUDU = { doador: 'Buduguinha', camisa: 'budu', calca: '#3a2a55', corTenis: '#f4f4f8', desenhado: true };
  const LEG = [[0.15, .75, 'O Buduguinha', 'Buduguinha'], [.75, 1.25, 'tá caindo', 'caindo'], [1.25, 1.9, 'do céu', 'céu'], [2.2, 2.75, 'e aqui dentro', 'dentro'], [2.75, 3.5, 'só tem uma vida', 'uma vida'], [3.8, 4.4, 'chaves do tamanho', 'chaves'], [4.4, 5.1, 'de prédios', 'prédios'], [6.6, 7.1, 'aí o chão', 'chão'], [7.1, 7.7, 'treme', 'treme'], [8.5, 9.0, 'e ele tá vindo', 'vindo'], [9.0, 9.8, 'bem na direção', 'direção'], [9.8, 10.8, 'do Buduguinha', 'Buduguinha']];
  const P = (t0, fn) => C.plano(t0, (u, T) => { R.inicio(); W.inicio(T); C.luz('trancaforte'); C.hud((g, L, A, UI) => legenda(g, L, A, UI, T, LEG)); return fn(u, T); }, { livre: true });
  const cai = (T) => ({ RightShoulder: [120 + Math.sin(T * 13) * 28, 0, 58 + Math.sin(T * 9) * 16], LeftShoulder: [120 + Math.cos(T * 12) * 28, 0, -58 - Math.sin(T * 10) * 16], RightHip: [Math.sin(T * 11) * 32, 0, 12], LeftHip: [-Math.sin(T * 11) * 32, 0, -12], Neck: [22, Math.sin(T * 4) * 12, 0] });

  // 1) caindo do céu: câmera acima dele, chão lá embaixo
  P(0, (u, T) => { W.grama(false); const y = 260 - T * 34, gx = Math.sin(T * 1.6) * 0.35;
    const a = R.ator('Budu', pes(0, -10, 180, y), {}, T < 1.2 ? 'gritando' : 'susto', cai(T), BUDU); if (a.raiz) a.raiz.rotation.set(1.0 + Math.sin(T * 2) * 0.14, Math.PI + gx, 0.4 + Math.sin(T * 1.9) * 0.3, 'YXZ'); roupa(a, T, 2.4, 1.6);
    const c = V(1.6 * Math.sin(T), y + 14.5 - T * 1.2, -10 + 8); W.ventos(V(0, y, -10), T);
    C.hud((g, L, A, UI) => placa(g, L * 0.77, A * 0.3, ['BUDUGUINHA', 'JOGADOR 8'], T - 0.45, UI));
    return { pos: c, alvo: V(1.2, y + 1.2, -11.5), fov: 52, roll: Math.sin(T * 1.3) * 0.12 }; });
  // 2) snap zoom no rosto: 1 vida
  P(2.15, (u, T) => { W.grama(false); const t = T - 2.15, y = 180 - t * 30; const a = R.ator('Budu', pes(0, -10, 180, y), {}, T < 2.8 ? 'nervoso' : 'gritando', { ...cai(T), Neck: [0, Math.sin(T * 5) * 6, 0] }, { ...BUDU, piscar: false }); if (a.raiz) a.raiz.rotation.set(1.0, Math.PI, Math.sin(T * 3) * 0.08, 'YXZ'); roupa(a, T, 2.4, 1.6);
    const h = a.ponto('Head'); const k = passa(clamp((T - 2.72) / 0.2)); const d = lerp(12.5, 6.6, k) - t * 0.25; const dir = V(0, 0.84, 0.54).normalize(); W.ventos(V(0, y, -10), T, 80, 8); C.tremor(2.76, 0.12);
    C.hud((g, L, A, UI) => placa(g, L * 0.76, A * 0.3, ['♥ 1 VIDA'], T - 2.78, UI, { cor: '#ffffff' }));
    return [h.clone().addScaledVector(dir, d), h.clone().add(V(0.35, 0, 0)), 42]; });
  // 3) o mundo: de costas, chaves gigantes, título no céu
  P(3.65, (u, T) => { const t = T - 3.65; const a = R.ator('Budu', pes(-2.2, 7, -6, W.altura(-2.2, 7)), 'empe', 'neutro', { Neck: [26 * suave(t / 1), 8 * Math.sin(t * 1.2), 0], RightShoulder: [6, 0, 8], LeftShoulder: [6, 0, -8] }, BUDU); roupa(a, T, 0.35, 1);
    C.hud((g, L, A, UI) => tituloCeu(g, L, A, UI, t - 1.35, 'BEM-VINDO A', 'TRANCAFORTE', 0.17));
    const k = suave(u); return [V(3.2 - k * 1.2, 4.2 + k * 1.0, 31 - k * 4.5), V(2.5, 13.5, -20), 50]; });
  // 4) Cofrão pisa: ângulo baixo
  P(6.5, (u, T) => { const t = T - 6.5; const f = 0.3 + t * 3.3; W.cofrao({ x: 1, z: -44 + t * 7, fase: f, abre: 0.3 + 0.7 * clamp((t - 0.7) * 3), bracos: suave((t - 0.8) / 0.5) * 0.8, olha: 0.12 }); C.tremor(7.36, 0.5); C.tremor(8.31, 0.5);
    W.poeira(-2.5, 0.4, -36, t - 0.86, 8, 22, 1);
    C.hud((g, L, A, UI) => placa(g, L * 0.24, A * 0.2, ['COFRÃO'], T - 7.15, UI, { chip: 'NV 40' }));
    return [V(-6 + t * 0.8, 2.0, 0), V(1, 17 - t * 0.4, -40), 60]; });
  // 5) correndo para a câmera com o Cofrão atrás
  P(8.4, (u, T) => { const t = T - 8.4, z = -6 + t * 11, s = Math.sin(T * 17), am = 1; const a = R.ator('Budu', pes(-2 + Math.sin(t * 3) * 0.3, z, 180, W.altura(-2, z) + Math.abs(Math.cos(T * 17)) * 0.45), {}, Math.floor(t * 1.6) % 2 ? 'susto' : 'gritando', { RightHip: [s * 58, 0, 0], LeftHip: [-s * 58, 0, 0], RightShoulder: [150 + s * 20, 0, 24], LeftShoulder: [150 - s * 20, 0, -24], Waist: [-10, s * 7, 0], Neck: [6, Math.sin(T * 6) * 14, 0] }, { ...BUDU, piscar: false }); roupa(a, T, 1.25, 1.5);
    const f = 1.2 + t * 3.6; W.cofrao({ x: 5.5, z: z - 27 + t * 1.5, fase: f, abre: 1, bracos: 0.55 + 0.25 * Math.sin(T * 3), olha: 0.25 }); for (const [q, x] of [[8.94, 9], [9.81, 2], [10.68, 9]]) { C.tremor(q, 0.35); W.poeira(x, 0.4, z - 19 - (T - q) * 11, T - q, 6, 18, q); } W.poeira(-2, 0.1, z - 2.4, (T * 3 % 1) * 0.8, 1.1, 6, Math.floor(T * 3));
    return [V(-4.4 + t * 0.7, 3.6, z + 19.5 - t * 1.1), V(4.2, 6.9 + t * 0.3, z), 50]; });
}
