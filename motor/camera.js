// camera.js: movimentos de câmera de cinema com nome. Cada um devolve { pos, alvo, fov, roll, foco } para o plano.
// Fórmula de todo plano: quadro inicial -> caminho -> quadro final -> o que fica parado -> ritmo. UM movimento principal por plano.
import * as THREE from 'three';
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, G = Math.PI / 180;
const v = (p) => p.isVector3 ? p.clone() : new THREE.Vector3(...p), entre = (a, b, k) => v(a).lerp(v(b), k);
export function bezier(x1, y1, x2, y2) {   // igual ao cubic-bezier do CSS
  const f = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (x) => { x = lim(x); if (x === 0 || x === 1) return x; let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; f(x1, x2, m) < x ? a = m : b = m; } return f(y1, y2, (a + b) / 2); };
}
export const RITMO = {
  corte: (u) => { u = lim(u); return u * 0.8 + 0.2 * u * u * (3 - 2 * u); },   // PADRÃO: já entra e sai do corte andando
  chega: bezier(0.22, 1, 0.36, 1),   // sai rápido e pousa macio: revelação, chicote, snap
  calmo: bezier(0.45, 0, 0.55, 1),   // arranca e freia: só quando o plano começa E termina parado de propósito
  acelera: bezier(0.55, 0, 0.9, 0.5),   // termina voando: antes de um corte de impacto
};
const R = (u, r) => (typeof r === 'function' ? r : RITMO[r] || RITMO.corte)(u);
// posição do assunto com atraso (câmera persegue em vez de grudar): onde(T) = função que dá a posição
export const atrasado = (onde, T, atraso = 0.15) => { const s = new THREE.Vector3(); for (let i = 0; i < 8; i++) s.add(v(onde(T - atraso * 2 * i / 7))); return s.divideScalar(8); };
const volta = (c, raio, alt, graus) => v(c).add(new THREE.Vector3(Math.sin(graus * G) * raio, alt, Math.cos(graus * G) * raio));   // 0° = na frente (+Z)

export const CAM = {
  parada: (pos, alvo, fov = 45) => ({ pos: v(pos), alvo: v(alvo), fov, tripe: true }),   // tripé de verdade: sem mão e sem deriva
  dolly: (u, de, ate, alvo, { alvoFim, fov = 45, ritmo } = {}) => { const k = R(u, ritmo); return { pos: entre(de, ate, k), alvo: entre(alvo, alvoFim || alvo, k), fov }; },   // a câmera viaja
  zoom: (u, pos, alvo, f0, f1, { ritmo } = {}) => ({ pos: v(pos), alvo: v(alvo), fov: mix(f0, f1, R(u, ritmo)) }),   // só a lente muda
  pan: (u, pos, alvo0, alvo1, { fov = 45, ritmo } = {}) => ({ pos: v(pos), alvo: entre(alvo0, alvo1, R(u, ritmo)), fov }),   // gira no lugar: lado (pan) ou altura (tilt)
  chicote: (T, tc, pos, alvo0, alvo1, { dur = 0.2, fov = 45, passa = 0.06 } = {}) => { const x = (T - tc) / dur, k = RITMO.chega(x) + (x > 0 ? Math.sin(lim(x / 2.2) * Math.PI) * passa * lim(x) : 0); return { pos: v(pos), alvo: v(alvo0).lerp(v(alvo1), k), fov }; },
  lateral: (T, onde, { dist = 12, alt = 4, lado = 1, fov = 42, atraso = 0.12, mira = 3 } = {}) => { const p = atrasado(onde, T, atraso); return { pos: p.clone().add(new THREE.Vector3(dist * lado, alt, 0)), alvo: p.add(new THREE.Vector3(0, mira, 0)), fov }; },
  segue: (T, onde, dir, { dist = 11, alt = 4.6, fov = 50, atraso = 0.18, mira = 4, lado = 1.5 } = {}) => persegue(T, onde, dir, -dist, { alt, fov, atraso, mira, lado }),   // atrás, na altura do ombro
  lidera: (T, onde, dir, { dist = 13, alt = 2.6, fov = 46, atraso = 0.14, mira = 4.4, lado = -2 } = {}) => persegue(T, onde, dir, dist, { alt, fov, atraso, mira, lado }),   // na frente, andando de costas
  orbita: (u, centro, { raio = 12, alt = 3, de = 0, ate = 180, mira = 3, fov = 42, ritmo, roll = 0 } = {}) => ({ pos: volta(centro, raio, alt, mix(de, ate, R(u, ritmo))), alvo: v(centro).add(new THREE.Vector3(0, mira, 0)), fov, roll }),
  grua: (u, pos, altFim, alvo, { alvoFim, fov = 50, ritmo } = {}) => { const k = R(u, ritmo), p = v(pos); p.y = mix(p.y, altFim, k); return { pos: p, alvo: entre(alvo, alvoFim || alvo, k), fov }; },   // sobe ou desce de verdade
  drone: (u, pontos, { fov = 62, ritmo, olha = 0.06, inclina = 1 } = {}) => { const c = new THREE.CatmullRomCurve3(pontos.map(v), false, 'centripetal'), k = R(u, ritmo) * 0.94, a = c.getPointAt(k), b = c.getPointAt(Math.min(1, k + olha)), t0 = c.getTangentAt(k), t1 = c.getTangentAt(Math.min(1, k + olha)); const curva = t0.x * t1.z - t0.z * t1.x; return { pos: a, alvo: b, fov, roll: -lim(curva * inclina, -0.4, 0.4) }; },   // deita na curva como FPV
  foco: (T, tc, pos, alvo, ptoA, ptoB, { dur = 0.4, fov = 34 } = {}) => { const p = v(pos); return { pos: p, alvo: v(alvo), fov, foco: mix(p.distanceTo(v(ptoA)), p.distanceTo(v(ptoB)), RITMO.calmo((T - tc) / dur)), tripe: true }; },   // câmera parada, o foco viaja
  vertigem: (u, alvo, dir, d0, d1, f0, { ritmo } = {}) => { const d = mix(d0, d1, R(u, ritmo)); return { pos: v(alvo).addScaledVector(v(dir).normalize(), d), alvo: v(alvo), fov: 2 * Math.atan(Math.tan(f0 * G / 2) * d0 / d) / G }; },   // dolly zoom
};
function persegue(T, onde, dir, d, { alt, fov, atraso, mira, lado }) { const p = atrasado(onde, T, atraso), f = v(dir).setY(0).normalize(), l = new THREE.Vector3(f.z, 0, -f.x); return { pos: p.clone().addScaledVector(f, d).addScaledVector(l, lado).add(new THREE.Vector3(0, alt, 0)), alvo: p.add(new THREE.Vector3(0, mira, 0)), fov }; }
// tempo: use o T que sai daqui para o BONECO e o T normal para a câmera
export const congela = (T, t0, dur) => T < t0 ? T : T < t0 + dur ? t0 : T - dur;   // bullet time: para tudo, a câmera orbita
export const paradaImpacto = (T, tc, seg = 0.1, volta = 0.3) => T < tc ? T : T < tc + seg ? tc : T < tc + seg + volta ? mix(tc, tc + seg + volta, (T - tc - seg) / volta) : T;   // hit stop: segura e alcança o tempo de novo
