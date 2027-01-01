#!/bin/bash
# gravar5.sh escala : grava a parte 5 em dois pedaços ao mesmo tempo (0.66667 = leve, 1 = final)
F=$(python3 -c "import json,math;print(math.floor(json.load(open('parte5/tempos.json'))['fim']*24))"); M=$((F/2)); rm -f /tmp/v.ok
(ESCALA=$1 CRF=16 node grava.mjs parte5.js parte5 filme /tmp/v1.mkv 0 $M > /tmp/v1.log 2>&1 & ESCALA=$1 CRF=16 node grava.mjs parte5.js parte5 filme /tmp/v2.mkv $M $F > /tmp/v2.log 2>&1 & wait); echo pronto > /tmp/v.ok
