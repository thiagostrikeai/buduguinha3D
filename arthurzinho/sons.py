# sons.py: faz o chute, a trave e a torcida (sintetizados, sem direito autoral) em sons/ e escreve a partitura.json nos tempos da voz
import json,os,wave,numpy as np
A=os.path.dirname(os.path.abspath(__file__));SR=44100;rg=np.random.default_rng(3);os.makedirs(A+'/sons',exist_ok=True)
def salva(n,a):
    a=a/np.abs(a).max()*.9;o=wave.open(f'{A}/sons/{n}.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(SR);o.writeframes((a*32767).astype(np.int16).tobytes());o.close()
def banda(n,lo,hi):
    X=np.fft.rfft(rg.normal(size=n));f=np.fft.rfftfreq(n,1/SR);X*=np.exp(-((np.log(np.maximum(f,1))-np.log((lo*hi)**.5))/(np.log(hi/lo)/2))**2);x=np.fft.irfft(X,n);return x/np.abs(x).max()
t=np.arange(int(.32*SR))/SR;salva('chute',np.sin(2*np.pi*(62*t+9*(1-np.exp(-t*30))))*np.exp(-t*17)+.55*banda(len(t),300,2600)*np.exp(-t*70))
t=np.arange(int(1.1*SR))/SR;salva('trave',sum(g*np.sin(2*np.pi*f*t)*np.exp(-t*d) for f,g,d in [(410,1,5),(1077,.7,7),(1890,.45,10),(2950,.25,14)])+.8*banda(len(t),200,1500)*np.exp(-t*60))
def gente(d,sobe=0):
    n=int(d*SR);t=np.arange(n)/SR;x=np.zeros(n)
    for lo,hi,g in [(260,620,1),(620,1300,.8),(1300,2800,.35)]:
        m=np.interp(t,np.arange(0,d+.2,.13),.65+.35*rg.random(len(np.arange(0,d+.2,.13))));x+=g*banda(n,lo,hi)*m
    return x*(np.clip(t/.25,0,1)*np.exp(-np.maximum(0,t-.9)*1.3) if sobe else 1)
salva('torcida',gente(12));salva('gol',gente(3.6,1));salva('uuh',gente(1.8,1))
T=json.load(open(A+'/tempos.json'));q=lambda f,p=None:T[f-1]['t'] if p is None else next(t for w,t in T[f-1]['w'] if w.lower().startswith(p.lower()))
c=[0,*[x for x in json.load(open(A+'/cortes.json')) if x>.05]];calmo={22,23,25,26,27,32,33,34,39,42,53,54,55,69,71,72,73};viradas={3,8,10,13,17,30,44,50,57,62,64,68}
fx=[]
for i,t in enumerate(c):
    n=i+1
    if n==1 or n in calmo: continue
    fx.append([round(t-.1,3),'whoosh1' if i%2 else 'whoosh2',-3 if n in viradas else -9])
def p(t,n,g,**o): fx.append([round(float(t),3),n,g,o])
fx+=[[.02,'whoosh1',-9],[2.6,'whoosh2',-7]]   # título entra e sai
a=q(1,'fogo')-.12;p(a,'chute',1);p(a,'lv_fogo',-5,ate=1.6,sai=.4);p(q(1,'raio')-.35,'lv_raio',-7,ate=1.2,sai=.3);p(q(1,'congela')-.1,'lv_gelo',-5,ate=1.6,sai=.4)
E0,E1=c[42],c[66]
for a,b,g in [(E0,c[50],-15),(c[50]+.2,c[53],-22),(c[54],E1,-15),(E1,c[71],-18)]: p(a,'torcida',g,dur=b-a,sai=.5)
p(E0+.05,'apito',-13,ate=.8,sai=.1);b=q(26,'pegando')-.05;p(b,'chute',1);p(b,'lv_fogo',-5,ate=1.6,sai=.4);p(q(26,'raio')-.1,'lv_raio',-9,ate=1,sai=.3)
p(q(26,'travessão')+.12,'trave',0);p(q(26,'travessão')+.2,'uuh',-6);p(c[50]+.45,'uuh',-7)
g=q(33,'gelo')-.05;p(g,'chute',1);p(g,'lv_gelo',-3,ate=2.2,sai=.5);p(q(35,'gol')-.18,'chute',1);p(q(35,'gol')+.05,'gol',-1);p(c[69],'gol',-9)
# gargalhada do grupo: a mesma risada em 4 tons e tempos diferentes vira uma turma rindo
def turma(t,g,ate=2.6,sai=.8,pub=0):
    for n,(d,tom,k) in enumerate([(0,1.0,0),(.07,1.16,-2),(.16,.88,-3),(.24,1.3,-5)]+([(.3,.8,-3),(.42,1.08,-3)] if pub else [])): p(t+d,'e_risos',g+k,tom=tom,ate=ate*tom,sai=sai)
turma(16.44,-13,ate=.9,sai=.4);turma(T[2]['fim']-.12,2,ate=2.4);turma(q(27,'furou')+.5,-3,ate=3,sai=1.3,pub=1);turma(q(35,'sentado')+.42,-7,ate=1.6)
# toin nas tiradas
for t,g in [(T[1]['fim']-.12,-6),(T[7]['fim']+.02,1),(q(27,'furou')+.3,-1),(T[31]['fim']+.02,-1),(q(35,'sentado')+.12,-1)]: p(t,'boing',g)
json.dump({'whoosh':False,'fx':sorted(fx,key=lambda x:x[0])},open(A+'/partitura.json','w'),ensure_ascii=False);print(len(fx),'sons;',len(c),'cortes')
r=[]
for n in sorted(viradas): r.append([round(c[n-1]-.13,3),round(c[n-1]+.22,3),4])
P=json.load(open(A+'/projeto.json'));P['cine']['rapido']=r;P['saida']='/tmp/saida';json.dump(P,open(A+'/projeto.json','w'),ensure_ascii=False,indent=1)
