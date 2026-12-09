# De onde vêm os assets e o que é real ou recriado

Tudo em `assets/` saiu do `PACOTE_BUDUGUINHA` (06-12-2026) pelo `scripts/converte_pacote.py`. Para reconverter (place nova, personagem novo):
```
python scripts/converte_pacote.py "<pasta PACOTE_BUDUGUINHA>" assets
```
Para pôr uma place nova, acrescente ela em `LUGARES`/`OBJ` no topo do script (caminho no Explorer → nome do cenário). O leitor de `.rbxl` (`scripts/rbxl.py`) lê o arquivo binário do Studio direto, sem abrir o Roblox.

| Asset | Origem | Real ou recriado |
|---|---|---|
| Corpo R15 dos bonecos (14 peças) | `blender/malhas.json` (malhas extraídas do Studio) | **Real**, com as juntas (RigAttachments) de cada personagem das places |
| Heróis gerados (galáxia, fogo, água, raio, terra) | `blender/Heroi*.json` | Malha **real**; a textura original não veio no pacote, então a pele de cada elemento é desenhada pelo motor |
| Luvas (galáxia, velha, fogo, água, raio, terra), cabelos gerados (Saiyan, água, fogo), pedra, vestido e coroa da princesa | `blender/luvas4.json`, `pedra.json`, `nb/princesa.json` | Malha **real**, encaixada na caixa da peça original de cada personagem |
| Cabeça R15 | — | Recriada (cilindro de bordas redondas, como a cabeça clássica) |
| Cabelos da loja (MessyHair, LongStraightHair, SidePonytail, Pal Hair...) | só o número da malha nas places | **Recriados** pelo motor (espetado, longo, rabo, gorro, franja, chapéu, barba), na cor provável |
| Roupas (camisa/calça) | só o número do Roblox nas places | **Cor** por roupa + estampa BUDUGA na camisa do Buduguinha. `scripts/baixa_roupas.py` (no PC, com internet) tenta baixar as imagens reais; o motor usa sozinho se existirem (experimental) |
| 16 cenários (cidade das luvas, outra cidade, praça do castelo, salão, quarto, praça do monstro, praça e lago da neblina, casa da vó, casa da mãe, sala do trono, obby do ovo...) | places `.rbxl` | **Real**: cada peça com tamanho, posição, cor, material, placa de texto e luz |
| 105 objetos (balões, carro, fogueira, bandeiras, sofá, nuvens, escada, pódio, cartazes...) | `Workspace.Objetos` e props das places | **Real** (só peças; malhas de IA como Dragão e Baleia não vieram) |
| 38 personagens | `Workspace.Atores` e `ServerStorage.Catalogo` das places | **Real**: tamanho, escala, juntas, cor de pele, coroa, capa, armadura, enfeites |
| Rostos (427 desenhos ALTIWYRE) + RostoVivo | `faces/` + `FacesPack.luau` | **Real**, mesmo código de olhar/piscar/falar |
| 90 efeitos sonoros | `sons/` | **Real** (convertidos para mp3) |
| Luz (dia, ouro, noite, fogo, roxo...) | tabela `LUZ` do PortalCena | Mesmos números, adaptados ao three.js |

## O que não dá para trazer (e o que fazer)
- Malhas e texturas que ficam só no site do Roblox (cabelos da loja, roupas, dragão, baleia, cabeça): não vêm dentro do `.rbxl`. Peças assim são puladas no cenário (o console mostra quantas) ou recriadas no boneco.
- Para trazer uma malha nova do Studio: use o mesmo método do `blender/extrai.py` (EditableMesh pelo MCP do Studio) e salve no formato de `malhas/extras.json` (`v`, `f`, `uv`) — o converter aceita.
- Terreno (Terrain) não vem: use `C.chao()`.

## Cabelos reais (exportados do Roblox Studio)
`assets/malhas/cabelos.json` tem 7 cabelos reais, guardados pelo número da malha: MessyHair 319337852 (Buduguinha, Enzo, Vovo, Estátua), Pal Hair 83293901 (Zeca), LavanderHair 81642452 (Vo, Rosa), BrownCharmerHair 74878559 (Prefeito), LongStraightHair 319354652 (Menina, Nina, povo), SidePonytail 319344974 (Mae), LongRedHair 2907183829 (Lia).
Todo boneco que usa um desses números ganha o cabelo real; os outros continuam com o cabelo desenhado pelo motor. A cor vem de `COR_CABELO` (ou `corCabelo`), porque as texturas do Studio saem todas com o mesmo nome.
Os `.obj` originais ficam em `fontes/cabelos_obj/`. Para acrescentar um cabelo novo: exporte o `Handle` do acessório em `.obj` (Export Selection), ponha em `fontes/cabelos_obj/`, acrescente em `pairs` do `fit.py` (nome do arquivo → personagem) e rode `python fit.py` e depois `python build.py`. O `fit.py` desfaz a inclinação da cabeça e o giro do boneco na place, comparando a caixa do `.obj` com a do acessório. Confira numa folha se o cabelo não ficou virado (frente para trás); se ficou, ponha o nome do `.obj` em `VIRA` no `build.py`.
