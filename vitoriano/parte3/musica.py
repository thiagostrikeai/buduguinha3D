# musica.py (parte 3): mesma orquestra e mesmo tema. Aqui fora entra a flauta. Gera musica.wav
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
# 1. o voto
valsa(0,2.4,['Am','F'],.36,.95,T1,.6); valsa(2.44,3.7,['E'],.21,lambda r:.7+.6*r,T2,1.1,1800); acorde(g['tAb'],1.0,'Am',1.5,2600,1.0,1.0); poe(g['tAb'],timp(45),1.0); fanf(g['tAb'],[81,84,88,93],.09)
valsa(P(1,'o'),g['tMas']-.05,['C','F'],.36,.7,T2,1.1,2000); valsa(g['tMas'],8.9,['Am','Dm'],.36,.85,T1,.9,1300)
for i,m in enumerate((69,71,72,74,76)): poe(9.24+i*.52,pizz(m),.36); poe(9.24+i*.52,caixa(m+12),.10)
# 2. lá fora: a música abre
t3=P(3,'olha')-.08; poe(t3,timp(48),.7); valsa(t3,P(3,'e')-.05,['C','G'],.43,1.0,T2,1.5,2600,1.0); mel(t3+.1,[(79,.42),(84,.42),(88,.84),(86,.42),(84,.42)],.9)
tS=P(3,'sol')-.38; ped(P(3,'e')-.05,tS+.2,(48,55,64),.16,1400,.2); poe(tS,timp(48),.8); acorde(tS,2.2,'C',1.5,3200,.9,.5); valsa(tS+.02,19.75,['C','F','G'],.44,lambda r:1.1-.4*r,T2,1.6,2800,1.1); mel(tS,[(91,.9),(88,.45),(86,.45),(84,.9)],1.0); acorde(g['tC2'],2.2,'F',1.1,3000,.9,.3); acorde(g['tC3'],1.2,'C',.9,2800,.8,.2); mel(g['tC2']+.02,[(88,.45),(91,.45),(96,.9),(95,.45),(91,.7)],.95)
# 3. bichinhos: brincalhona
t=19.89;i=0
while t<24.51:
    bs,n=AC[['F','C','G','C'][(i//4)%4]]; poe(t,pizz(bs if i%2==0 else n[(i//2)%3]+12),.38,(-.3,.3)[i%2]); m=[84,None,86,88,None,84,81,None][i%8]; m and poe(t,caixa(m),.22); t+=.21;i+=1
mel(20.60,[(89,.2),(91,.2),(93,.4),(None,.2),(91,.2),(89,.4)],.5)
golpe(g['tAt'],'E',.8,.5); golpe(g['tH1'],'Dm',.9,.6); luta(25.71,29.71,['Dm','Am'],.21,.75); valsa(29.76,31.11,['E'],.42,.6,T1,.8); acorde(g['tMg'],.8,'Am',1.0,2400,.7,.5); fanf(g['tMg'],[81,84,88],.08,.8)
# 4. roubando feitiço: ligeira, sobe um tom a cada roubo
esgrima(32.86,35.51,['Am','F'],.19,1.0,MEL); esgrima(35.76,38.31,['Dm','G'],.185,1.05,MEL[3:]+MEL[:3]); esgrima(38.61,39.86,['E'],.175,1.1,MEL)
for t0,ch in((g['tR1'],'F'),(g['tJ1'],'C'),(g['tR2'],'G'),(g['tJ2'],'C'),(g['tR3'],'E')): acorde(t0,.45,ch,.7,2200,0,.6); poe(t0,timp(45),.6)
fanf(g['tF'],[76,81,84,88],.10,.9); valsa(40.76,43.40,['C','F'],.36,.95,T2,1.2,2000); valsa(43.65,46.30,['F','C'],.44,.55,T1,.4)
for i,m in enumerate((76,75,74,72)): poe(P(12,'mínima')-.02+i*.17,pizz(m-12),.40)
valsa(47.51,51.20,['F','G'],.42,.55,T2,.3)
# 5. Quebra-Magos: metais e tambor
golpe(g['tB1'],'Dm',.55,.35); golpe(g['tB2'],'Dm',.85,.4); golpe(g['tB3'],'Dm',1.35,.6); poe(g['tB3'],timp(33),1.1); ped(g['tSom'],g['tE2'],(38,45),.16,500,.2)
ped(g['tE3']-.1,54.0,(26,38,45,50),.42,1400,.12); pulso(g['tE3'],53.95,38,.24,.45,.9); [poe(g['tE3'],(lambda x:x*np.linspace(.1,1,len(x)))(coro(k,1.1)),.42,(k%3-1)*.5) for k in(50,57,62,65)]
def pesada(a,b,ns,bt=.46,v=1): 
    marcha(a,b,ns,bt,v); t=a;i=0
    while t<b-.05:
        m=ns[(i//4)%len(ns)]; poe(t,tambor(52),.5*v)
        if i%4 in(0,3): poe(t,metais(m+12,round(bt*.9,2)),.30*v); poe(t,metais(m+19,round(bt*.9,2)),.22*v)
        t+=bt;i+=1
pesada(54.01,58.45,[38,41],.46,.95); ped(58.65,61.28,(38,45,50),.22,900,.2); fanf(59.75,[62,65,69,74],.16,.7); pesada(61.38,64.06,[38],.46,.8); valsa(64.26,66.26,['E'],.32,.6,T1,.6)
luta(66.56,67.31,['Am'],.17,1.0)
for i,m in enumerate((76,72,75,71,74)): poe(67.86+i*.40,pizz(m-12),.38)
pesada(70.16,72.38,[41,38],.42,.9); golpe(g['tG1'],'Dm',1.2,1.2); valsa(74.25,75.38,['Am'],.44,.5,T1,.5)
for i in range(7): poe(g['tLe']+i*.36,caixa((93,88)[i%2]),.16); poe(g['tLe']+.14+i*.36,timp(41),.5)
ped(78.18,79.48,(40,47),.25,900); golpe(g['tD1'],'E',.9,.8)
for i,(m,d) in enumerate([(81,0),(80,.7),(76,1.3)]): poe(79.63+d,caixa(m),.20)
ped(79.48,81.62,(33,45,57),.24,500,.3); golpe(g['tG2'],'Dm',1.2,.9)
# 6. o Carmesim
ped(82.93,85.19,(33,40,45,57),.30,1000,.2); [poe(83.13+i*.5,(lambda x:x*np.linspace(.2,1,len(x)))(coro(m,round(2.0-i*.5,2))),.45) for i,m in enumerate((57,60,64,69))]; pulso(83.63,85.13,38,.34,.4,.9)
i0=int(85.13*SR); X[i0:i0+int(.08*SR)]*=np.linspace(1,0,int(.08*SR))[:,None]; X[i0+int(.08*SR):int(85.33*SR)]=0; VZ=(85.23,85.33)
poe(g['tX'],timp(45),1.2); acorde(g['tX'],1.9,'Am',1.7,3000,1.6,1.5); epica(85.50,91.18,['Am','F','Dm','E'],.168,1.0,T3,1.0)
for i,m in enumerate((76,75,74)): poe(P(25,'peraí')+i*.20,pizz(m-12),.40)
ped(91.98,93.68,(40,46),.22,800); ped(93.78,95.48,(38,44,50),.32,900,.4); pulso(94.58,95.68,38,.24,.4,.6); golpe(g['tG3'],'Dm',1.5,1.6); poe(g['tG3'],timp(33),1.2)
# 7. pensa, Osvaldo
ped(97.09,102.10,(33,45),.20,450,.5); [poe(97.59+i*.86,tambor(46),.34) for i in range(5)]; mel(98.69,[(81,.5),(80,.5),(76,.9)],.9,caixa); poe(P(29,'poderes'),caixa(88),.30); acorde(P(29,'poderes'),1.2,'F',.7,2200,.6)
t=102.31;i=0
while t<108.19: r=(t-102.31)/5.9; n=[57,64,60,64,57,65,62,65][i%8]; poe(t,pizz(n),.20+.22*r,(-.3,.3)[i%2]); i%4==0 and poe(t,caixa(n+24),.14+.08*r); t+=.24;i+=1
ped(104.09,108.19,(45,52,57),.16,1200,.1)
for t0 in(g['tPa'],g['tSe']+.22,g['tSe']+.64,g['tSe']+1.06): poe(t0,timp(38),.7); poe(t0,caixa(93),.20)
valsa(108.39,109.89,['Dm'],.36,.6,T1,.5); fanf(P(31,'chão')-.05,[76,81,88],.09,.9)
for t0,ch in((g['tAg'],'F'),(g['tGe'],'E')): acorde(t0,.5,ch,.8,2600,.5); fanf(t0,[84,88,91],.06,.6)
pesada(g['tMo']+.05,g['tLt'],[38],.22,1.0); ped(g['tLt'],g['tPi'],(33,45,57,64),.20,700,.6); [poe(g['tLt']+i*.55,tambor(44),.5) for i in range(5)]
golpe(g['tPi'],'E',.7,.3)
for i in range(9): poe(g['tPi']+i*.20,pizz(76-i+(3 if i%2 else 0)),.42,(-.4,.4)[i%2]); poe(g['tPi']+i*.20,caixa(88-i),.10)
gl=t_(.55); poe(g['tNa'],np.sin(2*np.pi*np.cumsum(900*np.exp(-gl/.38))/SR)*np.clip((.55-gl)/.1,0,1),.16); golpe(g['tCa'],'Dm',1.4,.5)
epica(118.41,122.03,['Am','F','G','E'],.150,1.1,T3,1.2)
for t0 in g['tH']: acorde(t0,.3,'Am',.6,2600,0,1.0); poe(t0,timp(45),.8)
ped(122.17,124.80,(45,52,57,64),.24,2200,.15); pulso(122.27,124.89,45,.30,.35,1.0); fanf(g['tEs'],[81,84,88,93],.10,1.0)
acorde(g['tFi'],.42,'E',1.5,3000,1.2,1.4); poe(g['tFi'],timp(40),1.2); acorde(g['tFi']+.42,.9,'Am',1.6,2600,1.4,1.2); poe(g['tFi']+.42,timp(33),1.3)
# 8. vitória e atributos
fanf(g['tVi'],[72,76,79,84],.12,1.2); poe(g['tVi'],timp(48),.9); acorde(g['tVi'],1.2,'C',1.2,2800,.8,1.0); valsa(127.66,130.16,['F','G'],.40,.8,T2,1.1,2000); fanf(g['t37'],[79,84,88,91],.10,1.0); valsa(130.21,134.85,['C','F','G','C'],.38,.95,T2,1.2,2200)
I=P(37,'inteligência')
for i in range(5): poe(g['t37b']+.1+i*.22,caixa(84+[0,2,4,7,9][i]),.26)
for i in range(3): poe(I+1.05+i*.16,caixa(88+[0,3,5][i]),.22)
for i in range(2): poe(I+1.65+i*.14,caixa(93+i*3),.22)
for w in('defesa','estamina'): t0=P(38,w)-.04; poe(t0,metais(44,.5),.35); poe(t0,metais(45,.5),.35); poe(t0,timp(38),.7)
valsa(138.4,g['tSb'],['C'],.40,.6,T2,.4); ped(g['tSb'],g['tUe']+.1,(26,33,38,44),.42,520,.08); pulso(g['tSb']+.3,g['tUe'],33,.40,.35,.5)
# 9. o dragão
i1=int((g['tSm']-.02)*SR); poe(g['tSm'],timp(33),1.0); ped(g['tSm'],144.90,(26,38,44),.42,480,.5); mel(142.78,[(76,.5),(75,.5),(74,.6)],.8,caixa); pulso(143.62,144.90,33,.44,.4,.6)
golpe(g['tTa']+.18,'Dm',1.2,.9); [poe(g['tTa']+.18,coro(m,1.0),.4) for m in(50,56,62)]
for m in(50,53,56,62,65): poe(g['tDr'],(lambda x:x*np.linspace(.3,1,len(x)))(coro(m,2.4)),.42,(m%3-1)*.5)
for m in(26,33,38,44): poe(g['tLd']+1.1,metais(m,1.5),.30)
poe(g['tLd']+1.1,timp(29),1.3); poe(g['tLd']+1.1,timp(33),1.0); pesada(g['tLd']+1.6,g['tBo'],[38,39],.44,.9)
golpe(g['tBo']+.2,'Dm',1.0,.8); ped(g['tBo']+.3,g['tUl']+.1,(26,38,44,50),.46,1500,.12); pulso(g['tBo']+.5,g['tUl'],38,.36,.5,1.2); [poe(g['tBo']+.6,(lambda x:x*np.linspace(.1,1,len(x)))(coro(k,1.8)),.42,(k%3-1)*.5) for k in(50,56,62,65)]
pesada(g['tUl']+.05,154.85,[38,39],.33,.95)
# 10. três classes, três cores
pesada(155.01,160.68,[41,46],.44,.8); valsa(155.08,160.68,['F','Bb'],.44,.6,None,1.4,1600)
[poe(160.88+i*1.2,coro(m,1.3),.42) for i,m in enumerate((57,60,59,56))]; valsa(160.94,167.35,['Am','Dm','E'],.42,.75,T1,1.0,900); ped(160.94,167.22,(33,45),.20,500)
luta(167.59,171.99,['C','G','F','G'],.15,.95); mel(167.69,[(84,.3),(88,.3),(91,.6),(93,.3),(91,.3),(88,.6),(86,.3),(88,.3),(84,.6)],1.0)
epica(172.09,175.39,['Dm','Bb','E'],.150,1.05,T3,1.3); pulso(174.39,175.39,40,.18,.4,.6)
Lz=[w['a'] for w in LEG if w['p']==45]
for t0,m in((Lz[-4],45),(Lz[-3],41),(Lz[-1],40)): poe(t0,timp(m),1.0); [poe(t0,corda(m+k,.4,1900),.20) for k in(12,19,24)]
fanf(Lz[-1]+.5,[76,81,84,88],.14,1.0); [poe(Lz[-1]+1.1+i*.17,caixa(m),.2) for i,m in enumerate((89,88))]
rt=t_(1.7); W=np.zeros_like(X)
for ch in(0,1): ir=rg.normal(0,1,len(rt))*np.exp(-rt/.42); ir=lp(ir,4200); ir/=np.sqrt((ir**2).sum()); W[:,ch]=fftconvolve(X[:,ch],ir)[:len(X)]
W[int(VZ[0]*SR):int(VZ[1]*SR)]=0; Y=X+.30*W; Y=sosfilt(butter(2,32,'high',fs=SR,output='sos'),Y,axis=0); Y/=np.percentile(np.abs(Y),99.7); wavfile.write('musica.wav',SR,(np.tanh(Y)*.8*32767).astype(np.int16)); print('musica ok',FIM)
