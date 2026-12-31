# alinha.py: corta as gravações novas (Jonas2, Mayla2) em uma linha do roteiro por arquivo, sem mexer em velocidade nem tom. Só iguala o volume com as falas da v1
import json,hashlib,glob,subprocess,re,numpy as np
from scipy.io import wavfile
SR=48000; P=json.load(open('voz/palavras2.json')); h=lambda s:hashlib.md5(s.encode()).hexdigest()[:10]; rms=lambda x:np.sqrt(np.mean(x**2)+1e-12)
def alto(a): b=np.array([rms(a[i:i+2400]) for i in range(0,len(a)-2400,2400)]); return rms(b[b>b.max()*.15])
LI=[l for l in open('roteiro.txt').read().strip().split('\n')]; import os
v1={h(l[9:] if l.startswith('SISTEMA') else l) for l in LI if os.path.exists('voz/banco/v1_'+h(l[9:] if l.startswith('SISTEMA') else l)+'.wav')}
ref={}
for k in 'OS': ref[k]=np.median([alto(wavfile.read('voz/banco/v1_'+h(l[9:] if k=='S' else l)+'.wav')[1]/32768) for l in LI if l.startswith('SISTEMA')==(k=='S') and h(l[9:] if k=='S' else l) in v1])
JUN={('O','Oh'):(2,['Oh-oh...']),('O','Aaaaaah!'):(2,['Nãããão!']),('O','Também'):(1,['também','tem'])}
for k,f in (('O','Jonas2'),('S','Mayla2')):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'voz/orig/{f}.mp3','-ac','1','-ar',str(SR),'/tmp/a.wav']); A=wavfile.read('/tmp/a.wav')[1].astype(float)/32768; V=P[f]; W=[]; i=0
    while i<len(V):
        w,a,b=V[i]; fim=V[i+1][1] if i+1<len(V) else len(A)/SR
        if (k,w) in JUN:
            n,ws=JUN[k,w]; fim=V[i+n][1]; c=np.linspace(0,1,len(ws)+1); W+=[[x,a+(fim-a)*c[j],a+(fim-a)*c[j+1]] for j,x in enumerate(ws)]; i+=n
        else: W.append([w,a,b]); i+=1
    N=[(l[9:] if k=='S' else l) for l in LI if l.startswith('SISTEMA')==(k=='S')]; N=[l for l in N if h(l) not in v1]; tot=sum(len(l.split()) for l in N); assert tot==len(W),(tot,len(W))
    e=np.array([rms(A[int(x*SR):int(x*SR)+480]) for x in np.arange(0,len(A)/SR,.01)]); lim=e.max()*.03; g=ref[k]/alto(A); j=0
    for w,nx in zip(W,W[1:]+[[0,len(A)/SR,0]]):
        q=int(w[2]*100)
        while q<nx[1]*100-1 and q<len(e)-1 and e[q]>lim: q+=1
        w[2]=max(w[2],min(nx[1],q/100))
    cort=[0]; p=0
    for l in N:
        p+=len(l.split())
        if p<len(W): x0=W[p-1][1]+.12; x1=W[p][1]+.10; X=np.arange(x0,x1,.005); s=np.array([rms(A[int(x*SR)-480:int(x*SR)+480]) for x in X]); m=np.flatnonzero(s<=s.min()*1.6+1e-4); cort.append(float(X[m[len(m)//2]]))
    cort.append(len(A)/SR); p=0
    for n,l in enumerate(N):
        ws=l.split(); I=W[p:p+len(ws)]; p+=len(ws); a,b=cort[n],cort[n+1]; z=np.flatnonzero(e[int(a*100):int(b*100)]>lim); a2=max(a,a+z[0]/100-.06); b2=min(b,a+z[-1]/100+.16); y=A[int(a2*SR):int(b2*SR)]*g; m=int(.006*SR); y[:m]*=np.linspace(0,1,m); y[-m*4:]*=np.linspace(1,0,m*4); I[0][1]=max(I[0][1],a2+.05)
        wavfile.write('voz/banco/nova_'+h(l)+'.wav',SR,(np.clip(y,-1,1)*32767).astype(np.int16)); json.dump([[t,round(max(0,x[1]-a2),2),round(min(b2,max(x[2],x[1]+.08))-a2,2)] for t,x in zip(ws,I)],open('voz/banco/nova_'+h(l)+'.json','w'),ensure_ascii=False); print(k,f'{a2:6.2f}-{b2:6.2f}',f'{b2-a2:5.2f}s',l[:60])
