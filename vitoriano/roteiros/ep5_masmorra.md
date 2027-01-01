# Osvaldo Esqueleto: Ep. 5, A Masmorra

Roteiro aprovado. Short vertical de 2min58.

## Para o chat que for continuar

- Continuação do ep. 4 ("Eu tentei falar ARISE e deu errado"). O público votou na masmorra.
- Conversa onde o ep. 4 foi feito: "Personagens vitorianos em 3D" (https://claude.ai/chat/a3619b4e-3416-3af4-ab55-6006b88bc613).
- Estilo visual: Vitoriano, estilo 6 da skill `buduguinha-3d-threejs`. Código na pasta `vitoriano/` desta mesma branch (`estilo-vitoriano`).
- O código do ep. 4 (`vitoriano/parte4`) ficou no ambiente da conversa acima e só iria para o GitHub depois da postagem. Conferir se já subiu.
- Vozes: só Osvaldo (Jonas, ElevenLabs) e Sistema (a mesma voz do ep. 4). A mascarada e o Necromancer não falam.
- Texto das vozes: perguntar se é um bloco só (ElevenLabs) ou blocos de até 500 caracteres (Fish Studio). Sem espaço depois da pontuação e sem enters.
- Nas revisões, gerar só a versão leve. A final em alta qualidade só depois do OK do Thiago.
- "Bigode" é o apelido do Quebra-Magos (cavaleiro de bigode ruivo). "Estojo" é o slot de poder.
- Lição do episódio: não subestimar o inimigo.

## Decisões fechadas (Thiago, 30/12/2026)

1. Controle do Tempo: o Sistema diz só "Um uso por dia.". Ocupa o estojo novo.
2. Sala bônus: o Sistema fala só as vantagens. A suspeita fica na imagem: corpos classe S (emblema dourado) perto do portão.
3. Vozes no ElevenLabs: Osvaldo = Jonas, Sistema = Mayla.
4. O dragão custa 5.000 e o Osvaldo passa a ter 5.001. Ele não levanta o dragão neste episódio.
5. Foguinho = Brasinha.

## Estado (31/12/2026)

- **Versão 2** em 720x1280, 2min58, com as correções do Thiago e as vozes novas (Jonas2 e Mayla2). Final em 1080x1920 só depois do OK: `./gravar5.sh 1` dentro de `vitoriano/`.
- Cenas em `parte5.js`, biomas da abertura em `biomas.js`, cenários em `masmorra.js`, criaturas em `fantasmas.js`.
- Voz: `parte5/alinha.py` corta as gravações novas por fala; `parte5/costura.py` monta. Pausas em `parte5/pausas.py`.
- Som: dentro de `parte5/`, `python3 musica.py` e `python3 som.py`.
- Saíram para caber em 3 minutos: "C de craque!" e "Eu sou trinta. Acabo com isso rapidinho." O resto que saiu foi pedido dele.

## Falas da versão 2

- **Osvaldo:** "Vocês escolheram a masmorra! Vou ganhar um estojo e levantar o dragão!"
- **Sistema:** "Toda escolha tem consequência. Você perdeu uma aliada."
- **Osvaldo:** "Quê? Que aliada?"
- **Sistema:** "Ela ia te chamar para uma guilda. Você, ela e uma arqueira."
- **Osvaldo:** "Nem toda escolha dá resultado bom..."
- **Sistema:** "Masmorra classe A. Herói classe C."
- **Osvaldo:** "Entrei, galera!"
- **Osvaldo:** "Isso vai ser mole!"
- **Osvaldo:** "Aquele foi só pra esquentar os ossos. Agora é pra valer!"
- **Sistema:** "Perigo. Sala do boss. Necromancer, nível cinquenta."
- **Osvaldo:** "Oh-oh..."
- **Osvaldo:** "Eu não vejo nada!"
- **Osvaldo:** "Bigode... levante!"
- **Sistema:** "Erro. Vida insuficiente."
- **Osvaldo:** "Eles são fracos! Eu só precisava enxergar. Já sei!"
- **Osvaldo:** "Brasinha, levante!"
- **Osvaldo:** "Ele vai me ajudar a manter essa sala iluminada!"
- **Osvaldo:** "Já foi um!"
- **Osvaldo:** "Dois!"
- **Osvaldo:** "Três!"
- **Osvaldo:** "Brasinha, fogo!"
- **Osvaldo:** "Quanto era mesmo?"
- **Osvaldo:** "Agora é só eu e você."
- **Osvaldo:** "Ah, é... também tem o Brasinha!"
- **Osvaldo:** "Brasinha, corre!"
- **Osvaldo:** "Nãããão!"
- **Osvaldo:** "Fica aqui. Isso não vai ficar assim!"
- **Sistema:** "Atributo de velocidade melhorado. Movimento novo desbloqueado: Dash."
- **Osvaldo:** "Nem com esse aumento de velocidade eu tô conseguindo acertar... Já sei! Tive uma ideia!"
- **Osvaldo:** "Vocês acham que eu errei?"
- **Osvaldo:** "Olha de novo."
- **Osvaldo:** "Eu vi o padrão do teletransporte dele. São três pontos, e ele volta pro primeiro. Então eu joguei a espada antes!"
- **Osvaldo:** "Então não sou só eu que recupero a vida!"
- **Osvaldo:** "Baú de prata! Esse costuma ter coisa boa!"
- **Sistema:** "Novo estojo. Vida: cinco mil e um."
- **Osvaldo:** "Agora dá pra levantar o dragão! Só que aí eu fico com um de vida..."
- **Sistema:** "Poder adquirido: Controle do Tempo. Um uso por dia."
- **Sistema:** "Sala bônus à sua frente. Baú de ouro, oitenta por cento. Baú de diamante, sessenta. XP extra. Rank S, sessenta."
- **Osvaldo:** "Todos esses corpos... O que aconteceu aqui? Esse aqui é classe S! Pela posição, eles pareciam estar fugindo..."
- **Osvaldo:** "A: eu abro a sala e tento o rank S? Ou B: eu volto o tempo e tento salvar ela?"
- **Osvaldo:** "Não esquece de seguir e comentar a sua decisão! Vejo vocês na próxima aventura!"
