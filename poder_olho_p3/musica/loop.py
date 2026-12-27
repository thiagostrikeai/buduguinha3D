# Loop original lo-fi: violão dedilhado, baixo e bateria, 80 BPM, ré menor, 8 compassos (24 s), emenda sem corte
import numpy as np
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=48000; BPM=80; B=60/BPM; L=int(32*B*SR); rg=np.random.default_rng(7)
f=lambda m:440*2**((m-69)/12)
def corda(m,dur,v,brilho=.5):
    n=int(dur*SR); P=SR/f(m)-brilho; N=int(P); fr=P-N; x=np.zeros(n); k=int(P)+1
    e=rg.uniform(-1,1,k); e=lfilter([.35],[1,-.65],e); p=max(2,int(k*.18)); e=e-np.roll(e,p)*.8; x[:k]=e/np.abs(e).max()
    g=.996 if m>58 else .9975; a=np.zeros(N+3); a[0]=1; a[N]-=g*(1-fr)*(1-brilho); a[N+1]-=g*((1-fr)*brilho+fr*(1-brilho)); a[N+2]-=g*fr*brilho
    y=lfilter([1],a,x); s=min(n,int(.08*SR)); y[-s:]*=np.linspace(1,0,s); return y*v/ (np.abs(y).max()+1e-9)
bus={k:np.zeros((L,2)) for k in('vio','mel','bai','bat')}
def poe(b,t,y,pan=0):
    i=(int(round(t*SR))+np.arange(len(y)))%L          # o que passa do fim entra no começo: é isso que fecha o loop
    np.add.at(bus[b][:,0],i,y*np.cos((pan+1)*np.pi/4)); np.add.at(bus[b][:,1],i,y*np.sin((pan+1)*np.pi/4))
# acordes: baixo + 4 vozes. Dm9 | Bbmaj7 | Fmaj7 | Cadd9 | Gm9 | Dm/A | Bbmaj7 | A7sus4-A7
AC=[(38,[57,60,64,65]),(34,[53,57,62,65]),(41,[57,60,64,67]),(36,[55,60,62,64]),(43,[58,62,65,69]),(45,[57,62,65,69]),(34,[57,62,65,69]),(33,[55,57,62,64])]
PAD=[(0,0),(1,1),(2,2),(3,3),(4,2),(5,1),(6,3),(7,2)]
hum=lambda s:rg.normal(0,s)
sw=lambda c:c*B/2+(.035 if c%2 else 0)   # leve balanço
for c,(b,v) in enumerate(AC):
    t0=c*4*B
    poe('vio',t0+abs(hum(.004)),corda(b+12,3.2,.55),-.1)
    for e,i in PAD:
        n=v[i]
        if c==7 and e>=4 and n==62: n=61        # sus resolve no A7
        poe('vio',max(0,t0+sw(e)+hum(.005)),corda(n,2.4,(.42 if e in(0,4) else .3)+hum(.03)),-.25)
# melodia própria (compasso, tempo em colcheias, nota, duração em tempos)
ME=[(0,3,77,1.5),(0,6,76,1),(1,1,74,2),(1,6,72,1),(2,1,76,1.5),(2,4,79,1),(2,6,76,1),(3,1,74,2.5),(4,2,70,1),(4,4,74,1),(4,6,77,1),(5,1,76,1),(5,3,74,2),(6,2,72,1),(6,4,74,1),(6,6,69,1.5),(7,2,71-2,1),(7,4,73,2.5)]
for c,e,m,d in ME: poe('mel',c*4*B+sw(e)+abs(hum(.006)),corda(m,d*B+1.0,.34+hum(.02),.42),.3)
for c,(b,_) in enumerate(AC):
    b=b if b>=36 else b+0
    for e,d,v in((0,1.4,1),(3,.45,.6),(5,1.2,.75)):
        n=int(d*B*SR); t=np.arange(n)/SR; fr=f(b); y=np.sin(2*np.pi*fr*t)+.32*np.sin(4*np.pi*fr*t)+.1*np.sin(6*np.pi*fr*t); en=np.minimum(1,t/.012)*np.exp(-t*1.3)*np.minimum(1,(n/SR-t)/.05); poe('bai',c*4*B+sw(e),np.tanh(y*en*1.2)*.42*v)
def bumbo(v): t=np.arange(int(.32*SR))/SR; return v*np.sin(2*np.pi*(48*t+ 60*.03*(1-np.exp(-t/.03))))*np.exp(-t*13)*np.minimum(1,t/.002)
def caixa(v):
    t=np.arange(int(.22*SR))/SR; r=sosfilt(butter(2,[900,5200],'band',fs=SR,output='sos'),rg.normal(0,1,len(t))); return v*(.5*r*np.exp(-t*26)+.5*np.sin(2*np.pi*190*t)*np.exp(-t*34))
