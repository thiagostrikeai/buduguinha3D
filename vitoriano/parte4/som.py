# som.py (parte 4): voz nivelada + efeitos + trilha de musica.py. uso: python3 musica.py; python3 som.py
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
K=json.load(open('cortes.json')); C=K['L0']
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

w=P
def fogoC(t,v=1): poe(t-.14,wh(.22,450,8000),.75*v); poe(t,metal(.8,1500,.2),.42*v); poe(t,bum(.6,190,48,.13),.75*v); fogo(t,.6,.35*v)
def adagaS(t,v=1,p=0): poe(t-.10,wh(.16,900,9500),.6*v,p); poe(t,metal(.5,2900,.12),.36*v,p); poe(t,bum(.35,260,70,.08),.55*v)
def voa(t,d,v=1,p=0): faixa(t,d,1800,6000,.16*v,1); [poe(t+i*.07,wh(.06,1500,7000),.16*v,p) for i in range(int(d/.07))]
def tele(t,v=1,p=0): poe(t-.05,wh(.22,6500,700),.5*v,p); poe(t,bri(.7,2500),.24*v,p); poe(t,bum(.35,420,90,.07),.45*v,p)
def tique(t,n,d,v=.2): [poe(t+i*d,metal(.09,(2700,2200)[i%2],.016),v,(-.3,.3)[i%2]) for i in range(n)]
def placaS(t): ui(t,1.0)
def dano(t,v=1): poe(t,bum(.35,150,55,.10),.6*v); poe(t+.03,wh(.4,1600,200),.3*v)
def ronco(t,v=.2): faixa(t,.9,60,260,v,1)
def gonzo(t,v=1): pisao(t,v)
# 1. voto
rugido(0,1.0,.8); fogo(0,2.2,.75); boom(.02,.8); x=wh(1.0,90,4200); poe(.42,x*np.linspace(.2,1,len(x)),.9); fogo(1.0,.9,.9); poe(1.28,wh(.34,7000,260),1.0); poe(1.35,bum(.9,150,38,.28),.8); poe(1.95,wh(.35,2600,200),.5); faixa(1.9,2.0,60,420,.22,1); boom(K['tTr']+.32,.9); poe(K['tTr']+.34,bri(1.2,1300),.28); poe(K['tTr']+.34,wh(1.0,120,2800),.4); poe(w(0,'caídos',1)-.05,bum(1.0,150,40,.28),.9)
def surge(t,d,v=1): faixa(t,d,26,190,.8*v,.7); poe(t,wh(d,60,1500),.5*v); poe(t+.05,bum(1.0,85,28,.35),.8*v); poe(t+d*.86,bri(.9,900),.30*v); poe(t+d*.86,wh(.25,3800,300),.45*v)
poe(w(1,'exército')-.1,wh(.3,300,4500),.3)
poe(K['tAr'],bum(1.5,130,34,.45),1.1); poe(K['tAr']-.1,wh(.3,300,7000),.6); faixa(K['tAr'],.9,60,900,.5,.5)
for i in range(7): chilro(K['tNa']+.35+i*.19,.05,4100,4300,.07,.5)   # grilo
pio(K['tNa']+.55,.10,-.3); pio(K['tNa']+.95,.08,.2)
faixa(w(4,'quis')+.0,.25,300,900,.05,1)
# levante-se
boom(w(4,'levante')-.02,.95); surge(K['tLv']+.15,(K['t5']-K['tLv'])*.95); [poe(K['tLv']+.5+i*.2,metal(.4,600+90*i,.1),.24,(-.4,.4)[i%2]) for i in range(7)]; pisao(K['tLv']+.84*(K['t5']-K['tLv']),1.0)
poe(K['t5']+.15,bri(1.4,900),.34); poe(K['t5']+.15,bum(.8,120,40,.25),.8); placaS(w(5,'quebra')); dano(w(5,'sessenta'),1.2); poe(w(5,'sessenta'),ossos(6,.3),.3)
# fogo
poe(K['tFo']-.05,wh(.4,200,2600),.5); fogo(K['tFo']+.1,2.0,.6); x=wh(1.9,70,4200); poe(K['tFo']+.15,x*np.linspace(.1,1,len(x)),.7); ti=K['t7']+.28; boom(ti,1.1); fogo(ti,3.0,.6); poe(ti,metal(1.6,520,.45),.5); faixa(ti,3.0,80,900,.35,.6)
poe(w(8,'levantem')-.02,bum(.7,140,42,.2),.85); poe(w(8,'levantem'),bri(1.0,1200),.2)
for i in range(3): surge(K['t9']+i*.13,.62,.42); chilro(K['t9']+.62+i*.13,.19,[900,1200,800][i],[1900,2400,1700][i],.16,(-.4,0,.4)[i])
sg(K['tCr']+.1,12,.11,.16); placaS(w(9,'três')); dano(w(9,'quinze'),.9)
for i in range(7): chilro(w(10,'quinze')+.1+i*.22,.09,[1000,1300,850][i%3],[1900,2400,1600][i%3],.11,(-.4,0,.4)[i%3])
chilro(w(10,'pelo')+.2,.12,1300,1900,.25,.3)
# atropelo

