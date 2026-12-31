#!/bin/bash
# fq.sh saida.jpg t1 t2 ... : quadros soltos por segundo do filme
O=$1; shift; node grava.mjs parte5.js parte5 folha $O ${E:-0.3} $(python3 -c "import sys;print(','.join(str(round(float(x)*24)) for x in sys.argv[1:]))" $@)
