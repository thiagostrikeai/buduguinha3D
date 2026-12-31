# som.py (parte 6): voz nivelada + efeitos + trilha. uso, dentro de parte6: python3 musica.py; python3 som.py
src5=open('../parte5/som.py').read(); exec(src5[:src5.index('# 1. drone')]); G=K
def passoG(t,v=.5,p=0): poe(t,passo(),.55*v,p); poe(t,f(ru(int(.11*SR)),[900,5200],'band')*np.exp(-t_(.11)/.03),.22*v,p) # bota na grama
def corrida(a,b,d=.17,v=.7): [passoG(a+i*d,v,(-.2,.2)[i%2]) for i in range(int((b-a)/d))]
def grilo(t,v=.10,p=.3): [chilro(t+i*.055,v,4300,4700,.035,p) for i in range(5)]
def folha(t,d,v=.2,p=0): x=f(ru(int(d*SR)),[1500,7500],'band'); n=len(x); poe(t,x/np.abs(x).max()*np.interp(np.arange(n)/n,[0,.2,1],[0,1,0]),v,p)
def rebob(a,b): 
    d=b-a; x=t_(d); y=np.sin(2*np.pi*np.cumsum(600+500*np.sin(2*np.pi*(3+9*x/d)*x))/SR)*.4+f(ru(len(x)),[700,5200],'band')*.8; poe(a,y*np.linspace(.4,1,len(x))*np.minimum(1,(d-x)/.05),.16)
