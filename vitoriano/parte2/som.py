# som.py (parte 2): voz nivelada + efeitos + trilha de musica.py. uso: python3 musica.py; python3 som.py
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
quieto=(61.18,147.42)  # cortes que não levam whoosh cheio
for i,c in enumerate(C):
    if 0<c<FIM-1: poe(c-.12,wh((.24,.32,.28)[i%3],250,[3600,5000,2600][i%3]),.12 if any(abs(c-q)<.05 for q in quieto) else .36,(-.4,.3,0)[i%3])
# 1. abertura: marcha, carta e pose que não dá em nada
for i in range(5): poe(i*.24,passo(),.55); poe(i*.24,metal(.2,1600,.04),.16)
poe(1.30,wh(.3,400,6500),.45); ui(1.5,.8); poe(4.0,wh(.34,300,7000),.6); poe(4.12,metal(1.2,2000,.4),.32); poe(4.12,bum(.5,190,50,.13),.6)
poe(5.80,wh(.5,150,1500)*np.linspace(1,.3,int(.5*SR)),.22); poe(6.6,ossos(3,.12),.2); poe(8.49,bum(1.0,80,38,.3),.5); poe(9.25,metal(.8,900,.25),.3); ui(10.2,.7)
poe(14.2,wh(.2),.2); poe(14.65,metal(.8,2300,.22),.22)
# 2. desvios
for t0 in(16.72,P(5,'eu')+.35,19.92,P(6,'já')+.35): lanca(t0)
for i in range(4): poe(22.4+i*.62,wh(.2,400,6000),.4,(-.5,.5)[i%2]); poe(22.55+i*.62,metal(.35,1500+180*i,.07),.22,(-.5,.5)[i%2])
lanca(27.0); [poe(27.75+i*.32,passo(),.22) for i in range(4)]
faixa(29.4,1.4,40,260,.4); sg(29.45,6,.2,.4); lanca(P(9,'um')+.02); lanca(P(9,'dois')+.02); golpe(P(9,'acertou')+.06)
ui(34.4,.6); poe(P(11,'roubava')+.05,wh(.4,200,2600),.35); poe(P(11,'roubava')+.30,bri(.9,1500),.18)
for i in range(6): poe(38.9+i*.09,wh(.10,700,4200),.25,rg.uniform(-.6,.6))
poe(P(11,'sumia')+.05,wh(.5,500,7000),.45); golpe(42.36,1.1); poe(43.3,ossos(6,.2),.25)
poe(46.1,wh(.3,500,7000),.45); poe(46.55,wh(.3,600,8000),.5); poe(47.15,bri(.5,2400),.12); golpe(47.80); golpe(48.42,1.1); poe(49.3,ossos(10,.5),.18)
faixa(51.9,2.2,30,170,.5,.7); fogo(52.2,1.8,.16)
for k in(0,.03,.06): poe(55.22+k-.14,wh(.24,350,7000),.5)
golpe(55.22,1.25); poe(56.2,bum(1.0,60,36,.4),.4)
# 3. o Carmesim acorda: coração, sobe, some tudo e estoura
for t0 in(56.5,57.25,57.95,58.6,59.2): poe(t0,bum(.2,80,48,.07),.55); poe(t0+.17,bum(.2,70,45,.06),.38)
fogo(59.4,1.9,.34); ui(59.5,1); x=wh(1.7,120,3000); poe(59.55,x*np.linspace(.1,1,len(x)),.5)
poe(61.78,bum(2.2,130,30,.75),1.15); poe(61.78,metal(2.0,520,.6),.55); fogo(61.76,2.3,.75); faixa(61.8,1.6,30,140,.7,.4); poe(62.0,wh(1.2,150,5000),.55)
poe(63.05,wh(.5,120,1600),.5); poe(63.6,wh(.45,120,1600),.5); sg(64.75,5,.15,.3); [poe(64.8+i*.17,metal(.4,900+150*i,.1),.22,(-.6,.6)[i%2]) for i in range(5)]
corte(67.74); 
x=wh(.8,250,5000); poe(68.95,x,.55)
for w in('dois','três','quatro'): corte(P(24,w)+.06,1.05)
corte(73.42,1.15); poe(73.42,bum(1.0,150,38,.28),.8)
for i in range(5): poe(74.05+i*.36,bum(.35,130,55,.09),.65,(-.4,.4)[i%2]); poe(74.05+i*.36,metal(.5,1100-90*i,.1),.26,(-.4,.4)[i%2])
poe(76.6,sino(262,2.6),.28); poe(76.65,bri(1.6,1500),.2); ui(77.8); poe(79.4,bri(1.0,1900),.18)
t28=P(28,'duque')+.05; poe(t28,wh(.7,150,1800)*np.linspace(1,.2,int(.7*SR)),.45); poe(t28+.02,bum(.3,240,110,.05),.35)
# 4. o sol
poe(87.3,bri(2.4,1100),.10); sg(88.4,5,.42,.2); poe(90.8,bri(2.0,1500),.13); poe(93.0,wh(.3),.2); poe(95.55,wh(.2),.2)
for t0 in(P(34,'degrau')+.02,P(34,'degrau',1)+.02): poe(t0,passo(),.6); poe(t0,ossos(3,.06),.18)
ui(99.05,1.2); poe(99.05,bum(.7,170,50,.18),.6)
for i in range(3): poe(101.05+i*.5,metal(.12,2600,.02),.2); 
poe(102.3,bum(1.2,58,34,.5),.5); faixa(105.8,3.4,30,150,.35,.7); [poe(105.9+i*.35,wh(.06,2500,8000),.09) for i in range(8)]
for t0 in(109.6,110.3,111.0): poe(t0,bum(.2,80,48,.07),.42); poe(t0+.17,bum(.2,70,45,.06),.3)
poe(111.95,metal(1.6,2100,.6),.28); ui(111.95,1.2); [poe(113.1+i*.16,wh(.2,400,6000),.35) for i in range(3)]
# 5. estojos: três travas, brilho em cada um
tE=P(45,'três')-.10
for i in range(3): poe(tE+i*.13,wh(.14,500,5000),.3,(-.4,0,.4)[i]); poe(tE+.1+i*.13,metal(.3,1500+250*i,.05),.32,(-.4,0,.4)[i]); poe(tE+.1+i*.13,bum(.25,210,85,.05),.4)
fogo(P(45,'carmesim')-.05,.8,.28); poe(P(45,'então'),bri(.6,2100),.14); poe(P(45,'esse'),bum(.3,230,90,.06),.45); poe(P(45,'esse'),bri(.4,2500),.12); poe(P(45,'mais'),metal(.3,1700,.05),.24)
poe(P(45,'mais')+.6,wh(.4,300,5200),.45)
# 6. as três escolhas
m=P(39,'marquês'); boom(m+.30,.9); poe(m+.28,sino(330,2.4),.3); poe(m+.3,bri(1.3,1700),.22); a39=P(39,'a')
for h in(a39+.32,a39+.82): poe(h,metal(.5,1700,.12),.35); poe(h+.02,bri(.5,2300),.15)
poe(P(39,'adeus')+.42,wh(.6,150,2000),.4); poe(P(39,'adeus')+.46,bum(.3,220,100,.05),.35)
b=P(40,'barão'); boom(b+.44,.9); fogo(b+.40,1.2,.3); poe(b+.3,wh(.5,120,1500),.45); e0=P(40,'eu')
for d in(.05,.52,.98,1.45): poe(e0+d-.08,wh(.16,600,8000),.6,rg.uniform(-.5,.5)); poe(e0+d+.03,metal(.4,2200,.09),.28)
s0=P(40,'só'); faixa(s0+.2,1.9,40,240,.45,.8); poe(P(40,'nunca',1)+1.1,bum(1.1,120,36,.35),.9); poe(P(40,'nunca',1)+1.1,metal(1.2,420,.3),.4)
g0=P(41,'mago'); boom(g0+.10,.9); poe(g0+.1,bri(1.4,1300),.24); q=P(41,'quem')+.05; poe(P(41,'eu'),wh(.5,200,3000),.4); poe(q,bum(.4,260,70,.09),.5); poe(q+.05,bri(.8,1900),.2); poe(q+.45,wh(.4,300,6000),.5)
gT=P(41,'tira')+.02; poe(gT-.14,wh(.24,350,7000),.6); poe(gT,bum(.5,260,80,.12),.7); poe(gT,metal(1.3,2600,.4),.36); sg(P(41,'só'),5,.4,.25)
# 7. a coisa grande
poe(P(42,'piscou')-.3,wh(.5,120,1300),.3); r=P(43,'tinha'); faixa(r-.1,3.0,26,150,1.0,.8)
for i in range(4): poe(r+.25+i*.62,bum(.9,70,30,.28),.85); poe(r+.3+i*.62,faixa and f(ru(int(.5*SR)),[200,1200],'band')*np.exp(-t_(.5)/.12)*.3,.3)
g=P(43,'grande')-.1; poe(g,wh(.2,200,3000),.4); poe(g+.12,bum(1.8,110,28,.6),1.05); poe(g+.12,metal(1.6,340,.5),.45); faixa(g+.1,2.0,28,120,.8,.5)
for i in range(3): poe(g+.55+i*.42,metal(.22,1500 if i%2 else 1900,.03),.42); poe(g+.55+i*.42,bum(.2,140,60,.04),.45)
c0=P(44,'qual')-.16; [poe(c0+i*.12-.05,wh(.22,400,6500),.45,(-.5,.5,0)[i]) for i in range(3)]
for w,k in(('a',150),('b',170),('c',190)): poe(P(44,w),bum(.45,k,48,.1),.6)
poe(P(44,'c')+.55,bri(.6,2300),.18)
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
G=X[:N]*.55*duck[:,None]; q1=np.interp(tt,[61.30,61.50,61.70,61.74,64.2,64.6,147.3,147.45,149.9,150.0,152.0,152.2],[1,.06,.06,.85,.85,1,1,.42,.42,.55,.55,1]); G*=q1[:,None]
e2=maximum_filter1d(np.convolve(np.abs(v),np.ones(2400)/2400,'same')[::480],50); e2=np.interp(np.arange(N),np.arange(len(e2))*480,np.convolve(e2,np.ones(40)/40,'same'))
mu=wavfile.read('musica.wav')[1].astype(float)/32768; M=np.zeros((N,2)); m=min(N,len(mu)); M[:m]=mu[:m]  # trilha composta (musica.py)
q2=np.interp(tt,[64.4,64.7,73.3,73.6,147.2,147.5,151.9,152.2],[1,.72,.72,1,1,.7,.7,1]); M*=(.36*(1-.38*np.clip(e2/.06,0,1))*q2)[:,None]; M[-int(.35*SR):]*=np.linspace(1,0,int(.35*SR))[:,None]
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
for n,a,b in(('abertura',0,5),('desvios',16,22),('hit1',33.4,34.2),('desperta',57,61),('vazio',61.52,61.7),('explosao',61.78,64),('golpes',69.5,71.3),('sol',90.9,96),('estojos',115,123),('escolhas',123.2,145),('gigante',147.5,150),('olho',150.1,152),('ABC',152.2,155)): i,j=int(a*SR),int(b*SR); print(f'{n:9} voz {db(v[i:j]):6.1f} musica {db(M[i:j]):6.1f} efeitos {db(G[i:j]):6.1f}')
Y=np.tanh((v[:,None]*.95+G+M)*1.1)*.86; Y[-3000:]*=np.linspace(1,0,3000)[:,None]; wavfile.write('som_filme.wav',SR,(Y*32767).astype(np.int16)); print('ok',FIM)
