# Vida: corpo, roupa, rosto e cenário

Liga tudo com `"vida": true` no `projeto.json`. Sem isso, o vídeo sai igual ao que era. Modelo pronto: `teste_vida/`.

## Automático (não precisa mudar a cena)
- **Cabelo** entorta e balança; **manga** solta, **capa** e **ponta do cachecol** chegam atrasadas. Antes de cada quadro o motor refaz o último meio segundo (`motor.js`), então vale para qualquer movimento. O `fn` do plano precisa aceitar T um pouco antes do início do plano.
- **Tecido:** camisa em malha e calça em jeans, com costura dupla e dobras (`tecidoRico` em `r6hd.js`).
- **Rosto desenhado:** passa de uma expressão para a outra em 0,2 s, pisca em tempos variados, o olho pula de um ponto a outro e a sobrancelha sobe com a voz. Os desenhos são os mesmos de sempre.
- **Grama** (Trancaforte) abre em volta do pé e recebe rajadas de vento.

## Boca com o áudio
1. `python scripts/boca.py <pasta>` lê `narracao.wav` + `tempos.json` e grava `boca.json`.
2. No plano em que o personagem fala, use `fala: true` nas opções do ator. Só em quem está falando.
- Volume = quanto abre. Letras = formato: A abre, O e U arredondam, E e I esticam, M B P fecham, F V mostram o dente.
- Sem `boca.json`, a boca mexe de forma genérica.
- Rosto de meme é imagem: não forma vogal, só estica um pouco com a voz. Em fala importante, use rosto desenhado.
- Narração em terceira pessoa não mexe a boca de ninguém.

## Corpo: `motor_hd/anima.js`
`import { anima } from '/vizinhos/motor_hd/anima.js'`

| Função | Para quê |
|---|---|
| `corrida(T, t0, dur, dist)` | agacha, arranca, corre, derrapa e assenta. Devolve `pos`, `y`, `estica`, `extra` |
| `pulo(T, t0, dur, alt)` | agacha, estica no ar, amassa na queda |
| `golpe(T, tc)` | levanta, segura, desce em 2 a 3 quadros e passa do ponto. `tc` = contato |
| `poses(T, [[t, pose, modo, dur]])` | sequência de gestos; `mola` passa do ponto e volta |
| `sobreposta(fn, T)` | quadril puxa, tronco vai, braço e cabeça chegam depois. Use em volta de tudo |
| `mola(t, f, z)` | número de 0 a 1 que passa do ponto e assenta |

- `estica` vai nas opções do ator: `{ y, estica }`.
- Golpe com parada: `const Tb = C.paradaImpacto(T, tc)` só no boneco. Dentro de `sobreposta`, chame `golpe(q + 0.05, tc)`, para o braço já ter chegado quando o tempo para.

## Bichos: `motor_hd/vida.js`
`const VD = criaVida(C, { altura })` e, em cada plano, `VD.quadro(T, [x, z])`: borboletas em volta do ponto e pássaros ao longe.

## Velocidade
No rascunho (`--escala 0.5`), use `"sombraMapa": 1536` e `"pcss": { "luz": 750, "max": 11, "busca": 13 }`: grava quase no dobro da velocidade. No final em Full HD, volte para 3072, 1500, 22 e 26.

## Rosto limpo na ação
- Com `vida: true` o cabelo não projeta sombra (no rosto virava manchas escuras quando a cabeça inclinava).
- Corpo inclinado no golpe: use luz baixa e de frente, `C.tres({ principal: [16, 14] })`, senão o rosto escurece.
- Poeira do pouso perto do chão (altura 0.45), para não passar na frente do rosto.