poe(K['t11b'],bum(2.0,130,30,.7),1.1); fogo(K['t11b'],2.2,.65); asaD(K['t11b']+.5,.7); asaD(K['t11b']+1.1,.6); placaS(w(11,'despertado')-.05)
fogo(K['t12'],3.8,.13); poe(w(12,'gênios')-.08,wh(.2,400,6000),.4)
# esse mesmo golpe: carga, corrida, explosão, joelhos, espada
rugido(K['t45']-.05,.7,.7); fogo(K['t45'],2.6,.35); poe(w(46,'é')-.05,wh(.22,400,6000),.4); [pisao(K['tRn']+.08+i*.2,.42) for i in range(5)]; x=wh(.86,80,4600); poe(K['tRn']+.26,x*np.linspace(.15,1,len(x)),.9); rugido(K['tRn']+.1,.5,.4); poe(K['tRn']+.26,bum(.6,190,50,.2),.8)
ti=K['tIm']; boom(ti,1.25); fogo(ti,1.7,.8); poe(ti,metal(1.6,520,.45),.6); faixa(ti,1.8,60,900,.45,.5); poe(K['tSd'],wh(1.3,300,2600),.45); faixa(K['tSd'],1.5,500,3400,.22,.6); [poe(K['tCo2']+i*.16,passo(),.55,(-.2,.2)[i%2]) for i in range(12)]; ronco(K['tCo2'],.3); boom(w(47,'fogo')-.10,.6); fogoC(w(47,'fogo')-.08,.8); fogo(w(47,'fogo')-.08,1.5,.5)
faixa(K['tIg'],K['tEp']-K['tIg'],1800,7000,.30,.7); ta=K['tAg']; x=wh(1.15,45,2600); poe(ta,x*np.linspace(.1,1,len(x))**1.5,1.0); poe(ta,bum(.7,90,34,.3),.7); poe(ta+.1,metal(1.1,420,.5),.28); [poe(ta+.15+i*.36,bum(.22,78,46,.07),.7) for i in range(3)]; pisao(K['t13']-.02,.9)
# o combo
def ataque(t0,tc): asaD(t0,.7); x=wh(tc-t0,130,5000); poe(t0,x*np.linspace(.2,1,len(x)),.6)
ataque(K['t13'],K['tT1']); poe(K['tT1'],metal(1.8,1700,.5),.55); boom(K['tT1'],1.3); poe(K['tT1'],bum(1.4,150,30,.35),.6); faixa(K['tT1'],.8,30,220,.4,.4); fogo(K['tT1'],1.5,.6); faixa(K['tT1']+.2,1.3,200,900,.14,1)
tl=K['tL14']; rugido(K['t14'],.5,.6); poe(tl,bum(2.0,105,24,.6),1.15); faixa(tl,1.5,28,260,.55,.4); poe(tl+.02,metal(1.3,360,.4),.4); poe(tl+.12,ossos(16,.8),.45); placaS(tl+.10); fogo(K['t15'],2.6,.12)
# relógio
tique(K['tCk'],7,.12,.45); poe(K['tCk'],bum(.9,110,36,.3),.8); x=wh(.85,3500,120); poe(K['tCk'],x,.45)
y=nar[int((K['tCk']-2.75)*SR):int((K['tCk']-.05)*SR)][::-1][::2]*np.linspace(.6,1,len(nar[int((K['tCk']-2.75)*SR):int((K['tCk']-.05)*SR)][::2])); poe(K['tRw'],y[:int(1.30*SR)],.55)
faixa(K['tRw'],1.33,900,6000,.22,.8); [poe(K['tRw']+i*.17,wh(.16,5200,500),.35,(-.5,.5)[i%2]) for i in range(8)]; tique(K['tRw'],16,.08,.22); poe(K['t16']-.06,bum(.4,240,60,.09),.7)

