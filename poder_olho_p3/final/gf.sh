cd /home/claude/bud
xargs -P2 -L1 bash -c 'for k in 1 2 3; do node scripts/grava.mjs $0 --de $1 --ate $2 --subs /home/claude/subs.json --camadas /home/claude/final && break; done >> /home/claude/gf.log 2>&1' < /home/claude/lf.txt
touch /home/claude/final.ok
