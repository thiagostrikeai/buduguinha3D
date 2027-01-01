# musica.py (parte 4): mesma orquestra e mesmo tema. Aqui fora entra a flauta. Gera musica.wav
import json
src2=open('../parte2/musica.py').read(); exec(src2[:src2.index('# 1. "vocês')]); i=src2.index('def esgrima'); exec(src2[i:src2.index('\nMEL=')]); exec(src2[src2.index('MEL='):src2.index('esgrima(14.65')]); i=src2.index('T3=['); exec(src2[i:src2.index('\n',i)])
K=json.load(open('cortes.json')); g=K
@mem
def flauta(m,d): t=t_(d+.12); f=hz(m); vb=1+.006*np.sin(2*np.pi*5.4*t)*np.minimum(1,t/.35); ph=2*np.pi*np.cumsum(f*vb)/SR; x=np.sin(ph)+.28*np.sin(2*ph)+.08*np.sin(3*ph)+.05*lp(rg.normal(0,1,len(t)),3500); return x*np.minimum(1,t/.05)*np.clip((d+.10-t)/.10,0,1)*.42
def mel(t0,ns,v=1,inst=None,p=-.15):
    t=t0
    for m,d in ns:
        if m: poe(t,(inst or flauta)(m,round(d*.95,3)) if inst is not caixa else caixa(m),.30*v,p)
        t+=d
def golpe(t,ch='Dm',v=1,d=.9): poe(t,timp(38),1.0*v); poe(t,tambor(50),.6*v); acorde(t,d,ch,.9*v,1500,.4*v,.8*v)
def pulso(a,b,m=38,bt=.5,v=.4,sobe=0):
    t=a
    while t<b: r=(t-a)/(b-a); poe(t,tambor(50),v*(1+sobe*r)); poe(t,timp(m),v*.6*(1+sobe*r)); t+=bt*(1-.45*sobe*r)
def ped(a,b,ms,v,br=600,sobe=.4):
    for m in ms: x=corda(m,round(b-a,2),br); poe(a,x*np.linspace(sobe,1,len(x)),v)