poe(K['t17'],bri(1.6,700),.3); tique(K['t17'],9,.25,.2); placaS(w(17,'tempo')); rugido(w(17,'restaurado')+.45,1.1,.35); poe(w(17,'restaurado')+.15,bri(.9,1600),.2)
pisao(w(18,'roubo')-.02,.5); poe(w(19,'o')-.10,wh(.22,300,8000),.7); poe(w(19,'o')+.05,metal(1.2,620,.35),.3); poe(w(20,'eu')-.1,metal(.8,520,.2),.25); poe(w(20,'mim')-.05,metal(.9,640,.25),.35)
espadona(K['tQg'],1.2); rugido(K['tQg']+.05,.8,.8); poe(K['tPa'],wh(.45,120,900),.4); faixa(K['tPa'],.5,60,400,.3,1); x=wh(.44,90,5200); poe(K['tSl']-.44,x*np.linspace(.15,1,len(x)),1.0)
ts=K['tSl']; poe(ts,bum(2.4,120,26,.8),1.3); poe(ts,wh(.16,2500,9500),.7); faixa(ts,1.6,26,160,.9,.4); fogo(ts,1.3,.6); poe(ts,metal(1.4,430,.4),.4); poe(ts+.05,ossos(14,.5),.45)
# um de vida
[poe(K['t21']+.5+i*.95,bum(.2,76,46,.07),.42) or poe(K['t21']+.68+i*.95,bum(.2,66,43,.06),.28) for i in range(6)]; faixa(K['t21'],6.0,200,900,.05,1)
rugido(K['tMo'],.8,.5); fogo(K['tMo']+.1,.85,.5); x=wh(.95,70,4800); poe(K['tMo'],x*np.linspace(.1,1,len(x)),.7)
tj=K['tJ']+.14; poe(tj,bum(1.4,110,34,.4),.8); poe(tj,wh(1.3,2600,180),.45); [poe(tj+i*.28,wh(.24,400,3600),.42,(-.5,.5)[i%2]) for i in range(4)]; poe(tj,bri(2.0,1500),.2); pisao(K['t23']+.16,.55); poe(K['t23']+.17,passo(),.7); poe(K['t23']+.1,bri(1.2,1900),.10); faixa(K['t23'],3,300,1200,.05,1)

