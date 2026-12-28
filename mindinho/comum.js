// peças comuns de "Só o Mindinho": cidade, Rio, Devorador, herói da cidade e o dedinho
import { comum as base0 } from '/vizinhos/armaduras/comum.js';
import { criaRio } from '/vizinhos/motor_hd/rio.js';
import { criaDevorador } from '/vizinhos/motor_hd/devorador.js';
export const comum = (C) => C.mindi ??= (async () => {
  const X = await base0(C, { heroi: true }), { V, G, CP } = X, { THREE } = C, RJ = criaRio(C), D = criaDevorador(C, { ferrugem: G.T.ferrugem }), aguas = C.cena.userData.aguas; RJ.some();
  // dedinho mindinho: a mão de bloco ganha quatro dedos fechados e o mindinho esticado (só para o close)
  const ded = new THREE.Group(), pele = new THREE.MeshPhysicalMaterial({ color: '#f0b98f', roughness: 0.55, sheen: 0.4 }), unha = new THREE.MeshPhysicalMaterial({ color: '#ffd9c4', roughness: 0.25, clearcoat: 0.6 }); let posto = false;
  const poe = (g, geo, m, p, r = [0, 0, 0], s = [1, 1, 1]) => { const k = new THREE.Mesh(geo, m); k.position.set(...p); k.rotation.set(...r); k.scale.set(...s); k.castShadow = k.receiveShadow = true; g.add(k); return k; };
  for (let i = 0; i < 3; i++) { poe(ded, new THREE.CapsuleGeometry(0.15, 0.2, 8, 16), pele, [-0.34 + i * 0.27, 0.0, -0.34]); poe(ded, new THREE.CapsuleGeometry(0.14, 0.12, 8, 16), pele, [-0.34 + i * 0.27, 0.12, -0.5], [1.2, 0, 0]); }
  poe(ded, new THREE.CapsuleGeometry(0.16, 0.35, 8, 16), pele, [-0.1, 0.22, -0.52], [0, 0, 1.45]);
  const mi = new THREE.Group(); ded.add(mi); mi.position.set(0.44, -0.02, -0.2); poe(mi, new THREE.CapsuleGeometry(0.135, 0.5, 10, 18), pele, [0, -0.32, 0]); poe(mi, new THREE.SphereGeometry(0.1, 14, 10), unha, [0, -0.6, 0.075], [0.15, 0, 0], [0.8, 1.0, 0.45]); poe(mi, new THREE.TorusGeometry(0.132, 0.012, 6, 20).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#d8956c' }), [0, -0.3, 0]);
  const mindinho = (on, f = 1) => { if (!posto) { if (!G.H0.nos?.b) return; G.H0.nos.b.bD.add(ded); ded.position.set(0, -1.82, 0); posto = true; } ded.visible = on; mi.scale.setScalar(f); };
  const ponta = () => { ded.updateWorldMatrix(true, true); return mi.localToWorld(V(0, -0.72, 0)); };
  // plano na praia (rio) ou na cidade; op.rio vai para RJ.quadro; op.abre = céu aberto (0..1)
  const naCidade = (v) => { X.cidadeN.forEach((k) => { k.visible = v; }); C.cena.userData.aguas = v ? aguas : null; };
  const plano = (t0, fn, op = {}) => X.plano(t0, (u, T, t) => { D.g.visible = false; mindinho(false); const r0 = typeof op.rio === 'function' ? op.rio(T, t) : op.rio; naCidade(!r0); if (r0) RJ.quadro(T, r0); else RJ.some(); if (op.abre) CP.ceu.U.uAb.value = typeof op.abre === 'function' ? op.abre(T, t) : op.abre; const r = fn(u, T, t); return r; }, { luz: op.luz || 'trancaforte' });
  return { ...X, RJ, D, plano, mindinho, ponta, mi };
})();
