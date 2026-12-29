# som.py: efeitos. uso: python3 som.py abertura|tudo
import numpy as np,json,sys
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
SR=48000; rg=np.random.default_rng(5); T=json.load(open('tempos.json')); C=json.load(open('cortes.json')); nar=wavfile.read('narracao.wav')[1]/32768; FIM=T['fim']; X=np.zeros((int((FIM+4)*SR),2))
t_=lambda d:np.arange(int(d*SR))/SR; ru=lambda n:rg.normal(0,1,n); f=lambda x,a,k:sosfilt(butter(2,a,k,fs=SR,output='sos'),x)
def poe(t,x,v=1,p=0):
    i=max(0,int(t*SR)); x=x[:len(X)-i]; X[i:i+len(x)]+=np.stack([x*np.sqrt((1-p)/2),x*np.sqrt((1+p)/2)],1)*1.414*v
def wh(d=.3,lo=250,hi=3600): t=t_(d)/d; x=f(ru(len(t)),[lo,hi],'band')*np.sin(np.pi*t**1.5)**2; return x/np.abs(x).max()
def bum(d,a,b,c): t=t_(d); return np.tanh(3*np.sin(2*np.pi*np.cumsum(b+(a-b)*np.exp(-t/.07))/SR)*np.exp(-t/c))
def metal(d,b,c): t=t_(d); x=sum(np.sin(2*np.pi*b*k*t+rg.random()*6)*np.exp(-t/(c/(1+.5*i)))/(1+.6*i) for i,k in enumerate([1,1.47,2.09,2.56,3.41,4.33]))+f(ru(len(t)),[2500,9000],'band')*np.exp(-t/.015)*1.2; return x/np.abs(x).max()
def sino(b=196,d=3.2): t=t_(d); return sum(a*np.sin(2*np.pi*b*k*t)*np.exp(-t/c) for k,a,c in [(1,1,1.3),(2,.7,.9),(2.4,.55,.7),(3,.35,.5),(4.5,.25,.3),(.5,.6,1.6)])/3
def ossos(n=9,d=.45):
    x=np.zeros(int((d+.15)*SR))
    for _ in range(n):
        t=t_(.07); k=rg.uniform(900,2400); y=(np.sin(2*np.pi*k*t)+.5*np.sin(2*np.pi*k*1.58*t))*np.exp(-t/.012); i=int(rg.random()**1.6*d*SR); x[i:i+len(y)]+=y*rg.uniform(.4,1)
    return x/np.abs(x).max()
def bri(d=1.0,b=1800): 
    x=np.zeros(int((d+.6)*SR))
    for i in range(14): t=t_(.5); y=np.sin(2*np.pi*b*2**(rg.choice([0,2,4,7,9,12,14])/12)*t)*np.exp(-t/.12); j=int(i/14*d*SR); x[j:j+len(y)]+=y*(.4+.6*i/14)
    return x/np.abs(x).max()
def passo(): t=t_(.14); return f(ru(len(t)),[500,3200],'band')*np.exp(-t/.03)*.4+np.sin(2*np.pi*85*t)*np.exp(-t/.03)*.9
t=t_(FIM+2); a=f(ru(len(t)),[90,500],'band'); poe(0,a/np.abs(a).max()*(.7+.3*np.sin(t*.7)),.035)
def abertura():
    poe(-.0,wh(.8,180,2400),.35,-.4)
    for i in range(7): poe(.02+i*.172,passo(),.35,-.4+i*.06)
    poe(1.55,wh(.24,500,6500),.6); poe(1.75,metal(.7,1300,.18),.35); poe(1.75,bum(.5,190,48,.12),.6)
    poe(2.25,wh(.35,200,2200),.4); poe(2.65,bum(.45,140,46,.11),.55); poe(2.65,ossos(16,.6),.45)
    poe(4.08,wh(.26),.5,.3); poe(4.9,wh(.18,500,6000),.45)
    poe(6.30,wh(.32,300,5200),.55,.5); poe(6.62,metal(.6,1180,.2),.35); poe(6.62,bum(.45,190,48,.11),.5); poe(6.66,ossos(8,.3),.3)
    poe(7.05,wh(.22),.45,-.3); poe(7.38,wh(.2,500,5500),.5,.4); poe(7.56,bum(.3,260,90,.06),.55); poe(7.56,ossos(12,.35),.5)
    poe(7.98,wh(.26),.5,.3)
    for i in range(4): x=f(ru(int(.11*SR)),[1800,6000],'band')*np.sin(np.pi*np.linspace(0,1,int(.11*SR))); poe(8.12+i*.155,x/np.abs(x).max(),.13,.2)
    poe(9.66,wh(.28),.45); poe(10.2,wh(.85,150,1800),.3); poe(10.88,wh(.18,600,7000),.6); poe(11.04,bum(.9,190,42,.24),.8); poe(11.04,metal(1.1,1560,.35),.35); poe(11.45,bri(.8),.13)
    poe(12.4,wh(.3,200,4200),.5); poe(12.6,wh(1.6,120,1500),.3)
    poe(15.42,wh(.2),.35); poe(15.86,wh(.3,200,2600),.35); poe(16.16,bum(.5,140,46,.12),.6); poe(16.16,ossos(18,.6),.5)
    poe(16.34,wh(.24),.45); poe(16.48,sino(),.62); poe(16.98,sino(),.5)
    poe(17.32,wh(.26),.45); poe(17.42,wh(.4,300,5000)*np.linspace(.2,1,int(.4*SR)),.35); poe(17.72,bri(.7,1500),.2); poe(17.72,bum(.5,200,60,.12),.45); poe(17.5,ossos(12,.25),.35)
