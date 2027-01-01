import json,re,difflib,unicodedata
T=json.load(open('tempos.json')); n=lambda s:re.sub(r'\W','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode()).replace('carmezin','carmesim').replace('carmezim','carmesim')
S=[]; 
for i,l in enumerate(x for x in open('roteiro.txt').read().split('\n') if x):
    k='S' if l.startswith('SISTEMA: ') else 'O'
    for w in l.replace('SISTEMA: ','').split(): S.append((i,k,w))
W=[w for w in T['pal'] if w[0]!='E']; ex={'setenta':'70','quarenta':'40','quinze':'15','um':'1','30%':'30','dois':'2','três':'3','quatro':'4','duque':'duque'}
A=[n(ex.get(re.sub(r'[.,:!?]','',w).lower(),w)) if k=='S' or re.sub(r'\W','',w) in('Dois','Três','Quatro','2','40','30') else n(w) for _,k,w in S]; B=[n(x[1]) for x in W]; B=['30' if b=='' else b for b in B]
t=[None]*len(S)
for a,b,c in difflib.SequenceMatcher(None,A,B,autojunk=False).get_matching_blocks():
    for j in range(c): t[a+j]=(W[b+j][2],W[b+j][3])
print('sem par:',[(i,S[i][2]) for i in range(len(S)) if not t[i]])
for i in range(len(S)):
    if not t[i]:
        j=next((j for j in range(i,len(S)) if t[j]),None); a=t[i-1][1]; b=t[j][0] if j else a+.4; t[i]=(a,a+max(.08,(b-a)/max(1,(j-i) if j else 1)))
json.dump([dict(p=i,w=w,a=round(x[0],2),b=round(x[1],2),**({'c':'#ff8a7a' if i in(3,) else '#7af0ff'} if k=='S' else {})) for (i,k,w),x in zip(S,t)],open('legenda.json','w'),ensure_ascii=False)
X='Três estojos de poder. O Carmesim já ocupa um. Então eu tenho que escolher com cuidado, porque só sobrou esse e mais um.'.split(); J=json.load(open('legenda.json')); Y=[w for w in T['pal'] if w[0]=='E']
tt=[None]*len(X); NX=[n(x) for x in X]; NY=[n({'3':'três','1':'um'}.get(re.sub(r'\W','',w[1]),w[1])) for w in Y]
for a,b,c in difflib.SequenceMatcher(None,NX,NY,autojunk=False).get_matching_blocks():
    for j in range(c): tt[a+j]=(Y[b+j][2],Y[b+j][3])
if not Y: tt=[(115.1+i*.02,115.12+i*.02) for i in range(len(X))]  # sem áudio ainda
print('extra sem par:',[X[i] for i in range(len(X)) if not tt[i]])
for i in range(len(X)):
    if not tt[i]: a=tt[i-1][1] if i else Y[0][2]; nx=next((tt[k][0] for k in range(i,len(X)) if tt[k]),a+.3); tt[i]=(a,max(a+.08,nx))
J+=[dict(p=45,w=w,a=round(x[0],2),b=round(x[1],2)) for w,x in zip(X,tt)]; J.sort(key=lambda d:d['a']); json.dump(J,open('legenda.json','w'),ensure_ascii=False)
p={}
for (i,k,w),x in zip(S,t): p.setdefault(i,[x[0],[]])[1].append(w)
for i,(a,w) in p.items(): print(i,round(a,2),' '.join(w))
