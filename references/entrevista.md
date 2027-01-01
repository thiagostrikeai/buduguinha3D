# Entrevista: o começo de todo vídeo novo

Pedido do Thiago (27/12/2026): quando a skill for ativada, guie o processo por perguntas. Modelo de como deu certo: `pedaco_maior/` ("O Pedaço Maior").

## Regras da entrevista
- **Use os botões** (AskUserQuestion), até 4 perguntas por rodada, opções curtas. Sem essa ferramenta, pergunte em texto, numerado, para ele responder "1a 2c".
- **Não pergunte o que ele já disse** na mensagem ou nesta conversa. Pule a pergunta, ou a rodada inteira.
- Ponha a opção que você recomenda em primeiro, com "(Recomendado)".
- "Você decide", "tanto faz" ou sem resposta = use o **padrão** da tabela, diga em uma linha qual usou e siga.
- Pedido pequeno (corrigir um plano, trocar um som, continuar um projeto) **não passa pela entrevista**.
- Uma rodada por vez, na hora em que a resposta serve. Não junte todas no começo.
- Ele pode mandar referência ou áudio no meio do trabalho: encaixe e siga, sem recomeçar.

## Rodada 0: o estilo (assim que a skill abre, antes da história)
Leia `references/estilos.md`. Mande a imagem `references/estilos.jpg` e a lista dos 6 estilos com a descrição curta. Depois pergunte com botões, as duas juntas:
| Pergunta | Opções | Padrão |
|---|---|---|
| Qual estilo você quer? | Cinema · Vitoriano · Buduguinha e Spider-Man · Sério, Trancaforte ou Blocos | Cinema |
| Nas lutas, quer misturar o Buduguinha e Spider-Man em alguns momentos, como assinatura? | Só no golpe principal · Nos golpes e na chegada do poder · A luta inteira · Não misturar | só no golpe principal |

Se a mensagem dele já diz o estilo, pule a primeira e faça só a da mistura.

## Rodada 1: a história
| Pergunta | Opções | Padrão |
|---|---|---|
| Você já tem a história? | Tenho na cabeça, vou contar · Baseada em um anime · Baseada em um vídeo ou texto que vou mandar · Quero ideias | 5 ideias |
| Qual o tom? (pode marcar mais de um) | Emocionante · Comédia · Ação e luta · Suspense | emocionante com piadas |
| Como começa? | Já no meio da ação · Regra do mundo com piadas · Mistério ou pergunta · Você escolhe | já no meio da ação |
| Tem imagem de referência? | Vou mandar agora · Mando depois · Não tenho | segue sem |

Depois da resposta:
- **Tenho na cabeça:** peça para contar do jeito dele, em texto solto. Você organiza.
- **Anime:** pergunte qual personagem ou arco e o que mais tocou ele. Pegue a **essência** (a ferida e a relação entre as pessoas), nunca as falas, os nomes ou a cena igual. Personagem secundário costuma render mais. Pesquise se não conhecer bem.
- **Vídeo de referência:** dá o formato (ritmo, câmera, cor), não a história.
- **Imagem de referência:** diga em uma linha o que vai aproveitar (cor, tipo de cabelo, poder) e o que fica com visual próprio. O personagem final não pode ser reconhecido como o do anime.
- **Quero ideias:** 5 regras "Nesse mundo...", cada uma com herói, vilão, joinha e loop, e qual você escolheria.

## Rodada 2: o formato (só o que ainda faltar)
| Pergunta | Opções | Padrão |
|---|---|---|
| Duração | Até 1 min · 1 a 2 min · 2 a 3 min · Mais longo | 2 a 3 min |
| Tela | Vertical (Shorts, Reels, TikTok) · Horizontal (YouTube) | vertical |
| Quem entra além do Buduguinha? (pode marcar mais de um) | Budugão · Joana, Arthur e Ryan · Lara · Um personagem novo | o que a história pedir |
| Como termina? | Volta para o começo (loop) · Emocionante e fechado · Virada surpresa · Gancho para parte 2 | loop, se não estragar o final |

