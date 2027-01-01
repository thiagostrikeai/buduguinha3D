# Câmera de cinema (motor/camera.js)

**Primeiro leia `direcao_vitoriana.md`**: é a direção padrão (A → gatilho → B, estalo, chicote, batida seca). Este arquivo é o catálogo dos movimentos.

Movimentos prontos: `C.CAM.<nome>`. Cada um devolve o quadro do plano (`return CAM.dolly(...)`), com o plano em `{ livre: true }`. Exemplo de todos: `teste_camera/cena.js`.

## Antes de escrever o plano, responda 5 coisas
1. **Quadro inicial:** o que se vê no primeiro instante.
2. **Caminho:** um movimento principal. Nunca dois no mesmo plano na primeira tentativa.
3. **Quadro final:** o que aparece quando termina. Sem destino, não mova a câmera.
4. **O que fica parado:** boneco, horizonte ou câmera.
5. **Ritmo:** `corte` (padrão), `chega`, `calmo` ou `acelera`.

Movimento do boneco e da câmera são decididos separados: se o boneco faz muita coisa, a câmera faz pouco.

## Qual usar
| Momento da história | Movimento |
|---|---|
| Ele percebe algo, tensão | `dolly` para dentro |
| Mostrar onde ele está, solidão, piada do tamanho | `dolly` para fora |
| Apresentar herói ou vilão | `pan` de baixo para cima (tilt) |
| Corrida | `lateral`, `segue` (por trás) ou `lidera` (de frente, mostra o rosto) |
| Poder ligando, pose | `orbita` 60 a 180° |
| Lugar novo, depois da batalha | `grua` ou `drone` |
| Um fala, o outro reage | `foco` (câmera parada) |
| Surpresa do lado, troca de cena | `chicote` |
| Auge do golpe | `congela` + `orbita` (bullet time), 1 vez por vídeo |
| Descoberta terrível | `vertigem` (dolly zoom), 1 vez por vídeo |
| Piada seca | `parada` (tripé), até 1,5 s |

`zoom` muda só a lente e achata a cena: use em snap zoom de reação. Para aproximar de verdade, `dolly`.

## Ritmo
- `corte`: entra e sai andando. É o padrão, porque plano que arranca e freia parece jogo.
- `chega` = cubic-bezier(0.22, 1, 0.36, 1): sai rápido e pousa macio. Revelação, tilt, chicote.
- `calmo`: só quando o plano começa e termina parado de propósito.
- `acelera`: termina voando, antes de um corte de impacto.

## Liga no projeto.json
`"cine": { "sub": 6, "obturador": 0.5, "mao": 0.35, "impacto": 3.2 }`
- `sub`: desenhos somados por quadro (desfoque de movimento). 1 no rascunho, 5 a 8 no final. O tempo de gravação cresce na mesma proporção.
- `rapido`: `[[de, até, amostras], ...]` troca o `sub` só nesses trechos (golpe, voo).
- `mao`: câmera de operador, em graus. `parada` e `foco` desligam sozinhos.
- `impacto`: força do `C.tremor`, agora em rotação.
Sem o bloco `cine`, vídeo antigo sai igual ao que era.

## Tempo
- `paradaImpacto(T, tc)`: segura 3 quadros no contato e alcança o tempo de novo. Use no boneco, não na câmera. Golpe principal: `tempoGolpe` (10 quadros), em `references/luta.md`.
- `congela(T, t0, dur)`: para o boneco enquanto a câmera segue com o T normal.

## Conferir
Grave 5 s do trecho com `--escala 0.5` e `sub` 1. Julgue só a câmera: movimento certo, chegou no destino, nada passou na frente. Mude uma coisa por vez.
