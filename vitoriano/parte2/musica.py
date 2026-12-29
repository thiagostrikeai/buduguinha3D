# musica.py (parte 2): a mesma orquestra e o mesmo tema do capítulo 1 (caixinha, pizzicato, cordas, tímpano), composta para as cenas. Gera musica.wav
import json
src=open('../tutorial/musica.py').read(); a=src.index('# 0-18,5'); ini=src[:a].replace('FIM=132.',"FIM=json.load(open('tempos.json'))['fim']"); exec(ini)
for nome in('def luta','def marcha'):  # ritmos do capítulo 1
    i=src.index(nome); j=src.index('t+=bt;i+=1',i)+len('t+=bt;i+=1'); exec(src[i:j])
LEG=json.load(open('legenda.json')); P=lambda p,s,k=0:[w['a'] for w in LEG if w['p']==p and w['w'].lower().strip('.,:!?').startswith(s)][k]
@mem
def coro(m,d):  # "aah" grave e largo, só nas horas grandes
    t=t_(d+.6); f=hz(m); x=0
    for q in(-.09,-.03,.04,.10): x=x+2*((f*2**(q/12)*t+.0015*f*np.sin(2*np.pi*4.6*t+q*50)/4.6+rg.random())%1)-1
    b=lambda c,w:sosfilt(butter(2,[c-w,c+w],'band',fs=SR,output='sos'),x); return (b(700,110)+.6*b(1150,130)+.25*b(2700,220))*np.minimum(1,t/.18)*np.clip((d+.55-t)/.55,0,1)
@mem
def tambor(k=62): t=t_(.7); return np.tanh(2.5*np.sin(2*np.pi*np.cumsum(k*.7+k*1.3*np.exp(-t/.03))/SR)*np.exp(-t/.17))+.3*lp(rg.normal(0,1,len(t)),1800)*np.exp(-t/.025)
@mem
def metais(m,d): t=t_(d+.12); f=hz(m); x=sum(np.sin(2*np.pi*f*k*t)*np.minimum(1,t/(.02+.012*k))/k**.9 for k in range(1,9)); return np.tanh(x*.9)*np.clip((d+.1-t)/.1,0,1)*.45
def acorde(t0,d,ch,v=1,br=1600,c=0,b=0):
    bs,n=AC[ch]
    for m in n+[n[1]+12]: poe(t0,corda(m,round(d,2),br),.13*v,(m%3-1)*.4)
    poe(t0,corda(bs-12 if bs>45 else bs,round(d,2),500),.26*v)
    if c: [poe(t0,coro(m+12,round(d,2)),.30*c,(m%3-1)*.5) for m in n]
    if b: [poe(t0,metais(m,round(min(d,.9),2)),.13*b,(m%3-1)*.3) for m in(bs,n[0],n[2])]
