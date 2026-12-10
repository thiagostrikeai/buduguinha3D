# buduguinha3D

Skill **buduguinha-3d-threejs**: vídeos verticais do Buduguinha em 3D estilo Roblox com three.js, usando os assets do PACOTE_BUDUGUINHA.

- `SKILL.md`, `references/`, `scripts/`, `motor/`, `exemplo/` — a skill (é a mesma coisa que a "versão leve" instalada no Claude)
- `assets/` — personagens, cenários, malhas, rostos e sons (~40 MB, fica só aqui)

## Instalar a skill no Claude (mais fácil)
1. Baixe o arquivo **[buduguinha-3d-threejs-leve.skill](buduguinha-3d-threejs-leve.skill)** (clique nele e depois em "Download raw file").
2. No Claude, vá em **Configurações → Skills** e envie o arquivo (ou peça ao Claude para salvar a skill a partir dele).
3. Pronto. Peça um vídeo do Buduguinha em 3D: a skill baixa os assets deste repositório sozinha.

A versão leve não traz a pasta `assets` (~40 MB, grande demais para instalar como skill); ela clona este repositório quando precisa.
Para mudar algo (assets, personagens, regras), faça um **Fork** e troque `thiagostrikeai/buduguinha3D` pelo seu fork no `SKILL.md` da sua cópia. Este repositório não aceita alterações de terceiros.

## Usar no PC
```
git clone https://github.com/thiagostrikeai/buduguinha3D
cd buduguinha3D\scripts
npm install
```
Depois siga o passo a passo do `SKILL.md`. Os scripts acham `assets/` sozinhos dentro do clone.

## Atualizar
Mudou algo? `git add -A && git commit -m "..." && git push`. Se mudou o `SKILL.md`, reinstale também a versão leve no Claude.
