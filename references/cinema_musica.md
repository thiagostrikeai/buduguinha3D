# Música, foco e luz: estudo de um short de 61,5 s (27/12/2026)

Medido no segundo vídeo de referência do Thiago. Use a técnica, nunca a história, os personagens ou o cenário.

## 1. Corte na batida
- Andamento 84 bpm (1 batida = 0,7145 s). 25 dos 27 cortes caem a menos de 50 ms de uma batida ou meia batida (por acaso seriam uns 28%).
- Plano se mede em batidas: 5-3-4 na abertura, 5-3-4-3 quando o poder aparece, 5-3 no fim do conserto. Fala curta: 2 a 2,5. Reação: 1,5.
- Média de 2,2 s por plano. Mais lento que o nosso padrão de 1 a 1,5 s.
- **Ordem de trabalho: escolha o andamento e a grade antes de marcar os planos.** Com voz gravada, ponha a fala dentro da grade e deixe a sobra em silêncio.

## 2. Volume conta a história
| Trecho | Volume | Cena |
|---|---|---|
| 0 a 15 s | cerca de -17 dB | conversa, tensão |
| 15 a 20 s | cai até -34 dB, quase só grave | respiro antes do poder |
| 20 s | salta para -15 dB no corte | a mão aparece (1/3 do vídeo) |
| 38 a 39 s | -24 dB | "Ok." |
| 40 s | salta para -14 dB no corte | conserta (2/3 do vídeo) |
| 48 a 61 s | -20 a -33 dB | piada e calma |
Regra: antes de cada pancada, 2 a 5 s de vazio. O tamanho da queda faz o tamanho da pancada.

## 3. Foco
- Desfoque sempre ligado: fundo mole nos closes, tudo nítido nos planos de exército.
- Troca **no corte**: ele borrado na frente e o outro nítido; no plano seguinte, a mão dele nítida e o fundo borrado.
- Troca **dentro do plano**: 1 vez, no objeto que dispara o poder. A profundidade fecha até só o objeto ficar nítido.
- No motor: `C.CAM.foco(T, tc, pos, alvo, ptoA, ptoB, { dur })` ou devolva `foco: distância` no plano. Guarde para 2 ou 3 momentos.
- Ombro ou costas borrados na borda do quadro dão profundidade no 9:16.

### Troca de foco com dois personagens (pedido do Thiago, 27/12/2026)
Câmera no **tripé**. Um personagem grande na frente, à **esquerda**; o outro em segundo plano, à **direita**. O foco começa em um, o outro fica borrado, e depois **inverte** sem a câmera mexer.
- Receita no 9:16 que funcionou: câmera em `V(0, 5.5, 11.2)`, lente 36; o da frente em x -0,6 e z 3,2 (ângulo 162); o de trás em x 1,5 e z -4,2. Câmera um pouco acima do ombro do da frente.
- `return { ...CAM.foco(T, tc, pos, alvo, ptoTras, ptoFrente, { dur: 0.45, fov: 36 }), desfoco: 3 }`. `desfoco` devolvido pelo plano vale só para ele.
- Serve também com objeto: mosquito no canudo nítido, rosto borrado; depois o rosto fica nítido.
- Use 2 a 4 vezes por vídeo, nos momentos de olhar. Nas cenas de ação e nos planos abertos, `desfoco` de 0,3 a 0,7.
- Modelo: `careca_mosquito/cena.js` (`troca1`, `troca2`, `troca3`).

## 4. Luz e cor
- Base fria e lavada: sem preto forte nem branco estourado. Só o herói tem cor viva.
- Preto profundo e dourado só entram com o poder. A luz quente volta no fim como recompensa.
- Uma cor de surpresa por vez (na referência, rosa e depois vermelho).

## 5. Quadro
- Tudo no eixo central. O efeito é uma linha vertical, que ocupa o 9:16 inteiro.
- Escada de tamanho: objeto na mão, pessoa, montanha, Lua, planeta. Depois volta na ordem contrária.
- Cada plano tem um movimento lento só (chegar, afastar ou subir). O impacto vem do corte e da música, não de câmera tremendo.