abertura()
if sys.argv[1]=='tudo':
    for i,c in enumerate(C):
        if c>18: poe(c-.13,wh(.24 if i%3 else .32,250,[3600,5000,2600][i%3]),.30,(-.4,.3,0)[i%3])
    s=lambda i:C[i-1]
    poe(s(12)+2.35,metal(.7,900,.2),.4); poe(s(13)-.3,bum(1.0,70,38,.4),.4); poe(s(14)+.2,bri(.6,2200),.12); poe(s(20)+.2,wh(.35,120,1600),.6)
    for k in(23,24): poe(s(k)+.35,wh(.25,200,4200),.5)
    poe(s(23)+.5,metal(.4,800,.1),.25); poe(s(28)+.15,wh(.3),.5); poe(s(28)+.5,bum(.7,150,42,.2),.8); poe(s(28)+.5,metal(.9,620,.2),.35)
    poe(s(33)+.8,bri(1.6,1300),.16); poe(s(35)-.05,bri(1.0,1700),.2); poe(s(35),bum(.8,180,50,.2),.4); poe(s(36)+.3,bri(.7,2400),.14); poe(s(38)-.2,bum(1.4,60,36,.5),.5); poe(s(41)+.3,bri(1.6,1900),.12)
    x=f(ru(int(2.6*SR)),[30,160],'band'); x*=np.sin(np.pi*np.linspace(0,1,len(x)))**.6; poe(s(43),x/np.abs(x).max(),.6)
    for i in range(6): poe(s(44)+i*.42,bum(.25,110,55,.07),.35); 
    for i in range(5): poe(s(51)+i*.38,bum(.25,120,55,.07),.5)
    poe(s(46),sino(330,2),.3); poe(s(47),bum(1.0,150,40,.3),.55); poe(s(48),bri(1.2,900),.14); poe(s(49)+.3,wh(.6,300,2400),.4)
    for i in range(3): poe([w['a'] for w in json.load(open('legenda.json')) if w['p']==52][-4+i+(1 if i==2 else 0)],bum(.4,170,48,.1),.6)

