# Direção: ritmo, câmera, atuação (números do Luvas 2)

**Atualizado em 29/12/2026:** câmera, corte e movimento agora seguem `direcao_vitoriana.md`. Deste arquivo continuam valendo as distâncias do `enquadra`, as metas de plano aberto, as regras do 9:16 e os lugares dos cenários. Onde houver conflito, ganha o novo.

## Ritmo
- **Troca de plano a cada 1 a 1,5 s, na palavra** (`plano(q(fala, "palavra"), ...)`). Média do Luvas 2: 1,2 s. O `grava.mjs` mostra a média.
- Corte por motivo: pessoa nova, reação, objeto citado, lugar novo, piada.
- Voo de drone até 3 s, só em lugar novo e virada. Close no máximo 1,5 s, nunca dois seguidos.

## Câmera (regra do Thiago, 05-12: "muitos closes, não dá para ver o cenário")
Câmera aberta e calma: cenário e corpo inteiro na maior parte do tempo; push in / push out lentos e um arco curto às vezes. Nada de giro nem volta grande. A câmera calma automática já faz isso.

| Meta para o vídeo todo | Valor |
|---|---|
| Aberto + corpo inteiro | 45-55 % do tempo |
| Médio | 30-40 % |
| Quase close + close | 10-15 % |
| Sem gente (objeto, lugar) | 5-10 % |
| 2 ou mais pessoas na tela | 40-60 % |
| Lente (FOV) | 55-70 no padrão; 30-45 só no close |
| Altura da câmera | 2 a 6 studs acima da cabeça, olhando 15-30° para baixo |

| `enquadra` | Rosto na tela | FOV | Distância (boneco de 5 studs) |
|---|---|---|---|
| aberto | ~6 % | 58 | 21 |
| corpo | ~12 % | 52 | 12 |
| medio | ~20 % | 47 | 9 |
| quase | ~30 % | 42 | 7 |
| close | ~45 % | 30 | 5 |

- Por frase: lugar novo/multidão → aberto; o que o corpo faz → corpo; conversa → médio; reação-chave → quase; susto/virada → close curto; objeto citado → inserto.
- Gigantes (Estatua, Colecionador): o `enquadra` já usa a altura do corpo deles.
- 9:16 corta os lados: dois personagens a ~3 studs um do outro.
- Rosto de frente ou a 45°; nada entre câmera e rosto; câmera longe de poste, parede e árvore (confira na folha: o cenário das places tem postes e bancos).
- Câmera baixa deixa vilão e portal enormes; alta mostra chão e multidão.
- Legenda fica a 70 % da altura e a interface do TikTok/Shorts no topo, embaixo e à direita: rosto e letreiro longe dali.

## Atuação
- Reação 0,2 a 0,3 s depois do evento: primeiro rosto e cabeça (`Neck`), depois o corpo.
- Antecipação → movimento → passa do ponto (`passa(u)`) → assenta.
- Mude pose **e** rosto no meio do plano, na palavra-chave: `T > q(3, 'galáxia') ? 'rindo' : 'feliz'`.
- O fundo reage junto: `C.povo('festa' | 'susto' | 'aplaude' | 'foge' | 'mudo')`.
- Troque a pose a cada frase; poucas caras de meme.

## Lugares nos cenários (coordenadas)
- `cidade_luvas`: praça com piso em y = 0,25 em volta de (0, 0); torre do relógio ao fundo em z ≈ -50; fonte entre a praça e a torre. Bom para atores em z 10-20 olhando para +Z e câmera em z maior (a torre fica atrás deles).
- `outra_cidade`: em x ≈ 1000 (castelo, 17 casas, estrada, pedestal da estátua em (1000, 4, 46)).
- `praca_castelo`, `praca_monstro`, `praca_neblina`, `salao`, `quarto`, `casa_da_vo`... veja a caixa de cada um no catálogo e faça uma folha aérea antes de posicionar gente: `plano(0, () => [V(cx, 120, cz + 160), V(cx, 0, cz), 60], { livre: true })`.
- `vila_feudal`: vila do Japão feudal (gerada por `fontes/cenarios/vila_feudal.py`). Praça de pedra em volta de (0, 0) com piso em y ≈ 0,3; torii em z = -30; pagode de 5 andares em z = -78; ruas de casas em x = ±50 e ±86; lanternas de pedra em volta da praça; muro em z = ±118; montanhas-pilar ao fundo (z < -280). Atores em z 10-20 olhando para +Z e câmera em z ≈ 25 mostram torii e pagode atrás deles. Uniforme de espadachim: `{ camisa: '#1b1b24', calca: '#1b1b24', mangaLonga: true, faixa: '#ecebe4', haori: {...}, espada: 'cintura', semLuva: true }`.
