#!/bin/bash
# trecho.sh nome de ate(s) fps : grava só um pedaço pequeno e monta a tira
A=$(python3 -c "print(int($2*24))"); B=$(python3 -c "print(int($3*24))"); ESCALA=0.3 CRF=16 node grava.mjs parte5.js parte5 filme /tmp/t_$1.mp4 $A $B; python3 tiras.py /tmp/t_$1.mp4 $1 0 $(python3 -c "print($3-$2)") $4 $5