Pergunte também, **só se fizer diferença nesta história**:
- **É continuação** de algum vídeo? Se for, leia o projeto antes de escrever.
- **Clima e lugar:** noite de chuva, fim de tarde, sol dourado, outro. Padrão: o que combina com a cena mais forte.
- **O que o joinha faz na história?** Proponha você, não deixe em branco.
- **Tema pesado** (perda, briga de família): até onde ir. Padrão: mostra a dor sem violência, sangue ou agressão.

**Entrega:** ficha do `estilo_nesse_mundo.md` + roteiro + duração estimada. **Espere o OK.**

## Rodada 3: voz e desenhos (roteiro aprovado)
| Pergunta | Opções | Padrão |
|---|---|---|
| Como quer o texto da voz? | Inteiro, sem espaços (ElevenLabs) · Dividido, sem espaços (Fish Studio) · Os dois | inteiro |
| Quer character sheet? | Sim, de todos · Só dos personagens novos · Não precisa | só dos novos |
| E a storyboard? | Em imagem agora, e com o áudio depois · Só em imagem agora · Só depois, com o áudio · Pular | em imagem agora e com o áudio depois |

**Texto da voz: rode o script, não faça à mão.**
```
python scripts/texto_voz.py roteiro.txt inteiro     # ElevenLabs: uma linha só
python scripts/texto_voz.py roteiro.txt dividido    # Fish Studio: blocos de até 500
```
Ele tira o espaço depois da pontuação e as quebras de linha, e troca Ryan por "Riān". Entregue em bloco de código, para copiar com um toque, e diga o número de caracteres. No dividido, um bloco de código para cada parte.

Mande o texto da voz **primeiro**: ele gera o áudio enquanto você faz as fichas.

## Rodada 4: câmera (junto da storyboard, ou antes dela)
A base já está decidida: a direção de `direcao_vitoriana.md`. Aqui ele escolhe só os momentos especiais.
**Analise o roteiro antes de perguntar.** Escolha de 5 a 8 momentos e já sugira o movimento de cada um. Leia o cardápio em `references/cardapio_camera.md`. Mostre assim:

| Momento | Movimento | Por quê |
|---|---|---|
| "Do tamanho de um prédio" | Dolly para trás, câmera baixa | o herói fica minúsculo perto do fogo |
| "Ele me joga" | Bullet time no soco | é o golpe mais forte do vídeo |
| "E trava" | Dolly zoom (vertigem) | o mundo dele para |
| "Eu abracei o meu irmão" | Órbita lenta | é o coração da história |

Depois pergunte:
1. **Quais dessas você quer?** (pode marcar mais de uma; se passar de 4, divida em duas perguntas)
2. **Quer algum movimento em especial?** Drone · Bullet time · Dolly zoom · Plano-sequência sem cortes
3. **Em qual cena?** Só se ele escolher um movimento que ainda não tem lugar.
4. **Ritmo dos cortes:** Rápido, 1 a 1,5 s · Poucos cortes, câmera voando · Misto (rápido na luta, longo na emoção). Padrão: misto.

Avise se o pedido for atrapalhar: dois bullet times no mesmo vídeo, câmera girando na cena triste.

## Depois da entrevista: a ordem do trabalho
1. **Texto da voz** (na hora) e character sheets. Ao criar personagem ou mudar cabelo, faça o teste de cabelo.
2. **Storyboard em imagem**, com tempo estimado: `python scripts/storyboard.py <pasta> --estima`. Espere o OK.
3. **Chegou o áudio:** `alinha.py`, depois `boca.py`. Se a voz pulou ou trocou palavra, avise.
4. **Storyboard com o áudio** (quadros parados no tempo da voz): `python scripts/storyboard.py <pasta> --audio`. Serve para julgar ritmo e enquadramento antes da gravação demorada. Espere o OK.
5. **Abertura animada** (primeiro bloco, 15 a 30 s). Espere o OK.
6. **Resto do vídeo**, em partes, e o vídeo final.
7. **No fim, pergunte:** Quer título e descrição? · Capa? · Versão mais leve para o WhatsApp? · Faço a parte 2?
8. Suba tudo para o GitHub no branch do vídeo.

Diga sempre em que etapa está e qual é a próxima, em uma linha.
