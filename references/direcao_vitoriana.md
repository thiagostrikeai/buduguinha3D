# Direção do "Chefe do Tutorial": câmera, cortes e movimento (vale para TODOS os estilos)
Pedido do Thiago (29/12/2026): "não só o gráfico, mas o jeito que a câmera se mexe, os diferentes cortes e todo o resto, é o que eu busco para as outras skills". **O gráfico de cada estilo não muda.** Muda câmera, corte, tempo e atuação.
Código: `motor/direcao.js` (motor do Buduguinha) e `vitoriano/abertura.js` + `resto.js` (motor vitoriano). Modelo no visual Cinema: `teste_direcao/` (9 s, 6 planos, os 6 movimentos). Filme inteiro: `vitoriano/` (2min12, 71 planos).

## Os números do filme aprovado
| O quê | Valor |
|---|---|
| Duração dos planos | média 1,86 s; a maioria entre 1 e 2 s; 21 de 2 a 3 s; só 5 passam de 3 s; menor 0,43 s |
| Lente | 46 a 50 no corpo; 36 a 38 no rosto; 56 a 70 na ação e de cima |
| Câmera inclinada | quase sempre um pouco (0,04 a 0,10 rad) e **o lado troca dentro do plano**; até 0,16 na corrida; -0,35 de cima |
| Snap zoom | 1 em cada 5 planos, 0,13 s, na palavra ou no susto |
| Chicote no corte | mais da metade dos cortes, 0,125 s de cada lado, trocando de direção |
| Tremor | só em impacto; some em uns 0,3 s |
| Quadro colorido (gibi) | 5 no filme de 2min12 |
| Pose | 12 por segundo; câmera nos 24 |

## A regra de ouro: cada plano é uma frase com duas partes
**Quadro A → acontece algo → quadro B.** A câmera não "passeia": ela sai de um enquadramento e chega em outro PORQUE algo aconteceu (palavra, susto, golpe, gesto). Antes de escrever o plano, responda: qual é o A, qual é o gatilho (em segundos, na palavra), qual é o B.

## Os seis movimentos
| Nome | O que se vê | Quando usar | Código (`DIR` em `motor/direcao.js`) |
|---|---|---|---|
| **Estalo** (assinatura) | aberto respirando → em 0,13 s a lente bate no rosto → continua chegando de leve | reação, ideia, piada, revelação | `DIR.estalo(T, t0, tc, t1, A, B)` |
| **Corre e abre** | câmera baixa colada em quem corre, inclinada; abre para mostrar os dois no golpe | começo do vídeo, ataque | `DIR.percurso(T, [[0, A], [tc, B, 'bate', .13]])` com A andando junto |
| **Detalhe → rosto** | começa no objeto da frase (sapato, corrente, espada) e sobe | apresentar alguém, objeto importante | `DIR.detalheRosto(T, t0, t1, A, B)` |
| **Do chão** | ombro ou mão de quem caiu na frente, o outro inteiro atrás, de baixo | virada de poder, "de baixo para cima" | `DIR.percurso` lento, 1,3 s |
| **Espiral** | de cima, girando, até a altura do olho | solidão, "300 anos", fôlego depois da ação | `DIR.espiral(u, centro)` |
| **Dolly zoom** | ele fica do mesmo tamanho e o fundo cresce | a decisão, a frase mais importante. 1 por vídeo | `CAM.vertigem` |

**Corte:** `chicote(quadro, T, t0, t1, { entra, sai })`. A câmera sai virando e o plano seguinte chega **do mesmo lado** (o `entra` de um é igual ao `sai` do anterior). Varie: direita, esquerda, cima. Corte seco na piada e no silêncio. Whoosh em todo chicote.
**Nunca dois planos seguidos com o mesmo tamanho e o mesmo ângulo.** Alterne: aberto, detalhe, rosto, de baixo, de cima, de lado.