def pesada(a,b,ns,bt=.46,v=1): 
    marcha(a,b,ns,bt,v); t=a;i=0
    while t<b-.05:
        m=ns[(i//4)%len(ns)]; poe(t,tambor(52),.5*v)
        if i%4 in(0,3): poe(t,metais(m+12,round(bt*.9,2)),.30*v); poe(t,metais(m+19,round(bt*.9,2)),.22*v)
        t+=bt;i+=1

def sobe(a,b,ms,v=.42): [poe(a,(lambda x:x*np.linspace(.1,1,len(x)))(coro(k,round(b-a,2))),v,(k%3-1)*.5) for k in ms]
def brinca(a,b,v=.38,ac=('F','C','G','C'),bt=.21,mm=(84,None,86,88,None,84,81,None)):
    t=a;i=0
    while t<b-.05:
        bs,n=AC[ac[(i//4)%len(ac)]]; poe(t,pizz(bs if i%2==0 else n[(i//2)%3]+12),v,(-.3,.3)[i%2]); q=mm[i%8]; q and poe(t,caixa(q),.20); t+=bt;i+=1
def corta(t,d): # silêncio seco
    a=int(t*SR); X[a:a+int(.06*SR)]*=np.linspace(1,0,int(.06*SR))[:,None]; X[a+int(.06*SR):int((t+d)*SR)]=0
MASC=[(86,.55),(89,.28),(93,.83),(92,.55),(88,.28),(89,.9)] # motivo da Mascarada
w=lambda p,s,k=0:P(p,s,k)
# 1. voto e transformação
ped(0,g['tTr'],(38,45,50),.34,1200,.5); pulso(0,g['tTr'],38,.24,.42,.6); golpe(g['tTr'],'Dm',1.0,.6); valsa(g['tTr']+.40,g['t1'],['Am','F'],.36,1.0,T1,1.0,1700); sobe(g['tTr'],w(0,'caídos',1),(57,60,64),.40); acorde(w(0,'caídos',1)-.05,.9,'Am',1.3,2600,.9,.9); poe(w(0,'caídos',1)-.05,timp(45),1.0)
valsa(g['t1'],g['tAr']-.05,['Dm','E'],.36,.9,T1,1.0,1500); ped(g['t1']+1.6,g['tAr'],(33,45,52),.24,900,.15)
# arise... e nada
acorde(g['tAr'],.95,'Am',1.6,3000,1.4,1.3); poe(g['tAr'],timp(33),1.2); sobe(g['tAr'],g['tNa'],(57,64,69,72),.45); fanf(g['tAr'],[69,72,76,81],.08,1.0)
MUDO=(g['tNa'],g['t3']-g['tNa'])
poe(w(4,'ops')-.1,pizz(57),.4); poe(w(4,'ops')+.1,pizz(52),.4); brinca(w(4,'esse'),w(4,'eu')-.1,.30,('F','C')); ped(w(4,'dizer')+.2,g['tLv'],(33,45),.22,600,.1)
# levante-se
golpe(w(4,'levante')-.05,'Am',1.2,.9); sobe(g['tLv'],g['t5'],(50,57,62,65,69),.40); ped(g['tLv'],g['t5'],(38,45,50),.30,1200,.3); golpe(g['t5']+.15,'Dm',1.1,.6); pesada(g['t5']+.5,g['t5b'],[38,41],.42,.7); golpe(w(5,'sessenta')-.03,'E',.9,.5); ped(g['t5b'],g['tFo']-2.3,(33,40),.18,600)
brinca(w(6,'que')-.05,g['tFo'],.34,('E','Am'))
ped(g['tFo'],g['t7']+.25,(38,44,50,56),.38,1400,.3); pulso(g['tFo'],g['t7']+.25,38,.22,.42,.9); golpe(g['t7']+.28,'Dm',1.3,.6); pesada(g['t7']+.75,w(8,'agora')-.1,[41,43],.42,1.0); fanf(w(7,'em')-.05,[65,69,72,77],.10,.9)
valsa(w(8,'agora')-.08,g['t8b'],['F','C'],.36,.95,T2,1.2,2200); golpe(w(8,'levantem')-.02,'Am',1.0,.5); sobe(w(8,'levantem'),g['t9'],(57,60,64),.35)
brinca(g['t9'],g['t9b'],.42,('Am','E','F','E'),.21,(81,None,84,88,None,84,80,None)); golpe(w(9,'quinze')-.03,'E',.6,.4); brinca(w(10,'quinze'),g['tGa'],.36)
# a cabeça atropela, o Carmesim acorda

acorde(g['t11b']+.05,1.2,'Am',1.6,3000,1.5,1.4); poe(g['t11b']+.05,timp(33),1.2); epica(g['t11b']+.35,g['t45'],['Am','F','Dm','E'],.168,1.0,T3,1.0)
ped(g['t45'],g['t45b'],(38,44,50,56),.42,1500,.2); valsa(g['t45b'],g['t46'],['Am'],.40,.7,T1,.8,1500); luta(g['t46'],g['tRn'],['Dm'],.17,1.0); luta(g['tRn'],g['tIm'],['Dm','E'],.155,1.15); golpe(g['tIm'],'Dm',1.4,.7); poe(g['tIm'],timp(29),1.2); epica(g['tSd'],g['tAg'],['Am','F','Dm','E'],.155,1.05,T3,1.1); fanf(w(47,'fogo')-.08,[76,81,84,88],.07,.9)
ped(g['tAg'],g['t13'],(33,40,45,51),.36,900,.1); pulso(g['tAg'],g['t13'],33,.30,.5,.9); ped(g['t13'],g['tT1'],(45,52,57,64),.32,2200,.2); pulso(g['t13'],g['tT1'],45,.16,.45,.8); acorde(g['tT1'],.6,'E',1.4,3000,1.2,1.4); poe(g['tT1'],timp(40),1.2); ped(g['tT1']+.4,g['t15'],(45,57,64),.22,900); poe(g['tL14'],timp(29),1.4); acorde(g['tL14'],.8,'Am',1.5,2600,1.4,1.2); epica(g['t15'],g['tCk'],['Am','F','G','E'],.160,1.05,T3,1.1)
# o tempo volta: a própria trilha ao contrário
ped(g['tCk'],g['tRw'],(45,51,57),.30,900,.3)
a,b=int(g['tRw']*SR),int(g['t16']*SR); n=b-a; c=int(g['tCk']*SR)-n; X[a:b]=X[c:c+n][::-1]*.8
MUDO2=(g['tT1']-.14,.13)
ped(g['t17'],w(18,'a')-.1,(26,33,38,44),.38,600,.4); [poe(g['t17']+i*.5,metais(38 if i%2 else 39,.4),.28) for i in range(6)]
valsa(w(18,'a')-.05,g['t18b'],['Am'],.44,.6,T1,.6); golpe(w(18,'roubo')-.03,'E',.8,.5)
mel(w(19,'peraí'),[(81,.3),(84,.3)],.8,caixa); sobe(w(19,'o')-.1,w(20,'eu')-.1,(57,60,65,69),.38); fanf(w(19,'o')-.05,[69,72,77,81],.10,1.0); valsa(w(19,'a',0)-.05,w(20,'eu')-.1,['F','G'],.36,1.0,T2,1.3,2600)
pesada(w(20,'eu')-.05,g['tCh'],[41,43],.40,1.05); fanf(w(20,'em')-.05,[65,69,72,77],.10,1.0)
golpe(g['tCh'],'Dm',1.0,.5); pulso(g['tCh'],g['tPa'],38,.20,.5,.6); ped(g['tCh'],g['tSl'],(38,44,50,56),.40,1500,.3); golpe(g['tSl'],'Dm',1.7,1.6); poe(g['tSl'],timp(29),1.3)
# um de vida
ped(g['t21']+.4,g['tMo'],(33,45),.20,420,.5); mel(g['t21']+.9,[(81,.62),(80,.62),(76,1.24),(77,.62),(76,.62),(72,1.0)],.95,caixa); [poe(g['t21']+.5+i*.95,tambor(46),.36) for i in range(6)]
ped(g['tMo'],g['tJ'],(26,38,44,50),.44,1400,.12); pulso(g['tMo'],g['tJ'],38,.24,.45,1.0)
# ela
MUDO3=(g['tJ']-.02,.16); acorde(g['tJ']+.14,1.4,'Dm',1.4,3000,1.5,.8); poe(g['tJ']+.14,timp(38),1.1); [poe(g['tJ']+.14,coro(k,2.2),.42) for k in(62,65,69,74)]; mel(g['tJ']+.18,[(k+0,d*.75) for k,d in MASC],1.2); ped(g['t23'],g['t24c'],(38,50,57),.22,700,.7); mel(g['t23']+.2,MASC,1.0,caixa)
pulso(g['t24c'],g['tEy'],38,.18,.42,.9); ped(g['t24c'],g['tEy'],(38,45,50,57),.34,1800,.1); mel(g['tAj'],[(86,.2),(89,.2),(93,.4)],1.1); golpe(g['tEy'],'E',1.5,.9); poe(g['tEy'],metais(40,.9),.4); epica(w(25,'ela')+.1,g['t26'],['Dm','F','G','E'],.160,1.0,T3,1.0)
# a luta
luta(g['t26'],g['t26b'],['Dm','Am'],.17,1.0); pesada(g['t26b'],g['t28'],[38,41],.40,1.05); golpe(g['t26b']+.75,'Dm',1.3,.5)
esgrima(g['t28'],g['t29'],['F','C','G'],.180,1.05,MEL); fanf(g['t28c'],[76,81,84,88],.07,.9); esgrima(g['t29'],g['tCo'],['E'],.165,1.15,MEL[3:]+MEL[:3]); fanf(w(29,'fogo')-.05,[81,84,88,93],.08,1.0)
epica(g['tCo'],g['t30'],['Am','F'],.150,1.1,T3,1.2); golpe(g['tCo']+.62,'Am',1.0,.4); golpe(g['tE1']+.38,'Dm',1.0,.4)
luta(g['t30'],g['tAd'],['Dm','Am'],.17,1.05); epica(g['tAd'],g['t31b']-.62,['Dm','Bb','E'],.150,1.1,T3,1.2); mel(g['tSu']+.2,[(93,.15),(89,.15),(86,.15),(81,.3)],1.1); golpe(g['tSu']+1.70,'Dm',1.2,.4)
ped(g['t31b']-.6,g['t31c'],(38,50,57,62),.26,800,.5); mel(g['t31b'],[(k,d*.7) for k,d in MASC],.9,caixa); fanf(w(31,'mágica')-.05,[77,81,84,89],.09,1.0); valsa(g['t31c'],g['tZg']-.05,['G'],.36,1.0,T2,1.2,2400)
epica(g['tZg']-.05,g['tDo'],['Am','F','Dm','E'],.146,1.15,T3,1.1)
for i,t0 in enumerate(g['tK']): acorde(t0,.32,['Am','F','Dm','E'][i],.9,3000,.4,1.1); poe(t0,timp((45,41,38,40)[i]),1.0)
ped(g['tDo'],g['tX'],(45,52,57,64),.30,2400,.1); acorde(g['tX'],1.2,'Am',1.6,3000,1.6,1.5); poe(g['tX'],timp(33),1.2); ped(g['tX']+.3,g['t34'],(45,57,64),.24,1200)
# o fim do dragão
ped(g['t34'],g['tMg'],(38,44,50,56),.44,1700,.2); acorde(g['tMg'],.8,'F',1.0,2600,.8,.7); esgrima(g['tMg']+.2,g['t35'],['F','G','E'],.170,1.05,MEL); fanf(w(34,'minha')-.05,[84,88,91,96],.07,1.0)
sobe(g['t35'],g['tMe'],(57,60,64,69,72),.45); ped(g['t35'],g['tMe'],(33,45,52,57),.32,1600,.3); pulso(g['t35'],g['tMe'],45,.33,.45,.8); acorde(w(35,'tempo')-.03,.5,'E',1.3,3000,1.2,1.3); ped(g['tMe'],g['tBO']-.14,(45,52,57,64),.36,2600,.1); pulso(g['tMe'],g['tBO']-.14,45,.13,.45,.8)
MUDO4=(g['tBO']-.14,.14); acorde(g['tBO'],.55,'E',1.6,3000,1.4,1.6); poe(g['tBO'],timp(40),1.3); acorde(g['tBO']+.50,.9,'Am',1.6,2600,1.4,1.2); poe(g['tBO']+.5,timp(33),1.2); ped(g['tQd'],g['t36'],(33,45),.30,600,.8); poe(g['tQd']+.62,timp(29),1.4)
# vitória
t6=w(36,'vitória')-.05; fanf(t6,[72,76,79,84],.12,1.2); poe(t6,timp(48),.9); acorde(t6,1.3,'C',1.3,2800,.9,1.0); valsa(t6+.5,g['t37'],['C','F','G'],.40,.95,T2,1.2,2300); fanf(w(36,'derrotado')-.03,[79,84,88,91],.09,1.0)
valsa(g['t37'],w(37,'peraí')-.1,['C','G'],.36,1.0,T2,1.3,2400); brinca(w(37,'peraí')-.05,g['tL2'],.34,('F','E')); sobe(g['tL2'],g['t38'],(57,64,69,72),.42); golpe(w(37,'levante')-.03,'Am',1.2,.9); MUDO5=(g['t38'],.0)
poe(w(38,'cinco'),pizz(52),.5); poe(w(38,'cinco')+.3,pizz(48),.5); poe(w(38,'vida')+.1,pizz(45),.5); valsa(w(39,'deixa')-.05,g['tSm'],['F','C','F','G'],.40,.85,T2,1.1,1900)
# ela sumiu
poe(g['tSm'],caixa(93),.3); ped(g['tSm'],g['t42'],(38,50,57),.18,650,.4); mel(g['tSm']+.35,MASC,.9,caixa)
# relojoeiro
acorde(g['t42'],2.0,'C',1.2,3000,1.0,.6); [poe(g['t42']+i*.13,caixa(84+[0,4,7,12,16,12,7,4][i%8]),.20) for i in range(28)]; fanf(w(42,'relojoeiro')-.05,[76,79,84,88,91],.09,1.1); valsa(g['t42']+1.6,g['t42c'],['F','G'],.40,.9,T2,1.2,2400); golpe(w(42,'cheios')-.05,'E',1.1,.6)
valsa(g['t43'],w(43,'mas')-.1,['Am','Dm'],.40,.7,T1,.9,1300); valsa(w(43,'mas')-.05,g['tNv'],['F','G'],.40,.95,T2,1.2,2000); mel(w(43,'mas'),[(84,.4),(81,.4),(77,.8)],1.0)
t7=w(36,'nível')-.05; sobe(g['tNv'],t7,(60,64,67),.4); fanf(t7,[72,76,79,84,88],.09,1.2); acorde(t7,1.2,'C',1.3,2800,.9,.8)
ped(g['tMs'],g['t51'],(33,45,52),.30,900,.5); golpe(w(50,'masmorra')-.08,'Dm',1.2,.9); pulso(w(50,'masmorra')+.5,g['tMr'],38,.40,.4,.6); epica(g['tMr'],g['t51']-.05,['F','G','C'],.170,.85,T3,.9)
brinca(g['t51'],g['t52'],.36,('F','C')); golpe(g['t52']+.12,'Dm',1.3,.7); ped(g['t52'],g['t53'],(38,45,50,56),.34,1100,.3); mel(w(52,'ela'),[(k,d*.6) for k,d in MASC],.9,caixa); golpe(g['t53'],'E',.8,.5)
# votação
epica(g['t44'],g['tCm'],['Dm','Bb','E'],.150,1.0,T3,1.1)
for t0,k in((g['tVA'],45),(g['tVB'],41),(g['tMV'],45),(g['tOV'],40)): poe(t0,timp(k),1.0); [poe(t0,corda(k+j,.4,1900),.20) for j in(12,19,24)]
fanf(g['tCm'],[76,81,84,88],.11,1.0)
for a,d in(MUDO,MUDO2,MUDO3,MUDO4):
    corta(a,d)
VZL=(MUDO,MUDO4)
rt=t_(1.7); W=np.zeros_like(X)
for ch in(0,1): ir=rg.normal(0,1,len(rt))*np.exp(-rt/.42); ir=lp(ir,4200); ir/=np.sqrt((ir**2).sum()); W[:,ch]=fftconvolve(X[:,ch],ir)[:len(X)]

for a,d in VZL: W[int((a+.25*(d>1))*SR):int((a+d)*SR)]*=.15
Y=X+.30*W; Y=sosfilt(butter(2,32,'high',fs=SR,output='sos'),Y,axis=0); Y/=np.percentile(np.abs(Y),99.7); wavfile.write('musica.wav',SR,(np.tanh(Y)*.8*32767).astype(np.int16)); print('musica ok',FIM)
