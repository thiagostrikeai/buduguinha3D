# Câmera de edit: a lente dança na batida (27/12/2026)

Pedido do Thiago: no fim do vídeo, depois da coisa absurda, quando todo mundo já viu e ficou espantado, a música vira e a câmera faz um edit do Buduguinha. Modelo: `teste_edit/` (11,7 s).

## O que foi medido na referência (117 bpm, 4 trechos de 3 a 6 s)
| Peça | Número |
|---|---|
| Ritmo | corte ou pulso a cada **meia batida** (0,26 s) |
| Entrada do plano | chega 15 a 35% fora do tamanho e assenta em 4 quadros |
| Pulso sem corte | cresce 12 a 24% em **1 quadro**, volta em 5 ou 6 |
| Entre as batidas | câmera **parada**. É o contraste que faz parecer dança |
| Giro | 1 a 3°, às vezes, só na entrada |
| Quadro de impacto | preto e branco com riscos, 2 ou 3 quadros |
| O herói | quase imóvel, sem falar. Cabelo, roupa e luz se mexem |
| Volume | uns 8 a 10 dB acima do resto do vídeo |

## Como fazer
```js
import { criaEdit } from '/motor/edit.js';
const ED = criaEdit(C, { t0: 2.13333, bpm: 112.5 });   // t0 = segundo da virada
ED.plano(0, 1, (u, T) => { cena(T); heroi(...); return { pos, alvo, fov }; }, { entra: 'soco', chega: 0.5, pulsa: [0.5], tinta: true });
```
- **112,5 bpm a 30 fps = 16 quadros por batida.** Tudo cai em quadro inteiro. Outros que servem: 120 (15) e 100 (18).
- **Música: funk brasileiro, só batida, no desenho da referência** (pedido do Thiago): `python scripts/batida_funk.py saida.wav --calma 4 --edit 20 --fim 3`, a 117,3913 bpm (46 quadros a cada 3 batidas). Bumbo com grave em **toda batida**, palma em **3-3-3-3-4** (passos 0, 3, 6, 9 e 12 de 16) e **silêncio entre os golpes**: é o corte seco que dá o peso. Sem melodia, sem nada que lembre piano. `--estilo tamborzao` é a versão mais cheia. Copie o ritmo, nunca o áudio da música dos outros.
- `C.cinema({ tinta: [ponto, 1] })` faz o quadro de impacto sozinho. Precisa do bloco `"cinema"` no `projeto.json`.
- Na mixagem, não use `loudnorm` neste trecho: ele achata a virada. Só baixe o volume.

## Ordem que funciona (14 batidas, 7,5 s)
1. **Antes:** 2 a 4 batidas de quase silêncio. Reação de todo mundo, depois o herói de olho fechado. O olho abre e a música vira.
2. Impacto em tinta, corpo inteiro de baixo · rosto · **só os olhos** · costas com a logo · de cima, girando · plano enorme com ele pequeno.
3. Perfil de um lado e do outro · 2 reações curtas da turma · rosto com o olho aceso.
4. Segundo impacto em tinta com o gesto dele · o resultado · olhos · reação · olho fechado.
5. Terceiro impacto e plano épico de 2 batidas, com pulsos cada vez menores.
6. **Corte seco** para um plano calmo, na última pancada.

## Ângulos (o que mais fez diferença)
Cada corte muda a ALTURA da câmera, não só a distância. Prontos em `teste_edit/cena.js`:
- `chao`: câmera no chão e **ele olha para baixo**, para a lente (Neck positivo = queixo para baixo).
- `teto`: câmera no alto, torta, e **ele olha para cima**, para a lente (Neck -50).
- `queixo`: de baixo, bem perto. `pes`: rente ao chão, tênis enorme e pedrinhas subindo. `olho`: só os olhos.
- Drone lá em cima girando, costas de baixo com a logo, perfis de um lado e do outro.
- Nos planos de 1 batida: pulsos em 0.25, 0.5 e 0.75 com `danca: 2 a 3` (a imagem tomba para um lado e para o outro).
- `olhos: () => [ponto, ponto]` acende o olho com risco de luz. Só em plano de frente.

## Regras
- Uma vez por vídeo, de 4 a 8 s. É a recompensa, não o padrão da câmera.
- Nunca repita o mesmo ângulo duas vezes seguidas. Alterne perto e longe.
- `tinta` no máximo 1 a cada 4 batidas, sempre de 3 quadros. Nada de piscar branco e preto em sequência: faz mal para quem tem fotossensibilidade.
- Sem fala e sem legenda no edit.
- No resto do vídeo vale `cinema_musica.md`: câmera lenta e um movimento por plano.
