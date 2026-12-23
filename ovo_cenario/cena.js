import { monta } from '/vizinhos/ovo/elenco.js';
import { criaJogo } from '/vizinhos/ovo/mundo_jogo.js';
export default async function (C) {
  const O = await monta(C), J = criaJogo(C, O), { V } = C;
  J.pedestal(-29, 32, '#ff7a62'); J.pedestal(-29, 17, '#5aa2ff'); J.pedestal(-29, 2, '#b07bff'); J.placa(-13, 43.5, 0.42, 'BASE DO', 'BUDU'); J.esteira(-7, 14, 0.5, '#ffc91f'); J.esteira(1.5, -2, 0.25, '#35b4f2');
  J.texto([['LENDÁRIO', '#ffb52e', 104], ['Dragãozinho', '#ffffff', 92], ['R$ 1,7K/s', '#6ff04a', 104]], -29, 12.6, 32, 1.1); J.texto([['ÉPICO', '#c98bff', 104], ['Ovo Azul', '#ffffff', 92], ['R$ 900/s', '#6ff04a', 104]], -29, 13.4, 17, 1.2); J.texto([['RARO', '#5ac8ff', 104], ['Ovo Roxo', '#ffffff', 92], ['R$ 400/s', '#6ff04a', 104]], -29, 17.6, 2, 1.3); J.texto([['+280', '#ff9a2e', 118]], -5.2, 11.2, 13, 0.85); J.texto([['+280', '#ff9a2e', 118]], -9.6, 13, 12, 0.7);
  J.texto([['SECRETO', '#ff5fb4', 110], ['Ovo Gigante', '#ffffff', 92]], 0, 41, -88, 3.2);
  let i = 0; const q = (fn) => C.plano(i++, () => { O.inicio(0.4); J.liga(); elenco(); return fn(); }, { livre: true });
  const elenco = () => {
    O.dragao('coral', -29, 32, 145, 'feliz', { y: 0.8, s: 1.9, asas: 0.4 }); O.ovo('azul', -29, 4.1, 17, 2.5); O.ovo('roxo', -29, 4.1, 2, 2.5); O.dragao('verde', -19.5, 21.5, 130, 'esperto', { s: 1.1 }); O.dragao('amarelo', -36, 6, 150, 'ri', { s: 1.1, asas: 0.5 });
    O.ovo('sombra', 0, 20.5, -87, 10); for (const [c, x, z, s] of [['gelo', -17, -84, 3.2], ['rosa', 17, -84, 3.2], ['verde', -23, -73, 2.3], ['coral', 23, -73, 2.3]]) O.ovo(c, x, (Math.abs(x) > 20 ? 2.4 : 4.4) + s * 1.28, z, s);
    O.budu(3.4, 41, 190, {}, 'rindo', { RightShoulder: [40, 0, -4], RightElbow: [46, 0, 0], LeftShoulder: [40, 0, 4], LeftElbow: [46, 0, 0], RightHip: [62, 0, 0], RightKnee: [-68, 0, 0], LeftHip: [-28, 0, 0], LeftKnee: [-46, 0, 0], Waist: [-6, 0, 0], Neck: [-20, -4, 0] }, { y: 0.25 });
    O.ovo('coral', 3.75, 3.2, 42.9, 0.68, 'ovo', [0, 0.3, 0.1]);
    O.dragao('coral', 8.6, 38.2, 176, 'brilho', { s: 1.15, y: 0.5, bracos: [[1.6, 0, 0.3], [1.6, 0, 0.3]], pernas: [0.7, -0.7], asas: 0.6 }); O.dragao('azul', -2.2, 37.0, 160, 'ri', { s: 1.0, y: 0.2, bracos: [[2.3, 0, 0.4], [1.2, 0, 0.3]], pernas: [-0.6, 0.6], asas: 0.4 });
    O.pai(-6.4, 45.5, 150, {}, 'determinado', { RightShoulder: [22, 0, 42], RightElbow: [96, 0, -30], LeftShoulder: [22, 0, -42], LeftElbow: [96, 0, 30], RightHip: [0, 0, 7], LeftHip: [0, 0, -7] });
  };
  q(() => [V(2.5, 15.5, 74), V(-2.2, 7.4, 10), 50]);
  q(() => [V(4.6, 8.8, 64), V(2.2, 8.2, 10), 58]);
}
