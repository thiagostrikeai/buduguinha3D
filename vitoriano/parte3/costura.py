# costura.py: python3 costura.py . Alinha cada voz com o roteiro, corta por linha e monta narracao.wav, tempos.json e legenda.json
import json,subprocess,re,unicodedata,difflib,numpy as np
from scipy.io import wavfile
SR=48000; P=json.load(open('voz/palavras.json')); VOZ={'O':'Jonas','S':'Mayla','Q':'Lilson'}; PRE={'SISTEMA: ':'S','QUEBRA-MAGOS: ':'Q'}
n=lambda s:re.sub(r'\W','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode()); NUM={'noventa':'90','tres':'3','cinquenta':'55','vinte':'20','um':'1','quinze':'15','dez':'10','cinco':'5'}
LI=[]
for l in open('roteiro.txt').read().strip().split('\n'):
    k='O'
    for p,q in PRE.items():
        if l.startswith(p): k=q; l=l[len(p):]
    LI.append((k,l.split()))
rms=lambda x:np.sqrt(np.mean(x**2)+1e-12); A={}; T=[None]*len(LI)
def alto(a): b=np.array([rms(a[i:i+2400]) for i in range(0,len(a)-2400,2400)]); return rms(b[b>b.max()*.15])
for k,f in VOZ.items():
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'voz/orig/{f}.mp3','-ac','1','-ar',str(SR),'voz/t.wav']); A[k]=wavfile.read('voz/t.wav')[1].astype(float)/32768
    W=P[f'voz/orig/{f}.mp3']; Y=[n(w[0]) for w in W]; S=[(i,j,w) for i,(q,L) in enumerate(LI) if q==k for j,w in enumerate(L)]; X=[n(w) for _,_,w in S]
    X2=[NUM.get(x,x) if (NUM.get(x) in Y and k=='S') or x in('noventa',) else x for x in X]; t=[None]*len(S)
    for a,b,c in difflib.SequenceMatcher(None,X2,Y,autojunk=False).get_matching_blocks():
        for j in range(c): t[a+j]=(W[b+j][1],W[b+j][2])
    print(k,'sem par:',[(S[i][0],S[i][2]) for i in range(len(S)) if not t[i]])
    i=0
    while i<len(S):
        if t[i]: i+=1; continue
        j=i
        while j<len(S) and not t[j]: j+=1
        a=t[i-1][1] if i else 0; b=t[j][0] if j<len(S) else len(A[k])/SR-.1; L=[max(1,len(S[q][2])) for q in range(i,j)]; c=a
        for q in range(i,j): d=(b-a)*L[q-i]/sum(L); t[q]=(c,c+d); c+=d
        i=j
    for (i,j,w),x in zip(S,t): T[i]=T[i] or []; T[i].append([w,*x])
for k in 'SQ': A[k]*=alto(A['O'])/alto(A[k])*(.95 if k=='S' else 1.05)
def vale(a,t0,t1):
    X=[int(x*SR) for x in np.arange(t0,max(t1,t0+.02),.005)]; return min(X,key=lambda x:rms(a[max(0,x-360):x+360]))/SR
# corte de cada linha no ponto mais quieto entre ela e a vizinha da mesma voz
CUT={}
for k in VOZ:
    I=[i for i,(q,_) in enumerate(LI) if q==k]; a=A[k]
    for p,i in enumerate(I):
        s=T[i][0][1]; f=T[i][-1][2]; ant=T[I[p-1]][-1][2] if p else 0; dep=T[I[p+1]][0][1] if p+1<len(I) else len(a)/SR
        ini=vale(a,max(ant-.05,s-.30),s+.03) if p else max(0,s-.12); fim=vale(a,f-.02,min(dep+.03,f+.35)) if p+1<len(I) else min(len(a)/SR,f+.5); CUT[i]=(ini,max(fim,ini+.1),s,f)
exec(open('pausas.py').read())
out=[];t=0;L=[];seg=[]
for i,(k,w) in enumerate(LI):
    p=ANTES.get(i)
    if p is None:
        if i and LI[i-1][0]==k: p=min(.42,max(.06,CUT[i][0]-CUT[i-1][1]))
        else: p=.12
    out.append(np.zeros(int(p*SR))); t+=p; a,b,_,_=CUT[i]; y=A[k][int(a*SR):int(b*SR)].copy(); f=int(.008*SR); y[:f]*=np.linspace(0,1,f); y[-f*3:]*=np.linspace(1,0,f*3); seg.append((round(t,2),k,' '.join(w)[:46])); m=t
    for w0,x,z in T[i]:
        for pt,d in DENTRO.get(i,[]):  # pausa extra antes de uma palavra da linha
            pass
        L.append(dict(p=i,w=w0,a=round(x-a+t,2),b=round(min(z,b)-a+t,2),**({'c':'#7af0ff'} if k=='S' else {'c':'#ff7a5a'} if k=='Q' else {})))
    out.append(y); t+=len(y)/SR
out.append(np.zeros(int(FINAL*SR))); t+=FINAL; y=np.concatenate(out); y=y/np.abs(y).max()*.9; wavfile.write('narracao.wav',SR,(y*32767).astype(np.int16)); json.dump(dict(fim=round(t,3),seg=seg),open('tempos.json','w'),ensure_ascii=False); json.dump(L,open('legenda.json','w'),ensure_ascii=False)
print('fim',round(t,2)); [print(i,*s) for i,s in enumerate(seg)]