if sys.argv[1]=='filme':
    CT=[18.52,20.18,21.8,23.6,26.5,28.0,29.98,31.8,33.24,34.36,35.88,38.48,40.5,42.5,43.72,45.45,47.3,49.2,50.28,51.35,52.1,53.13,55.35,55.78,56.21,56.64,58.1,59.6,61.4,64.02,65.92,68.45,70.95,72.88,74.55,78.02,81.18,83.88,86.6,88.86,91.9,93.3,95.95,98.4,99.75,102.4,105.98,107.9,109.28,112.3,114.4,116.2,117.32,119.1,121.62,123.2,124.27,128.02]
    for i,c in enumerate(CT): poe(c-.12,wh((.24,.32,.28)[i%3],250,[3600,5000,2600][i%3]),.36 if c not in(102.4,74.55) else .15,(-.4,.3,0)[i%3])
    corr=lambda t,v=.25:[poe(t+i*.05,metal(.25,1700+rg.uniform(-400,500),.04),v*rg.uniform(.5,1),.2) for i in range(7)]
    boom=lambda t,v=.8:poe(t,bum(.8,170,42,.2),v)
    poe(20.4,metal(.8,1500,.25),.18); corr(22.1); corr(23.0); poe(26.6,bri(1.2,2200),.12); corr(28.3,.18)
    boom(30.96,.8); poe(30.96,metal(1.2,900,.35),.5); corr(31.0,.4); 
    x=f(ru(int(1.2*SR)),[60,420],'band')*np.sin(np.pi*np.linspace(0,1,int(1.2*SR))); poe(31.8,x/np.abs(x).max(),.5); boom(31.86,.6); poe(32.2,bri(1.0,1500),.10)
    poe(33.9,bri(.5,2600),.14); poe(34.7,wh(.3,400,6500),.55); poe(34.86,metal(1.1,1900,.4),.32)
    for t in(36.3,36.8,41.0,41.5,42.0): poe(t,ossos(4,.12),.12,.3)
    for t in(43.1,43.3,43.5,46.2): poe(t,passo(),.3)
    poe(43.95,wh(.6,120,1400),.4); poe(44.52,wh(.34,300,7000),.85); poe(44.62,metal(.8,2300,.2),.18)
    for i in range(6): poe(47.5+i*.27,passo(),.4,(-.2,.2)[i%2]); poe(47.5+i*.27,ossos(3,.08),.12)
    for i in range(4): poe(49.3+i*.23,passo(),.35)
    for t,a in((50.80,1),(51.55,.8),(52.38,1)): poe(t-.14,wh(.28,350,7000),.75); poe(t,bum(.6,190,45,.13),.7*a); poe(t,metal(.8,1300,.22),.35*a)
    poe(52.15,wh(.3,200,2600),.45); poe(52.85,ossos(8,.2),.3); poe(53.13,bum(.8,110,38,.3),.45); poe(53.2,wh(1.4,120,1200),.22)
    for i in range(3): poe(55.40+i*.43,wh(.2,500,6500),.45); poe(55.50+i*.43,metal(.4,1400+200*i,.1),.25)
    poe(57.0,ossos(3,.08),.3); poe(57.15,ossos(3,.08),.3); poe(58.3,wh(.5,200,3000),.35); poe(59.9,bum(1.2,60,38,.5),.35)
    x=f(ru(int(.5*SR)),[200,1400],'band')*np.sin(np.pi*np.linspace(0,1,int(.5*SR))); poe(62.75,x/np.abs(x).max(),.35); poe(63.0,bum(.3,150,70,.07),.5)
    for i in range(4): poe(64.08+i*.21,passo(),.55); poe(64.08+i*.21,metal(.2,1600,.04),.15)
    poe(64.95,bum(.3,220,80,.06),.6); poe(65.0,wh(.42,200,4000),.6); boom(65.42,1.0); poe(65.42,metal(1.4,700,.4),.5); [poe(65.55+i*.13,metal(.4,1500-150*i,.08),.25/(1+i*.4)) for i in range(4)]
    for i in range(5): poe(73.0+i*.33,passo(),.18)
    poe(79.0,bri(1.8,1400),.16); poe(80.2,wh(.8,300,6000),.45); poe(83.95,bri(1.1,1900),.2); poe(83.95,bum(.6,190,55,.15),.45); poe(85.93,bri(.6,2300),.17)
    poe(86.95,wh(.5,400,6500),.45); poe(87.40,metal(1.6,2100,.6),.35); poe(87.42,bri(.9,2500),.14); poe(90.2,bri(.6,2600),.16); poe(90.22,ossos(3,.06),.25)
    x=f(ru(int(1.3*SR)),[60,380],'band')*np.sin(np.pi*np.linspace(0,1,int(1.3*SR))); poe(92.1,x/np.abs(x).max(),.45); poe(92.3,bum(.8,90,40,.25),.35)
    for t in(98.5,98.95): poe(t,passo(),.5)
    poe(99.9,bri(2.2,1500),.12)
    x=f(ru(int(2.9*SR)),[30,170],'band'); x*=np.sin(np.pi*np.linspace(0,1,len(x)))**.5; poe(103.75,x/np.abs(x).max(),.75); boom(103.75,.7)
    for i in range(9): poe(103.95+i*.24,bum(.22,rg.uniform(120,230),70,.05),rg.uniform(.25,.5),rg.uniform(-.6,.6))
    for a,b in((105.98,107.9),(123.2,126.8)):
        t=a
        while t<b: poe(t,bum(.25,120,55,.07),.42); poe(t+.01,metal(.25,1200,.05),.16); t+=.40 if a<110 else .34
    for i in range(3): poe(109.8+i*.3,wh(.2,400,6000),.4,(-.5,.5,0)[i]); poe(109.95+i*.3,bum(.3,240,90,.07),.4); poe(109.95+i*.3,bri(.3,2200),.10)
    fogo=lambda t,d,v:poe(t,(lambda x:x/np.abs(x).max())(f(ru(int(d*SR)),[90,1500],'band')*np.sin(np.pi*np.linspace(0,1,int(d*SR))**.5)),v)
    boom(112.68,.9); fogo(112.55,1.7,.4); poe(114.92,bum(.5,200,46,.12),.75); poe(114.92,metal(.7,1000,.2),.4); fogo(114.95,.6,.4); poe(115.45,wh(.28,350,7000),.7); boom(115.58,.9); poe(115.58,metal(1.2,800,.35),.45)
    poe(116.55,bri(1.0,1200),.17); poe(116.5,wh(.6,200,2600),.35); poe(118.2,wh(.25,300,6500),.5); poe(118.35,bum(.6,320,60,.15),.6); poe(118.35,bri(.7,2100),.18)
    for t0 in(119.52,121.22):
        for i in range(9): poe(t0+i*.085+rg.uniform(0,.03),wh(.09,700,4200),.32*rg.uniform(.5,1),rg.uniform(-.7,.7))
    poe(121.9,wh(.22,500,7500),.6); poe(122.02,metal(.9,2000,.3),.35)
    poe(124.3,wh(2.6,120,1800),.3); boom(126.92,.55)
    for t,k in((129.31,150),(129.76,170),(130.53,190)): poe(t-.12,wh(.22,400,6500),.45); poe(t,bum(.45,k,48,.1),.6)
    poe(131.02,bri(.6,2300),.18)
