import json,re,difflib,unicodedata
T=json.load(open('tutorial/tempos.json')); P=json.load(open('tutorial/q/planos.json'))
n=lambda s:re.sub(r'\W','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
W=[]
for k,w,a,b in T['pal']:
    if w=='.316': W[-1][1]='207.316'; W[-1][3]=b
    else: W.append([k,w,a,b])
S=[(i,w) for i,p in enumerate(P) if p['fala'] for w in p['fala'].split()]
sm=difflib.SequenceMatcher(None,[n(w) for _,w in S],[n(x[1]) for x in W],autojunk=False); t=[None]*len(S)
for a,b,c in sm.get_matching_blocks():
    for k in range(c): t[a+k]=(W[b+k][2],W[b+k][3])
falta=[S[i][1] for i in range(len(S)) if not t[i]]; print('sem par:',falta)
for i in range(len(S)):
    if not t[i]:
        j=next((j for j in range(i,len(S)) if t[j]),None); a=t[i-1][1]; b=t[j][0] if j else a+.4; m=(j-i) if j else 1; t[i]=(a,a+max(.08,(b-a)/max(1,m)))
L=[dict(p=i,w=w,a=round(x[0],2),b=round(x[1],2)) for (i,w),x in zip(S,t)]
json.dump(L,open('tutorial/legenda.json','w'),ensure_ascii=False)
# inicio de cada plano
I={}; 
for l in L: I.setdefault(l['p'],l['a'])
gap=[s['at'] for s in T['seg'] if s['v']=='_']; I[27]=gap[0]; I[41]=gap[2]; c=[I[i] for i in range(len(P))]; c=[0]+[max(0,x-.06) for x in c[1:]]; print([round(x,1) for x in c]); json.dump(c,open('tutorial/cortes.json','w'))
