---
name: buduguinha-3d-threejs
description: Cria os vídeos verticais de história do Buduguinha em 3D estilo Roblox com three.js (sem abrir o Roblox Studio), usando os assets reais do PACOTE_BUDUGUINHA - personagens, cidades, objetos, luvas, rostos ALTIWYRE e sons. Roteiro, voz, planos com corte a cada 1-1,5 s, câmera calma, rostos vivos, efeitos, legenda e MP4 final. Use quando o Thiago pedir vídeo do Buduguinha em three.js/3D/navegador, ou sem Roblox Studio.
---

# Buduguinha 3D (three.js com os assets do Roblox)

O mesmo jeito de fazer do `inthistown-thiago` (Portal, Luvas, Luvas 2), mas o palco é um motor three.js que roda no Chrome. Os cenários, personagens, luvas, rostos e sons vieram das places do Thiago (`references/ativos.md`). Nada depende do Studio: um vídeo é uma pasta com `cena.js`, a voz e a partitura.

## Regras do Thiago (valem aqui também)
- **Responda em português**, simples. Ele julga pelo que vê: mostre folha de quadros ou vídeo.
- **Herói é sempre o Buduguinha.** Coadjuvantes do catálogo (`references/catalogo.md`).
- **Troca de plano a cada 1 a 1,5 s, na palavra.** Nada parado: câmera, cabeça, olhos e boca sempre vivos.
- **Câmera aberta e calma** (push in/out lento, arco curto às vezes). Close só no susto e na piada. Números em `references/direcao.md`.
- **Sem música.** Só narração e efeitos.
- **Voz:** ele manda os mp3 (Adam/FishStudio ou ElevenLabs). Não mude velocidade nem tom.
- **Vídeo de referência dá o formato, não a história.** Escreva história e falas novas.
- Nunca sobrescreva um vídeo entregue (o `mixa.py` põe data e hora no nome). Olhe a folha de quadros **antes** de mandar.
- Rostos: mostre a ideia antes de aplicar (`references/rostos.md`).

## Onde ficam os assets (não vêm dentro da skill)
Os assets (~40 MB: sons, malhas, rostos, cenários) ficam no GitHub, no repositório **thiagostrikeai/buduguinha3D**, pasta `assets/`. A skill instalada no Claude é só a versão leve (SKILL.md, references, scripts, motor, exemplo).
Os scripts procuram os assets nesta ordem: variável `BUDUGUINHA_ASSETS` → `<pasta da skill>/assets` → `C:\Users\epthi\OneDrive\Área de Trabalho\CLAUDE AI\buduguinha-assets`.
- **No PC:** `git clone https://github.com/thiagostrikeai/buduguinha3D` e rode os scripts de dentro do clone (ele já tem `assets/`), ou aponte `set BUDUGUINHA_ASSETS=<clone>\assets`.
- **Na nuvem (sessão do Claude):** clone o repositório no início (`git clone` funciona pela rede liberada) e trabalhe dentro do clone.
- Atualizou um asset ou a skill? Faça commit e push no repositório. Ao mudar o SKILL.md, reinstale também a versão leve no Claude.

## Instalação (uma vez, no PC)
1. Node.js 20+ e Chrome ou Edge. Na pasta `scripts/` desta skill: `npm install` (só o `puppeteer-core`).
2. Python com `numpy` (mixagem) e, para alinhar a voz, `faster-whisper` + `imageio-ffmpeg` (o `.venv` do `roblox-tools` já tem).
3. ffmpeg no PATH (ou `set FFMPEG=C:\Users\epthi\roblox-tools\earshot-venv\Scripts\ffmpeg.exe`).

## Câmera de cinema (dez/2026)
Leia `references/camera.md` antes de escrever os planos. Movimentos com nome em `motor/camera.js` (`C.CAM`), e no `projeto.json`: `"cine": { "sub": 6, "obturador": 0.5, "mao": 0.35, "impacto": 3.2 }`. Todo plano tem quadro inicial, caminho, quadro final, o que fica parado e ritmo. Use `sub: 1` no rascunho.