fim=18.6 if sys.argv[1]=='abertura' else 3166/24; N=int(fim*SR); v=np.zeros(N); m=min(N,len(nar)); v[:m]=nar[:m]; 
e=np.convolve(np.abs(v),np.ones(4800)/4800,'same'); duck=1-.35*np.clip(e/.08,0,1)
Y=v[:,None]*.95+X[:N]*(.62 if sys.argv[1]!='filme' else .55)*duck[:,None]
if sys.argv[1]=='filme':
    from scipy.ndimage import maximum_filter1d
    e2=maximum_filter1d(np.convolve(np.abs(v),np.ones(2400)/2400,'same')[::480],50); e2=np.interp(np.arange(N),np.arange(len(e2))*480,np.convolve(e2,np.ones(40)/40,'same')); tt=np.arange(N)/SR
    lp=wavfile.read('loop.wav')[1].astype(float); P=2757070; F=2400; M=np.zeros((N+P+F,2)); k=np.linspace(0,1,F)[:,None]; c=lp[:P+F].copy(); c[:F]*=k; c[P:]*=1-k  # emenda no ponto exato da frase
    for i in range(0,N,P): M[i:i+P+F]+=c
    M[:F]+=lp[:F]*(1-k); M=M[:N]*(.112*(1-.5*np.clip(e2/.06,0,1)))[:,None]
    M[-int(.35*SR):]*=np.linspace(1,0,int(.35*SR))[:,None]
    print('emenda dB antes/depois',[round(20*np.log10(np.sqrt((lp[j:j+4800]**2).mean())),1) for j in(P-4800,0)])
    db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
    for n,a,b in(('abertura',0,18),('chegada',32,43),('luta',47,53),('silencio',76.65,77.1),('treino',78,83),('sol+paz',99,103.6),('guarda',106,112),('evolucoes',112.4,123),('para',127.1,127.9)): i,j=int(a*SR),int(b*SR); print(n,'voz %.1f musica %.1f efeitos %.1f'%(db(v[i:j]),db(M[i:j]),db(X[i:j]*.62)))
    Y=Y+M
Y=np.tanh(Y*1.1)*.86; Y[-3000:]*=np.linspace(1,0,3000)[:,None]; wavfile.write(f'som_{sys.argv[1]}.wav',SR,(Y*32767).astype(np.int16)); print('ok',fim)
