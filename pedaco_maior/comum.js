// peças comuns de "O Pedaço Maior" (monta uma vez só)
import { criaFamilia } from '/vizinhos/motor_hd/familia.js';
import { criaRua } from '/vizinhos/motor_hd/rua.js';
import { criaPoder } from '/vizinhos/motor_hd/poder.js';
import { criaCenicos } from '/vizinhos/motor_hd/cenicos.js';
import { criaImpacto, tempoGolpe } from '/vizinhos/motor_hd/impacto.js';
import { criaJunta } from '/vizinhos/motor_hd/junta.js';
import { anima } from '/vizinhos/motor_hd/anima.js';
export const comum = (C) => C.pedaco ??= (async () => {
  const { THREE, V, suave, lerp } = C, G = await criaFamilia(C), S = criaRua(C), E = criaPoder(C, S), K2 = criaCenicos(C), I = criaImpacto(C), J = criaJunta(C), AZUL = '#48b0ff', hz = (n) => { const q = Math.sin(n * 91.3 + 4.1) * 43758.5; return q - Math.floor(q); };
  G.budu.ambiente({ ceu: '#2c4a5c', chao: '#1a2026', forca: 0.85, luzes: [['#4ab4ff', 7, [-9, 5, -4], 7], ['#ffb35c', 5, [9, 3, 6], 7], ['#9fd4ff', 4, [2, 10, 5], 8], ['#fff2dc', 5, [4, 8, 9], 6]] });
  const seq = (T, L) => anima.sobreposta((t) => anima.poses(t, L), T), base = { RightShoulder: [6, 0, 8], LeftShoulder: [2, 0, -8], RightHip: [4, 0, 4], LeftHip: [-4, 0, -4] };
  // muro de gelo: cresce (k), treme e quebra (q = segundos depois de quebrar)
  const geloM = new THREE.MeshPhysicalMaterial({ color: '#8fd2ff', roughness: 0.1, clearcoat: 1, emissive: '#1c62a8', emissiveIntensity: 0.45, transparent: true, opacity: 0.93 }), blocos = Array.from({ length: 26 }, (_, i) => { const h = (2.6 + hz(i) * 4.6) * (0.5 + 0.55 * Math.abs(i / 12.5 - 1)), m = new THREE.Mesh(new THREE.ConeGeometry(0.42 + hz(i + 40) * 0.5, h, 6), geloM); m.castShadow = true; m.visible = false; C.cena.add(m); return { m, h, x: (i / 25 - 0.5) * 11, z: (hz(i + 9) - 0.5) * 1.7, r: (hz(i + 3) - 0.5) * 0.7, d: hz(i + 70) * 0.18 }; });
  const gelo = (o, k, q = -1, T = 0) => blocos.forEach((b, i) => { const a = Math.max(0, Math.min(1, (k * 1.2 - b.d) / 0.85)), s = a * (1 + 0.12 * Math.sin(a * 3.14)); if (s < 0.01) return; b.m.visible = true; b.m.scale.set(s, s, s); let x = o[0] + b.x, y = b.h * 0.42 * s, z = o[2] + b.z, rx = 0, rz = b.r; if (q > 0) { x += (b.x * 0.9 + (hz(i + 5) - 0.5) * 6) * q * 1.6; y = Math.max(0.3, y + (3 + 9 * hz(i + 6)) * q - 17 * q * q); z += (6 + 10 * hz(i + 8)) * q * (o[3] || 1); rx = q * 7 * (hz(i) - 0.5); rz += q * 8 * (hz(i + 2) - 0.5); } b.m.position.set(x, y, z); b.m.rotation.set(rx, i, rz); });
  const pic = G.picole(C.cena, [0, -9, 0], 1), fogo = (L) => L.forEach(([x, z, t, l = 0.9, f = 1]) => G.chama([x, t * 0.37 - 0.4, z], t, 'azul', f, l));
  const paredao = (z = -14) => fogo([[-7.5, z, 15], [0.5, z - 5, 19, 1], [7.5, z, 14], [-12, z - 8, 18], [12, z - 8, 18]]);
  const plano = (t0, fn, { chuva = 0.55 } = {}) => C.plano(t0, (u, T) => { C.luz('noite'); G.inicio(); J.limpa(); fundo2.forEach(m => { m.visible = false; }); K2.quadro(); S.quadro(T, { varais: 0 }); S.U.uChuva.value = chuva; S.sombraPredios(false); E.quadro(T); I.quadro(); blocos.forEach(b => { b.m.visible = false; }); pic.visible = false; colunas.forEach(c => c.some()); const r = fn(u, T, T - t0); E.fecha(r.pos); return r; }, { livre: true });
  const fundo2 = S.G.children.filter(o => o.position.z < -140).map(o => { const m = o.clone(); m.position.z = 52 + (-150 - o.position.z) * -0.6; m.visible = false; m.castShadow = false; S.G.add(m); return m; });   // fecha a rua do outro lado, para a câmera poder olhar para trás
  const colunas = [], picole = (p, r = [-Math.PI / 2, 0, 0], e = 1) => { pic.visible = true; pic.position.set(...p); pic.rotation.set(...r); pic.scale.setScalar(e); };
  const sentado = (H, x, z, ang, rosto, extra = {}, o = {}) => H.ator({ ...C.pes(x, z, ang), pulo: -1.5 }, {}, rosto, { RightHip: [80, 0, 9], LeftHip: [84, 0, -9], Waist: [10, 0, 0], RightShoulder: [18, 0, 24], LeftShoulder: [18, 0, -24], ...extra }, { vento: 0.3, ...o });
  return { ...C, C, G, S, E, K2, I, J, fundo2, AZUL, hz, seq, base, gelo, picole, fogo, paredao, plano, colunas, sentado, tempoGolpe, anima, IR: G.irmao, H: G.budu };
})();