## Vida: corpo, roupa, boca e cenário (dez/2026)
`"vida": true` no `projeto.json` liga cabelo, capa e manga com arrasto, tecido com textura, rosto que muda de expressão aos poucos e grama que abre no pé. Boca com o áudio: `python scripts/boca.py <pasta>` e `fala: true` em quem fala. Antecipação, corrida, pulo e golpe com peso: `motor_hd/anima.js`. Leia `references/vida.md`.

## Personagem novo e visual dos shorts de luta (padrão a partir de 26/12/2026)
Vídeo novo usa `motor_hd/heroi.js` (cabelo branco jogado para o lado, olho anime, camisa BUDUGA), sem contorno preto, com `motor_hd/rua.js` (chuva, chão que espelha) e `motor_hd/poder.js` (fumaça, energia, impacto). Leia `references/heroi.md` e copie `heroi_chuva/`.

## Passo a passo de um vídeo novo
1. **História** → `references/historia.md`. Entregue `roteiro.txt` (uma fala por linha). **Espere o OK.**
2. **Voz** → peça os mp3. `python scripts/alinha.py roteiro.txt <pasta> a1.mp3 a2.mp3 ...` → `narracao.wav` + `tempos.json`.
3. **Pasta do vídeo** → copie `exemplo/` (projeto.json, cena.js, partitura.json) e ajuste `nome`, `fim` (= duração da voz) e `saida`.
4. **Primeiros 15-30 s** → escreva os planos em `cena.js` com `q(fala, "palavra")` (`references/api.md`), rostos e sons. Confira com `node scripts/grava.mjs <pasta> --folha cortes --escala 0.5` e **olhe a folha** (rosto visível, ninguém de costas sem querer, câmera fora de poste/parede, cabeças dentro do 9:16). Grave o trecho, mostre. **Espere o OK.**
5. **Resto do vídeo**, um lugar por vez (`cena2.js`, `cena3.js`...), conferindo do mesmo jeito.
6. **Gravar e montar** → `node scripts/grava.mjs <pasta>` e depois `python scripts/mixa.py <pasta>`. Entregue a versão cheia e a `_leve` (celular, < 30 MB). No PC dele: `GRAVAR.bat <pasta>`.
7. **Prévia para ele mexer**: `PREVIA.bat <pasta>` abre no navegador com barra de tempo e voz. Ele pede a mudança, você muda a linha do plano.

Pedido pequeno (trocar rosto, som, um plano)? Mude a linha e grave só o trecho (`--de 40 --ate 60`) para mostrar; depois regrave tudo e mixe.

## Onde está cada coisa
| O quê | Onde |
|---|---|
| Motor (atores, poses, rostos vivos, câmera calma, luz, efeitos, legenda) | `motor/` (`motor.js`, `ator.js`, `mundo.js`, `fx.js`, `index.html`) |
| API da cena, com exemplos | `references/api.md` |
| Personagens, cenários, objetos, malhas e sons disponíveis | `references/catalogo.md` |
| Ritmo, câmera, atuação, coordenadas dos lugares | `references/direcao.md` |
| Rostos | `references/rostos.md` |
| Som e partitura | `references/som.md` |
| O que é real do Roblox e o que foi recriado; reconverter o pacote | `references/ativos.md` |
| Vídeo de exemplo pronto (abertura do Luvas 2, 12,9 s) | `exemplo/` (sem a voz: ponha a `narracao.wav` dele) |
| Gravar, conferir, mixar | `scripts/grava.mjs`, `scripts/mixa.py`, `GRAVAR.bat`, `PREVIA.bat` |

## Antes de mostrar
- Média por plano entre 1 e 1,5 s (o `grava.mjs` imprime).
- Folha com o 1º quadro de **cada** corte (`--folha cortes`): rosto de frente ou a 45°, nada tampando, legenda legível.
- Grupo de costas = o `enquadra` está do lado errado: troque `ang` ou o ponto para onde eles olham.
- Plano com poste ou árvore na frente: mude a câmera ou use `{ livre: true }` com posição escrita.
- Você não ouve o som: confira pelo relatório do `mixa.py`, diga isso e peça o ouvido dele.
- No PC dele, com placa de vídeo, a gravação é bem mais rápida que aqui (aqui ~0,8 s por quadro em 1080x1920).
