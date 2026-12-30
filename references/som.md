# Som

Narração + efeitos. **Sem música**, a não ser que o Thiago peça. Comédia, contraste e trilha: `comedia_e_contraste.md`.

## Voz
- Voz final do Thiago (Adam, FishStudio, ou ElevenLabs se ele mandar): **não mude velocidade nem tom**.
- `python scripts/alinha.py roteiro.txt <pasta> a1.mp3 a2.mp3 ...` (na ordem do texto) → `narracao.wav` + `tempos.json`. Precisa de `faster-whisper` e `imageio-ffmpeg` (o `.venv` do roblox-tools já tem).
- Sem Whisper (modelo não baixa, rede bloqueada): `python scripts/alinha_pausas.py roteiro.txt narracao.wav <pasta>` estima o `tempos.json` pelas pausas do áudio (erro de 0,1-0,3 s por palavra).
- Trocou a voz? Como os planos usam `q(fala, "palavra")`, basta rodar o `alinha.py` de novo e regravar: os cortes acompanham.

## partitura.json
```json
{ "whoosh": true, "whooshDb": -6,
  "fx": [ [2.06, "pop", 0], [5.05, "stab", 2, {"ate": 1.2, "sai": 0.4}], [8.2, "lv_fogo", -6, {"tom": 0.8}] ] }
```
- `[segundo, som, dB, ajustes]`. Ajustes: `ate` corta, `sai` some aos poucos, `tom` agudo/grave, `dur` repete até durar, `de` pula o começo, `pico: 1` põe o ponto mais forte no segundo.
- `whoosh: true` põe whoosh1/whoosh2 alternados em todo corte (os cortes saem do `grava.mjs` em `cortes.json`), -6 dB, ou -11 se já há efeito ali.
- Para saber o segundo, use os tempos das palavras do `tempos.json` (o mesmo que `q()` usa na cena).
- Som enviado pelo Thiago: ponha em `<pasta>/sons/<nome>.wav` e use o nome.

| Momento | Sons |
|---|---|
| Algo aparece, letra, balão | `pop`, `pop1`, `pop2`, `ding`, `notif` (subindo o `tom` em sequência) |
| Certo / errado | `correct`, `tcharam` / `e_buzina`, `trombone` |
| Espanto | `e_gasp`, `gasp1`, `gasp2`, `gasp_multi`, `ooh`, `wow`, `what`, `crowdooh` |
| Piada | `boing`, `scratch`, `quack`, `mouthpop`, `e_grilos`, `e_risos` |
| Revelação, perigo | `riser` antes, depois `stab`/`stab2`/`dun` + `bass`/`sub` |
| Grandioso | `choir` + `star` + `bass` |
| Vilão | `rei_ri`, `evil`, `evil2` (tom .6 a .8), `e_glitch` |
| Poderes (Luvas) | `lv_fogo lv_agua lv_raio lv_terra lv_gelo lv_magia lv_carga lv_explode lv_voo lv_para lv_sino lv_tec lv_palma lv_toque` |
| Multidão | `yay`, `e_festa`, `e_palmas`, `kids`, `crowdahh` |
| Ambiente | `e_passos e_rangido e_batidas e_fosforo e_sopro e_coracao e_trovao e_agua e_relogio e_boom e_espada e_cavalo e_trote` |

- O efeito cai no que se vê, no quadro exato. Uns 3 a 5 por plano forte; respiro nas partes tristes.
- Silêncio antes da revelação vale mais que outro som.
- No Luvas 2 o Thiago tirou os sons de meme (pop, yay, gasp, ding, risos, vaia, buzina): pergunte antes de usar. Exceção aprovada: `toin` e gargalhada em cena de comédia (chave `comedia` da partitura).

## Mixar
`python scripts/mixa.py <pasta>` → voz a -15 dB rms, efeitos abaixam 3 dB quando há fala, final -14 LUFS, e salva `<nome>_DD-MM_HHhMM.mp4` + `_leve.mp4` (720p, < 30 MB, para o celular). Você não ouve o som: diga isso e peça o ouvido dele.
