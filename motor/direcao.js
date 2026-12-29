// direcao.js: a direção do "Chefe do Tutorial" (estilo Vitoriano) para qualquer visual da skill. Só muda câmera, tempo e pose; nunca o gráfico.
// Guia: references/direcao_vitoriana.md · Modelo: teste_direcao/
import * as THREE from 'three';
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, G = Math.PI / 180, v = (p) => p.isVector3 ? p.clone() : new THREE.Vector3(...p);
// ---- TEMPO
// pose em dois: a pose muda a cada 2 quadros (12 por segundo em vídeo de 24, 15 em vídeo de 30). A câmera e a POSIÇÃO de quem ela acompanha usam o T cheio.
export const emDois = (T, fps = 30) => Math.floor((T * fps + 0.5) / 2) * 2 / fps;   // +0.5: as amostras do borrão (antes e depois de T) caem sempre na mesma pose, senão o boneco sai dobrado
// batida seca: no contato o tempo do boneco quase para (6%) por `seg` e depois segue de onde ficou. Quem usa: os dois da luta. A câmera segue no T normal.
export const vira = (T, tc, seg = 0.3, anda = 0.06) => T < tc ? T : T < tc + seg ? tc + (T - tc) * anda : T - seg * (1 - anda);
// ---- CURVAS
export const CURVA = {
  suave: (t) => { t = lim(t); return t * t * (3 - 2 * t); },        // passeio, reposição
  bate: (t) => 1 - (1 - lim(t)) ** 3,                                // chega na hora: snap zoom, golpe, susto
  entra: (t) => lim(t) ** 2.2,                                       // cair, tombar: começa devagar e despenca
  mola: (t) => t <= 0 ? 0 : 1 - Math.exp(-5.2 * t) * Math.cos(7.5 * t),   // passa do ponto e assenta: gesto, reação
  sai: (t) => 1 - (1 - lim(t)) ** 3, reto: (t) => lim(t),
};
const cur = (c) => typeof c === 'function' ? c : CURVA[c] || CURVA.suave;
// ---- QUADROS: Q = { pos, alvo, fov, roll } (roll em radianos: 0.05 a 0.12 já inclina bem)
export const entreQ = (A, B, k) => ({ pos: v(A.pos).lerp(v(B.pos), k), alvo: v(A.alvo).lerp(v(B.alvo), k), fov: mix(A.fov ?? 45, B.fov ?? A.fov ?? 45, k), roll: mix(A.roll || 0, B.roll || 0, k) });
export const DIR = {
  // percurso com vários quadros: [[t0, Q], [t, Q, 'curva', duração], ...]
  percurso: (T, L) => { let q = L[0][1]; for (let i = 1; i < L.length; i++) { const [t, Q, c = 'suave', d = 0.3] = L[i]; if (T <= t) break; q = entreQ(q, Q, cur(c)((T - t) / d)); } return entreQ(q, q, 0); },
  // o movimento assinatura: plano aberto respirando -> snap de 0,13 s no segundo tc (a palavra, o susto) -> continua chegando de leve
  estalo: (T, t0, tc, t1, A, B, { dur = 0.13, respira = 0.06 } = {}) => { const chega = (Q, k) => ({ ...Q, pos: v(Q.pos).lerp(v(Q.alvo), k) }); return T < tc ? chega(entreQ(A, A, 0), respira * (T - t0) / Math.max(0.01, tc - t0)) : entreQ(chega(A, respira), chega(B, respira * lim((T - tc) / Math.max(0.01, t1 - tc))), CURVA.bate((T - tc) / dur)); },
  // detalhe -> rosto: começa no objeto da frase (sapato, corrente, espada) e sobe até o rosto, freando no fim
  detalheRosto: (T, t0, t1, A, B) => entreQ(A, B, CURVA.suave((T - t0) / (t1 - t0) / 0.9)),
  // de cima para o olho, em espiral: solidão, virada, "300 anos". a0/a1 em graus (0 = na frente dele)
  espiral: (u, c, { a0 = 150, a1 = 24, d0 = 5, d1 = 8.6, h0 = 20, h1 = 4, m0 = 3, m1 = 3.9, f0 = 68, f1 = 46, r0 = -0.35, r1 = 0.03 } = {}) => { const k = 1 - (1 - lim(u)) ** 2.2, a = mix(a0, a1, k) * G, d = mix(d0, d1, k); return { pos: v(c).add(new THREE.Vector3(Math.sin(a) * d, mix(h0, h1, k), Math.cos(a) * d)), alvo: v(c).add(new THREE.Vector3(0, mix(m0, m1, k), 0)), fov: mix(f0, f1, k), roll: mix(r0, r1, k) }; },
};
// ---- CHICOTE no corte: a câmera sai virando nos últimos 0,125 s e o plano seguinte chega vindo do MESMO lado. graus = [lado, altura]
// use em volta do quadro pronto: return chicote(quadro, T, t0, t1, { entra: [22, 0], sai: [0, 18] }). O entra de um plano é igual ao sai do anterior.
export const chicote = (Q, T, t0, t1, { entra, sai, dur = 0.125 } = {}) => { const e = entra ? lim(1 - (T - t0) / dur) ** 2 : 0, s = sai ? lim(1 - (t1 - T) / dur) ** 2 : 0; if (!e && !s) return Q; const g = [(sai?.[0] || 0) * s - (entra?.[0] || 0) * e, (sai?.[1] || 0) * s - (entra?.[1] || 0) * e]; const p = v(Q.pos), d = v(Q.alvo).sub(p), l = new THREE.Vector3().crossVectors(d, new THREE.Vector3(0, 1, 0)).normalize(); d.applyAxisAngle(new THREE.Vector3(0, 1, 0), -g[0] * G).applyAxisAngle(l, g[1] * G); return { ...Q, pos: p, alvo: p.clone().add(d) }; };
// janelas para o "rapido" do projeto.json: borrão de movimento só nos estalos e chicotes
export const janelas = (tempos, dur = 0.14, amostras = 5) => tempos.map(t => [+(t - 0.02).toFixed(3), +(t + dur).toFixed(3), amostras]);
// ---- POSE: atraso de reação e tremida de medo para somar na pose
export const reage = (T, tc, atraso = 0.17) => T >= tc + atraso;
