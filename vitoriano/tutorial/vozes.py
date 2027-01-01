import json,re
P=json.load(open('tutorial/q/planos.json')); V={}
N=[('207.316','duzentas e sete mil trezentas e dezesseis'),('300 anos','trezentos anos'),('nível 1','nível um')]
for p in P:
    if not p['fala']: continue
    t=p['fala']
    for a,b in N: t=t.replace(a,b)
    t=t.replace('É ISSO','É isso')
    V.setdefault((p.get('quem') or 'OSVALDO'),[]).append(t)
for i,(k,l) in enumerate(V.items(),1):
    s=re.sub(r'([.,:;?!…])\s+',r'\1',' '.join(l)); assert '\n' not in s and not re.search(r'\d|[.,:;?!]\s',s),s
    n=k.replace('É','E').title(); open(f'tutorial/voz/Voz_{i}_{n}.txt','w').write(s); print(f'== {k} ({len(s)})\n{s}')
