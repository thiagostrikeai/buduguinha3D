// danca_trio: modelo da dança em grupo (Buduguinha na frente, Joana e Ryan atrás).
import { criaTurma } from '/vizinhos/motor_hd/turma.js';
import { criaRua } from '/vizinhos/motor_hd/rua.js';
import { criaPoder } from '/vizinhos/motor_hd/poder.js';
import { carregaDanca } from '/vizinhos/motor_hd/danca.js';
export default async function (C) {
  const { V, suave, lerp } = C, G = await criaTurma(C, { criancas: 0 }), S = criaRua(C), E = criaPoder(C, S), D = await carregaDanca(C, 'funk');
  G.H0.ambiente({ ceu: '#6a4a78', chao: '#3a2a26', forca: 0.95, luzes: [['#ffb35c', 7, [-9, 3, -4], 7], ['#ff9a6c', 6, [9, 3, -6], 7], ['#cbb4ff', 4, [2, 10, 5], 8], ['#fff2dc', 4, [4, 8, 9], 7]] });
  C.plano(0, (u, T) => { C.luz('noite'); G.R.inicio(); S.quadro(T, { verao: 1, varais: 9 }); S.sombraPredios(false); E.quadro(T); C.tres({ principal: [18, 26] });
    D.trio(G, T); const g = lerp(-8, 8, suave(u)) * Math.PI / 180, r = lerp(27, 24.5, suave(u)), pos = V(Math.sin(g) * r, 5.8, Math.cos(g) * r); E.fecha(pos); return { pos, alvo: V(0, 3.1, -1.2), fov: 38 }; }, { livre: true });
}
