# som.py (parte 5): voz nivelada + efeitos + trilha. uso, dentro de parte5: python3 musica.py; python3 som.py
src4=open('../parte4/som.py').read(); exec(src4[:src4.index('# 1. voto')]); E1=lambda p:[x['b'] for x in LEG if x['p']==p][-1]
def surge(t,d,v=1): faixa(t,d,26,190,.8*v,.7); poe(t,wh(d,60,1500),.5*v); poe(t+.05,bum(1.0,85,28,.35),.8*v)
def alma(t,v=.3,a=420,b=160,d=.6,p=0): x=t_(d); y=np.sin(2*np.pi*np.cumsum(np.interp(x,[0,d*.3,d],[a*.8,a,b])*(1+.03*np.sin(2*np.pi*7*x)))/SR); poe(t,(y+.35*f(ru(len(x)),[300,2200],'band'))*np.sin(np.pi*x/d)**.8,v,p)
def uivo(t,v=.3,p=0): x=t_(1.1); y=np.sin(2*np.pi*np.cumsum(np.interp(x,[0,.25,.7,1.1],[260,520,500,300])*(1+.012*np.sin(2*np.pi*5.5*x)))/SR); poe(t,(y+.3*np.tanh(2*y))*np.sin(np.pi*x/1.1)**.6,v,p)
def pof(t,v=1): poe(t-.10,wh(.18,500,7500),.7*v); poe(t,bum(.4,240,62,.09),.65*v); poe(t,metal(.5,2100,.12),.28*v); alma(t+.02,.30*v,900,220,.35); poe(t+.02,bri(.4,2600),.14*v)
def some5(t,v=1): poe(t-.05,wh(.35,5200,160),.6*v); faixa(t,.6,40,420,.45*v,.4)
def foiceS(t,v=1): poe(t-.26,wh(.40,120,4200),1.0*v); poe(t,metal(1.2,980,.35),.42*v); poe(t,bum(.8,140,36,.24),.8*v)
def ssh(t,d,v): x=f(ru(int(d*SR)),[2600,9500],'band'); n=len(x); poe(t,x/np.abs(x).max()*np.interp(np.arange(n)/n,[0,.12,.75,1],[0,1,.8,0]),v)
G_=K
def soco(t,v=1,p=0): poe(t-.10,wh(.16,300,5200),.75*v,p); poe(t,bum(.30,210,58,.07),1.0*v,p); poe(t,f(ru(int(.10*SR)),[300,2600],'band')*np.exp(-t_(.10)/.018),.8*v,p); poe(t+.01,ossos(10,.25),.45*v,p); poe(t+.03,bum(.5,95,40,.12),.5*v,p)
def gemido(t,v=.3,a=300,p=0): x=t_(.24); fr=np.interp(x,[0,.05,.24],[a*.85,a*1.15,a*.62]); s=2*((np.cumsum(fr)/SR)%1)-1; s=f(s+.25*ru(len(x)),[350,2300],'band'); poe(t,s*np.sin(np.pi*x/.24)**.6,v,p)
def corteF(t,v=1): poe(t-.13,wh(.20,500,9000),.85*v); poe(t,metal(.8,1700,.2),.42*v); poe(t,bum(.45,210,50,.10),.85*v); alma(t+.02,.30*v,850,200,.4)
def passos(a,b,d=.17,v=.6): [poe(a+i*d,passo(),v,(-.2,.2)[i%2]) for i in range(int((b-a)/d))]
# 1. drone, festa e consequência
faixa(0,G_['tZo'],300,2600,.10,.6); [pio(.15+i*.42,.09,(-.5,.5)[i%2]) for i in range(3)]; faixa(0,G_['t1'],500,1800,.035,1); poe(G_['tZo']-.05,wh(.45,260,8000),.9); poe(G_['tZo']+.36,bum(.4,160,60,.1),.5); poe(w(0,'masmorra')-.05,wh(.2,400,6000),.35); poe(w(0,'estojo')-.05,bri(.6,2200),.2); surge(G_['tLv'],G_['t1']-G_['tLv'],.9); rugido(G_['tLv']+.25,1.0,.55); poe(G_['t1'],wh(.7,3800,180),.6); placaS(w(1,'escolha')); placaS(w(1,'perdeu')-.05); poe(w(1,'aliada')-.05,bum(.9,120,40,.3),.6); poe(w(1,'uma')-.1,wh(.3,1200,6000),.35); fogo(w(1,'uma')-.1,G_['t2']-w(1,'uma')+1.2,.16)
boom(G_['tM'],.9); fogo(G_['tM'],G_['tHit']-G_['tM'],.24); poe(G_['tM']+.2,metal(.5,2400,.12),.25); [pisao(G_['tTq']+.12+i*.59,.95) or poe(G_['tTq']+.16+i*.59,metal(.4,420,.1),.22) for i in range(int((G_['t3']-G_['tTq'])/.59)+1)]; poe(G_['t3b'],wh(.3,900,5000),.3); [ui(w(3,s,k)-.05,.9) for s,k in(('você',0),('ela',1),('arqueira',0))]; fogo(w(3,'arqueira')+.1,1.2,.45)
x=wh(1.0,60,2600); poe(G_['tHit']-1.0,x*np.linspace(.1,1,len(x)),.8); poe(G_['tHit'],bum(2.2,110,26,.7),1.35); poe(G_['tHit'],metal(1.6,310,.5),.55); faixa(G_['tHit'],.5,40,500,.6,.4); fogo(G_['tFt'],G_['t5']-G_['tFt'],.24); poe(G_['tFt']+.28,wh(.3,1200,6000),.3)
# 2. corredor num take só
faixa(G_['t5'],G_['t6']-G_['t5'],28,220,.42,1); poe(G_['t5'],metal(1.4,300,.5),.22); placaS(w(5,'masmorra')); placaS(w(5,'herói')); faixa(G_['t6'],G_['tPf']-G_['t6'],120,500,.05,1); passos(G_['t6'],G_['tW'],.42,.6); [poe(G_['t6']+.2+i*.7,metal(.25,2600,.05),.05,.6) for i in range(3)]
[alma(G_['tW']+.02+i*.05,.16,500+60*i,300,.6,(-.6,.6)[i%2]) for i in range(8)]; x=wh(.9,80,3200); poe(G_['tW'],x*np.linspace(.2,1,len(x)),.55); placaS(G_['tW']+.35); poe(G_['t7']-.1,wh(.25,400,6000),.4)
passos(G_['tR'],G_['tG'][5]-.5,.155,.62); poe(G_['tR']+.02,wh(.35,200,6000),.8); [corteF(t,1.05) for t in G_['tG']]; [poe(t-.42,wh(.28,300,3200),.4,(-.4,.4)[i%2]) for i,t in enumerate(G_['tG'])]; [poe(G_['tG'][3]-.56+i*.09,passo(),.85,.5) for i in range(4)]; poe(G_['tG'][3]+.05,bum(.5,130,45,.12),.7); poe(G_['tG'][4]-.42,f(ru(int(.42*SR)),[600,4200],'band')*np.linspace(1,.2,int(.42*SR)),.22); poe(G_['tG'][5]-.55,wh(.5,150,2600),.6); boom(G_['tG'][5],1.0); poe(G_['tG'][5],bum(.8,120,34,.2),.8); poe(G_['tRf'],wh(.25,400,4000),.3)
faixa(G_['t8']+.15,2.6,30,260,.62,.6); [poe(G_['t8']+.2+i*.38,metal(.35,300+40*i,.10),.18) for i in range(7)]; poe(w(8,'esquentar')-.06,ossos(8,.3),.35); poe(G_['t8b'],wh(.22,500,8000),.6); poe(G_['t8b']+.1,metal(.9,1500,.25),.35)
# 3. sala do boss num take só
passos(G_['tSa'],G_['tBt'],.3,.6); tb=G_['tBt']; poe(tb,bum(1.8,95,28,.55),1.35); poe(tb,metal(1.4,240,.5),.5); faixa(tb,.9,30,400,.6,.4); [poe(tb+.5+i*.38,bum(.2,76,46,.07),.5) for i in range(4)]; poe(G_['tDr'],wh(1.0,120,2400),.7); surge(G_['tNe'],1.8,1.1); [some5(G_['tNe']+i*.42,.32) for i in range(4)]; rugido(G_['t9']-.05,1.1,.6); placaS(w(9,'perigo')); placaS(w(9,'necromancer')); boom(w(9,'necromancer')-.05,.8); poe(G_['tSz']-.05,wh(.30,300,9500),1.0); poe(G_['tSz']+.22,bum(.9,110,34,.25),.9); x=t_(1.3); poe(G_['tSz']+.24,np.sin(2*np.pi*np.cumsum(np.interp(x,[0,1.3],[230,150]))/SR)*np.sin(np.pi*x/1.3),.14)
[alma(G_['tGh']+i*.15,.30,300,700,.6,(-.7,-.3,0)[i]) for i in range(3)]; uivo(G_['tGh']+.35,.26,-.4)
ssh(G_['tSh']+.22,.66,.42); [poe(G_['tVe']+i*(G_['tBr']-G_['tVe']-.12)/17,f(ru(int(.12*SR)),[700,4200],'band')*np.exp(-t_(.12)/.035),.18,-.7+i*.09) for i in range(17)]; poe(G_['tBr']-.10,bum(1.2,70,30,.4),.9)
# 4. apanhando no escuro
faixa(G_['tBr'],G_['tCa']-G_['tBr'],40,160,.22,1); [poe(G_['tBr']+.3+i*.45,wh(.3,200,1500),.18,(-.8,.8)[i%2]) for i in range(8)]
for i,t0 in enumerate(G_['tH']): p=(-.55,.55)[i%2]; (uivo if i%2==0 else (lambda t,v,p:rugido(t,.5,v)))(t0-.32,.20,p); poe(t0-.14,wh(.2,400,8000),.8,p); soco(t0,1.15,p*.5); gemido(t0+.04,.34,(300,270,320,240)[i],p*.3); dano(t0,.8)
[poe(G_['tGi']+.12+i*.16,wh(.20,350+30*i,6200),.62,(-.7,.7)[i%2]) for i in range(int((G_['t12']-G_['tGi']-.25)/.16))]; [alma(G_['tGi']+.3+i*.4,.14,700,900,.35,(.7,-.7)[i%2]) for i in range(2)]; poe(G_['t12'],bum(.4,140,50,.1),.55); poe(G_['t12']+.02,ossos(8,.3),.35); poe(w(12,'levante')-.1,bri(.8,900),.18)
[poe(G_['tEr']+d,np.sign(np.sin(2*np.pi*q*t_(.16)))*np.exp(-t_(.16)/.09),.13) for d,q in((0,196),(.19,147))]; poe(G_['tEr'],bum(.5,120,50,.12),.6); [poe(G_['tEr']+.7+i*.5,bum(.2,76,46,.07),.5) for i in range(4)]
t0=G_['tG4']; poe(t0-.4,wh(.42,90,5000),.9); soco(t0,1.4); poe(t0,bum(2.0,120,28,.7),1.2); gemido(t0+.05,.42,250); dano(t0,1.2)
# 5. Carmesim, combo e furacão
t0=G_['tCa']; boom(t0,1.4); fogo(t0,2.2,.85); poe(t0,metal(1.6,520,.45),.5); faixa(t0,1.6,30,200,.7,.4); asaD(t0+.2,.8); t1=G_['tK0']; poe(t1-.42,wh(.40,200,8500),.9); fogoC(t1,1.4); boom(t1,.6); alma(t1+.03,.34,800,180,.5)
fogo(G_['t14'],G_['tFg']-G_['t14'],.13); tb=w(15,'brasinha')-.04; poe(tb,bri(.9,1500),.3); fogo(tb,1.2,.5); poe(tb,bum(.6,200,60,.15),.7); chilro(tb+.2,.2,900,1900,.2,.3); fogo(G_['t16'],G_['tTo']-G_['t16'],.10); uivo(G_['t16']+.9,.16,.6)
for i,t0 in enumerate(G_['tK']): fogoC(t0,1.35); boom(t0,.55+.12*i); alma(t0+.02,.34,800,180,.5,(-.4,.4)[i%2]); ui(t0+.02,.7)
a1,a2,a3=G_['tK']; poe(a1+.28,wh(.50,180,3000),.65); poe(a1+.30,wh(.2,300,5000),.6,.5); poe(a2-.08,bum(.5,130,44,.12),.6); poe(a3-.72,f(ru(int(.4*SR)),[600,4200],'band')*np.linspace(1,.2,int(.4*SR)),.22); [poe(a3-.18+i*.12,wh(.18,400,6500),.6,(-.6,.6)[i%2]) for i in range(4)]; passos(a1+.95,a2-.2,.17,.55)
t0=G_['tFi']; chilro(t0-.02,.28,1500,700,.3,.4); poe(t0,wh(.45,200,5200),.7); fogo(t0,.9,.7); boom(t0+.12,.8); poe(t0+.12,metal(1.2,900,.35),.35)
t0=G_['tTo']; poe(t0+.1,wh(.5,120,5200),.9); d=G_['tFu']-G_['tHe']; fogo(G_['tHe']-.1,d+.4,.75); faixa(G_['tHe']-.1,d+.2,60,900,.55,.8); n=int(d/.095); [poe(G_['tHe']+i*.095,wh(.13,300+14*i,2600+90*i),.55,(-.7,.7)[i%2]) for i in range(n)]; [alma(G_['tHe']+.3+i*.16,.20,500+50*i,1300,.7,(-.6,.6)[i%2]) for i in range(8)]; x=wh(d,70,3800); poe(G_['tHe'],x*np.linspace(.1,1,len(x)),.6); boom(G_['tFu'],1.5); poe(G_['tFu'],bum(2.4,115,26,.8),1.2); fogo(G_['tFu'],1.2,.7)
t0=G_['tTe']; poe(t0+.06,bum(.4,150,50,.1),.8); poe(t0+.1,f(ru(int(.45*SR)),[400,3000],'band')*np.linspace(1,.1,int(.45*SR)),.22); poe(t0+.62,bum(.5,130,42,.13),.9); poe(t0+.62,metal(.8,1300,.2),.3); tique(w(21,'quanto')-.02,4,.22,.12)
# 6. o chefe
poe(G_['tBl']+.24,wh(.8,500,2400),.45); fogo(G_['tBl']+.24,.8,.22); poe(G_['tAc'],f(ru(int(.09*SR)),[900,5000],'band')*np.exp(-t_(.09)/.02),.35); poe(G_['tAc']+.02,bum(.18,300,140,.04),.35); chilro(w(23,'brasinha')+.1,.2,1000,2000,.15,.4)
some5(G_['tAt']+.02,.6); surge(G_['tAt']+.42,.9,.9); chilro(G_['tAt']+.75,.16,1700,800,.35); [poe(G_['tFq']+i*.11,passo(),.5) for i in range(5)]; foiceS(G_['tFh'],1.25); chilro(G_['tFh']+.05,.28,2300,600,.4,.3); soco(G_['tFh']+.02,1.0)
poe(G_['t25']+1.42,bum(.5,130,46,.13),.7); faixa(G_['t25'],G_['tTr']-G_['t25'],60,240,.10,1); [poe(G_['t26']+.1+i*.62,bum(.22,74,44,.08),.45) for i in range(4)]; x=wh(1.4,50,900); poe(G_['t26b'],x*np.linspace(.05,1,len(x)),.5)
t0=G_['tTr']+.30; boom(t0,1.6); poe(t0,bum(2.6,110,24,.9),1.2); fogo(t0,G_['tA0']-t0,.42); faixa(t0,2.2,30,220,.7,.5); poe(t0,wh(.8,150,5200),.7); placaS(w(27,'velocidade')); placaS(w(27,'movimento')-.02); poe(w(27,'dash')-.05,wh(.25,500,9500),.6)
for i,(tc,j) in enumerate(((G_['tc1'],0),(G_['tc2'],1))): x=wh(.5,90,2600); poe(tc-.75,x*np.linspace(.1,1,len(x)),.55); poe(tc-.24,wh(.26,300,9500),1.0); fogoC(tc,.95); some5(tc-.05,.9); some5(tc+.28,.7); poe(tc+.30,bum(.7,90,34,.2),.7)
fogo(G_['tA0'],G_['tDx']-G_['tA0'],.14); poe(G_['t28i'],bri(.6,2600),.28); x=wh(G_['tDx']-G_['tDa'],60,5200); poe(G_['tDa'],x*np.linspace(.05,1,len(x)),.9); t0=G_['tDx']; boom(t0,1.5); poe(t0-.02,wh(.35,400,10000),1.1); poe(t0+.12,wh(.5,600,7000),.5,-.4); some5(t0+.05,.8); poe(t0+.42,metal(1.0,1700,.3),.30,.5); poe(t0+.42,bum(.6,140,44,.14),.6,.4); poe(t0+.45,f(ru(int(.5*SR)),[400,2600],'band')*np.linspace(1,.05,int(.5*SR)),.16)
faixa(G_['t29']-.3,G_['t30']-G_['t29']+.2,40,120,.18,1); poe(G_['t30']-.04,wh(.26,400,9500),1.0); poe(G_['t30']+.18,bum(1.6,95,28,.5),1.2); poe(G_['t30']+.18,metal(1.8,620,.55),.45); rugido(G_['t30']+.25,1.0,.35); poe(G_['t31']-.03,wh(.24,400,8000),.6)
[ (ui(t,.9),some5(t,.45)) for t in (w(31,'três')-.12,w(31,'três')+.16,w(31,'pontos')-.02,w(31,'volta')-.06)]; t0=G_['tRe']; poe(t0,wh(.3,400,9000),.8); [poe(t0+.32+i*.13,wh(.16,500,6500),.55,(-.5,.5)[i%2]) for i in range(int((G_['tEx']-t0-.4)/.13))]; some5(t0+(G_['tEx']-t0)*.66,.9); t0=G_['tEx']; poe(t0,metal(2.2,1800,.6),.65); poe(t0,bum(2.6,125,26,.9),1.35); boom(t0+.2,1.1); fogo(t0,1.4,.6); rugido(t0+.25,1.2,.5); [alma(G_['tCi']+i*.2,.24,700-60*i,1100,.9,(-.5,.5)[i%2]) for i in range(5)]; poe(G_['tCi']+.2,bri(1.4,1500),.24)
t0=G_['tSw']+.30; poe(t0,metal(1.2,1900,.35),.75); poe(t0,bum(.25,300,120,.05),.4); poe(t0+.16,metal(.7,2300,.2),.4); poe(t0+.28,metal(.5,2600,.12),.25); t1=G_['tSw']+.74; poe(t1,metal(.9,1500,.25),.35); [poe(t1+i*.055,bri(.18,1300+110*i),.11) for i in range(12)]; chilro(t1+.2,.2,1000,2200,.2,.3)
# 7. recompensa
ui(G_['tVi']+.05,1.2); poe(G_['tVi'],bri(1.6,1500),.28); [chilro(G_['tVi']+.2+i*.24,.16,1000,2100,.13,.3) for i in range(4)]; faixa(G_['tPa'],.95,30,260,.55,.6); poe(G_['tPa']+.1,metal(.8,300,.2),.25); poe(G_['tBa'],bum(.8,130,42,.2),.9); poe(G_['tBa']+.05,bri(1.3,2100),.36); poe(w(33,'boa')-.08,wh(.2,400,6000),.35)
poe(G_['tAb']+.28,metal(.5,620,.15),.35); faixa(G_['tAb']+.28,.4,200,1200,.25,.6); poe(G_['tAb']+.4,bri(1.8,1300),.34); poe(G_['tGe'],wh(1.2,300,2600),.3); t0=G_['tAs']+.5; poe(t0-.5,wh(.5,300,6500),.6); boom(t0,.8); poe(t0,bri(1.4,1900),.4); placaS(w(34,'novo')); poe(w(34,'estojo')-.05,metal(.5,1500,.1),.3); [poe(w(34,'cinco')+i*.055,bri(.18,1500+130*i),.10) for i in range(12)]; ui(w(34,'cinco'),1.2); ui(G_['t35b']+.1,.9); ui(w(35,'um')-.06,1.0)
poe(G_['t36'],wh(1.2,3200,140),.45); tique(G_['t36']+.1,int((G_['tPg']-G_['t36'])/.21),.21,.17); placaS(w(36,'controle')); poe(w(36,'tempo')-.05,bri(1.2,1700),.3)
faixa(G_['tPg'],2.8,30,200,.35,1); poe(G_['tPg']+.6,bri(2.2,1200),.32); [ (ui(t0,1.0),poe(t0,bri(.7,q),.24)) for t0,q in((w(37,'ouro')-.3,1500),(w(37,'diamante')-.3,2200),(w(37,'xp')-.06,1800),(w(37,'rank')-.06,2600))]
# 8. análise e despedida
poe(G_['tXr'],wh(.5,300,7000),.6); poe(G_['tXr'],bri(.9,1900),.25); boom(G_['tXr'],.4); d=G_['tXe']-G_['tXr']; faixa(G_['tXr'],d,80,300,.10,1); [poe(G_['tXr']+.3+i*.62,np.sin(2*np.pi*(1250+(i%2)*380)*t_(.07))*np.exp(-t_(.07)/.03),.07,(-.5,.5)[i%2]) for i in range(int(d/.62))]; [ui(G_['tXr']+.4+i*.28,.7) for i in range(3)]; [poe(w(38,'pela')-.1+i*.08,passo(),.28,(-.3,.3)[i%2]) for i in range(10)]; poe(w(38,'estar'),bum(1.3,80,32,.4),.8); poe(G_['tXe'],wh(.4,6000,300),.4)
[ (poe(G_['tVt']+i*.12-.04,wh(.24,400,6500),.5,(-.5,.5)[i]), poe(G_['tVt']+i*.12+.1,bum(.5,160,48,.12),.6)) for i in range(2)]; ui(G_['tVt']+.5,1.0); poe(G_['tVf']-.04,wh(.24,400,6500),.45); poe(w(40,'aventura')+.12,bri(1.0,2200),.28)
# mistura (receita do capítulo 4)
a=src4.index('# mistura'); b=src4.index('G=X[:N]'); exec(src4[a:b]); G=X[:N]*.55*duck[:,None]
e2=maximum_filter1d(np.convolve(np.abs(v),np.ones(2400)/2400,'same')[::480],50); e2=np.interp(np.arange(N),np.arange(len(e2))*480,np.convolve(e2,np.ones(40)/40,'same'))
mu=wavfile.read('musica.wav')[1].astype(float)/32768; M=np.zeros((N,2)); m=min(N,len(mu)); M[:m]=mu[:m]; M*=(.36*(1-.38*np.clip(e2/.06,0,1)))[:,None]; M[-int(.35*SR):]*=np.linspace(1,0,int(.35*SR))[:,None]
G*=(1-.52*np.clip(e2/.05,0,1))[:,None] # efeito abaixa enquanto alguém fala
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
for n,a,b in(('drone',0,G_['t1']),('corredor',G_['tR'],G_['tRf']),('boss',G_['tNe'],G_['tSz']),('escuro',G_['tBr'],G_['tG4']),('combo',G_['tKo'],G_['tBf']),('furacao',G_['tTo'],G_['tTe']),('grito',G_['t25'],G_['t26']),('raiva',G_['tTr'],G_['tA0']),('ataque',G_['tA0'],G_['t28']),('dash',G_['tDa'],G_['t29']),('replay',G_['t31'],G_['tEx']),('bau',G_['tBa'],G_['t34']),('bonus',G_['t37'],G_['t38']),('analise',G_['tXr'],G_['tXe']),('fim',G_['t39'],FIM-.5)): i,j=int(a*SR),int(b*SR); print(f'{n:9} voz {db(v[i:j]):6.1f} musica {db(M[i:j]):6.1f} efeitos {db(G[i:j]):6.1f}')
_at=np.abs(v)>0; _w=int(.1*SR)
for p in sorted({x['p'] for x in LEG}):
    a_=[x['a'] for x in LEG if x['p']==p][0]; b_=E1(p); i,j=int(a_*SR),int(b_*SR); d=db(v[i:j])-db((G+M)[i:j])
ga=np.ones(N)
for p in sorted({x['p'] for x in LEG}):
    a_=[x['a'] for x in LEG if x['p']==p][0]; b_=E1(p); i,j=int(a_*SR),int(b_*SR); d=db(v[i:j])-db((G+M)[i:j])
    if d<5.5: ga*=np.interp(np.arange(N),[i-int(.08*SR),i,j,j+int(.12*SR)],[1,10**((d-5.5)/20),10**((d-5.5)/20),1])
G*=ga[:,None]; M*=ga[:,None]
Y=np.tanh((v[:,None]*.95+G+M)*1.1)*.86; Y[-3000:]*=np.linspace(1,0,3000)[:,None]; wavfile.write('som_filme.wav',SR,(Y*32767).astype(np.int16)); print('ok',FIM)
