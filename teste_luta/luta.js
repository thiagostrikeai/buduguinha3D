// teste_luta: a mesma luta (treino do herói com o Arthur) no padrão atual e com as técnicas novas de impacto.js + cinema.js
import { criaTurma } from '/vizinhos/motor_hd/turma.js';
import { criaRua } from '/vizinhos/motor_hd/rua.js';
import { criaPoder } from '/vizinhos/motor_hd/poder.js';
import { criaImpacto, tempoGolpe, luzOuro } from '/vizinhos/motor_hd/impacto.js';
import { anima } from '/vizinhos/motor_hd/anima.js';
export default async function luta(C, NOVO) {
  const { THREE, V, CAM, suave, sai, clamp, lerp } = C, G = await criaTurma(C, { criancas: 0 }), S = criaRua(C), E = criaPoder(C, S), I = NOVO ? criaImpacto(C) : null, H = G.H0, A = G.arthur, OURO = '#ffb040'; C.LUTA = { H, A, I, E, S };
  H.ambiente(NOVO ? { ceu: '#8a5a48', chao: '#4a2c1c', forca: 0.6, luzes: [['#ff9a40', 9, [2, 3, -9], 8], ['#ffb060', 6, [9, 3, -5], 7], ['#8fb0e0', 3, [-6, 8, 7], 8], ['#ffe6c8', 4, [4, 7, 9], 7]] } : { ceu: '#6a4a78', chao: '#3a2a26', forca: 0.95, luzes: [['#ffb35c', 7, [-9, 3, -4], 7], ['#ff9a6c', 6, [9, 3, -6], 7], ['#cbb4ff', 4, [2, 10, 5], 8], ['#fff2dc', 4, [4, 8, 9], 7]] });
  { const p0 = S.poder; S.poder = (p, f, c) => p0(p, f * 0.55, c); }
  // tempos
  const tB = 1.35, P2 = 1.72, tc = 2.42, P3 = 3.2, P4 = 4.32, tp = 4.44, P5 = 6.0, ZA = -3.2, ZP = -27, Y0 = 4.3;
  // coluna de tijolo no fim do beco
  const pintura = () => { const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#7a4130'; g.fillRect(0, 0, 512, 1024); for (let y = 0; y < 1024; y += 40) for (let x = (y / 40 % 2) * 50 - 50; x < 512; x += 100) { g.fillStyle = `rgba(0,0,0,${0.1 + 0.2 * Math.abs(Math.sin(x * 3 + y * 7))})`; g.fillRect(x, y, 95, 35); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }); };
  const TORRE = { x: 0, z: ZP, w: 5.4, d: 3.2, h: 12, y0: Y0, dir: V(0.1, 0.1, -1) };
  const cols = NOVO ? [I.coluna(TORRE)] : [{ quadro(t) { this.m ??= (() => { const m = new THREE.Mesh(new THREE.BoxGeometry(5.4, 12, 3.2), pintura()); m.position.set(0, 6, ZP); m.castShadow = m.receiveShadow = true; C.cena.add(m); return m; })(); this.m.visible = true; } }], col = cols[0];
  const LUZ = NOVO ? luzOuro(C, S) : null;
  const base = { RightShoulder: [6, 0, 8], LeftShoulder: [2, 0, -8], RightHip: [4, 0, 4], LeftHip: [-4, 0, -4] }, seq = (T, L) => anima.sobreposta((t) => anima.poses(t, L), T);
  // tempo da luta: hoje congela 0,1 s; novo = 10 quadros a 9% da velocidade e depois alcança
  const Q = 10 / 30, tempo = (T) => NOVO ? tempoGolpe(T, tc) : C.paradaImpacto(T, tc, 0.1, 0.3);
  const plano = (t0, fn, cam0) => C.plano(t0, (u, T) => { C.luz('noite'); G.R.inicio(); S.quadro(T, { verao: 1, varais: 2 }); E.quadro(T); I?.quadro(); S.carros[3].visible = false; col.quadro(NOVO ? T - tp : -1);
    LUZ?.(...cam0);
    const r = fn(u, T, T - t0); if (NOVO) { I.poeira(T, r.pos, 0.8); } E.fecha(r.pos); return r; }, { livre: true });
  const heroi = { nivel: 6, vento: 0.8 }, arm = { nivel: 5, vento: 0.7 };
  // 1. carga
  plano(0, (u, T) => { const k = suave(T / 0.5), ex = T - tB;
    H.ator({ ...C.pes(0, 5, 180), pulo: 0 }, {}, T < tB - 0.35 ? 'determinado' : 'bravo', seq(T, [[-9, base], [0.05, { ...base, RightShoulder: [-14, 0, 26], LeftShoulder: [-14, 0, -26], Waist: [-16, 0, 0], Neck: [14, 0, 0], RightHip: [18, 0, 9], LeftHip: [-12, 0, -9] }, 'suave', 0.8], [tB - 0.05, { ...base, RightShoulder: [-26, 0, 46], LeftShoulder: [-26, 0, -46], Waist: [15, 0, 0], Neck: [-12, 0, 0], RightHip: [4, 0, 12], LeftHip: [-4, 0, -12] }]]), { ...heroi, poder: k * (NOVO ? 0.4 + 0.6 * T / tB : 0.8), vento: 0.6 + 0.5 * k });
    S.poder(V(0, 4, 6.4), (NOVO ? 0.35 + 0.9 * (T / tB) ** 2 : 0.9) * k * (1 + 0.12 * Math.sin(T * 33)), OURO); E.brasas(V(0, 3.6, 5), T, { n: 50, raio: 1.7, sobe: 5, forca: k });
    if (!NOVO) { E.fumaca(V(0, 0, 5), T, { n: 20, raio: 5, dur: 1.4, tam: 1.1, sobe: 1.2, forca: 0.45 }); if (ex > 0) { E.anel(0, 5, ex, 10); C.tremor(tB, 0.2); } }
    else { I.pedras(V(0, 0, 5), T, { solta: ex }); E.anel(0, 5, 0.6 * suave(T / tB) + Math.max(0, ex) * 0.5, 9); E.fumaca(V(0, 0, 5), T * 0.6, { n: 22, raio: 4.5, dur: 1.7, tam: 1.0, sobe: 1.0, forca: 0.5, cor: '#d9b08c' }); C.tremor(T - 0.02, 0.05 * T / tB); if (ex > 0) { E.fumaca(V(0, 0, 5), ex, { n: 40, raio: 11, dur: 1.3, tam: 1.9, sobe: 2.2, forca: 0.9, cor: '#ffdcbc', semente: 4 }); I.estrela(V(0, 3.6, 5), ex, 5); I.aro(V(0, 0.5, 5), V(0, 1, 0), ex / 0.5, 13); C.cinema({ onda: [V(0, 3.2, 5), ex * 34, Math.max(0, 1 - ex / 0.35)] }); C.tremor(tB, 0.45); } }
    return CAM.dolly(suave(T / P2), [2.6, 1.7, 19.5], [1.7, 1.5, 15.6], [0, 3.7, 5], { fov: 46 }); }, [[2.6, 1.7, 19.5], [0, 3.7, 5]]);
  // 2. avanço, soco e parada
  const contato = V(0.25, 4.35, ZA + 1.0);
  plano(P2, (u, T) => { const Tb = tempo(T), q = T - tc, qb = Tb - tc, av = clamp((Tb - 1.94) / (tc - 1.94)), z = lerp(7.2, ZA + 2.75, av < 1 ? av ** 1.5 : 1) - 0.4 * suave(qb / 0.2), voa = Math.max(0, qb);
    H.ator({ ...C.pes(0.15, z, 4), pulo: 0.7 * Math.sin(Math.PI * clamp((Tb - 1.98) / 0.5)), inclina: 0 }, {}, q < 0 ? 'bravo' : 'gritando', seq(Tb, [[-9, { RightShoulder: [-46, 0, 20], LeftShoulder: [40, 0, -14], Waist: [-14, -14, 0], RightHip: [34, 0, 4], LeftHip: [-26, 0, -4], Neck: [-6, 8, 0] }], [1.96, { RightShoulder: [-74, 0, 26], LeftShoulder: [62, 0, -20], Waist: [-26, -34, 0], RightHip: [-34, 0, 4], LeftHip: [44, 0, -4], Neck: [-14, 24, 0] }, 'suave', 0.2], [tc - 0.09, { RightShoulder: [97, 0, -10], LeftShoulder: [-44, 0, -26], Waist: [-22, 30, 0], RightHip: [-44, 0, 4], LeftHip: [40, 0, -6], Neck: [-10, -22, 0] }, 'bate', 0.09]]), { ...heroi, poder: 1, vento: 1 });
    A.ator({ ...C.pes(0.1, ZA - (voa ** 1.15) * 27, 178), pulo: 0.25 + 3.2 * voa, inclina: 0.75 * suave(voa / 0.22) }, {}, q < -0.05 ? 'determinado' : 'susto', seq(Tb, [[-9, { RightShoulder: [70, 0, -26], LeftShoulder: [82, 0, 26], Waist: [-6, 0, 0], RightHip: [22, 0, 6], LeftHip: [-20, 0, -6] }], [tc, { RightShoulder: [98, 0, 26], LeftShoulder: [98, 0, -26], Waist: [-44, 0, 0], RightHip: [62, 0, 8], LeftHip: [70, 0, -8], Neck: [22, 0, 0] }, 'bate', 0.11]]), arm);
    S.poder(contato.clone().add(V(1.4, 0.4, 1)), q > 0 ? (NOVO ? 1.1 : 1.7) * Math.exp(-(NOVO ? qb * 5 + q * 2 : q * 5)) : 0.5, OURO);
    if (T < tc) E.fumaca(V(0, 0, z + 2), Math.max(0, T - 1.95), { n: 18, raio: 4, dur: 0.9, tam: 1.1, sobe: 1.1, forca: 0.6, cor: NOVO ? '#e0b890' : '#c8c4be' });
    if (NOVO) I.golpe(E, contato, V(0.05, 0.1, -1), T, tc);
    else if (q >= 0) { C.tremor(tc, 0.4); E.faiscas(contato, q, { n: 70, vel: 17, dur: 0.8 }); if (q < 0.07) { C.fx.flash = 0.55; C.fx.corFlash = '#fff2d8'; } E.anel(0, ZA + 0.6, q, 9); E.fumaca(V(0, 0, ZA + 0.6), q, { n: 26, raio: 6, dur: 1.2, tam: 1.4, sobe: 1.5, forca: 0.7 }); }
    // câmera: abre larga, estala para perto no contato e abre de novo quando ele voa
    const f = q < 0 ? lerp(56, 53, suave((T - P2) / 0.7)) : NOVO ? lerp(50, 60, sai((q - Q) / 0.3)) : lerp(50, 55, suave(q / 0.4)); const e = q > 0 && NOVO ? lerp(0, 0.10, suave(q / Q)) : 0;
    return { pos: V(12.6 - 12 * e, 2.2, 3.6 - 4 * e), alvo: V(lerp(0.4, 0, suave(q / 0.3)), 3.9, lerp(lerp(-0.2, ZA + 1.5, suave((T - P2) / 0.65)), ZA - 2, suave((q - (NOVO ? Q : 0.1)) / 0.4))), fov: f, roll: q > 0 ? -0.05 : 0 }; }, [[12.6, 2.2, 3.6], [0.4, 3.9, -0.2]]);
  // 3. voo até a coluna
  const zv = (T) => lerp(-7, ZP + 4.0, clamp((T - P3) / (tp - P3))), voo = (T, y) => A.ator({ ...C.pes(0, zv(T), 180), pulo: y ?? 1.5 + 0.25 * Math.sin(T * 9), inclina: 0.62 + 0.05 * Math.sin(T * 13) }, {}, 'susto', { RightShoulder: [104 + 8 * Math.sin(T * 31), 0, 24], LeftShoulder: [98 + 8 * Math.sin(T * 27), 0, -26], Waist: [-34, 0, 0], RightHip: [40 + 6 * Math.sin(T * 23), 0, 8], LeftHip: [24 + 6 * Math.sin(T * 29), 0, -10], Neck: [20, 0, 0] }, arm);
  plano(P3, (u, T, t) => { const z = zv(T); voo(T); S.poder(V(0, 4, z + 3), 0.55, OURO); E.brasas(V(0, 3, z), T, { n: 30, raio: 1.6, sobe: 2, forca: 0.8 });
    if (!NOVO) { E.fumaca(V(0, 0, z + 5), 0.35, { n: 14, raio: 4, dur: 1.2, tam: 1.2, sobe: 1.2, forca: 0.5 }); return { pos: V(3.6, 2.4, 6), alvo: V(0, 4, z), fov: lerp(44, 36, suave(u)) }; }
    for (let i = 0; i < 6; i++) { const zz = Math.floor((z + 4) / 3.2) * 3.2 + i * 3.2, id = (zz - z - 3) / 24; if (id > 0) E.fumaca(V(0, 0, zz), id, { n: 9, raio: 4.5, dur: 1.1, tam: 1.5, sobe: 1.6, forca: 0.8, cor: '#ffdcbc', semente: i + 3 }); }
    for (const l of [0.5, -0.4]) E.faiscas(V(l, 0.2, z + 1.2), 0.1 + (T * 9 % 1) * 0.25, { n: 26, vel: 12, dur: 0.6, semente: Math.floor(T * 9) + l });
    C.cinema({ corre: [V(0, 4, z), 0.85] }); C.tremor(T - 0.03, 0.10); return { pos: V(lerp(3.4, 2.2, u), lerp(2.0, 2.6, u), z + lerp(12.5, 9.8, suave(u))), alvo: V(0, 4.1, z), fov: 58, roll: 0.05 }; }, [[3.4, 2.2, 5], [0, 4.1, -7]]);
  // 4. batida na coluna
  const cai = (t) => { const q = clamp((t - 0.32) / 0.42); return q; };
  plano(P4, (u, T, t) => { const q = T - tp, z = zv(T); const c = cai(q); if (q < 0) voo(T); else A.ator({ ...C.pes(0.2 * c, ZP + 4.0 + 2.2 * suave(c), 180), pulo: lerp(1.6, NOVO ? -1.05 : -1.05, c * c), inclina: 0.5 * (1 - c) }, {}, q < 1.0 ? 'susto' : 'rindo', seq(q, [[-9, { RightShoulder: [70, 0, 60], LeftShoulder: [70, 0, -60], Waist: [6, 0, 0], RightHip: [30, 0, 14], LeftHip: [22, 0, -14], Neck: [-10, 0, 0] }], [0.34, { RightShoulder: [20, 0, 24], LeftShoulder: [24, 0, -24], Waist: [-8, 0, 0], RightHip: [80, 0, 12], LeftHip: [84, 0, -12], Neck: [14, 0, 0] }], [1.0, { RightShoulder: [104, 0, 14], LeftShoulder: [22, 0, -20], Waist: [-4, 0, 0], RightHip: [80, 0, 12], LeftHip: [84, 0, -12], Neck: [-6, 0, 6] }]]), { ...arm, vento: 0.5 });
    if (q >= 0) { const p = V(0, Y0, ZP + 1.7); C.tremor(tp, NOVO ? 0.6 : 0.4); S.poder(V(1, 4.5, ZP + 5), 1.1 * Math.exp(-q * 4), OURO); E.faiscas(p, q, { n: 60, vel: 13, dur: 0.8 });
      if (!NOVO) { if (q < 0.07) C.fx.flash = 0.5, C.fx.corFlash = '#fff2d8'; E.anel(0, ZP + 4, q, 9); E.fumaca(V(0, 0, ZP + 2), q, { n: 40, raio: 7, dur: 1.6, tam: 1.8, sobe: 2.4, forca: 0.85 }); }
      else { I.estrela(p, q, 7); I.aro(p, V(0, 0, 1), q / 0.5, 10); C.cinema({ onda: [p, q * 30, Math.max(0, 1 - q / 0.4)] }); E.fumaca(V(0, Y0 - 1, ZP - 2.5), q, { n: 44, raio: 6, dur: 1.0, tam: 2.1, sobe: 3.0, forca: 0.7, cor: '#ffe0c4', semente: 2 }); E.fumaca(V(0, 0, ZP - 6), q - 0.45, { n: 60, raio: 9, dur: 2.4, tam: 2.4, sobe: 5, forca: 0.6, cor: '#ffdcbc', semente: 7 }); C.tremor(tp + 0.55, 0.25); C.tremor(tp + 0.85, 0.2); } }
    return CAM.dolly(suave(u), [6.4, 1.5, ZP + 19.5], [4.8, 1.7, ZP + 16.5], [0, 4.9, ZP + 1], { alvoFim: [0.2, 3.7, ZP + 3.5], fov: 54 }); }, [[6.4, 1.5, ZP + 19.5], [0, 4.9, ZP + 1]]);
  // 5. ele na contraluz
  plano(P5, (u, T, t) => { H.ator(C.pes(0, 5, 176), {}, 'esperto', seq(T, [[-9, { ...base, RightShoulder: [58, 0, 12], Waist: [-4, 6, 0], Neck: [6, 0, 0] }], [P5 + 0.25, { ...base, RightShoulder: [4, 0, 12], LeftShoulder: [2, 0, -12], Waist: [0, 8, 0], Neck: [0, 4, 5] }]]), { ...heroi, poder: 0.45, vento: 0.7 }); S.poder(V(1.6, 5, 9), 0.35, OURO); E.brasas(V(0, 3, 5), T, { n: 30, raio: 1.8, sobe: 4, forca: 0.7 }); E.fumaca(V(0, 0, -5), 0.5 + t * 0.4, { n: 24, raio: 7, dur: 2.4, tam: 2.0, sobe: 1.6, forca: 0.5, cor: NOVO ? '#dcb08a' : '#c8c4be' }); return CAM.dolly(u, [-2.4, 2.3, 16.8], [-1.8, 2.6, 14.4], [0, 4.0, 5], { fov: 42 }); }, [[-2.4, 2.3, 16.8], [0, 4.0, 5]]);
}
