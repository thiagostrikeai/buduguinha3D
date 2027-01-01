# musica.py: caixinha de música, pizzicato, cordas e tímpano sintetizados. Cresce no Treino e no sol, para no "quem escolhe sou eu"
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=48000; FIM=132.; X=np.zeros((int((FIM+4)*SR),2)); rg=np.random.default_rng(3); t_=lambda d:np.arange(int(d*SR))/SR; hz=lambda m:440*2**((m-69)/12); lp=lambda x,f:sosfilt(butter(2,f,'low',fs=SR,output='sos'),x)
def poe(t,x,v,p=0):
    i=int(t*SR); 
    if i<0 or i>=len(X): return
    x=x[:len(X)-i]; X[i:i+len(x)]+=np.stack([x*np.sqrt((1-p)/2),x*np.sqrt((1+p)/2)],1)*1.414*v
_c={}
def mem(f):
    def g(*a):
        k=(f.__name__,)+a
        if k not in _c: _c[k]=f(*a)
        return _c[k]
    return g
@mem
def caixa(m): t=t_(1.8); f=hz(m); return (np.sin(2*np.pi*f*t)*np.exp(-t/.55)+.35*np.sin(2*np.pi*f*3.01*t)*np.exp(-t/.16)+.18*np.sin(2*np.pi*f*5.4*t)*np.exp(-t/.06))*np.minimum(1,t/.002)*.6
@mem
def pizz(m):
    f=hz(m); n=int(SR/f); b=rg.uniform(-1,1,n); b=np.convolve(b,np.ones(5)/5,'same'); N=int(.55*SR); y=np.zeros(N); y[:n]=b
    for i in range(n,N,n): k=min(n,N-i); s=y[i-n:i]; y[i:i+k]=(.985*.5*(s+np.roll(s,1)))[:k]
    return lp(y,2600)*np.exp(-t_(.55)/.20)*1.6
@mem
def corda(m,d,br): 
    t=t_(d+.5); f=hz(m); x=0
    for q in(-.06,.0,.055): x=x+2*((f*2**(q/12)*t+.0008*f*np.sin(2*np.pi*5.2*t+q*30)/5+rg.random())%1)-1
    e=np.minimum(1,t/.28)*np.clip((d+.45-t)/.45,0,1); return lp(x/3,br)*e
@mem
def timp(m): t=t_(1.1); f=hz(m); return np.sin(2*np.pi*(f*t+.02*f*np.exp(-t/.03)))*np.exp(-t/.32)+.25*lp(rg.normal(0,1,len(t)),500)*np.exp(-t/.04)
@mem
def tuba(m,d): t=t_(d+.1); f=hz(m); return np.tanh(2.2*np.sin(2*np.pi*f*t)+.6*np.sin(4*np.pi*f*t))*np.minimum(1,t/.02)*np.clip((d+.08-t)/.08,0,1)*.6
AC=dict(Am=(45,[57,60,64]),F=(41,[57,60,65]),C=(48,[55,60,64]),G=(43,[55,59,62]),Dm=(50,[57,62,65]),E=(40,[56,59,64]),Em=(40,[55,59,64]),Bb=(46,[58,62,65]))
def valsa(a,b,acs,bt=.42,v=1,mel=None,cord=0,br=900,cx=1,pz=1,baixo=1):
    t=a;i=0
    while t<b-.05:
        bs,n=AC[acs[i%len(acs)]]; r=(t-a)/max(1e-6,b-a); vv=v(r) if callable(v) else v
        if baixo: poe(t,pizz(bs),.55*vv*pz)
        for k in(1,2):
            if t+k*bt<b:
                for m in n: poe(t+k*bt,pizz(m),.17*vv*pz,.25)
        if mel:
            for (o,m) in mel[i%len(mel)]:
                if t+o*bt<b and m: poe(t+o*bt,caixa(m),.20*vv*cx,-.2)
        if cord:
            d=min(3*bt,b-t); 
            for m in n+[n[1]+12]: poe(t,corda(m,round(d,2),br),.10*vv*cord,(m%3-1)*.4)
            poe(t,corda(bs,round(d,2),420),.22*vv*cord)
        t+=3*bt;i+=1
