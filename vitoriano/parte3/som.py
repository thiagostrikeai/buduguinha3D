# som.py (parte 3): voz nivelada + efeitos + trilha de musica.py. uso: python3 musica.py; python3 som.py
import json,sys,os
fonte=open('../tutorial/som.py').read().split('t=t_(FIM+2); a=f(')[0]; exec(fonte)  # sintetizadores do capítulo 1
from scipy.ndimage import maximum_filter1d
LEG=json.load(open('legenda.json')); nn=lambda s:s.lower().strip('.,:!?')
def P(p,s,k=0): return [w['a'] for w in LEG if w['p']==p and nn(w['w']).startswith(s)][k]
faixa=lambda t,d,a,b,v,e=1.0:poe(t,(lambda x:x/np.abs(x).max())(f(ru(int(d*SR)),[a,b],'band')*np.sin(np.pi*np.linspace(0,1,int(d*SR))**e)),v)
fogo=lambda t,d,v:faixa(t,d,90,1500,v,.5); boom=lambda t,v=.8:poe(t,bum(.8,170,42,.2),v)
def lanca(t,v=1): poe(t-.14,wh(.26,350,7000),.6*v); poe(t+.02,metal(.35,1900,.06),.16*v)
def golpe(t,v=1): poe(t-.14,wh(.24,350,7000),.65); poe(t,bum(.6,200,45,.13),.75*v); poe(t,metal(.8,1300,.22),.32*v); poe(t+.02,ossos(8,.22),.32*v)
def corte(t,v=1): poe(t-.12,wh(.20,500,8000),.7*v); poe(t,metal(.7,2100,.18),.38*v); poe(t,bum(.45,220,55,.1),.6*v); fogo(t-.02,.5,.30*v)
def ui(t,v=1): poe(t,bri(.6,2000),.15*v); poe(t,bum(.4,260,110,.08),.35*v)
sg=lambda t,n,d,v=.35:[poe(t+i*d,passo(),v,(-.15,.15)[i%2]) for i in range(n)]
t=t_(FIM+2); a=f(ru(len(t)),[90,500],'band'); poe(0,a/np.abs(a).max()*(.7+.3*np.sin(t*.7)),.03)
K=json.load(open('cortes.json')); C=K['L0']; H=K['tH']
_wh=wh
def wh(d,a,b): return _wh(d,a,b) if a<b else _wh(d,b,a)[::-1].copy()  # a>b: varre descendo
def chilro(t,v=.2,a=1100,b=2100,d=.13,p=0): x=t_(d); poe(t,np.sin(2*np.pi*np.cumsum(np.interp(x,[0,d*.4,d],[a,b,a*1.3]))/SR)*np.sin(np.pi*x/d)**.7,v,p)
def pio(t,v=.10,p=.3): [chilro(t+i*.09,v,2900+300*i,3900,.07,p) for i in range(3)]
def agua(t,v=.4,d=.5): faixa(t,d,500,3800,v,.6); [chilro(t+i*.05,.10*v,500+rg.uniform(0,500),1400+rg.uniform(0,900),.06,rg.uniform(-.4,.4)) for i in range(6)]
def gelo(t,v=.4): poe(t,bri(.9,2700),.30*v); poe(t+.05,bri(.7,3400),.22*v); poe(t,metal(.4,3100,.09),.30*v)
def pisao(t,v=1): poe(t,bum(1.1,95,30,.32),1.0*v); poe(t+.01,metal(.35,700,.08),.25*v); faixa(t,.5,60,500,.35*v,.4)
def espadona(t,v=1): poe(t-.30,wh(.42,90,2600),.85*v); poe(t,bum(1.3,125,32,.36),1.05*v); poe(t,metal(1.3,560,.35),.45*v); faixa(t,.7,60,900,.45*v,.4)
def rugido(t,d,v): x=t_(d); f0=np.interp(x,[0,.15*d,d],[70,118,46])*(1+.05*np.sin(2*np.pi*23*x)); s=2*((np.cumsum(f0)/SR)%1)-1; n=rg.normal(0,1,len(x)); y=np.tanh(3*(s*.8+n*.5*(1+.8*np.sin(2*np.pi*31*x)))); y=f(y,[60,1500],'band'); y/=np.abs(y).max(); poe(t,y*np.sin(np.pi*np.linspace(0,1,len(x))**.6)**.7,v)
def asaD(t,v=.5): poe(t,wh(.55,50,520),v)
for i,c in enumerate(C):
    if 0<c<FIM-1: poe(c-.12,wh((.24,.32,.28)[i%3],250,[3600,5000,2600][i%3]),.36,(-.4,.3,0)[i%3])
