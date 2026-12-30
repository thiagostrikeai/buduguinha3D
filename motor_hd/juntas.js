// juntas.js: joelho, cotovelo, tornozelo e cintura de verdade para qualquer boneco (a malha do bloco dobra; nada se solta).
// Uso: const J = criaJuntas(C);  depois do H.ator(...):  J.pose(H.nos.b, { JD, JE, CD, CE, PD, PE, rola })   em graus
//   JD/JE = joelho direito/esquerdo (0 reto, 90 dobrado para trás) · CD/CE = cotovelo (90 = antebraço para a frente) · PD/PE = ponta do pé (+ = para cima)
//   rola = o corpo inteiro tomba de lado pela cintura do chão (mergulho do goleiro). A cintura já é corrigida sozinha: o tronco gira no quadril.
export function criaJuntas(C) {
  const cena = C.cena; if (cena.userData.juntas) return cena.userData.juntas;
  const { THREE, V } = C, Q = THREE.Quaternion, X = V(1, 0, 0), Z = V(0, 0, 1), G = Math.PI / 180, lim = (x) => Math.max(0, Math.min(1, x)), s3 = (u) => { u = lim(u); return u * u * (3 - 2 * u); };
  const CFG = { b: { junta: -0.52, z: 0.30 }, p: { junta: -0.86, z: 0.30 } }, REP = new WeakMap(), est = new Map(), p0 = V(0, 0, 0), p1 = V(0, 0, 0), K = V(0, 0, 0), I0 = new Q();
  const repouso = (m) => { let r = REP.get(m); if (r) return r; m.updateMatrix(); const vivo = m.frustumCulled === false; if (!vivo) m.geometry = m.geometry.clone(); const g = m.geometry; r = { m, vivo, M: m.matrix.clone(), I: m.matrix.clone().invert(), p: vivo ? null : g.attributes.position.array.slice(), n: vivo ? null : g.attributes.normal.array.slice(), chave: '' }; r.nm = new THREE.Matrix3().getNormalMatrix(r.M); r.qi = new Q().setFromRotationMatrix(new THREE.Matrix4().extractRotation(r.I)); m.frustumCulled = false; REP.set(m, r); return r; };
  function dobra(j, cfg, q, estica = 1) { const { junta, z } = cfg, ch = [q.x, q.y, q.z, q.w, estica].map(v => v.toFixed(4)).join(); K.set(0, junta, 0);
    // arco: o bloco dobra como uma mangueira (não esmaga): S = quanto a ponta vira, Tw = torção
    const e = V(0, -1, 0).applyQuaternion(q), S = new Q().setFromUnitVectors(V(0, -1, 0), e), Tw = S.clone().invert().multiply(q), th = Math.acos(Math.max(-1, Math.min(1, -e.y))), arco = th > 0.05 && th < 2.7, R = arco ? z / Math.tan(th / 2) : 0, nh = V(e.x, 0, e.z).normalize(), topo = V(0, junta + z, 0), cen = topo.clone().addScaledVector(nh, R), qs = new Q(), qt = new Q(), off = V(0, 0, 0);
    for (const m of j.children) { if (!m.isMesh) continue; const o = repouso(m); if (!o.vivo && o.chave === ch) continue; o.chave = ch; const g = m.geometry, P = g.attributes.position, N = g.attributes.normal, src = o.vivo ? P.array.slice() : o.p;
      for (let i = 0; i < P.count; i++) { p0.set(src[i * 3], src[i * 3 + 1], src[i * 3 + 2]).applyMatrix4(o.M); let k = s3((junta + z - p0.y) / (2 * z)); if (arco && k > 0) { const t = lim((junta + z - p0.y) / (2 * z)); k = t; if (t < 1) { qs.identity().slerp(S, t); qt.identity().slerp(Tw, t); off.set(p0.x, 0, p0.z).applyQuaternion(qt); const d = off.dot(nh), mx = R * 0.96; if (d > mx) off.addScaledVector(nh, mx - d); p0.copy(topo).add(off).sub(cen).applyQuaternion(qs).add(cen).addScaledVector(e, (estica - 1) * z * t); } else { p1.copy(p0).sub(K); p1.y *= estica; p0.copy(p1.applyQuaternion(q).add(K)); } } else if (k > 0) { p1.copy(p0).sub(K); if (p1.y < 0) p1.y *= estica; p1.applyQuaternion(q).add(K); p0.lerp(p1, k); } p0.applyMatrix4(o.I); P.setXYZ(i, p0.x, p0.y, p0.z);
        if (!o.vivo) { p0.set(o.n[i * 3], o.n[i * 3 + 1], o.n[i * 3 + 2]).applyMatrix3(o.nm).normalize(); if (k > 0) { p1.copy(p0).applyQuaternion(q); p0.lerp(p1, k); } p0.applyQuaternion(o.qi).normalize(); N.setXYZ(i, p0.x, p0.y, p0.z); } }
      P.needsUpdate = N.needsUpdate = true; if (o.vivo) g.computeVertexNormals(); } }
  const pes = (b) => ['pD', 'pE'].map(n => b[n].children.find(k => !k.isMesh));
  const guarda = (b) => { let d = est.get(b); if (!d) est.set(b, d = {}); for (const t of pes(b)) if (t && !t.userData.casa) t.userData.casa = t.position.clone(); return d; };
  const J = { guarda,
    // cintura: o tronco gira no quadril (y = 2), não no meio da barriga
    cintura(b, alto = 0) { b.torso.position.copy(V(0, 1 + alto, 0).applyQuaternion(b.torso.quaternion)).add(V(0, 2, 0)); },
    pose(b, { JD = 0, JE = 0, CD = 0, CE = 0, PD = 0, PE = 0, rola = 0, cintura = true } = {}) { const d = guarda(b), eixo = (g) => new Q().setFromAxisAngle(X, g * G); d.vez = C.T; d.q = { bD: eixo(CD), bE: eixo(CE), pD: eixo(-JD), pE: eixo(-JE) }; if (cintura) J.cintura(b);
      pes(b).forEach((t, i) => { if (!t) return; const q = i ? d.q.pE : d.q.pD, a = eixo(i ? PE : PD), k = V(0, CFG.p.junta, 0), tor = V(t.userData.casa.x, -1.62, 0.05); t.quaternion.copy(q).multiply(a); t.position.copy(t.userData.casa).sub(tor).applyQuaternion(a).add(tor).sub(k).applyQuaternion(q).add(k); }); if (rola) b.raiz.rotation.z = rola * G; },
    // uso direto (dança): quatérnios por membro; est = quanto o antebraço estica
    quat(b, q) { const d = guarda(b); d.vez = C.T; d.q = q; },
  };
  (cena.userData.fisica ??= []).push({ limpa() { }, amostra() { }, aplica() { for (const [b, d] of est) { if (!b.raiz.visible) continue; const on = d.vez === C.T; for (const n of ['bD', 'bE', 'pD', 'pE']) dobra(b[n], CFG[n[0]], on ? d.q[n] : I0, on ? d.q[n].est ?? 1 : 1); if (!on) for (const t of pes(b)) if (t?.userData.casa) { t.position.copy(t.userData.casa); t.quaternion.identity(); } } } });
  return cena.userData.juntas = J;
}
