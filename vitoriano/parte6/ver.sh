# bash parte6/ver.sh <saida> <escala> t1 t2 ...  (segundos)
cd "$(dirname "$0")/.."; S=$1; E=$2; shift 2; Q=$(python3 -c "import sys;print(','.join(str(round(float(x)*24)) for x in sys.argv[1:]))" "$@"); cp parte6.js .p6_$S.js; timeout 580 node grava.mjs .p6_$S.js parte6 folha /tmp/ep6/$S.jpg $E $Q 2>&1 | grep -v "GPU" | cut -c1-300 | head -12; rm -f .p6_$S.js
