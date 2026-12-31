# musica.py (parte 6): mesma orquestra e mesmo tema. O motivo da Mascarada (MASC) agora é o tema principal. Gera musica.wav
src4=open('../parte4/musica.py').read(); exec(src4[:src4.index('# 1. voto e transformação')]); F=lambda p:[x['b'] for x in LEG if x['p']==p][-1]
MA=lambda k:[(n,d*k) for n,d in MASC]; MC=[]; mudo=lambda a,d:MC.append((a,d))
LIA=[(81,.5),(84,.5),(88,.9),(86,.45),(84,.45),(81,1.1)] # canção da Lia
# 1. escolha, tempo ao contrário, o fim dele
fanf(0.05,[72,76,79,84],.07,.9); golpe(.05,'C',.9,.6); valsa(.5,g['t1']-.6,['F','C','G','C'],.34,1.0,T2,1.3,2400); sobe(w(0,'voltar')-.1,g['t1'],(57,60,64,69),.40); golpe(g['t1'],'Am',.9,.8); ped(g['t1'],g['t2'],(33,45,51),.24,700,.6); [poe(g['t1']+i*.42,pizz([57,60,63,60][i%4]),.32,(-.3,.3)[i%2]) for i in range(int((g['t2']-g['t1'])/.42))]
valsa(g['t2'],w(2,'ela')-.05,['F','G'],.34,.95,T2,1.2,2300); mel(w(2,'ela'),MA(.5),.85,caixa)
sobe(g['tAr'],g['tTu'],(60,64,67,72,76),.46); epica(g['tTu'],g['t3'],['Am','E','F','G'],.125,1.05,T3,1.2); pulso(g['tTu'],g['t3']-.1,45,.2,.5,.9); [poe(g['tTu']+i*.105,caixa(96-2*(i%14)),.22,(-.5,.5)[i%2]) for i in range(int((g['t3']-g['tTu'])/.105))]
mudo(g['t3']-.10,.12); golpe(g['t3']+.30,'Dm',1.4,1.0); ped(g['t3']+.4,g['tBo'],(33,38,45),.20,450,.8)
# 2. ela
golpe(g['tBo'],'Am',1.0,.5); epica(g['tBo'],g['tEs'],['Am','F','G','E'],.165,.80,T3,.95); mel(g['tBo']+.3,MA(.62),.9); mel(g['t5b']+.1,MA(.62),.95); mudo(g['tEs']+.02,.35)
ped(g['tEs']+.4,g['tNd'],(38,44,50),.34,900,.3); golpe(w(6,'contra')-.05,'E',1.3,.8); poe(w(6,'contra')-.05,timp(28),1.2); brinca(g['tNd'],g['t7'],.34,('Dm','E')); ped(g['t7'],g['tAi'],(45,52,57),.24,800,.6); poe(w(7,'ai')-.03,pizz(57),.5); poe(w(7,'droga')-.03,pizz(50),.55); sobe(g['tAj'],g['tJ'],(52,57,60,64,69),.46); pulso(g['tAj'],g['tJ'],45,.16,.5,.9)
sobe(g['tJ'],g['tCh'],(57,60,64,69,72),.44); mudo(g['tCh']-.12,.10); acorde(g['tCh'],1.6,'Am',1.7,2900,1.6,1.5); poe(g['tCh'],timp(33),1.4); mel(g['t8']+.1,MA(.55),1.05); ped(g['t8'],g['t9'],(33,45,52,57),.26,900,.4)
# 3. a luta pelos olhos dela
epica(g['t9'],g['t9b'],['Am','F'],.16,.8,T3,.8); brinca(g['t9b'],g['t10'],.42,('F','C')); sobe(g['t10'],g['t10b'],(57,62,64,69),.34); brinca(g['t10'],g['t10b'],.36,('C','G')); mudo(g['t10b'],.10); brinca(g['t10b']+.1,g['tSl'],.36,('F','C')); golpe(g['tHd'],'Am',1.4,.6); poe(g['tHd'],timp(33),1.3); mudo(g['t11'],.55); mel(w(11,'isso')-.05,[(81,.14),(84,.14),(88,.14),(93,.3)],1.0,caixa)
luta(g['t12'],g['tGf'],['Am','F','G','E','Am','F'],.135,1.15); golpe(g['tDb']+.40,'E',1.4,.5); sobe(g['tGf'],g['tDo'],(57,60,64,69,72),.46); acorde(g['tDo']-.04,1.3,'C',1.4,2800,1.3,1.2)
# 4. a fita e a floresta
ped(g['tDo']+.5,g['t14'],(48,55,60),.24,1000,.5); mel(g['t14']+.05,MA(.72),1.0,caixa); ped(g['t14'],g['t15'],(41,53,57),.22,900,.5); epica(g['t15'],g['t16'],['Am','F','C','G','Am','F','G','E'],.185,.72,T3,.8); mel(g['t15b']+.1,MA(.7),.75); valsa(g['t16'],g['t17'],['F','C'],.40,.8,None,1.0,1700); mel(w(16,'e',1)-.1,LIA[:3],.8,caixa)
golpe(g['t17']+.05,'Dm',1.0,.5); ped(g['t17']+.1,g['tOl'],(38,45,50),.26,800,.4); mudo(g['tOl'],.10); [poe(g['tOl']+.12+i*.17,pizz(45+i),.45,(-.5,.5)[i%2]) for i in range(6)]; ped(g['tOl']+.1,g['t18'],(32,38,44),.36,700,.2)
# 5. emboscada e queda
golpe(g['t18'],'Dm',1.4,.5); pesada(g['t18']+.3,g['tAg'],[38,41],.36,1.05); [golpe(t,c,1.2,.35) for t,c in((g['tU1'],'Dm'),(g['tD1'],'E'))]; sobe(g['tAg'],g['tCv'],(56,59,62,68),.40); golpe(g['tCv'],'E',1.2,.5); ped(g['tCv']+.2,g['t22'],(38,44,50),.30,800,.5); [poe(t-.02,pizz(k),.55) for t,k in zip(g['tSo2'],(57,53,48))]
ped(g['t22'],g['tPr'],(38,45),.20,500,.5); golpe(g['tPr'],'Dm',1.3,.7); pesada(g['tTq'],g['t23'],[33,38],.50,1.15); ped(g['t23'],g['tMe'],(26,38,45,50),.26,700,.6); mel(w(23,'eu'),[(81,.55),(80,.55),(76,1.0)],.8)
mudo(g['tMe']-.06,.06); valsa(g['tMe']+.05,g['t24']+.2,['F'],.42,.55,None,.7,1600); mel(g['tMe']+.05,LIA,1.15,caixa); ped(g['t24'],g['tMt'],(33,45,52,57),.22,600,.7); mel(g['t24']+.3,[(k-0,d*1.05) for k,d in LIA],.95)
ped(g['tMt'],g['tHit'],(38,44,50,56),.46,1700,.15); pulso(g['tMt'],g['tHit'],38,.18,.5,.9); poe(g['tHit'],timp(26),1.4); mudo(g['tHit']+.10,g['tRl']-g['tHit']-.12)
# 6. dessa vez, eu cheguei
[poe(g['tRl']+i*.21,caixa((93,88)[i%2]),.30,(-.3,.3)[i%2]) for i in range(int((g['tLv']-g['tRl'])/.21))]; ped(g['tRl'],g['tLv'],(26,33,38,45),.34,600,.15); poe(g['tOlh'],timp(26),1.0); golpe(g['tLv'],'Dm',1.6,1.0); poe(g['tLv'],timp(26),1.4); ped(g['tLv']+.2,g['tTr'],(38,45,50,57,62),.36,1500,.3); pulso(g['tCt'],g['tTr'],38,.24,.45,.9)
acorde(g['tMo'],1.6,'Am',1.8,3000,1.7,1.6); poe(g['tMo'],timp(33),1.5); epica(g['tMo']+.4,g['t27'],['Am','F','C','G','F','E'],.150,1.1,T3,1.25); acorde(g['t27'],1.4,'F',1.0,2200,.8,.4); mel(g['t27']+.1,MA(.45),.7,caixa); golpe(g['t27b'],'C',1.3,.6); epica(g['t27b']+.1,g['tRa'],['F','G','C'],.150,1.15,T3,1.3); sobe(g['tRa'],g['tVr'],(57,62,64,69),.42); golpe(g['tVr'],'Am',1.7,.6); poe(g['tVr'],timp(28),1.5); ped(g['tVr']+.3,g['t28'],(45,52,57),.26,1100)
sobe(g['t28'],g['tDq'],(57,60,64,69,72),.46); acorde(g['tDq'],1.3,'Am',1.8,3000,1.6,1.6); poe(g['tDq'],timp(33),1.4); epica(g['tDq']+.4,g['t30p'],['Am','F','G','E'],.160,.85,T3,1.0); fanf(g['tDq']+.3,[76,81,84,88],.07,1.1)
# 7. a adaga volta, o parquinho
pulso(g['t30p'],g['t30'],45,.2,.42,.6); luta(g['t30'],g['t31'],['Am','G'],.14,1.0); golpe(g['tPg2'],'E',1.1,.4); mudo(g['t31'],.25); mel(g['t31']+.25,MA(.35),1.1); luta(g['tK1']-.7,g['tDr0'],['Am','F','E','Am'],.130,1.25); [golpe(t,c,1.3,.35) for t,c in((g['tK1'],'Am'),(g['tK2'],'E'))]
ped(g['tDr0'],g['t32'],(38,45,50,57),.38,1400,.2); acorde(w(32,'dracarys')-.03,1.3,'Dm',1.8,3000,1.6,1.7); poe(w(32,'dracarys')-.03,timp(26),1.4); mudo(F(32)+.18,g['t33']-F(32)-.10); brinca(g['t33']+.05,g['tFo']-.05,.42,('F','C','G','C')); sobe(g['tFo'],g['tBf']+.05,(57,60,64,69,72),.48); pulso(g['tFo'],g['tBf'],45,.14,.5,.95)
acorde(g['tEx'],1.6,'Am',1.9,3000,1.7,1.7); poe(g['tEx'],timp(28),1.6); epica(g['tCo2']+.05,g['t35'],['F','G','Am','Am'],.200,1.0,T3,1.15)
# 8. quites
valsa(g['t35'],g['t37'],['C','G','F','C'],.42,.75,None,1.0,1700); mel(g['t35']+.2,LIA,.8); mel(g['t36b']+.1,MA(.8),1.0,caixa); ped(g['t37'],g['t38'],(45,52,57),.22,900,.5); mel(g['t37']+.1,[(k,d*.7) for k,d in LIA],.8)
ped(g['t38'],g['tS'],(26,38,44),.30,600,.3); mudo(g['tS'],.14); poe(g['tSr'],timp(26),1.5); ped(g['tSr'],g['tS2'],(27,33,39,45),.55,1500,.8); mudo(g['tS2'],.08); fanf(w(38,'forte')-.05,[76,81,84],.07,.9); ped(g['tS2']+.1,g['tLr'],(38,45,50),.24,800); valsa(g['tLr'],g['t39'],['F','C','F','G'],.38,.85,None,1.1,2000); [poe(g['tCu']+i*.09,caixa(84+[0,4,7,12,16,19][i%6]),.22,(-.4,.4)[i%2]) for i in range(9)]
brinca(g['t39'],g['tA'],.38,('F','G')); epica(g['tA'],g['tFq'],['C','F','G','C'],.175,.75,T3,.85); golpe(g['t40']+.05,'E',.9,.3); fanf(g['tFq']+.95,[76,81,84,88],.07,1.0); epica(g['t40b'],FIM-.75,['F','G','C','F','G'],.150,1.05,T3,1.2); acorde(FIM-.75,.75,'C',1.5,2800,1.3,1.3); poe(FIM-.75,timp(36),1.2)
for a,d in MC: corta(a,d)
VZL=tuple((a,d) for a,d in MC if d>.3); exec(src4[src4.index('rt=t_(1.7)'):])