T1=[[(0,76),(1,81),(2,80)],[(0,81),(1.5,84),(2,83)],[(0,84),(1,79),(2,76)],[(0,80),(1,83),(2,76)]]
T2=[[(0,84),(1,88),(2,91)],[(0,89),(1.5,88),(2,86)],[(0,88),(1,84),(2,81)],[(0,83),(1,86),(2,91)]]
# 0-18,5 curiosa | 18,5-31,8 mais vazia | 31,8-43,7 pomposa | luta | queda
valsa(0,9.7,['Am','F','C','E'],.40,.9,T1); valsa(9.78,11.0,['Dm'],.40,.8,None,1); poe(11.04,timp(41),.5); valsa(11.05,12.5,['C'],.36,1,T2,1,1400); valsa(12.55,16.4,['Am','F','E'],.42,.7,T1); valsa(17.72,18.5,['Am'],.26,.8,T1)
valsa(18.55,30.0,['Am','Dm','E','Am','F','E'],.46,.62,T1,0,900,.8); valsa(28.6,30.9,['E'],.77,.5,None,1.0)
poe(30.96,timp(40),.5); poe(31.8,timp(41),.6); valsa(31.85,42.4,['C','G','F','C'],.34,1,T2,.8,1500,.7); valsa(42.5,43.7,['Dm'],.40,.7,None,.6)
def luta(a,b,acs,bt=.21,v=1):
    t=a;i=0
    while t<b-.02:
        bs,n=AC[acs[(i//8)%len(acs)]]; poe(t,pizz(bs if i%2==0 else n[(i//2)%3]),(.5 if i%2==0 else .26)*v,(-.2,.2)[i%2])
        if i%8==0: poe(t,timp(bs-0 if bs>38 else bs+12),.32*v); [poe(t,corda(m,1.4,1300),.09*v,(m%3-1)*.4) for m in n]
        if i%4==2: poe(t,caixa(n[(i//4)%3]+24),.10*v)
        t+=bt;i+=1
luta(43.75,44.6,['Dm'],.21,.8); valsa(45.5,47.2,['E'],.56,.45,None,.7); luta(47.35,53.1,['Am','F','Dm','E'],.2,1)
valsa(53.2,58.0,['Am','Dm'],.52,.5,T1,.4); luta(58.15,59.55,['Dm'],.175,.8); poe(59.6,corda(40,1.4,500),.35); valsa(61.45,63.9,['Am','E'],.42,.6,T1,0); luta(64.02,64.9,['E'],.15,1.1); poe(65.42,timp(38),.8)
valsa(65.95,72.8,['Am','F','Dm','E'],.56,.55,None,1.1,1000); valsa(72.9,76.3,['Am','E'],.56,.42,T1,.3)
# Treino: silêncio, batida e o tema maior
poe(77.62,timp(48),.7); valsa(77.65,83.85,['C','G','Am','F'],.38,lambda r:.75+.25*r,T2,1.0,1800); 
for o,m in[(0,72),(.14,76),(.28,79),(.42,84),(1.0,84),(1.95,84),(2.09,88),(2.23,91)]: poe(83.95+o,caixa(m),.32); poe(83.95+o,corda(m-12,.5,2600),.16)
poe(83.95,timp(48),.7); poe(85.9,timp(43),.6); valsa(84.4,88.8,['C','F'],.40,.7,None,.9,1700); valsa(88.9,91.8,['Am','F'],.48,.5,T1,.6)
valsa(91.95,98.3,['F','C','G','C','F','G'],.44,lambda r:.55+.35*r,T2,1.0,1500)
# sol: tema cheio
poe(99.0,timp(48),.55); valsa(98.45,103.7,['C','G','Am','F','C'],.42,lambda r:.85+.5*np.sin(min(1,r*1.25)*np.pi*.5),T2,1.7,2600,1.2)
# alerta e marcha
poe(103.75,timp(37),.9); 
def marcha(a,b,ns,bt=.40,v=1):
    t=a;i=0
    while t<b-.03: 
        m=ns[(i//4)%len(ns)]; poe(t,timp(m),.42*v); poe(t,tuba(m,bt*.6),.20*v); poe(t+bt*.5,pizz(m+24),.25*v)
        if i%4==0: [poe(t,corda(m+k,bt*4,900),.14*v,(k%5-2)*.2) for k in(12,15,19)]
        t+=bt;i+=1
poe(103.8,corda(37,2.0,400),.5); marcha(105.95,107.85,[38],.40,.9); valsa(109.3,112.2,['Dm','E'],.48,.6,T1,.8,1200)
marcha(112.35,116.1,[38,41],.36,1.0); poe(112.68,timp(38),.8); valsa(116.2,119.05,['Dm','Bb'],.36,.75,T1,1.1,1100); luta(119.15,123.1,['E','Am'],.19,.85)
t=123.2;i=0
while t<126.85: r=(t-123.2)/3.7; m=[38,41,43][min(2,i//4)]; poe(t,timp(m),.30+.35*r); poe(t,tuba(m,.2),.12+.14*r); poe(t+.17,pizz(m+24),.2+.2*r); t+=.34;i+=1
for m in(50,53,57,62): x=corda(m,3.6,2200); poe(123.25,x*np.linspace(.15,1,len(x))**1.5,.16)
i0=int(126.95*SR); X[i0:i0+int(.12*SR)]*=np.linspace(1,0,int(.12*SR))[:,None]; X[i0+int(.12*SR):int(128.0*SR)]=0
for t0,m in((129.31,45),(129.76,41),(130.53,40)): poe(t0,timp(m),.8); [poe(t0,corda(m+k,.35,1800),.16) for k in(12,19,24)]
for o,m in((0,76),(.16,81),(.32,84),(.48,88)): poe(131.05+o,caixa(m),.3)
i1=int(126.95*SR); seco=X.copy(); rt=t_(1.7); W=np.zeros_like(X)
for c in(0,1): ir=rg.normal(0,1,len(rt))*np.exp(-rt/.38); ir=lp(ir,3800); ir/=np.sqrt((ir**2).sum()); W[:,c]=fftconvolve(X[:,c],ir)[:len(X)]
W[i1+int(.10*SR):int(128.2*SR)]*=.0; Y=seco+.30*W; Y/=np.percentile(np.abs(Y),99.9); np.save('musica.npy',np.tanh(Y).astype(np.float32)); wavfile.write('musica.wav',SR,(np.tanh(Y)*.8*32767).astype(np.int16)); print('musica ok')
