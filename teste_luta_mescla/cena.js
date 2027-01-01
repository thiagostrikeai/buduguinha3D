// teste_luta_mescla: a luta no visual normal, com o estilo Buduguinha e Spider-Man entrando só nos momentos fortes (assinatura).
import luta from '/vizinhos/teste_luta/luta.js';
// [de, até, paleta, centro da estrela, raio, quem]  (30 quadros por segundo: 2 quadros = 0,067 s)
export default async function (C) {
  const D = Object.create(C), { V } = C, M = [[1.35, 1.417, 'laranja', V(0, 3.6, 4), 7, 'H'], [1.417, 1.5, 'rosa', V(0, 3.6, 4), 7, 'H'], [2.42, 2.487, 'rosa', V(0.25, 4.35, -2.2), 5.2, 'HA'], [2.487, 2.9, 'verde', V(0.25, 4.35, -2.2), 6, 'HA'], [4.44, 4.507, 'mostarda', V(0, 4.4, -25), 7.5, 'A']];
  D.plano = (t0, fn, o) => C.plano(t0, (u, T) => { const m = M.find(([a, b]) => T >= a - 1e-3 && T < b - 1e-3); const r = fn(u, T); if (m) { const { I, E, S } = D.LUTA; I.quadro(); E.quadro(); S.poder(V(3, 6, 4), 0.35, '#ffe0b0'); C.cinema({ onda: null, sol: null, corre: null });   // no quadro chapado: sem pedra, faísca, clarão nem ar dobrado, senão abre buraco no boneco
    C.gibi({ liga: 1, pop: m[2], troca: 1, estrela: [m[3], m[4]], quem: [...m[5]].map(k => D.LUTA[k]) }); } return r; }, o);
  await luta(D, true);
}
