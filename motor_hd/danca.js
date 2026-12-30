// danca.js: passa a dança de um vídeo real para o boneco, com cotovelo e joelho dobrando.
// Uso:  const D = await carregaDanca(C, 'funk');                      danças prontas em motor_hd/dancas/
//       D.trio(G, T - t0, { x, z, ang, rosto })                       PADRÃO: Buduguinha na frente, Joana e Ryan atrás (G = criaTurma)
//       D.ator(H, C.pes(x, z, 180), t, 'rindo', { repete: true })   uma pessoa só. t = segundos desde o começo da dança
//   repete: true faz a dança durar quanto quiser, sem tranco (no trio já vem ligado). Sem ele, ela para no último quadro.
//   Opções do ator: ganho (joelhos), pisada, tronco (o quanto inclina), queixo, e as do herói (vento, nivel, escala...).
//   Dança nova: python scripts/captura_danca.py video.mp4 motor_hd/dancas/<nome>.json --x 0.5
export async function carregaDanca(C, nome = 'funk') { const r = await fetch(`/vizinhos/motor_hd/dancas/${nome}.json`); if (!r.ok) throw new Error('dança não existe: ' + nome); return criaDanca(C, await r.json()); }
// Os membros continuam sendo o bloco do boneco: a malha dobra no cotovelo e no joelho, e o pé de apoio fica preso no chão.
export function criaDanca(C, mov) {
  const { THREE, V, cena } = C, Q = THREE.Quaternion, V3 = THREE.Vector3, BAIXO = V(0, -1, 0), Y = V(0, 1, 0), lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), s3 = (u) => { u = lim(u); return u * u * (3 - 2 * u); };
  // repete: depois do fim do laço volta ao começo dele; nos 0,3 s antes da volta as duas poses se misturam
  const LA = mov.laco, repete = (t) => { if (!LA || t < LA[1]) return t; return LA[0] + (t - LA[0]) % (LA[1] - LA[0]); }, MIS = 0.3;
  const pts = (t, emLaco) => { const p = cru(t); if (!LA || !emLaco || t <= LA[1] - MIS || t >= LA[1]) return p; const q = cru(t - (LA[1] - LA[0])), k = s3((t - LA[1] + MIS) / MIS); return (j) => p(j).lerp(q(j), k); };
  const cru = (t) => { const n = mov.w.length - 1, x = lim(t * mov.fps, 0, n), i = Math.floor(x), f = x - i, A = mov.w[i], B = mov.w[Math.min(n, i + 1)]; return (j) => V(-(A[j][0] + (B[j][0] - A[j][0]) * f), -(A[j][1] + (B[j][1] - A[j][1]) * f), A[j][2] + (B[j][2] - A[j][2]) * f); };   // D = +x, frente = -z
  const BR = { junta: -0.52, z: 0.26, ant: 1.0 }, PE = { junta: -0.86, z: 0.24, can: 0.74 }, dobras = new Map();
  const base = (dir, up) => { const z = V(0, 0, 0).crossVectors(dir, up).normalize(), y = V(0, 0, 0).crossVectors(z, dir).normalize(); return new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(dir, y, z)); };
  const entre = (a) => new Q().setFromUnitVectors(BAIXO, a.clone().normalize());
  // ---------- malha que dobra ----------
  const p0 = V(0, 0, 0), p1 = V(0, 0, 0), K = V(0, 0, 0);
  function prepara(j, cfg) { const L = []; for (const m of [...j.children]) { if (m.isMesh) { m.updateMatrix(); const vivo = m.frustumCulled === false; if (!vivo) m.geometry = m.geometry.clone(); const g = m.geometry; L.push({ m, vivo, M: m.matrix.clone(), I: m.matrix.clone().invert(), p: vivo ? null : g.attributes.position.array.slice(), n: vivo ? null : g.attributes.normal.array.slice() }); m.frustumCulled = false; } } return { L, cfg }; }
  function dobra(D, q, est = 1) { const { junta, z } = D.cfg; K.set(0, junta, 0); const nm = new THREE.Matrix3();
    for (const o of D.L) { const g = o.m.geometry, P = g.attributes.position, N = g.attributes.normal, src = o.vivo ? P.array.slice() : o.p; nm.getNormalMatrix(o.M);
      const qi = new Q().setFromRotationMatrix(new THREE.Matrix4().extractRotation(o.I));
      for (let i = 0; i < P.count; i++) { p0.set(src[i * 3], src[i * 3 + 1], src[i * 3 + 2]).applyMatrix4(o.M); const k = s3((junta + z - p0.y) / (2 * z)); p1.copy(p0).sub(K); if (p1.y < 0) p1.y *= est; p1.applyQuaternion(q).add(K); p0.lerp(p1, k).applyMatrix4(o.I); P.setXYZ(i, p0.x, p0.y, p0.z);
        if (!o.vivo) { p0.set(o.n[i * 3], o.n[i * 3 + 1], o.n[i * 3 + 2]).applyMatrix3(nm).normalize(); p1.copy(p0).applyQuaternion(q); p0.lerp(p1, k).applyQuaternion(qi).normalize(); N.setXYZ(i, p0.x, p0.y, p0.z); } }
      P.needsUpdate = N.needsUpdate = true; if (o.vivo) g.computeVertexNormals(); } }
  (cena.userData.fisica ??= []).push({ limpa() { }, amostra() { }, aplica() { for (const [b, d] of dobras) { if (d.vez === C.T && b.raiz.visible) { for (const n of ['bD', 'bE', 'pD', 'pE']) dobra(d[n], d.q[n], d.q[n].est); d.sujo = true; }
    else if (d.sujo) { d.sujo = false; const r = new Q(); for (const n of ['bD', 'bE', 'pD', 'pE']) dobra(d[n], r); b.torso.position.copy(d.p0); for (const [t, p] of [[d.tD, d.pD0], [d.tE, d.pE0]]) if (t) { t.position.copy(p); t.quaternion.identity(); } } } } });   // saiu da dança: os membros voltam a ser retos

  function ator(H, pes, t, rosto, o = {}) {
    const a = H.ator(pes, {}, rosto, null, { vivo: 0, ...o }), b = a.b, L = pts(o.repete ? repete(t) : t, o.repete), g = o.ganho ?? 1;
    const pe1 = b.pD.children.find(k => !k.isMesh); if (!dobras.has(b) || dobras.get(b).tD !== pe1) dobras.set(b, { p0: b.torso.position.clone(), pD0: pe1?.position.clone(), pE0: b.pE.children.find(k => !k.isMesh)?.position.clone(), bD: prepara(b.bD, BR), bE: prepara(b.bE, BR), pD: prepara(b.pD, PE), pE: prepara(b.pE, PE), tD: b.pD.children.find(k => !k.isMesh), tE: b.pE.children.find(k => !k.isMesh) });
    const d = dobras.get(b), q = {};
    // quadril: só gira no chão; o tronco inclina em cima dele
    const hd = L(24).sub(L(23)), yq = Math.atan2(-hd.z, hd.x) * 0.85, RY = new Q().setFromAxisAngle(Y, yq), RI = RY.clone().invert(); b.raiz.rotation.y = (pes.ang || 0) + yq;
    const P = (j) => L(j).applyQuaternion(RI), dir = (i, j) => P(j).sub(P(i)).normalize();
    const cima = P(11).add(P(12)).multiplyScalar(0.5).sub(P(23).add(P(24)).multiplyScalar(0.5)).normalize(); { const zz = cima.z; cima.z = zz * (o.tronco ?? 1.5); } cima.normalize(); const omb = P(12).sub(P(11)).normalize(), QT = base(omb.addScaledVector(cima, -omb.dot(cima)).normalize(), cima);
    b.torso.quaternion.copy(QT); const TI = QT.clone().invert();
    b.torso.position.copy(V(0, 1, 0).applyQuaternion(QT)).add(V(0, 2, 0));
    // cabeça: acompanha com calma (o cabelo não balança)
    { const or = P(8).sub(P(7)).normalize(), nz = P(0).sub(P(7).add(P(8)).multiplyScalar(0.5)).normalize(), up = V(0, 0, 0).crossVectors(nz.multiplyScalar(-1), or).normalize(); const QH = base(or, up), rel = TI.clone().multiply(QH), al = new Q().setFromAxisAngle(V(1, 0, 0), o.queixo ?? -0.12); b.pescoco.quaternion.copy(new Q().slerp(rel.multiply(al), 0.62)); }
    // braços: direção do braço e do antebraço no tronco; a mão nunca atravessa o peito nem o queixo
    for (const [n, l, i] of [['bD', 1, 12], ['bE', -1, 11]]) {
      const S = V(l * 1.5, 0.5, 0), u = dir(i, i + 2).applyQuaternion(TI), f = dir(i + 2, i + 4).applyQuaternion(TI), E = S.clone().addScaledVector(u, 0.52); if (E.x * l < 1.5) E.x += (l * 1.5 - E.x) * s3((E.z + 1.0) / 0.4);
      // alvo da mão: metade pela direção do antebraço, metade pela posição real em relação ao ombro (o tronco de bloco é mais largo que o de gente)
      const lg = P(12).sub(P(11)).length() / 2 || 0.15, M = P(i + 4).sub(P(11).add(P(12)).multiplyScalar(0.5)).applyQuaternion(TI).multiplyScalar(1.25 / lg); M.y = M.y * 0.62 + 0.5; M.z *= 0.5;
      const cruza = s3((1.6 - M.x * l) / 1.6), al = M.sub(E), W0 = f.clone().lerp(al.clone().normalize(), 0.75 * cruza).normalize(), est = 1 + 0.42 * cruza * lim((al.length() - 0.9) / 0.8), W = E.clone().addScaledVector(W0, BR.ant * est), dentro = s3((2.3 - Math.abs(W.x)) / 0.7) * s3((W.y + 2.2) / 0.6), zf = -(1.12 + 0.3 * s3((W.y - 0.7) / 0.5)); if (W.z > zf) W.z += (zf - W.z) * dentro;
      const du = E.clone().sub(S).normalize(), qU = entre(du), df = W.clone().sub(E).normalize().applyQuaternion(qU.clone().invert()); b[n].quaternion.copy(qU); q[n] = entre(df); q[n].est = lim(W.clone().sub(E).length() / BR.ant, 0.9, 1.4); }
    // pernas: quadril -> joelho -> tornozelo; o pé mais baixo encosta no chão e segura o corpo
    const pe = [];
    for (const [n, l, i, tn] of [['pD', 1, 24, 'tD'], ['pE', -1, 23, 'tE']]) { const u = dir(i, i + 2), f = dir(i + 2, i + 4); for (const v of [u, f]) { v.x = v.x * 1.1 + l * 0.05; v.z *= 1.15 * g; v.normalize(); }
      if (o.pisada !== 0) { const kk = lim((P(i === 24 ? 27 : 28).y * -1 + P(i + 4).y) / 0.16) * 0.55 * (o.pisada ?? 1); u.applyAxisAngle(V(1, 0, 0), kk); f.applyAxisAngle(V(1, 0, 0), -kk * 0.8); }
      const Hp = V(l * 0.5, 2, 0), qU = entre(u), Kn = Hp.clone().addScaledVector(u, -PE.junta), An = Kn.clone().addScaledVector(f, PE.can), qUi = qU.clone().invert(); b[n].quaternion.copy(qU); q[n] = entre(f.clone().applyQuaternion(qUi)); pe.push({ n, l, An, qUi, Hp, t: d[tn] }); }
    const mn = Math.min(pe[0].An.y, pe[1].An.y), off = V(0, 0, 0); let sw = 0; for (const k of pe) { k.sobe = k.An.y - mn; const w = Math.exp(-k.sobe * 9); off.addScaledVector(V(k.An.x - k.l * 0.62, 0, k.An.z), -w); sw += w; } off.divideScalar(sw).applyQuaternion(new Q().setFromAxisAngle(Y, b.raiz.rotation.y));
    for (const k of pe) { const qf = RI.clone().multiply(new Q().setFromAxisAngle(Y, -k.l * 0.16)).multiply(new Q().setFromAxisAngle(V(1, 0, 0), -0.75 * s3(k.sobe / 0.5))); const an = k.An.clone().sub(k.Hp); if (k.t) { k.t.quaternion.copy(k.qUi).multiply(qf); k.t.position.copy(an.add(V(0, -0.4, 0).applyQuaternion(qf)).applyQuaternion(k.qUi)); } }
    b.raiz.position.set(pes.x + off.x, (pes.y || 0) - (mn - 0.4), pes.z + off.z); d.q = q; d.vez = C.T; d.sujo = true; return a;
  }
  // o trio: Joana à esquerda de quem assiste, Ryan à direita, um passo atrás e com um tiquinho de atraso, para não parecer cópia
  function trio(G, t, { x = 0, z = 0, ang = 180, rosto = 'rindo', rostoJoana = 'rindo', rostoRyan = 'rindo', lado = 3.6, fundo = 4.6, repetir = true, op = {} } = {}) {
    const g = ang * Math.PI / 180, c = Math.cos(g), s = Math.sin(g), em = (lx, lz) => C.pes(x + lx * c + lz * s, z - lx * s + lz * c, ang), q = (d) => Math.max(0, t - d);
    return { budu: ator(G.H0 || G.budu, em(0, 0), q(0), rosto, { vento: 0.3, repete: repetir, ...op }), joana: ator(G.joana, em(lado, fundo), q(0.045), rostoJoana, { vento: 0.3, ganho: 0.9, tronco: 1.3, repete: repetir }), ryan: ator(G.ryan, em(-lado, fundo), q(0.07), rostoRyan, { vento: 0.3, ganho: 1.1, tronco: 1.7, repete: repetir }) };
  }
  return { ator, pts, repete, trio, mov };
}
