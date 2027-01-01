# alinha.py (parte 6): corta cada gravação em uma linha do roteiro por arquivo. Não mexe em velocidade nem tom, só iguala o volume entre as vozes
import json,subprocess,hashlib,numpy as np
from scipy.io import wavfile
SR=48000; P=json.load(open('voz/palavras.json')); h=lambda s:hashlib.md5(s.encode()).hexdigest()[:10]; rms=lambda x:np.sqrt(np.mean(x**2)+1e-12)
def alto(a): b=np.array([rms(a[i:i+2400]) for i in range(0,len(a)-2400,2400)]); return rms(b[b>b.max()*.15])
def ler(f): subprocess.run(['ffmpeg','-v','error','-y','-i',f'voz/orig/{f}.mp3','-ac','1','-ar',str(SR),'/tmp/a.wav']); return wavfile.read('/tmp/a.wav')[1].astype(float)/32768
LI=open('roteiro.txt').read().strip().split('\n'); q=lambda l:'S' if l.startswith('SISTEMA: ') else 'M' if l.startswith('MASCARADA: ') else 'O'; tx=lambda l:l.split(': ',1)[1] if q(l)!='O' else l
alvo=.13; m1=[tx(l) for l in LI if q(l)=='M']
for k,f,N in (('O','jonas',[l for l in LI if q(l)=='O']),('S','mayla',[tx(l) for l in LI if q(l)=='S']),('M','ana1',m1[:9]),('M','ana2',m1[9:])):
    A=ler(f); W=[list(w) for w in P[f]]; tot=sum(len(l.split()) for l in N); assert tot==len(W),(f,tot,len(W)); g=alvo*(.92 if k=='S' else 1)/alto(A)
    e=np.array([rms(A[int(x*SR):int(x*SR)+480]) for x in np.arange(0,len(A)/SR-.02,.01)]); lim=e.max()*.025
    for w,nx in zip(W,W[1:]+[[0,len(A)/SR,0]]):
        z=int(w[2]*100)
        while z<nx[1]*100-1 and z<len(e)-1 and e[z]>lim: z+=1
        w[2]=max(w[2],min(nx[1],z/100))
    cort=[0]; p=0
    for l in N:
        p+=len(l.split())
        if p<len(W): x0=max(W[p-1][1]+.12,W[p][1]-.45); x1=W[p][1]+.10; X=np.arange(x0,x1,.005); s=np.array([rms(A[int(x*SR)-480:int(x*SR)+480]) for x in X]); m=np.flatnonzero(s<=s.min()*1.6+1e-4); cort.append(float(X[m[len(m)//2]]))
    cort.append(len(A)/SR); p=0
    for n,l in enumerate(N):
        ws=l.split(); I=W[p:p+len(ws)]; p+=len(ws); a,b=cort[n],cort[n+1]; z=np.flatnonzero(e[int(a*100):int(b*100)]>lim); a2=max(a,a+z[0]/100-.05); b2=min(b,a+z[-1]/100+.14); y=A[int(a2*SR):int(b2*SR)]*g; m=int(.006*SR); y[:m]*=np.linspace(0,1,m); y[-m*4:]*=np.linspace(1,0,m*4); I[0][1]=max(I[0][1],a2+.04)
        pk=np.abs(y).max(); y=np.tanh(y*1.0) if pk>.95 else y
        wavfile.write('voz/banco/nova_'+h(l)+'.wav',SR,(np.clip(y,-1,1)*32767).astype(np.int16)); json.dump([[t,round(max(0,x[1]-a2),2),round(min(b2,max(x[2],x[1]+.08))-a2,2)] for t,x in zip(ws,I)],open('voz/banco/nova_'+h(l)+'.json','w'),ensure_ascii=False); print(LI.index(l if k=='O' else ('SISTEMA: ' if k=='S' else 'MASCARADA: ')+l),k,f'{a2:6.2f}-{b2:6.2f} {b2-a2:5.2f}s',l[:50])
