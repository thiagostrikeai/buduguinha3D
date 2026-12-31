# bash parte6/fq.sh <escala> <saida> [quadros...]  (número do quadro do storyboard, a partir de 0). Uma imagem por quadro em /tmp/ep6/<saida>_NN.jpg
cd "$(dirname "$0")/.."; python3 parte6/monta_sb.py; E=$1; S=$2; shift 2; F=""; for i in "$@"; do F="$F,$(( (200+i)*24+12 ))"; done
timeout 560 node grava.mjs parte6_sb.js parte6 folha /tmp/ep6/$S.jpg $E ${F#,} 2>&1 | grep -v GPU | tail -4