## Movimento dos personagens
- **Pose em dois:** `const q = emDois(T, fps)`. Pose e pano usam `q`; câmera e a **posição** de quem ela acompanha usam `T`. Em vídeo de 30 quadros dá 15 poses por segundo.
- **Toda ação tem 4 tempos:** antecipação longa (4 a 6 poses, corpo inteiro para o lado contrário) → golpe em 1 pose (`'bate'`, 0,09 s) → **batida seca** → sobra com mola.
- **Batida seca:** `const n = vira(q, tc, 0.30)`. No contato o tempo dos dois cai para 6% por 0,3 a 0,45 s e depois segue. A câmera continua viva. É aqui que entram tremor, estrela e quadro colorido.
- **Curvas:** gesto e reação `mola` · golpe e susto `bate` · cair `entra` · passeio `suave`. Nada linear, só voo.
- **Reação atrasada:** quem reage muda 0,15 a 0,20 s depois. Primeiro olho, depois cabeça, depois corpo.
- **Corpo todo:** ombro para um lado, quadril para o outro, cabeça de volta para o alvo. Pose reta de frente é pose morta.
- **Parado também é atuação:** poucas poses, bem escolhidas, seguras. Troque a pose na palavra, não o tempo todo.
- **Elenco de fundo faz uma coisa só cada um** (um come pipoca, uma cruza o braço, um repara).

## Condução das cenas
1. **Quadro 1 já na ação**, com alguém correndo. Título e explicação vêm depois.
2. **Uma informação por plano.** A frase cita um objeto? O plano mostra o objeto.
3. **Respiro antes da pancada:** depois de 3 a 5 planos rápidos, um plano lento de 2,5 a 3,5 s (espiral, relógio, silêncio).
4. **Escada na repetição:** "de novo, de novo, de novo" = três golpes, três ângulos, cada um mais curto e mais absurdo.
5. **Memória muda de cor:** lembrança em preto e branco, com cortes de 0,43 s.
6. **A luz conta a história:** salão roxo → ouro na vitória → vermelho no alerta. Cada poder com a sua cor única.
7. **Momento de paz:** um plano quase sem movimento, claro, sem fala, logo antes do problema novo.
8. **Final que pede resposta:** escolha A, B ou C, com cada opção já mostrada em ação por 3 a 4 s.
9. **Quadro colorido** só no contato principal: 0,3 a 0,45 s, no máximo 1 a cada 25 s.

## Como aplicar em cada estilo
| Estilo | O que entra |
|---|---|
| 1. Cinema | tudo. `cine.rapido` com borrão só nos estalos e chicotes (`janelas([...])`). Câmera fora dos carros: na rua, x entre -6,5 e 6,5 |
| 2. Spider-Man | tudo na ação. Na conversa: detalhe → rosto e estalo pequeno, sem chicote |
| 3. Sério | cortes na batida e câmera lenta mandam. Use só do chão, espiral, dolly zoom e batida seca |
| 4. Trancaforte | tudo |
| 5. Blocos | tudo, um nível mais aberto (corpo inteiro). Estalo termina no peito, não no rosto |
| 6. Vitoriano | é o de origem |

**Continua valendo a regra do Thiago:** todo plano começa aberto. O estalo respeita isso: A é aberto, B é o fechado. Close não passa do fim do estalo.
**Vídeo de "poucos cortes, câmera voando":** se ele pedir plano-sequência, isso ganha; use só os tempos dos personagens daqui.

## Erros que já aconteceram
- Câmera de lado no 9:16 corta um dos dois: vá para 3/4 (um pouco atrás de quem defende).
- Câmera atravessando carro, parede ou coluna no fim do percurso: confira um quadro depois de cada gatilho.
- Posição do corredor em `q` com câmera em `T`: ele treme.
- Chicote com direções opostas no corte: parece erro. Mesmo lado sempre.
- Espada ou mão saindo no topo do quadro: suba o alvo, não afaste só a lente.
- Borrão com pose em dois: use sempre `emDois` de `motor/direcao.js` (já corrigido); `Math.floor` à mão deixa o boneco dobrado nos quadros borrados.
- Física de pano e cabelo precisa de quadros em sequência: comece a gravar 60 quadros antes.

## Conferir
Folha com 3 quadros por plano: 0,1 s antes do gatilho, 0,1 s depois e o último. Dá para entender a cena sem som? O A e o B são bem diferentes?
