# Dança (pedido do Thiago, 29/12/2026)

**Regra: pediu dança em um vídeo, o trio dança.** Buduguinha na frente, **Joana e Ryan atrás**, fazendo os mesmos passos. Só deixe o Buduguinha sozinho se ele pedir.

## Usar em qualquer vídeo
```js
import { criaTurma } from '/vizinhos/motor_hd/turma.js';
import { carregaDanca } from '/vizinhos/motor_hd/danca.js';
const G = await criaTurma(C, { criancas: 0 }), D = await carregaDanca(C, 'funk');
// dentro do plano, depois de G.R.inicio():
D.trio(G, T - t0, { x: 0, z: 0, ang: 180, rosto: 'rindo' });
```
- `t0` = segundo em que a dança começa. Ela repete sozinha, sem tranco, pelo tempo que precisar.
- Outros parâmetros do trio: `lado` e `fundo` (distância de Joana e Ryan), `rostoJoana`, `rostoRyan`, `repetir: false`, `op` (opções do herói, como `{ nivel: 5 }`).
- Uma pessoa só: `D.ator(H, C.pes(x, z, 180), T - t0, 'rindo', { repete: true })`.
- Cortou de câmera? Mantenha o mesmo `t0` nos dois planos: a dança continua de onde estava.
- Modelos: `danca_trio/` (três dançando) e `danca_funk/` (o vídeo aprovado: só o herói, 4 ângulos, snap zoom e giro com borrão nos cortes).

## Danças prontas (`motor_hd/dancas/`)
| Nome | Como é | Compasso |
|---|---|---|
| `funk` | trend Brasil 2026: um punho cruza até o queixo e o outro braço estica, troca de lado, agachada em 1,7 s, pisada alternada | 159 batidas por minuto; repete a cada 2,27 s (6 batidas) |

**Música com outra velocidade:** multiplique o tempo: `(T - t0) * bpm / 159`. Meça o bpm da música antes (`librosa.beat`; metade ou dobro também servem).

## Dança nova a partir de um vídeo dele
1. `python scripts/captura_danca.py video.mp4 motor_hd/dancas/<nome>.json --x 0.5` (`--x` = onde a pessoa está no primeiro quadro, de 0 a 1). Corpo inteiro na tela, de frente, e sem corte de câmera.
2. Veja quantos quadros foram refeitos. Muitos = a pessoa ficou tapada ou o `--x` está errado.
3. Compare 12 quadros lado a lado com o original antes de gravar.
4. Anote a dança na tabela acima, com o compasso.

## Câmera e som
- Corpo inteiro sempre: a graça está nos pés. Trio: câmera a 24-27 de distância, fov 38. Sozinho: 17-18, fov 36.
- Pode segurar 2 a 4 s por plano (a regra de 1 a 1,5 s é de história). Corte, snap zoom e giro caem **na batida**.
- Dança é a exceção do "sem música": use a que ele mandar, com whoosh baixo nos cortes. Para esticar uma música curta, emende um ciclo inteiro do compasso (`danca_funk/som.py`) e peça o ouvido dele na emenda.
- Música de terceiros não vai para o GitHub (o repositório é público). Lembre-o de usar o som oficial do app na postagem.

## Como funciona
Os braços e as pernas continuam sendo os blocos do boneco: a malha dobra no cotovelo e no joelho e nada se solta do tronco. A mão nunca atravessa o peito. O pé mais baixo encosta no chão e segura o corpo, então ele não patina. Funciona com o herói e com toda a turma de `motor_hd/turma.js`.