# 1. voto
x=wh(.7,150,3500); poe(0,x,.45); ui(.05,1.0); poe(0,bum(.8,150,45,.2),.6); poe(1.35,wh(.3,400,6500),.3); poe(K['tEn'],wh(1.2,120,3200),.45); poe(K['tEn']+.32,bri(1.0,1500),.24); poe(K['tAb'],bum(1.0,150,40,.28),.9); poe(K['tAb'],bri(1.4,1300),.26); ui(K['tAb']+.3,.9)
poe(P(1,'o'),bri(1.0,1900),.18); fogo(P(1,'carmesim')-.05,.9,.30)
# 2. lá fora
for t0 in(K['t2']+.50,K['t2b']+.30): poe(t0,passo(),.55); faixa(t0,.25,1500,6000,.12,.5)
faixa(11.60,7.6,300,1600,.05,1.0); pio(12.20,.07,-.4); poe(P(3,'grama')+.05,faixa and f(ru(int(.4*SR)),[1500,7000],'band')*np.sin(np.pi*np.linspace(0,1,int(.4*SR))),.25); poe(P(3,'passarinho')-.05,wh(.3,900,7000),.25,.4); pio(P(3,'passarinho')+.35,.13); pio(14.20,.10); poe(P(3,'sol')-.40,bri(2.6,1200),.20); poe(K['tC2']-.1,wh(.9,200,2600),.35); poe(K['tC2'],bri(2.4,1400),.16); pio(K['tC2']+.5,.10); poe(K['tC3']+.12,wh(.35,500,3000),.22,-.3); pio(K['tC3']+.55,.13,-.2)
# 3. bichinhos
for i in range(9): chilro(20.70+i*.24,.10,[1000,1300,850][i%3],[1900,2400,1600][i%3],.11,(-.4,0,.4)[i%3])
poe(P(5,'oi'),wh(.18,600,6000),.2)
[chilro(K['tAt']+i*.05,.16,1500,900,.16,(-.4,0,.4)[i]) for i in range(3)]; fogo(K['tAt']+.10,.5,.45); poe(K['tH1'],bum(.7,190,50,.16),.85); poe(K['tH1'],ossos(8,.25),.35); fogo(K['tH1']+.05,1.3,.35); poe(27.31,ossos(4,.12),.2)
for i in range(6): chilro(29.81+i*.16,.12,1700,1000,.12,(-.4,.4)[i%2])
poe(K['tMg'],bri(1.0,1500),.26); poe(K['tMg'],bum(.7,150,45,.2),.6)
# 4. roubo dos feitiços
fogo(32.93,.6,.4); poe(33.09,wh(.3,350,7000),.6)
def rouba(t): poe(t-.10,wh(.2,2600,300),.45); poe(t,bri(.9,1800),.28); poe(t,bum(.4,260,80,.09),.45)
def bonk(t,v=1): poe(t-.16,wh(.22,400,7000),.6); poe(t,bum(.5,230,60,.10),.85*v); poe(t,metal(.35,820,.07),.25*v)
fogo(34.01,.5,.3); rouba(K['tR1']); bonk(K['tJ1']); fogo(K['tJ1'],.5,.4); chilro(K['tJ1']+.12,.2,1900,700,.3,.4)
gelo(36.81,.4); rouba(K['tR2']); bonk(K['tJ2']); gelo(K['tJ2'],.8); chilro(K['tJ2']+.12,.2,1600,600,.3,.4)
agua(39.36,.4); rouba(K['tR3']); bonk(K['tR3']+.32); agua(K['tR3']+.32,.5); chilro(K['tR3']+.44,.2,1700,650,.3,.4)
poe(K['tF']+.05,bri(1.2,1600),.2); poe(P(11,'muito'),bum(.5,170,60,.14),.45); [chilro(41.51+i*.7,.06,900,600,.2) for i in range(3)]
ui(43.80); poe(P(12,'mínima'),wh(.4,2200,260)*np.linspace(1,.3,int(.4*SR)),.35); ui(45.85,.8)
# 5. Quebra-Magos
for t0,v in((K['tB1'],.65),(K['tB2'],.95),(K['tB3'],1.6)): pisao(t0,v); poe(t0+.05,metal(.5,820,.12),.18*v)
faixa(K['tB3'],1.1,28,180,.7,.4); x=wh(1.1,70,2600); poe(K['tE3'],x*np.linspace(.15,1,len(x)),.65); faixa(K['tE3'],1.2,40,260,.45,1.4); poe(K['tV']-.05,wh(.4,120,2400),.5); poe(K['tV']+.12,metal(.7,520,.2),.3)
pio(K['tSom']+.2,.08,.5); poe(K['tV'],metal(.6,900,.15),.3); poe(58.65,metal(1.8,480,.6),.24); poe(59.75,bri(1.0,1100),.12); pisao(61.38,.5); ui(62.75,1.1); ui(65.46,.8)
fogo(67.06,.5,.4); poe(67.04,wh(.3,400,6500),.5); poe(K['tFg'],bum(.5,200,70,.1),.55); fogo(K['tFg'],.6,.4); faixa(68.16,1.6,1200,4200,.10,.7)
poe(P(19,'mim')-.02,bum(.5,170,60,.12),.7); poe(P(19,'mim')-.02,metal(.9,640,.25),.4); poe(P(19,'não')-.12,wh(.3,200,3000),.3)
for t0,v in((K['tG1'],1.0),(K['tG2'],1.05)): espadona(t0,v); poe(t0+.03,ossos(9,.3),.4)
poe(73.55,bum(.7,120,42,.18),.75); poe(73.55,ossos(8,.3),.3)
for i in range(7): poe(K['tLe']+.14+i*.36-.08,wh(.12,600,8000),.35); poe(K['tLe']+.14+i*.36,metal(.3,1700,.07),.24); poe(K['tLe']+.14+i*.36,ossos(3,.1),.2)
espadona(K['tD1'],1.0); poe(80.88,bum(.25,75,44,.08),.4); poe(81.13,bum(.2,66,42,.07),.3)
# 6. Carmesim
for t0 in(82.93,83.53,84.08,84.58,84.93): poe(t0,bum(.2,80,48,.07),.5); poe(t0+.15,bum(.2,70,45,.06),.32)
fogo(83.53,1.75,.40); ui(83.73,1); x=wh(1.5,120,3200); poe(83.68,x*np.linspace(.1,1,len(x)),.5)
poe(K['tX'],bum(2.0,130,30,.7),1.1); poe(K['tX'],metal(2.0,520,.6),.5); fogo(K['tX'],2.0,.7); asaD(85.75,.6); asaD(86.42,.5); fogo(87.08,1.0,.3); poe(K['tTd'],wh(.9,200,6000),.7)
def fogoC(t,v=1): poe(t-.14,wh(.22,450,8000),.75*v); poe(t,metal(.8,1500,.2),.42*v); poe(t,bum(.6,190,48,.13),.75*v); fogo(t,.6,.35*v)
fogoC(K['tS1']); fogoC(K['tS2']); poe(P(25,'só'),metal(.5,1300,.1),.16)
poe(94.48,metal(1.4,430,.5),.28); x=wh(.6,80,1500); poe(95.08,x,.5); espadona(K['tG3'],1.25); faixa(K['tG3'],1.6,28,160,.7,.4); poe(K['tG3']+.05,ossos(12,.5),.4)
# 7. pensa
for t0 in(96.88,97.89,98.89,99.89): poe(t0,bum(.2,80,48,.07),.35); poe(t0+.17,bum(.2,70,45,.06),.22)
poe(99.71,ossos(2,.05),.2); poe(P(29,'poderes'),bri(1.2,1700),.26); fogo(100.99,.4,.12); gelo(101.09,.25)
poe(102.26,wh(.6,3000,200),.35); poe(102.41,metal(2.0,420,.7),.18)
for t0 in(K['tPa'],K['tSe']+.22,K['tSe']+.64,K['tSe']+1.06): pisao(t0,.38); poe(t0+.02,bri(.4,2400),.13)
for i in range(12): poe(102.41+i*.48,metal(.08,2700,.015),.12,(-.3,.3)[i%2])
for i in range(3): poe(108.51+i*.36,metal(.5,1600+180*i,.12),.26)
poe(P(31,'chão'),bri(.8,2100),.2)
agua(K['tAg']-.18,.4,.3); agua(K['tAg'],.8,.7); gelo(K['tGe'],1.2); faixa(K['tGe'],.8,2500,8000,.16,.5)
poe(K['tMo']+.05,wh(.6,90,2400),.6); x=wh(.9,60,3400)[::-1].copy(); poe(K['tLt']-.10,x,.55); [poe(K['tLt']+.15+i*.6,bum(.22,72,42,.07),.6) or poe(K['tLt']+.33+i*.6,bum(.2,62,40,.06),.38) for i in range(4)]; faixa(K['tLt'],2.3,300,1500,.10,1); pisao(K['tPi'],.7); poe(K['tPi']-.12,wh(.35,900,5200),.5); [poe(K['tPi']+i*.30,wh(.26,500,3200),.35,(-.5,.5)[i%2]) for i in range(6)]; [poe(K['tPi']+.1+i*.42,metal(.3,1200,.06),.16) for i in range(4)]
pisao(K['tCa'],1.6); poe(K['tCa'],metal(1.4,620,.4),.55); poe(K['tCa']+.12,metal(.9,980,.25),.3); faixa(K['tCa'],1.2,30,200,.6,.4)
# 8. combo
asaD(118.46,.7); poe(118.56,wh(.7,150,4500),.55)
for i,t0 in enumerate(H): fogoC(t0,1.0+.08*i)
fogo(122.17,1.3,.22); poe(K['tVa'],wh(.4,300,5200),.4); fogo(K['tVa']+.15,1.9,.55); poe(K['tEs'],bum(.6,140,50,.18),.6); x=wh(.75,150,6500); poe(K['tFi']-.72,x,.75)
poe(K['tFi'],metal(1.8,1900,.5),.55); poe(K['tFi'],bum(.7,220,55,.14),.8); t1=K['tFi']+.42; poe(t1,bum(2.0,125,28,.7),1.15); poe(t1,metal(1.8,480,.5),.45); fogo(t1,1.4,.7); faixa(t1,1.3,30,150,.7,.4)
poe(K['tVi'],bri(1.8,1500),.24); ui(K['tVi']+.05,1.1); poe(K['tVi']+.2,wh(.25,400,5000),.3); poe(127.26,bri(1.0,1900),.18)
poe(K['tDz'],wh(.3,300,5000),.35); ui(K['tDz']+.05,1); [poe(K['t37']+i*.55,wh(.2,400,3500),.25) for i in range(3)]
I=P(37,'inteligência')
for t0,n,d in((K['t37b']+.1,5,.22),(I+1.05,3,.16),(I+1.65,2,.14)): [poe(t0+i*d,bum(.18,320+30*i,150,.04),.35) or poe(t0+i*d,bri(.3,2200+150*i),.10) for i in range(n)]
for w in('defesa','estamina'): t0=P(38,w)-.04; poe(t0,bum(.5,140,60,.14),.6); poe(t0,metal(.4,430,.1),.24); poe(t0+.14,bum(.4,120,55,.12),.4)
poe(K['t39']+.22,wh(.35,400,6000),.5)
# 9. dragão
x=wh(1.6,45,700); poe(K['tSb'],x*np.linspace(.2,1,len(x)),.85); [asaD(K['tSb']+.15+i*.42,.55+.12*i) for i in range(4)]; faixa(K['tSb'],3.4,26,120,.55,1.2); pio(K['tSb']-.6,.10,-.5)
for i in range(4): poe(143.71+i*.34,bum(.7,62,28,.24),.6)
poe(K['tTa']+.14,bum(.9,120,36,.3),.9); poe(K['tTa']+.18,metal(1.4,340,.45),.45); [poe(K['tTa']+.45+i*.25,metal(.10,2300,.02),.3) for i in range(4)]
faixa(K['tDr'],2.6,30,220,.6,.9); asaD(K['tDr']+.1,.9); asaD(K['tDr']+.8,.8); faixa(K['tDr']+.5,1.6,90,700,.30,1); pisao(K['tLd']+1.15,1.2); faixa(K['tLd']+1.2,1.4,60,500,.35,.6)
rugido(K['tBo']+.12,1.3,.85); fogo(K['tBo']+.45,2.0,.55); x=wh(2.2,70,5200); poe(K['tBo']+.35,x*np.linspace(.05,1,len(x))**1.5,.8); faixa(K['tBo']+.6,1.9,26,120,.6,1.6); fogo(K['tUl'],1.1,.35); fogo(K['tUl']+.9,1.1,.35)
ui(149.35,1.2)
for i in range(3): poe(K['tUl']+i*.12,wh(.14,500,5000),.3,(-.4,0,.4)[i]); poe(K['tUl']+.1+i*.12,metal(.3,1500+250*i,.05),.3); poe(K['tUl']+.1+i*.12,bum(.25,210,85,.05),.4)
# 10. classes
for t0 in(K['t42'],K['t43'],K['t44']): poe(t0,bri(1.0,1700),.2); poe(t0+.06,bum(.5,170,60,.14),.5)
te=P(42,'escudo')-.10; poe(te,wh(.5,200,4200),.45); poe(te+.06,bri(1.8,850),.34); faixa(te+.1,2.6,180,420,.16,.5); tg=P(42,'qualquer')-.04; fogo(tg-.5,1.4,.6); poe(tg,bri(1.6,620),.42); poe(tg,bum(.9,150,40,.26),.95); poe(tg+.02,wh(.4,5000,300),.35); [pisao(P(42,'fico')-.05+i*.5,.35) for i in range(2)]
tl=P(43,'levanto')-.06; faixa(tl,1.0,40,300,.6,.7); poe(tl,wh(.9,100,1400),.45); [poe(tl+.1+i*.13,ossos(3,.08),.22,(-.5,.5)[i%2]) for i in range(5)]; [chilro(tl+.5+i*.1,.08,900,1500,.16,(-.4,0,.4)[i]) for i in range(3)]; [poe(t0,bum(.3,210,70,.07),.45) for t0 in K['tE3b'][:3]]; golpe(K['tE3b'][3],.9); poe(K['tE3b'][3]+.02,bum(.9,110,36,.3),.8)
tn=P(44,'ninguém')-.06; [poe(tn+i*.26-.05,wh(.20,600,9000),.75,(-.6,.6)[i%2]) for i in range(4)]; faixa(167.59,4.2,700,3000,.10,1)
for t0 in(P(44,'dói')-.04,P(44,'dobro')-.04): poe(t0-.1,wh(.15,500,7000),.4); poe(t0,bum(.5,200,55,.12),.8); poe(t0,ossos(5,.15),.3)
# 11. ele tá vindo
[asaD(172.09+i*.22,.7) for i in range(4)]; x=wh(1.0,60,3000); poe(172.19,x*np.linspace(.2,1,len(x)),.8); rugido(172.89,1.2,.45); fogo(172.1,3.2,.45); faixa(173.09,2.2,30,160,.5,1)
[poe(K['tFA']+i*.10-.05,wh(.22,400,6500),.45,(-.5,.5,0)[i]) for i in range(3)]; Lz=[w['a'] for w in LEG if w['p']==45]
for t0,k in((Lz[-4],150),(Lz[-3],170),(Lz[-1],190)): poe(t0,bum(.45,k,48,.1),.65)
poe(Lz[-1]+.45,bri(.6,2300),.18)
# mistura
N=int(FIM*SR); v=np.zeros(N); m=min(N,len(nar)); v[:m]=nar[:m]; tt=np.arange(N)/SR
# nivela as falas: aproxima cada linha de -19 dB (65% do caminho), sem mexer em velocidade nem tom
Lp={}
for w in LEG: Lp.setdefault(w['p'],[]).append(w)
gx=[];gy=[]
for W in sorted(Lp.values(),key=lambda W:W[0]['a']):
    a0,b0=W[0]['a'],W[-1]['b']; y=v[int(a0*SR):int(b0*SR)]; r=np.array([np.sqrt((y[i:i+2400]**2).mean()) for i in range(0,max(1,len(y)-2400),2400)]); l=20*np.log10(np.sqrt((r[r>r.max()*.15]**2).mean())); g1=min(9,.65*(-19-l)); gx+=[a0-.06,b0+.04]; gy+=[g1,g1]
