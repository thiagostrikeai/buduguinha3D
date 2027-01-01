# Cardápio de câmera

Para sugerir e marcar movimentos na Rodada 4 da entrevista. O código de cada um está em `camera.md` e `luta.md`.
Todo plano começa aberto. Um movimento principal por plano.

| Nome para ele | O que se vê | Bom para | Limite | Como fazer |
|---|---|---|---|---|
| **Dolly para dentro** | a câmera chega perto devagar | ele percebe algo, tensão, fala importante | 1 em cada 3 planos | `CAM.dolly` |
| **Dolly para fora** | a câmera se afasta e mostra tudo | solidão, tamanho, estrago | livre | `CAM.dolly` |
| **Dolly zoom (vertigem)** | o rosto fica parado e o fundo estica | choque, descoberta terrível | 1 por vídeo | `CAM.vertigem` |
| **Bullet time** | tudo congela e a câmera gira em volta | auge do golpe, quase encostar | 1 por vídeo | `C.congela` + `CAM.orbita` |
| **Drone** | voo por cima e entre os prédios | abertura, lugar novo, chegada do monstro | 1 a 2 | `CAM.drone` |
| **Passar por dentro** | a câmera atravessa um buraco, janela ou chama | trocar de cena sem corte, loop | 1 a 3 | `CAM.drone` com o objeto no caminho |
| **Plano-sequência** | uma tomada só, objetos escondem a emenda | mundo cheio de coisa acontecendo | trecho de 10 a 20 s | planos encadeados, objeto cobrindo a lente |
| **Órbita** | gira em volta do personagem | poder ligando, abraço, pose | livre | `CAM.orbita` |
| **Snap zoom (estalo)** | aberto, e na palavra a lente bate no rosto | piada, susto, impacto, ideia | 1 em cada 5 planos | `DIR.estalo` |
| **Corre e abre** | colada em quem corre, inclinada, e abre no golpe | começo do vídeo, ataque | 1 a 3 | `DIR.percurso` |
| **Espiral** | de cima, girando, até o olho | solidão, passagem do tempo | 1 a 2 | `DIR.espiral` |
| **Detalhe → rosto** | do objeto da frase até o rosto | apresentar alguém ou algo | livre | `DIR.detalheRosto` |
| **Chicote no corte** | sai virando e o plano seguinte chega do mesmo lado | ligar dois planos | metade dos cortes | `chicote(...)` em `direcao.js` |
| **Chicote dentro do plano** | vira rápido e borra | surpresa do lado | 2 a 3 | `CAM.chicote` |
| **Tilt de revelação** | sobe do tênis ao rosto | apresentar herói ou vilão | 1 por personagem | `CAM.pan` |
| **Grua** | sobe ou desce de verdade | depois da batalha, final | 1 a 2 | `CAM.grua` |
| **Correr junto** | de lado, por trás ou de frente para ele | corrida, voo, perseguição | livre | `CAM.lateral`, `segue`, `lidera` |
| **Rente ao chão** | lente no asfalto, objeto grande na frente | a coisinha boba da história | nas 2 vezes em que ela aparece | `CAM.dolly` com y de 0,7 a 1,5 |
| **Troca de foco** | embaça um, revela o outro | dois personagens, segredo | 1 a 2 | `CAM.foco` |
| **Primeira pessoa** | você vê pelos olhos dele | medo, golpe vindo na câmera | 1 trecho | câmera na altura dos olhos, mãos no quadro |
| **Edit na batida** | corta e pulsa junto com a música, com quadro de impacto em preto e branco | mostrar o herói depois da coisa absurda | 1 por vídeo, 4 a 8 s | `ED.plano` em `camera_edit.md` |
| **Tripé parado** | nada se mexe | piada seca, silêncio, última fala | até 3 s | `CAM.parada` |

## Como escolher
- **Emoção pede câmera lenta ou parada.** Guarde giro e drone para ação e chegada.
- **Golpe mais forte = efeito mais forte.** Só um, no auge.
- **A coisinha boba** tem o mesmo enquadramento quando entra e quando volta.
- Depois de 3 ou 4 cortes rápidos, um plano mais longo para respirar.
- Se o movimento não ajuda a contar a frase, use dolly simples.