def epica(a,b,acs,bt,v=1,mel=None,c=1.):  # ostinato de cordas + tambores + coro
    t=a;i=0
    while t<b-.02:
        bs,n=AC[acs[(i//8)%len(acs)]]; o=[bs,n[0],n[1],n[0],n[2],n[0],n[1],n[0]][i%8]+12
        poe(t,corda(o,round(bt*.45,3),2600),.17*v,(-.35,.35)[i%2]); poe(t,pizz(o),.24*v,(.3,-.3)[i%2])
        if i%8 in(0,3,6): poe(t,tambor(60 if i%8 else 52),.42*v)
        if i%8==4: poe(t,timp(bs if bs>38 else bs+12),.32*v)
        if i%8==0: acorde(t,min(8*bt,b-t),acs[(i//8)%len(acs)],.9*v,2200,c*v,.9*v)
        if mel and i%2==0:
            m=mel[(i//2)%len(mel)]
            if m: poe(t,caixa(m),.24*v,-.2); poe(t,corda(m-12,round(bt*1.7,3),3200),.13*v,.15)
        t+=bt;i+=1
def some(a,b,c=None): i0=int(a*SR); X[i0:int(b*SR)]*=np.linspace(1,0,int(b*SR)-i0)[:,None]
fanf=lambda t0,ns,d=.16,v=1:[(poe(t0+i*d,caixa(m),.30*v),poe(t0+i*d,corda(m-12,.4,2600),.14*v)) for i,m in enumerate(ns)]
# 1. "vocês escolheram": valsa que cresce pomposa até a pose... e engasga
valsa(0,2.6,['Am','F'],.36,.95,T1,.5); valsa(2.62,4.0,['E'],.23,lambda r:.7+.5*r,T2,1.1,1800)
acorde(4.12,1.5,'Am',1.6,2600,.9,1.1); poe(4.12,timp(45),.9); fanf(4.12,[81,84,88,93],.10); some(5.45,5.85)
for o,m in((0,76),(.35,75),(.75,74)): poe(6.05+o,pizz(m-12),.35)   # a piada
poe(7.45,caixa(81),.12); 
# guarda de elite: marcha
marcha(8.45,11.2,[38,41],.42,.85); valsa(11.4,13.9,['Dm','E'],.42,.55,T1,.4); 
# 2. desvios: esgrima leve, com o tema por cima
def esgrima(a,b,acs,bt,v=1,mel=None):
    luta(a,b,acs,bt,v); t=a;i=0
    while mel and t<b-.05: m=mel[i%len(mel)]; m and poe(t,caixa(m),.20*v,-.2); t+=bt*2;i+=1
MEL=[81,None,80,81,84,None,83,81,79,None,76,79,80,None,76,None]
esgrima(14.65,22.0,['Am','Am','F','E'],.205,.85,MEL); esgrima(22.1,27.4,['Dm','Am','E'],.19,.95,[None]+MEL)
valsa(27.5,29.3,['F'],.50,.5,T1,.6); marcha(29.4,30.8,[40,41],.26,.9); luta(30.85,33.4,['Am','E'],.17,1.05); poe(33.65,timp(38),.9); poe(33.65,corda(38,1.8,600),.4)
# os outros caminhos: cada um com o seu som
valsa(35.9,38.0,['F','Dm'],.36,.6,[[(0,88),(.5,91),(1,93),(1.5,96),(2,95)]],1.0,2400,1.2); valsa(38.15,40.0,['Em','Bb'],.33,.7,None,1.4,700)
valsa(40.1,42.2,['E'],.26,lambda r:.5+.6*r,T1,.8,1500); poe(42.36,timp(38),1.0); acorde(42.36,1.5,'Dm',1.1,900)
# apanha e fica mais forte: coração de cordas que sobe
valsa(44.2,47.5,['Am','F'],.50,.45,None,1.0,1000); poe(47.80,timp(40),.8); poe(48.42,timp(38),.95)
for i,ch in enumerate(('Dm','Dm','F','E')): acorde(49.2+i*1.5,1.45,ch,.55+.15*i,900+300*i)
t=50.0;i=0
while t<55.1: r=(t-50)/5.1; poe(t,tambor(50),.14+.30*r); t+=.62-.22*r
poe(55.22,timp(38),1.1)
# 3. "ah... ESSE é o Carmesim": pedal grave, coro subindo, vazio, explosão
for m,v in((33,.45),(40,.3),(45,.22)): x=corda(m,4.6,900); poe(56.4,x*np.linspace(.35,1,len(x)),v)
for i,m in enumerate((57,60,64,69)): x=coro(m,round(4.4-i*.8,2)); poe(56.7+i*.8,x*np.linspace(.2,1,len(x)),.42)
t=57.9;i=0
while t<61.15: r=(t-57.9)/3.3; poe(t,tambor(56),.18+.4*r); poe(t,corda(69+[0,3,7,8,12,15,19,20][min(7,int(r*8))],.10,3200),.05+.14*r); t+=max(.09,.36-.27*r); i+=1
i0=int(61.22*SR); X[i0:i0+int(.12*SR)]*=np.linspace(1,0,int(.12*SR))[:,None]; X[i0+int(.12*SR):int(61.74*SR)]=0; VAZIO=(61.30,61.74)
T3=[81,None,84,83,81,88,None,86,84,None,83,81,80,76,None,80]  # tema do Carmesim = tema da caixinha, em cheio
poe(61.78,timp(33+12),1.2); acorde(61.78,2.6,'Am',1.7,3000,1.6,1.5); epica(61.95,64.6,['Am','F'],.168,1.05,T3,1.2)
epica(64.64,73.35,['Am','F','C','G','Dm','E'],.168,.95,T3,.9); poe(73.42,timp(40),1.2); acorde(73.42,.55,'E',1.3,2600,1,1.3)
valsa(74.0,76.4,['C'],.40,.7,T2,.7,1500)   # "isso ficou muito fácil"
fanf(76.66,[72,76,79,84],.13,1.1); fanf(77.6,[84,88,91],.12,1.0); poe(76.66,timp(48),.8); acorde(76.66,1.0,'C',1.1,2600,.6,.8); valsa(77.9,80.7,['F','C'],.42,.65,T2,1.0,1800)
valsa(80.85,82.6,['Am'],.50,.45,T1,.2); valsa(83.95,87.1,['Am','E'],.54,.45,T1,.3)
# 4. a porta aberta e o sol: abre devagar até a orquestra inteira
valsa(87.25,90.7,['F','C'],.56,lambda r:.45+.3*r,None,1.2,1200)
poe(90.85,timp(48),.45); valsa(90.8,94.9,['C','G','Am'],.45,lambda r:.85+.4*r,T2,1.6,2600,1.2); [poe(90.85+i*2.05,coro(m,2.0),.22) for i,m in enumerate((72,71))]
valsa(95.0,97.0,['F'],.62,.5,T1,.8,1600); 
for i,(ch,t0) in enumerate((('G',97.15),('G',97.98))): acorde(t0,.85,ch,.9+.25*i,2000)
poe(99.05,timp(37),.9); acorde(99.05,1.5,'Dm',.8,700)
for i in range(3): poe(101.05+i*.5,caixa(93),.12)
# "não volto" e 207.316: só caixinha, quase nada
valsa(102.6,105.6,['Dm','Am'],.62,.38,T1,.5,700,1.1,.4); poe(105.85,corda(33,3.4,420),.40); poe(105.85,corda(45,3.4,600),.22)
for i,m in enumerate((81,80,76,72,69)): poe(109.5+i*.42,caixa(m),.17)
# 5. evolução e estojos
valsa(111.95,115.0,['Dm','E'],.42,lambda r:.6+.4*r,T1,1.1,1500)
tE=P(45,'três')-.02; 
for i,m in enumerate((69,76,81)): poe(tE+i*.13,caixa(m),.28); poe(tE+i*.13,pizz(m-12),.4)
valsa(tE+.5,P(45,'porque')-.1,['Am','F','Dm','E'],.40,.6,T1,.6,1200); valsa(P(45,'porque'),P(39,'marquês')-.25,['E'],.30,lambda r:.5+.6*r,None,1.2,1500)
# 6. as três classes: sol em dó maior, sombra correndo, mago girando
a=P(39,'marquês'); poe(a+.3,timp(48),.9); valsa(a+.1,P(39,'só')-.05,['C','G','F'],.34,.95,T2,1.7,2800,1.2); fanf(a+.3,[84,88,91,96],.09,.8); valsa(P(39,'só'),P(40,'barão')-.2,['Dm','E'],.36,.5,T1,.8,1100)
b=P(40,'barão'); poe(b+.44,timp(38),1.0); acorde(b+.05,.9,'Dm',1.1,800,.6); luta(P(40,'eu'),P(40,'só')-.08,['Dm','Bb'],.125,1.0); s=P(40,'só'); poe(s,corda(38,2.4,500),.45); [poe(s+.15+i*.5,caixa(m),.18) for i,m in enumerate((77,76,74,69))]; poe(P(40,'nunca',1)+1.1,timp(33+5),.9)
m0=P(41,'ou'); valsa(m0,P(41,'cada')-.15,['Dm','Bb','F','E'],.31,.9,[[(0,86),(.5,89),(1,93),(1.5,91),(2,89)],[(0,86),(1,82),(2,81)]],1.2,2200,1.1); luta(P(41,'cada')-.1,P(41,'vida')+.6,['Am','E'],.17,1.0); valsa(P(41,'só'),P(42,'aí')-.1,['Dm','E'],.44,.45,T1,.3)
# 7. a coisa grande: tema some, só graves; olho; A, B, C
r=P(43,'tinha'); g=P(43,'grande')+.02
for m,v in((26,.55),(38,.45),(44,.20)): x=corda(m,round(g-r+.3,2),520); poe(r-.4,x*np.linspace(.3,1,len(x)),v)
for i in range(4): poe(r+.25+i*.62,timp(33),.55+.1*i)
poe(g,timp(29),1.2); [poe(g,coro(m,1.9),.40,(m%3-1)*.5) for m in(50,56,62,65)]; [poe(g,metais(m,1.5),.20) for m in(26,38,44)]
for i,m in enumerate((88,87,88)): poe(g+.43+i*.42,caixa(m),.18)
q=P(44,'qual'); valsa(q-.1,P(44,'a')-.05,['E'],.22,.7,None,1.0,1600)
for w,m in(('a',45),('b',41),('c',40)): poe(P(44,w),timp(m),.85); [poe(P(44,w),corda(m+k,.35,1900),.18) for k in(12,19,24)]
c=P(44,'c')+.55; fanf(c,[76,81,84,88],.15,1.0); [poe(c+.62+i*.17,caixa(m),.2) for i,m in enumerate((89,88))]  # termina suspenso no mi: emenda no lá menor do começo
rt=t_(1.7); W=np.zeros_like(X)
for ch in(0,1): ir=rg.normal(0,1,len(rt))*np.exp(-rt/.42); ir=lp(ir,4200); ir/=np.sqrt((ir**2).sum()); W[:,ch]=fftconvolve(X[:,ch],ir)[:len(X)]
i0,i1=int(VAZIO[0]*SR),int(VAZIO[1]*SR); W[i0:i1]=0; Y=X+.30*W; Y=sosfilt(butter(2,32,'high',fs=SR,output='sos'),Y,axis=0); Y/=np.percentile(np.abs(Y),99.7); wavfile.write('musica.wav',SR,(np.tanh(Y)*.8*32767).astype(np.int16)); print('musica ok',FIM)