# adaga no olho
tr=K['t24c']+.52; poe(tr-.42,metal(.6,3100,.15),.25); poe(tr-.12,wh(.24,500,9000),.75); voa(tr,K['tEy']-tr,1.3); x=wh(K['tEy']-K['tAj'],200,6500); poe(K['tAj'],x*np.linspace(.1,1,len(x)),.55); te=K['tEy']; poe(te,bri(1.6,2900),.42); poe(te,metal(1.6,2300,.5),.55); boom(te,1.1); [poe(te+.05+i*.06,bri(.5,3000+rg.uniform(-600,900)),.13,rg.uniform(-.6,.6)) for i in range(9)]
rugido(te+.55,1.5,.8); [poe(te+.9+i*.21,metal(.25,900+rg.uniform(0,900),.05),.2) for i in range(7)]
# a luta
poe(K['t26'],metal(1.0,1500,.3),.25); fogo(K['t26'],.8,.3); [pisao(K['t26b']+.05+i*.19,.45) for i in range(4)]; tb=K['t26b']+.75; pisao(tb,1.3); poe(tb,metal(1.5,560,.4),.55); rugido(tb+.05,.9,.4); faixa(tb,2.4,40,240,.22,1)
agua(w(28,'água')-.04,.8,.8); chilro(w(28,'gotinha')+.1,.16,900,1900,.2); gelo(w(28,'gelo')-.04,1.0); faixa(w(28,'gelo'),.7,2500,8000,.18,.5); chilro(w(28,'geladinho')+.1,.16,1200,2400,.2)
faixa(K['t28c'],K['tCo']-K['t28c']+.4,1400,5200,.22,.7); poe(K['t28c'],wh(1.4,250,3000),.4); chilro(w(29,'brasinha')+.1,.18,800,1700,.2); boom(w(29,'fogo')-.05,.7); fogo(w(29,'fogo')-.05,1.9,.6)
fogoC(K['tCo']+.60,1.25); rugido(K['tCo']+.7,.7,.3); te1=K['tE1']+.36; poe(te1-.3,wh(.3,400,6000),.5); adagaS(te1,1.2)
for i,t0 in enumerate(K['tR']): voa(t0-.36,.2,1.2); tele(t0-.14,.9,(-.3,.3)[i%2]); adagaS(t0,1.05)
poe(K['tAd'],wh(.3,400,8000),.6); voa(K['tAd']+.05,.9,1.2); tele(K['tSu']+.45); [poe(K['tSu']+.6+i*.2,wh(.18,500,4000),.4,(-.4,.4)[i%2]) for i in range(5)]; tq=K['tSu']+.74*(w(31,'peraí')-.14-K['tSu']+.1); adagaS(tq,1.3); pisao(tq,.8); rugido(tq+.05,.5,.35)
tb1=K['t31b']; voa(tb1+.1,1.1,.7); d1=K['t31c']-tb1; tele(tb1+.55*d1,1.2); poe(K['t31b']-.05,wh(.5,3500,150),.4)
poe(w(31,'mágica')-.08,bri(1.0,2100),.24)
for i,t0 in enumerate(K['tK']):
    if i%2==0: fogoC(t0,1.25)
    else: voa(t0-.3,.18,1.3); tele(t0-.13,1.0,(-.3,.3)[i//2]); adagaS(t0,1.3)
z0=K['tZg']; zd=(K['tK'][0]-.30-z0)/2; [ (voa(z0+i*zd,.12,1.2), tele(z0+i*zd+.42*zd,1.0,(-.3,.3)[i]), adagaS(z0+i*zd+.62*zd,1.0)) for i in range(2)]
ataque(K['tDo'],K['tX']); fogoC(K['tX'],1.3); adagaS(K['tX'],1.3); boom(K['tX'],1.1); faixa(K['tX'],1.3,1200,5000,.14,1)
rugido(K['t34'],.8,.8); fogo(K['t34'],1.6,.6); tm=w(34,'minha')-.12; poe(tm-.10,wh(.25,3000,300),.5); poe(tm,bri(1.0,1800),.32); poe(tm,bum(.5,260,70,.1),.6); poe(K['tMg'],bri(.8,1400),.2)
poe(K['tEs']+.02,wh(.45,200,6000),.6); poe(K['tEs']+.38,bum(1.4,110,32,.45),1.0); poe(K['tEs']+.38,metal(1.4,900,.4),.5); fogo(K['tEs']+.3,1.2,.7); fogo(K['t35'],2.6,.4); asaD(K['t35']+.2,.7); asaD(K['t35']+.95,.7); asaD(K['t35']+1.7,.7)
x=wh(1.12,90,6800); poe(K['tMe'],x*np.linspace(.1,1,len(x)),1.0); fogo(K['tMe'],1.0,.4); tb=K['tBO']; poe(tb,metal(2.2,1800,.6),.65); poe(tb,bum(2.6,125,26,.9),1.35); fogo(tb,1.6,.8); faixa(tb,1.6,28,160,.8,.4); rugido(K['tQd']-.1,.8,.5); tq=K['tQd']+.62; poe(tq,bum(2.2,95,24,.8),1.3); faixa(tq,1.5,28,300,.8,.4); poe(tq+.1,metal(1.2,380,.3),.3)
# vitória
ui(w(36,'vitória')-.03,1.2); poe(w(36,'vitória'),bri(1.8,1500),.24); poe(K['t37']+.02,bri(.8,1700),.2)
poe(K['tV2'],bri(.9,1300),.24); poe(K['tV2'],bum(.6,150,45,.18),.55); boom(w(37,'levante')-.02,.9); faixa(w(37,'levante'),.9,60,800,.4,.6); poe(K['t38'],wh(.3,2600,200),.45); placaS(w(38,'custo')); dano(w(38,'cinco'),.9); ronco(w(39,'deixa')+.3,.40); ronco(w(39,'deixa')+1.7,.24)
faixa(K['tSm'],3.0,300,1500,.05,1); poe(w(40,'cadê')-.1,wh(.2,400,4500),.3); poe(K['t41']+.05,wh(.7,2400,500),.16); 
# relojoeiro
poe(K['t42'],bri(2.4,1000),.34); poe(K['t42'],wh(1.4,120,2600),.35); tique(K['t42']+.1,18,.21,.20); placaS(w(42,'relojoeiro')-.04); placaS(K['t42b']+.05); poe(K['t42b']+.1,wh(.7,4000,300),.3)
for i in range(3): poe(K['t42c']+i*.10-.03,wh(.14,500,5000),.3,(-.4,0,.4)[i]); poe(K['t42c']+.07+i*.10,bum(.25,210,85,.05),.4); poe(K['t42c']+.07+i*.10,metal(.3,1500+250*i,.05),.28)
poe(K['t42c']+.15,wh(.6,250,4200),.45); tc=w(42,'cheios')-.05; poe(tc,bum(.5,130,55,.15),.75); poe(tc,metal(.5,420,.12),.35); poe(tc+.14,bum(.4,115,50,.12),.5)
# votação
poe(K['t49']+.05,wh(.2,400,5000),.3); tn=w(36,'nível')-.05; poe(tn-.30,wh(.42,120,4600),.6); poe(tn,bri(1.6,1500),.36); poe(tn,bum(.8,150,45,.2),.8); [poe(tn+i*.09,bri(.5,1200+260*i),.16) for i in range(6)]
# missão
poe(K['tMs']+.08,wh(.4,300,3600),.5); placaS(K['tMs']+.2); poe(K['tMs']+.2,bri(1.4,1100),.24); poe(w(50,'masmorra')-.08,bum(1.2,110,34,.35),.9); poe(w(50,'masmorra')-.08,metal(1.3,420,.4),.3); poe(w(50,'recompensa')-.05,wh(.24,400,5200),.35); [ (ui(t0,1.1),poe(t0,bri(.9,f1),.24)) for t0,f1 in((w(50,'mais')-.06,1700),(w(50,'cinco')-.06,2100))]
poe(w(51,'cinco')-.10,bum(.3,210,80,.05),.45); poe(w(51,'um')-.06,bri(.8,2300),.26); ui(w(51,'um')-.06,1.0)
pisao(K['t52']+.12,1.1); faixa(K['t52'],1.4,28,240,.6,.5); faixa(K['t52']+.3,1.9,180,900,.22,1); poe(K['t52']+.35,metal(1.4,300,.5),.25); poe(w(52,'outro')-.3,wh(.8,600,3200),.35,.4); poe(K['t53'],wh(.2,400,6000),.4)
# votação
[poe(K['t44']+i*.1-.05,wh(.24,400,6500),.45,(-.5,.5)[i]) for i in range(2)]
for t0,k in((K['tVA'],150),(K['tVB'],175)): poe(t0,bum(.5,k,48,.12),.8); poe(t0,metal(.5,700,.12),.2)
ui(K['tMV'],1.1); poe(K['tMV'],wh(.2,400,5000),.3); ui(K['tOV'],1.1); poe(K['tOV'],wh(.2,400,5000),.3); poe(K['tCm'],bri(.6,2300),.2); ui(K['tCm'],.7)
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
G=X[:N]*.55*duck[:,None]; q1=np.interp(tt,[K['tAr']-.1,K['tAr'],K['tNa'],K['tNa']+.2,K['tIm']-.1,K['tIm'],K['tSd'],K['tSd']+.3,K['tT1']+.12,K['tT1']+.32,K['t14']-.05,K['t14']+.1,K['tCh'],K['tPa'],K['t21'],K['t21']+.4,K['tMe'],K['tBO'],K['t36']-.2,K['t36']],[1,.6,.6,1,1,.75,.75,1,1,.5,.5,1,1,.68,.68,1,1,.66,.66,1]); G*=q1[:,None]
e2=maximum_filter1d(np.convolve(np.abs(v),np.ones(2400)/2400,'same')[::480],50); e2=np.interp(np.arange(N),np.arange(len(e2))*480,np.convolve(e2,np.ones(40)/40,'same'))
mu=wavfile.read('musica.wav')[1].astype(float)/32768; M=np.zeros((N,2)); m=min(N,len(mu)); M[:m]=mu[:m]  # trilha composta (musica.py)
q2=np.interp(tt,[K['tK'][0]-.2,K['tK'][0],K['tX']+.8,K['tX']+1.0,K['tBO']-.2,K['tBO'],K['tQd']+.8,K['tQd']+1.1],[1,.85,.85,1,1,.85,.85,1]); q2*=np.interp(tt,[K['t28']-.1,K['t28'],K['tCo']-.1,K['tCo'],K['tSm'],K['tSm']+.3,K['t42'],K['t42']+.1],[1,1.8,1.8,1,1,1.7,1.7,1.15]); M*=(.36*(1-.38*np.clip(e2/.06,0,1))*q2)[:,None]; M[-int(.35*SR):]*=np.linspace(1,0,int(.35*SR))[:,None]
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
for n,a,b in(('abre',0,2),('surge',K['tLv'],K['t5']),('explode',K['tIm'],K['tSd']),('fala47',P(47,'eu'),P(47,'fogo')),('carga',K['tAg'],K['t13']),('golpe',K['tT1'],K['t15']),('volta',K['tRw'],K['t16']),('rabo',K['tPa'],K['t21']),('ela',K['tJ'],K['t24c']),('rapida',K['tR'][0]-.4,K['tAd']),('combo',K['tK'][0],K['tX']+1),('espada',K['tEs'],K['t35']),('final',K['tMe'],K['t36']),('fita',K['t41'],K['t42']),('missao',K['tMs'],K['t51']),('portal',K['t52'],K['t53']),('voto2',K['t44'],FIM-.5)): i,j=int(a*SR),int(b*SR); print(f'{n:9} voz {db(v[i:j]):6.1f} musica {db(M[i:j]):6.1f} efeitos {db(G[i:j]):6.1f}')
Y=np.tanh((v[:,None]*.95+G+M)*1.1)*.86; Y[-3000:]*=np.linspace(1,0,3000)[:,None]; wavfile.write('som_filme.wav',SR,(Y*32767).astype(np.int16)); print('ok',FIM)
