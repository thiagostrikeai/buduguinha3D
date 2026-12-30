# Comédia e contraste de emoção (aprovado pelo Thiago em 30/12/2026, vídeo "A Chuteira")

## Comédia: toin + gargalhada
Use quando a cena é de piada, zoação ou tombo. É a exceção à regra "só whoosh": nas outras cenas continua sem som de meme.

| Momento | Som | Onde cai |
|---|---|---|
| Tirada seca ("Mas hoje é terça"), resposta boba, "Ué" | `toin` | logo que a última palavra acaba |
| Errou o chute, caiu sentado | `toin` no erro, risada 0,2 a 0,3 s depois | no quadro do erro |
| O grupo zoa alguém | `turma` | no fim da fala do zoador, por baixo da próxima fala |
| Vergonha em público | `estadio` | 0,2 s depois do erro |

Na `partitura.json`:
```json
"comedia": [[36.37, "toin", 1], [18.58, "turma", 2], [111.99, "estadio", -3]],
"pausas": [[36.33, 36.69]]
```
- `pausas`: a trilha para um instante no toin e volta. É o silêncio que faz a piada.
- De 3 a 5 toins em um vídeo de 2 min 30. Mais que isso cansa.
- Nunca em cena triste nem em cima de uma fala importante. A risada pode passar por baixo da narração.
- Quem ri na tela tem que estar com cara de riso (`'rindo'`).

## Contraste: suavizar o corte entre triste e animado
Todo corte que sai de uma cena triste ou emocionante para uma animada (e o contrário) leva a transição de luz. Os outros cortes continuam secos ou com chicote.

```
python3 scripts/transicao_luz.py imagem.mkv imagem_t.mp4 "64.80,86.93:suave,91.19,98.98"
```
- Triste para animado: normal (dourada). Animado para triste: `:suave` (pêssego, mais fraca).
- Use depois de juntar os pedaços da gravação e antes do título e do som. O segundo é o do corte, em `cortes.json`.
- Som junto: a música triste some em cerca de 1 s, a animada entra em 0,6 a 0,9 s e uma harpa sobe por cima do corte (triste para animado). Whoosh fraco ou nenhum.
- Não use em corte de ação, susto ou piada: ali o contraste é o efeito.

## Música por cena (quando ele pedir trilha)
- Modelo: `arthurzinho/trilha.py` (composta em código, um trecho por cena, tema do personagem que volta grande no final, loop). Precisa de `tinysoundfont` (`pip install --no-deps`) e do `MS Basic.sf3` do repositório do MuseScore (licença MIT, pasta `share/sound`).
- `python3 scripts/mixa.py <pasta>` e depois `python3 scripts/mixa_musica.py <pasta> imagem_t.mp4 saida.mp4`.
- **Volume aprovado:** cerca de 18 dB abaixo da voz enquanto alguém fala. Com 12 dB ele achou alta. Não use `loudnorm` de uma passada no final: ele levanta a música nas pausas.