def chimbal(v,d=60): t=np.arange(int(.12*SR))/SR; return v*sosfilt(butter(2,[5500,11000],'band',fs=SR,output='sos'),rg.normal(0,1,len(t)))*np.exp(-t*d)
for c in range(8):
    t0=c*4*B
    for e in((0,5) if c%2==0 else (0,3,5)): poe('bat',t0+sw(e),bumbo(.62 if e==0 else .45))
    for e in(2,6): poe('bat',t0+sw(e)+.012,caixa(.34))
    for e in range(8): poe('bat',t0+sw(e)+abs(hum(.004)),chimbal((.13 if e%2==0 else .085)+hum(.01)),.25)
    if c==7: poe('bat',t0+sw(7),caixa(.14))
def circ(x,h): return np.stack([np.fft.irfft(np.fft.rfft(x[:,k])*np.fft.rfft(np.pad(h[:,k],(0,L-len(h)))),L) for k in(0,1)],1)
def eq(x,g): F=np.fft.rfftfreq(L,1/SR); return np.fft.irfft(np.fft.rfft(x,axis=0)*g(F)[:,None],L,axis=0)   # filtros circulares: não criam emenda
n=int(1.5*SR); h=rg.normal(0,1,(n,2))*np.exp(-np.arange(n)/SR*4.2)[:,None]; h/=np.sqrt((h**2).sum(0)); lp=lambda fc,o=2:(lambda F:1/np.sqrt(1+(F/fc)**(2*o))); hp=lambda fc:(lambda F:(F/fc)**2/np.sqrt(1+(F/fc)**4))
sec=eq(bus['vio']*1.0+bus['mel']*2.0,hp(90)); rev=eq(circ(sec+bus['bat']*.12,h),lambda F:lp(3200)(F)*hp(250)(F))*.24
duck=np.ones(L); 
for c in range(8):
    for e in((0,5) if c%2==0 else (0,3,5)):
        i=(int((c*4*B+sw(e))*SR)+np.arange(int(.3*SR)))%L; duck[i]=np.minimum(duck[i],1-.22*np.exp(-np.arange(len(i))/SR*9))
mx=(sec*.9+rev)*duck[:,None]+bus['bai']*.6*duck[:,None]+eq(bus['bat'],lp(7000))*.85
# fita: oscilação de afinação que fecha certinho em 24 s, saturação leve, agudo macio, chiado de vinil baixinho
t=np.arange(L)/SR; T=L/SR; at=(.0009*np.sin(2*np.pi*13*t/T)+.00012*np.sin(2*np.pi*131*t/T))*SR; ps=(np.arange(L)+at)%L; i0=ps.astype(int); fr=(ps-i0)[:,None]; mx=mx[i0%L]*(1-fr)+mx[(i0+1)%L]*fr
mx=eq(mx,lambda F:lp(6500,1)(F)*hp(32)(F)); mx/=np.sqrt((mx**2).mean())/.16; mx=np.tanh(mx*1.15)/1.15
ch=eq(rg.normal(0,1,(L,2)),lambda F:lp(5000)(F)*hp(900)(F))*.0022; cl=np.zeros((L,2)); q=rg.integers(0,L,70); cl[q]=rg.uniform(-.09,.09,(70,1)); mx+=ch+eq(cl,lp(5000))
pk=np.abs(mx).max(); mx*=.84/pk
wavfile.write('loop.wav',SR,(mx*32767).astype(np.int16)); wavfile.write('3x.wav',SR,(np.tile(mx,(3,1))*32767).astype(np.int16))
d=np.abs(np.diff(np.vstack([mx,mx[:1]]),axis=0)).max(1); print('dur',L/SR,'salto na emenda',d[-1].round(5),'p99.9 normal',np.percentile(d,99.9).round(4))
for k in bus: print(k,round(20*np.log10(np.sqrt((bus[k]**2).mean())),1))
# afinação do violão
for m in(57,69,77):
    y=corda(m,2,1); F=np.abs(np.fft.rfft(y*np.hanning(len(y)),2**19)); fq=np.fft.rfftfreq(2**19,1/SR); w=(fq>f(m)*.94)&(fq<f(m)*1.06); print(m,'desvio em cents',round(1200*np.log2(fq[w][F[w].argmax()]/f(m)),1))