v*=10**(np.interp(tt,gx,gy)/20)
e=np.convolve(np.abs(v),np.ones(4800)/4800,'same'); duck=1-.35*np.clip(e/.08,0,1)
G=X[:N]*.55*duck[:,None]; q1=np.interp(tt,[84.95,85.10,85.31,85.35,146.96,147.24,148.90,149.20,172.69,172.89,175.19,175.39],[1,.05,.05,.9,1,.85,.85,1,1,.65,.65,1]); G*=q1[:,None]
e2=maximum_filter1d(np.convolve(np.abs(v),np.ones(2400)/2400,'same')[::480],50); e2=np.interp(np.arange(N),np.arange(len(e2))*480,np.convolve(e2,np.ones(40)/40,'same'))
mu=wavfile.read('musica.wav')[1].astype(float)/32768; M=np.zeros((N,2)); m=min(N,len(mu)); M[:m]=mu[:m]  # trilha composta (musica.py)
q2=np.interp(tt,[84.95,85.13,85.31,85.33,87.00,87.28,91.08,91.28,114.99,115.25,118.28,118.46,124.80,124.97,171.99,172.19,175.29,175.49],[1,0,0,1,1,.75,.75,1,1,.8,.8,.75,.75,1,1,.75,.75,1]); M*=(.36*(1-.38*np.clip(e2/.06,0,1))*q2)[:,None]; M[-int(.35*SR):]*=np.linspace(1,0,int(.35*SR))[:,None]
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
for n,a,b in(('voto',0,5),('sol',12,18),('bichos',20,24),('roubo',32.91,40),('gigante',52,56),('hit1',72.38,73.35),('explode',85.36,87),('acertei',89.28,91),('slam',95.78,97),('pensa',98,108),('opa',116,119),('combo',119.36,123),('final',124.97,126.26),('xp',128.26,136),('rugido',146.96,148.65),('classes',152,166),('fim',172.19,175.49)): i,j=int(a*SR),int(b*SR); print(f'{n:9} voz {db(v[i:j]):6.1f} musica {db(M[i:j]):6.1f} efeitos {db(G[i:j]):6.1f}')
Y=np.tanh((v[:,None]*.95+G+M)*1.1)*.86; Y[-3000:]*=np.linspace(1,0,3000)[:,None]; wavfile.write('som_filme.wav',SR,(Y*32767).astype(np.int16)); print('ok',FIM)