def rachar(t,v=1): [poe(t+q,metal(.12,3400+400*i,.02),.32*v,(-.3,.3)[i%2]) for i,q in enumerate((0,.05,.13,.17,.28))]; poe(t,f(ru(int(.08*SR)),[2000,9000],'band')*np.exp(-t_(.08)/.015),.5*v)
# 1. escolha e túnel
fogo(0,G['t1'],.16); poe(w(0,'segura')-.06,bum(.18,200,90,.05),.35); poe(w(0,'voltar')-.05,wh(.3,400,7000),.5); poe(w(0,'voltar')+.05,bri(1.2,1700),.32); tique(w(0,'voltar')+.1,5,.21,.16); placaS(w(1,'perdida')-.05); poe(w(1,'perdida')-.05,bum(.9,120,40,.3),.5); [ui(w(1,'os')-.05+i*.10,.8) for i in range(3)]
x=wh(G['tTu']-G['tAr'],80,6500); poe(G['tAr'],x*np.linspace(.1,1,len(x)),.9); ssh(G['tAr'],G['tTu']-G['tAr'],.32); boom(G['tTu'],1.0); rebob(G['tTu'],G['t3']); faixa(G['tTu'],G['t3']-G['tTu'],40,500,.35,1); [tique(G['tTu']+.05,int((G['t3']-G['tTu'])/.105),.105,.13)]; [poe(G['tTu']+.15+i*.33,wh(.30,5200,300),.5,(-.7,.7)[i%2]) for i in range(int((G['t3']-G['tTu']-.2)/.33))]
t0=G['t3']; poe(t0,wh(.32,7000,120),1.0); poe(t0+.30,bum(1.4,100,30,.42),1.2); poe(t0+.32,ossos(8,.3),.35); ronco(t0+.9,.26); ronco(G['t4']+.2,.26); rugido(G['t4']+.4,1.0,.16)
# 2. ela corre, freia, decide, salta
poe(G['tBo']-.18,wh(.32,300,9000),.95); corrida(G['tBo'],G['tEs']-.05,.165,.95); [folha(G['tBo']+i*.8,.5,.13,(-.7,.7)[i%2]) for i in range(int((G['tEs']-G['tBo'])/.8))]; faixa(G['tBo'],G['tEs']-G['tBo'],300,1600,.10,1)
t0=G['tEs']; ssh(t0,.55,.55); poe(t0,bum(.4,140,50,.1),.6); rugido(t0+.25,.9,.30); tz=w(6,'contra')-.08; poe(tz-.05,wh(.24,300,8500),.8); rugido(tz+.05,1.3,.60); boom(tz,.7); corrida(w(7,'tempo'),G['tAi'],.38,.6); poe(G['tAi'],bum(.35,150,60,.09),.6); folha(G['tAi'],.25,.3); poe(G['tAj']+.1,bum(.4,120,46,.1),.7); folha(G['tAj'],.4,.35); x=wh(.55,120,3500); poe(G['tJ']-.5,x*np.linspace(.1,1,len(x)),.6)
poe(G['tJ']-.05,wh(.5,250,6500),1.0); poe(G['tJ']+.35,wh(.6,500,2600),.45); fogo(G['tJ'],G['tCh']-G['tJ'],.35); rugido(G['tJ']+.1,.9,.55); t0=G['tCh']; adagaS(t0,1.6); soco(t0,1.3); boom(t0,1.4); poe(t0,bum(1.8,115,28,.6),1.1); rugido(t0+.12,.9,.6); poe(t0+.42,bum(.5,130,44,.12),.8); folha(t0+.45,.4,.35)
# 3. luta
ronco(G['t8']+.6,.3); espadona(G['t9']+.1,.45); [chilro(G['t9b']+.1+i*.22,.17,1000+120*i,2200,.13,(-.4,0,.4)[i%3]) for i in range(9)]; poe(w(10,'escorregando')-.5,gelo_:=bri(.9,2700),.3); ssh(w(10,'escorregando')-.35,G['t10b']-w(10,'escorregando')+.35,.45); ssh(G['t10b'],G['tHd']-G['t10b'],.28); fogo(G['t10'],G['tSl']-G['t10'],.16)
t0=G['tHd']; fogoC(t0,1.7); boom(t0,1.4); rugido(t0+.08,.9,.6); poe(t0,bum(1.8,115,30,.6),1.0); faixa(t0+.25,1.2,200,1500,.16,.4)
t0=G['t12']+(G['t12b']-G['t12'])*.62; adagaS(t0,1.4); soco(t0,.9); t0=G['t12b']+.18; fogoC(t0,1.4); boom(t0,.7); d=(G['tDb']-G['t12c'])/4
for i in range(4): t0=G['t12c']+i*d; voa(t0,d*.4,1,(-.5,.5)[i%2]); tele(t0+d*.42,1.0,(-.4,.4)[i%2]); adagaS(t0+d*.58,1.3,(-.3,.3)[i%2]); soco(t0+d*.58,.7)
d=G['tGf']-G['tDb']; poe(G['tDb'],wh(.4,150,7000),.9); t0=G['tDb']+d*.30; fogoC(t0,1.5); adagaS(t0,1.5); boom(t0,1.5); poe(t0,bum(2.0,120,26,.7),1.1); rugido(t0+.15,.8,.5); d=G['tDo']-G['tGf']; x=wh(d,70,5200); poe(G['tGf'],x*np.linspace(.1,1,len(x)),1.0); fogo(G['tGf'],d,.6); boom(G['tDo']-.05,1.6); poe(G['tDo']-.05,bum(2.6,105,24,.9),1.2); rugido(G['tDo'],1.4,.35)
# 4. fita e floresta
[pio(G['tDo']+1.2+i*1.3,.07,(-.5,.5)[i%2]) for i in range(3)]; corrida(FL_:=E1(13)-.25,G['t14'],.17,.8); poe(G['t14'],wh(1.6,900,2400),.18); [pio(G['t14']+.5+i*.9,.06,.5) for i in range(2)]; corrida(G['t15'],E1(15)-.9,.185,.8); [folha(G['t15']+i*.95,.5,.11,(-.7,.7)[i%2]) for i in range(7)]; [ui(w(15,s)-.05,.7) for s in ('eu','lara')]; ui(w(15,'um')-.05,1.0); corrida(E1(15)-.7,G['t16']+1.0,.55,.6); [pio(G['t16']+.6+i*1.4,.05,-.5) for i in range(2)]
poe(G['t17']+.02,wh(.22,300,7500),.6); poe(G['t17']+.1,bum(.4,140,54,.1),.5); folha(w(17,'cadê'),.3,.2); [ (folha(G['tOl']+i*.17,.22,.34,(-.7,.7)[i%2]),fogo(G['tOl']+i*.17,.35,.30)) for i in range(6)]; faixa(G['tOl'],G['t18']-G['tOl'],40,160,.25,1)
# 5. emboscada
[ (poe(G['t18']+i*.05,wh(.4,200,3800),.35,(-.7,.7)[i%2]),passoG(G['t18']+.48+i*.05,1.0,(-.6,.6)[i%2])) for i in range(7)]; boom(G['t18']+.5,.8); fogo(G['t18'],G['tAg']-G['t18'],.20); [lanca(G['t18']+.9+i*.16,.6) for i in range(4)]; corrida(G['t18']+1.1,G['tU'],.30,.6)
for t0,p in((G['tU1'],.3),(G['tD1'],-.3)): poe(t0-.42,bum(.3,120,50,.08),.5); adagaS(t0,1.6,p); soco(t0,1.35,p); boom(t0,1.0); gemido(t0+.05,.34,230,p); poe(t0+.65,bum(.5,120,44,.13),.6,p)
t0=G['tAg']+.22; poe(t0-.12,wh(.22,300,8000),.8); poe(t0,metal(.9,2300,.3),.75); soco(t0,.5); voa(t0,G['tCv']-t0,1.6,.2); t0=G['tCv']; poe(t0,bum(.35,260,80,.06),1.0,.4); poe(t0,f(ru(int(.12*SR)),[300,2400],'band')*np.exp(-t_(.12)/.025),.9,.4); x=t_(.9); poe(t0+.02,np.sin(2*np.pi*150*x)*np.sin(2*np.pi*22*x)*np.exp(-x/.22),.30,.4); folha(t0+.1,.6,.2,.4)
for i,t0 in enumerate(G['tSo2']): poe(t0-.08,wh(.12,500,3500),.3); poe(t0,bum(.12,320,170,.03),.45); chilro(t0+.02,.10,900,700,.10)
soco(G['tPr'],.9); poe(G['tPr'],metal(.6,900,.12),.3); poe(G['tPr']+.4,bum(.5,130,46,.13),.6)
def pesos(a,b,v0,v1,d=.59): [ (pisao(t,lerp_(v0,v1,(t-a)/(b-a))),poe(t+.04,metal(.4,420,.1),.20)) for t in np.arange(a,b,d)]
lerp_=lambda a,b,u:a+(b-a)*u; pesos(G['tTq']+.05,G['t23'],.8,1.15); pesos(G['t23']+.1,G['tMe']-.2,.45,.6); fogo(G['tTq'],G['tMe']-G['tTq'],.18)
poe(G['tMe']-.05,wh(.5,400,5000),.45); poe(G['tMe'],bri(1.8,1500),.26); folha(G['tMe']+.35,.5,.12); [pio(G['tMe']+.3,.05,.4)]
tq=G['t24']+.3; rachar(tq,.55); rachar(tq+.55,.6); rachar(G['tLa'],1.3); poe(G['tLa']+.02,bum(.5,150,50,.12),.5); [poe(G['tLa']+.45+i*.09,metal(.15,3800-200*i,.03),.16,(-.4,.4)[i%2]) for i in range(5)]; [poe(G['t24']+.1+i*.72,bum(.24,72,42,.08),.55) for i in range(int((G['tMt']-G['t24'])/.72)+1)]; poe(G['tLa']+1.75,chil:=np.sin(2*np.pi*np.cumsum(np.interp(t_(.18),[0,.05,.18],[1500,900,1900]))/SR)*np.exp(-t_(.18)/.05),.12)
# 6. o golpe que não chega
fogo(G['tMt'],G['tHit']-G['tMt'],.3); x=wh(1.05,60,2600); poe(G['tHit']-1.05,x*np.linspace(.1,1,len(x)),.9); poe(G['tHit'],bum(1.2,80,24,.35),.9)
t0=G['tRl']; poe(t0,metal(1.6,880,.5),.30); poe(t0,bri(1.4,1400),.30); tique(t0+.05,int((G['tLv']-t0)/.42),.42,.30); [poe(t0+.3+i*.62,bum(.26,70,40,.09),.55) for i in range(int((G['tLv']-t0-.3)/.62))]; ronco(G['tOlh']-.05,.45); ronco(G['tOlh']+.9,.40); t0=G['tLv']; surge(t0,2.0,1.3); boom(t0,1.5); poe(t0,bum(2.6,95,24,.9),1.2); rugido(t0+.35,1.6,.45); [ui(w(26,'custo')-.05,.9)]; [poe(G['tVi']-.45+i*.05,bri(.12,2600-130*i),.13) for i in range(10)]; poe(G['tVi'],bum(.5,110,50,.13),.7)
t0=G['tMo']; poe(t0,metal(2.4,520,.8),1.0); poe(t0,metal(1.2,1500,.3),.5); boom(t0,1.8); poe(t0,bum(2.6,110,26,.9),1.3); rugido(t0+.12,1.5,.7); placaS(t0+.3); [poe(t0+.6+i*.5,metal(.35,260+30*i,.10),.22) for i in range(6)]; poe(t0+.9,wh(.8,150,1600),.4,.4); ronco(t0+1.2,.35); poe(t0+2.1,wh(1.0,100,2200),.5,-.3); tique(t0+3.1,5,.24,.2); asaD(t0+2.6,.6)
fogo(G['t27'],2.5,.05); poe(G['t27b'],wh(.24,300,9000),.9); boom(G['t27b']+.02,1.0); rugido(G['t27b']+1.0,.7,.25)
t0=G['tRa']; poe(t0,metal(.8,360,.2),.6); rugido(t0,.6,.6); x=wh(G['tVr']-t0+.1,70,4200); poe(t0-.05,x*np.linspace(.1,1,len(x)),1.1,-.4); t0=G['tVr']; boom(t0,1.8); poe(t0,bum(2.4,115,25,.8),1.4); [poe(t0+.04+i*.06,metal(.9,420+140*i,.22),.45,(-.2,.2,.5)[i]) for i in range(3)]; soco(t0,1.5); [poe(t0+.7+i*.12,bum(.6,110,38,.16),.7,.6) for i in range(3)]; faixa(t0,1.0,60,800,.5,.4)
t0=G['tDq']; x=wh(.7,60,3200); poe(t0-.7,x*np.linspace(.1,1,len(x)),.6); boom(t0,1.5); fogo(t0,2.2,.6); poe(t0,metal(1.6,520,.45),.45); placaS(t0+.28); fogo(G['t29'],G['t30p']-G['t29'],.12); poe(w(29,'bastante')-.1,wh(.2,400,6500),.45)
# 7. adaga, dois golpes, parquinho
corrida(G['t30p'],G['t30p']+.36,.12,.9); t0=G['t30p']+.64; poe(t0,metal(.9,2500,.25),.6,.3); poe(t0,f(ru(int(.12*SR)),[300,2400],'band')*np.exp(-t_(.12)/.03),.7,.3); poe(G['tLa2']-.12,wh(.24,300,7500),.8); voa(G['tLa2'],G['tPg2']-G['tLa2'],2.0,.1); poe(G['tPg2'],bum(.25,300,110,.05),.7); poe(G['tPg2'],metal(.8,2700,.25),.55); poe(G['t31']+.2,metal(1.3,3100,.4),.35)
ts=E1(31)+.36; poe(ts-.2,bum(.35,120,50,.1),.5)
for t0,p in((G['tK1'],-.35),(G['tK2'],.35)): tele(t0-.26,1.2,p); adagaS(t0,1.7,p); soco(t0,1.35,p); boom(t0,.9); gemido(t0+.05,.32,240,p)
tele(ts,1.2); tele(G['tK1']+.42,1.0,0); pesos(G['tDr0'],G['t32'],.5,.6); fogo(G['tDr0'],1.0,.2); t0=w(32,'dracarys')-.05; boom(t0,.9); poe(t0,wh(.4,200,6500),.7); t0=E1(32); [grilo(t0+.35+i*.62,.13,(-.4,.4)[i%2]) for i in range(2)]; chilro(t0+1.15,.10,500,700,.12,-.5)
poe(w(33,'ih'),pizz_:=bum(.15,300,150,.04),.25); ossos_t=w(33,'não'); poe(ossos_t,ossos(6,.25),.25); ronco(G['t34']+.2,.25); t0=G['tFo']; rugido(t0,1.2,.6); boom(t0,.8); x=wh(G['tBf']-t0,60,2600); poe(t0,x*np.linspace(.05,1,len(x)),.7); fogo(t0,G['tBf']-t0,.35)
t0=G['tBf']; d=G['tCo2']-t0; fogo(t0-.05,d+.5,1.3); faixa(t0,d+.3,60,1200,1.0,.5); poe(t0,wh(.5,120,6000),1.0); t0=G['tEx']; boom(t0,2.0); poe(t0,bum(3.2,110,22,1.1),1.6); faixa(t0,1.6,28,200,.9,.4); [ (boom(G['tCo2']+q,1.1),poe(G['tCo2']+q,bum(1.8,100,26,.6),.8,p)) for q,p in((.7,-.5),(1.3,.5))]; fogo(G['tCo2'],G['t35']-G['tCo2'],.42); corrida(G['tCo2']+.1,G['t35'],.44,.55)
# 8. quites
tele(G['t35']+.30,.6); [pio(G['t35']+.5+i*1.7,.06,(-.5,.5)[i%2]) for i in range(5)]; ronco(G['t36']+.6,.14); folha(G['t36b']+.4,.6,.16); poe(G['t36b']+.75,bri(1.4,1900),.26); poe(G['t38'],wh(.7,200,2400),.35); faixa(G['t38'],G['tS']-G['t38'],40,220,.30,1)
t0=G['tS']; poe(t0+.04,wh(.25,5000,100),.6); poe(G['tSr'],bum(1.8,85,24,.5),1.3); poe(G['tSr'],metal(1.4,310,.4),.35); faixa(G['tSr'],G['tS2']-G['tSr'],300,1400,.35,.7); alma(G['tSr'],.22,300,140,.5); poe(G['tS2']-.04,wh(.2,200,6000),.5)
poe(G['tP2']+.05,wh(.35,300,3000),.3,-.4); poe(G['tLr'],wh(.5,300,3600),.35,-.4); poe(G['tLr']+.05,bri(1.2,1700),.22,-.3); poe(G['tLr']+.55,f(ru(int(.5*SR)),[200,900],'band')*np.linspace(.1,1,int(.5*SR)),.10,-.4); poe(G['tCu'],bri(1.6,2100),.34,-.3); poe(G['tCu']+.4,bri(1.2,2600),.24,-.3)
for t0 in (G['tA'],G['tB']): poe(t0-.04,wh(.24,400,6500),.5); poe(t0+.06,bum(.4,160,50,.12),.55); ui(t0+.05,.9)
poe(G['t40'],wh(.2,400,7000),.5); poe(w(40,'osvaldo')-.05,wh(.2,400,7000),.45); poe(w(40,'osvaldo'),bum(.4,150,55,.1),.5); poe(G['tFi'],bum(.18,200,90,.05),.3); poe(w(40,'próxima')+.1,bri(1.1,2100),.28)
# mistura (receita do capítulo 5)
trechos="(('escolha',0,G_['tAr']),('tunel',G_['tTu'],G_['t3']),('corrida',G_['tBo'],G_['tEs']),('salto',G_['tJ'],G_['t8']),('luta',G_['t9'],G_['tDo']),('mata',G_['t15'],G_['t17']),('embosc',G_['t18'],G_['t22']),('lembr',G_['tMe'],G_['tMt']),('relogio',G_['tRl'],G_['tTr']),('voo',G_['tMo'],G_['t27']),('cheguei',G_['t27'],G_['tRa']),('varre',G_['tRa'],G_['t28']),('golpes',G_['t31'],G_['tDr0']),('parque',G_['t32'],G_['tBf']),('explode',G_['tBf'],G_['t35']),('quites',G_['t35'],G_['t38']),('pensa',G_['t38'],G_['t39']),('fim',G_['t39'],FIM-.5))"
m=src5[src5.index('# mistura'):]; i=m.index("in(('drone'")+2; j=m.index(': i,j=int(a*SR)',i); lim='''
_r=np.sqrt(np.convolve((G**2).mean(1),np.ones(7200)/7200,'same')); G=G*np.minimum(1,(np.maximum(_r,1e-6)/.17)**-.62)[:,None] # segura explosão e rugido para não esmagar a mistura
'''; p0=m.index("db=lambda x"); exec((m[:p0]+lim+m[p0:i]+trechos+m[j:]).replace('*1.1)*.86','*1.34)*.86'))
