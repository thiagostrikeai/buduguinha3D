# Luta com peso (aprovado em teste, dez/2026)

Veio de dois reels que o Thiago mandou. O modelo pronto é `teste_luta/luta.js` (7,2 s): `teste_luta_depois/` usa tudo, `teste_luta_antes/` é a mesma luta sem as técnicas. **Vídeo com golpe, chegada de poder ou coisa quebrando: use isto.**

## Os 6 tempos de uma luta
| Tempo | Duração | O que acontece | Comando |
|---|---|---|---|
| 1. Carga | 40 quadros (1,3 s) | chão racha, pedras descolam e flutuam, luz cresce | `I.pedras(o, t, { solta })` |
| 2. Contato | 10 quadros | quase parado: estrela, aro fino, ar dobrando | `tempoGolpe` + `I.golpe` |
| 3. Arremesso | 0,3 s | os dois alcançam o tempo de uma vez, poeira abre no chão | já vem no `I.golpe` |
| 4. Voo | 0,8 a 1,1 s | a câmera **corre atrás** de quem voa, fundo borrado | `C.cinema({ corre })` |
| 5. Batida | 1,5 s | a coluna quebra em pedaços que caem e empilham | `I.coluna` |
| 6. Respiro | 1 a 1,5 s | poeira no sol, reação ou piada, herói na contraluz | `luzOuro` |

O tom continua leve: quem apanha senta nos escombros e ri. Sem sangue nem dor.

## Montar
```js
import { criaImpacto, tempoGolpe, luzOuro } from '/vizinhos/motor_hd/impacto.js';
const I = criaImpacto(C), OURO = luzOuro(C, S);                       // depois de criar S (rua) e E (poder)
const col = I.coluna({ x: 0, z: -27, w: 5.4, d: 3.2, h: 12, y0: 4.3, dir: V(0.1, 0.1, -1) });   // y0 = altura da batida
```
Começo de cada plano: `S.quadro(T, { verao: 1, varais: 2 }); E.quadro(T); I.quadro(); col.quadro(T - tp); OURO(pos0, alvo0);` com `pos0` e `alvo0` = câmera do **começo** do plano. `tp` = instante da batida (`t < 0` = coluna inteira). Onde a coluna não aparece, `col.some()`.
Antes do `E.fecha`: `I.poeira(T, posicaoDaCamera, 0.8)`.

## Golpe
```js
const Tb = tempoGolpe(T, tc);                       // use Tb na pose e na posição DOS DOIS bonecos; a câmera segue com T
I.golpe(E, contato, V(0, 0.1, -1), T, tc);          // contato = ponto do punho; direção = para onde o outro voa
```
- Golpe pequeno: `{ quadros: 4, raio: 4, forca: 0.5, pedras: false }`, e o mesmo `quadros` no `tempoGolpe`. A parada de 10 quadros é só para o golpe principal, senão cansa.
- A pose do punho é `[tc - 0.09, {...}, 'bate', 0.09]`, com o braço puxado para trás 0,4 s antes.
- Câmera do contato **de lado** (na rua, uns 12,5 studs), para ver os dois. Em diagonal, o herói tampa o outro.
- Quem voa saiu do quadro? Corte em até 0,2 s. Mais que isso é tempo morto.
- Batida de costas na parede: pare o boneco uns 4 studs antes do centro da coluna, senão a cabeça entra nela.

## Lente e cor (`motor/cinema.js`)
Liga com o bloco `cinema` no `projeto.json` (copie o de `teste_luta_depois/projeto.json`, junto com `pro` e `visual`):
```json
"cinema": { "sombra": "#1c3350", "luz": "#ffe6c6", "forca": 0.45, "curva": 0.3, "halo": 0.12, "corRaio": "#ff9a48" }
```
- `C.cinema({ onda: [ponto, raio, força] })` o ar dobra · `C.cinema({ corre: [ponto, 0.85] })` borrão de velocidade com foco no ponto · `C.cinema({ sol: [direção, força] })` raios de sol (o `luzOuro` já liga).
- Sem o bloco `cinema`, vídeo antigo sai igual.

## Borrão de movimento só onde precisa
`"cine": { "sub": 1, "rapido": [[2.1, 2.46, 4], [3.2, 4.32, 4]] }` = [de, até, amostras]. Golpe, voo e batida com 4; o resto com 1. Com isso o teste levou pouco mais que o dobro do tempo de gravação; `sub: 4` no vídeo todo levaria uns 4×.

## Erros que já aconteceram
- **Tudo laranja e estourado:** sol, luz ambiente, bloom e raios somam. Raios em ~0,4, exposição 0,8, sombra puxada para o azul.
- **Bola branca no soco:** faíscas nascendo no mesmo ponto se somam. O `I.golpe` já começa com elas espalhadas.
- **Poeira na frente do rosto:** ponha a fumaça uns 3 a 6 studs **atrás** do personagem.
- Carro parado do lado da câmera (`S.carros[3]`, x 8,7, z 9): esconda no plano com `visible = false`.
- Os pedaços da coluna são esferas na conta da física: alguns se cruzam um pouco. Com poeira não se nota; não faça close no monte.
- O céu dourado precisa do fundo da rua aberto (`luzOuro` esconde os prédios do fim).
