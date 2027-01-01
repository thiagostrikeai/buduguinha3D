# trilha.py: trilha original composta em cima de "O Poder Que Eu Não Sabia" (178,7 s, fecha em loop)
import numpy as np, mido, subprocess, os
from scipy.signal import lfilter, butter, sosfilt
from scipy.io import wavfile
SR=48000; DUR=178.7; L=int(round(DUR*SR)); rg=np.random.default_rng(5); SF='/usr/share/sounds/sf2/FluidR3_GM.sf2'
# ---------- notas: stem -> lista (t, dur, midi, vel 0..1, programa) ----------
N={k:[] for k in('ost','baixo','pad','metal','coro','mel','caixinha','piano','perc','tique')}; HIT=[]; VIO=[]; SOBE=[]
nota=lambda s,t,d,m,v,p:N[s].append((t,d,int(m),float(np.clip(v,.03,1)),p))
AC={'Dm':(50,[0,3,7]),'Bb':(46,[0,4,7]),'F':(53,[0,4,7]),'C':(48,[0,4,7]),'Gm':(43,[0,3,7]),'A':(45,[0,4,7]),'Am':(45,[0,3,7]),'Em':(52,[0,3,7]),'G':(43,[0,4,7]),'D':(50,[0,4,7]),'B':(47,[0,4,7]),'Asus':(45,[0,5,7]),'E':(52,[0,4,7]),'Dsus':(50,[0,2,7]),'A5':(45,[0,7,12]),'D5':(50,[0,7,12]),'Bdim':(47,[0,3,6])}
def voz(c,centro,n=3):      # notas do acorde perto do centro
    r,iv=AC[c]; b=sorted({r+i+12*o for i in iv for o in range(-3,5)},key=lambda m:abs(m-centro))[:n]; return sorted(b)
# tema do filme (graus já em ré menor): (tempo, duração, nota) sobre Dm Bb F C
TEMA=[(0,1.5,74),(1.5,.5,76),(2,2,77),(4,1,77),(5,.5,76),(5.5,.5,74),(6,2,70),(8,1.5,72),(9.5,.5,74),(10,2,69),(12,1,72),(13,1,74),(14,2,76)]
def seg(t0,t1,n,ac,i0,i1,**k):
    """trecho de t0 a t1 com n tempos; ac = acordes (4 tempos cada, ou k['cada']); i0->i1 = intensidade; k = camadas"""
    q=(t1-t0)/n; I=lambda b:i0+(i1-i0)*b/n; ca=k.get('cada',4); ch=lambda b:ac[int(b//ca)%len(ac)]; T=lambda b:t0+b*q
    if k.get('ost'):
        P=k['ost']; pa={1:[0,None,1,None,2,None,1,None],2:[0,0,1,0,2,0,1,0],3:[0,0,2,0,1,0,2,1],4:[0,2,1,2,0,2,1,2]}[P]
        for s in range(int(n*4)):
            i=pa[s%8]; b=s/4
            if i is None: continue
            v=voz(ch(b),62+k.get('sobe',0)*b/n)[i]; a=(1 if s%4==0 else .8 if s%4==2 else .62)*(.42+.58*I(b)); nota('ost',T(b),q*.24,v,a,48); 
            if I(b)>.45: nota('ost',T(b),q*.22,v-12,a*.95,42)
            if I(b)>.8 and s%2==0: nota('ost',T(b),q*.22,v+12,a*.7,48)
    if k.get('baixo'):
        for b in np.arange(0,n,ca if k['baixo']==1 else 4):
            r=AC[ch(b)][0]; r=r-12 if r>45 else r
            for e,d,v in ([(0,ca*.98,.8)] if k['baixo']==1 else [(0,1.4,1),(1.5,.45,.75),(2.5,.45,.8),(3,.9,.7)]):
                if b+e<n: nota('baixo',T(b+e),q*d,r,v*(.45+.55*I(b)),43); nota('baixo',T(b+e),q*d,r-12 if r>38 else r,v*(.35+.5*I(b)),32 if k['baixo']==1 else 57 if I(b)>.7 else 43)
    for s,pr,ce,vv in(('pad',49,62,.62),('coro',52,65,.8)):
        if k.get(s):
            for b in np.arange(0,n,ca):
                for m in voz(ch(b),ce+k.get('alto',0),4 if I(b)>.6 else 3): nota(s,T(b),q*min(ca,n-b)*1.02,m,vv*(.35+.65*I(b))*k[s],pr)
    if k.get('metal'):
        for b in np.arange(0,n,4):
            for e,d in(((0,1.1),(1.5,.4),(3,.8)) if k['metal']==2 else ((0,3.6),)):
                if b+e<n:
                    for m in voz(ch(b),55): nota('metal',T(b+e),q*d,m,(.5+.5*I(b))*(1 if e==0 else .8),61 if k['metal']==2 else 60)
    if k.get('tambor'):
        P={1:[1,0,0,0,0,0,.5,0, .8,0,0,0,0,0,0,0],2:[1,0,0,.5,0,0,.7,0, .9,0,.4,0,.6,0,.5,0],3:[1,0,.4,.5,.8,0,.7,.4, 1,.4,.5,0,.8,.4,.7,.6]}[k['tambor']]
        for s in range(int(n*4)):
            v=P[s%16]*(.4+.6*I(s/4))
            if v>0: nota('perc',T(s/4)+rg.normal(0,.003),.5,[41,45,48][(s*7)%3] if P[s%16]<.8 else 38,v,116); 
            if P[s%16]>=.8 and I(s/4)>.5: nota('perc',T(s/4),.8,AC[ch(s/4)][0]-12 if AC[ch(s/4)][0]>47 else AC[ch(s/4)][0],v*.8,47)
    if k.get('rufo'):
        for s in range(int(n*4)): nota('perc',T(s/4),.1,38,(.18+.5*I(s/4))*(1 if s%4==0 else .6)*k['rufo'],-48)
    if k.get('tema'):
        p,o,v=k['tema'][:3]; of=k['tema'][3] if len(k['tema'])>3 else 0; rep=k['tema'][4] if len(k['tema'])>4 else 1
        for b,d,m in TEMA:
            b=b*rep-of
            if 0<=b<n: nota('caixinha' if p in(10,108,8) else 'piano' if p==0 else 'mel',T(b),q*min(d*rep,n-b)*(.98 if p in(60,61,48) else 1.6),m+o,v*(.55+.45*I(b)),p)
    if k.get('arp'):
        p,o,v=k['arp']; D=[0,2,1,2,0,None,2,1,0,1,2,None,1,2,0,2]
        for s in range(int(n*2)):
            i=D[s%16]
            if i is not None: nota('caixinha' if p in(10,108,8) else 'piano',T(s/2)+abs(rg.normal(0,.006)),q*1.4,voz(ch(s/2),67+o)[i],v*(1 if s%8 in(0,3,6) else .72)*(.6+.4*I(s/2)),p)
    if k.get('violao'):
        o,v=k['violao']
        for b in np.arange(0,n,ca):
            z=voz(ch(b),62+o,4); VIO.append((T(b),ca*q,AC[ch(b)][0]-(12 if AC[ch(b)][0]>50 else 0),v*1.2))
            for e,i in enumerate([0,1,2,3,2,1,3,2][:int(ca*2)]):
                if b+e/2<n: VIO.append((T(b+e/2)+abs(rg.normal(0,.008)),q*2.2,z[i],v*(1 if e%4==0 else .7)))
    if k.get('tique'):
        for s in range(int(n*2)): nota('tique',T(s/2),.1,76 if s%2==0 else 71,k['tique']*(.6+.4*I(s/2)),115)
def hit(t,f=1,ac='Dm',metal=True):      # pancada de orquestra num instante exato da cena
    HIT.append((t,f)); r=AC[ac][0]
    for m in(31,36,41): nota('perc',t,1.2,m,f,116)
    nota('perc',t,1.5,r-12 if r>47 else r,f,47); nota('perc',t,2.5,49,f*.8,-48); nota('perc',t,1.5,36,f,-48)
    if metal:
        for m in voz(ac,52,4): nota('metal',t,.9,m,f,61); nota('metal',t,1.1,m-12,f*.9,57)
def sobe(t,d,v=.6): SOBE.append((t,d,v))     # prato ao contrário, termina em t
PEDRA=[]                                       # a música congela junto com o herói
def pedra(t,volta=.7): PEDRA.append((t,volta)); nota('perc',t,1.5,31,.9,116); HIT.append((t,.55)); nota('piano',t+.05,3,33,.55,0); nota('piano',t+.05,3,45,.35,0)

A=['Dm','Bb','F','C']
# ===== PARTE 1: ação já no primeiro segundo =====
hit(0,1); seg(0,9.4,22,['Dm','Bb','F','C','Dm','F'],.72,.86,ost=2,baixo=2,tambor=2,metal=2,pad=.8,tema=(60,-12,.95))
seg(9.4,14.42,12,['Gm','Bb','A'],.8,.95,ost=2,baixo=2,tambor=2,metal=2,coro=.7,rufo=.7,sobe=7); hit(5.4,.6,metal=False); sobe(14.42,1.4)
hit(14.42,.95); seg(14.42,18.62,10,['Dm','Bb','C'],.92,1,ost=3,baixo=2,tambor=3,metal=2,coro=.9)
# câmera lenta: a mão vindo
hit(18.62,.7,metal=False); seg(18.62,23.98,8,['Dm','Bb'],.35,.5,pad=.9,baixo=1,tambor=1,tema=(60,-12,.7),coro=.5); sobe(23.98,1.6,.5)
# ===== PARTE 2: os amigos, cada um com a sua cor =====
seg(23.98,29.12,12,['Dm','Bb','F'],.5,.62,ost=1,pad=.8,baixo=1,arp=(8,12,.6),tema=(48,0,.7)); hit(27.7,.5,'F',False)
seg(29.12,33.32,10,['Bb','C','Dm'],.55,.95,ost=2,baixo=2,tambor=2,pad=.8,rufo=.8,sobe=10,metal=1); sobe(33.32,1.5,.8)
hit(33.36,1,'F'); seg(33.32,35.2,4,['F'],.9,.7,coro=1,pad=1,metal=1,baixo=1)
seg(35.2,39.16,10,['Dm','Bb','A'],.72,.85,ost=3,baixo=2,tambor=3,coro=1); hit(37.24,.6,metal=False)
seg(39.16,44.1,10,['F','C','Dm'],.4,.45,arp=(10,12,.75),pad=.6,baixo=1,tique=.5); sobe(41.7,1.2,.4)
hit(44.1,.7,'Bb'); seg(44.1,47.68,8,['Dm','Bb'],.65,.8,ost=2,baixo=2,tambor=2,metal=1,tema=(60,-12,1)); hit(47.68,.8,'A',False)
seg(47.9,49.56,4,['C'],.4,1,ost=2,rufo=1,pad=1,metal=1,sobe=12); sobe(49.56,1.2,.7); hit(49.56,.6,'F',False)
# ele mesmo: a orquestra some, sobra a caixinha
seg(49.56,54.22,6,['Dm','Bb'],.4,.3,pad=.45,tema=(108,0,.8,0,1))
# ===== LEMBRANÇA: o quarto e a Lara (mais devagar, em fá maior) =====
seg(54.22,62.8,13,['F','Bb','F','Gm'],.4,.5,arp=(108,0,.85),violao=(-5,.5),pad=.35)
seg(62.8,69.0,8,['Bb','Gm','F','C'],.45,.35,cada=2,violao=(-3,.62),pad=.55,tema=(0,0,.62,0,.5)); 
for b,m in((66.63,77),(66.95,81),(67.57,84)): nota('caixinha',b,1.6,m,.55,10)
sobe(69.41,1.3,.95)
# ===== PARTE 3: volta a ação, crescendo =====
hit(69.41,.85); seg(69.41,73.59,10,['Dm','Bb','A'],.6,.9,ost=2,baixo=2,tambor=2,pad=.7,rufo=.5,sobe=8); sobe(73.59,1.2,.7)
hit(73.6,1,'F'); seg(73.6,76.5,7,['F','C'],.85,.7,ost=3,baixo=2,tambor=2,metal=2,coro=.6); pedra(76.5,1.2)
seg(77.2,79.77,4,['Dm'],.3,.35,pad=.8,baixo=1,tique=.4); sobe(79.77,.9,.6)
hit(79.8,.7); seg(79.77,81.45,4,['Dm'],.8,.95,ost=3,baixo=2,tambor=3,coro=1); hit(80.85,.7,metal=False); pedra(81.45,.8); sobe(82.98,.9,.6)
hit(82.98,.95,'Dm'); seg(82.98,86.68,9,['Dm','Bb','F'],.75,.85,ost=2,baixo=2,tambor=2,metal=1,tema=(48,0,.9)); pedra(86.68,.8)
for i,(a,b) in enumerate(((87.52,88.26),(88.75,89.32),(89.62,90.02))): seg(a,b,2,[['Dm','Gm','A'][i]],.7+.1*i,.9,ost=2,tambor=2,baixo=2); sobe(b+.45,.45,.55); [nota('caixinha',b+j*.06,.4,96-j*3,.6,10) for j in range(7)]
seg(90.7,93.5,4,['Bb','Gm'],.4,.3,cada=2,violao=(-3,.6),pad=.6,tema=(10,0,.7,0,.5)); nota('perc',92.32,1.5,31,.6,116); HIT.append((92.32,.4)); sobe(93.62,.8,.7)
hit(93.95,.8); hit(94.42,1,'Bb'); seg(93.62,96.6,8,['Dm','Bb'],.9,1,ost=3,baixo=2,tambor=3,metal=2,coro=1,sobe=12)
seg(96.6,98.0,3,['A'],.7,.95,ost=2,rufo=1,pad=.8,baixo=1); hit(98.0,1,'F'); seg(98.0,99.21,2,['F'],.75,.7,pad=1,coro=.8,metal=1); pedra(99.21,1.4)
# o olho encara: quase nada, só o coração
seg(100.2,106.21,8,['Dm','Bb'],.28,.5,pad=.7,baixo=1)
for t in np.arange(100.2,106,.86): nota('perc',t,.4,33,.42,47); nota('perc',t+.2,.4,33,.28,47)
# as cinco cores: cada uma acende uma nota, e o acorde vai se montando
for i,(t,m) in enumerate(zip((107.65,108.47,109.15,109.79,110.31),(65,69,72,77,81))):
    nota('caixinha',t,3,m+12,.85,10); nota('mel',t,111.05-t,m,.5+.05*i,48); nota('coro',t,111.05-t,m,.45+.07*i,52); nota('piano',t,2.5,m,.6,46); nota('piano',t+.07,2.5,m+7 if i<4 else m+3,.45,46)
seg(106.21,111.05,8,['F'],.3,.55,pad=.5,baixo=1)
seg(111.05,114.54,8,['Bb','Gm'],.5,.85,ost=1,pad=1,baixo=1,coro=.8,tema=(48,0,.95),sobe=5); sobe(114.54,1,.4)
seg(114.54,117.84,8,['Dm','A'],.45,.7,ost=1,baixo=1,pad=.7,tique=.4); sobe(117.84,1,.7); hit(117.84,.95,'F'); seg(117.84,119.06,3,['F'],.9,.75,ost=3,tambor=2,coro=1,baixo=2)
# luz fraquinha + jogo do joinha: o relógio aperta
seg(119.2,122.4,4,['Dm','Bb'],.3,.35,cada=2,pad=.4,tema=(108,0,.7,0,.5))
seg(122.4,127.08,10,['Dm','Bb','C'],.4,.75,ost=1,baixo=1,pad=.6,tique=.6,sobe=6)
for i,(t,a) in enumerate(((127.08,'Dm'),(127.78,'F'),(128.58,'A'))): hit(t,.62+.12*i,a,i>0)
seg(127.08,129.16,6,['Bb','C'],.6,1,cada=3,ost=2,rufo=1,pad=.9,sobe=14); sobe(129.16,1.9,1)
hit(129.16,1,'F'); seg(129.16,131.68,6,['F','Bb'],1,.9,ost=3,baixo=2,tambor=3,coro=1,metal=2,tema=(61,0,1)); hit(131.68,1,'Dm'); seg(131.9,133.2,3,['A'],.45,.6,pad=.9,baixo=1)
# ===== a luta: sobe degrau por degrau =====
hit(133.32,.9); seg(133.32,136.84,9,['Dm','Bb','C'],.8,.95,ost=2,baixo=2,tambor=3,coro=1,tema=(60,-12,1)); sobe(136.84,.8,.6)
hit(136.86,1); seg(136.86,138.52,4,['Bb'],.95,1,ost=3,baixo=2,tambor=3,metal=2,rufo=.8); hit(137.52,.8,'A',False)
[nota('caixinha',138.52+j*.055,.5,98-j*2,.7,10) for j in range(14)]; sobe(139.67,1.1,1)
hit(139.7,1,'Em'); E4=['Em','C','G','D']; seg(139.67,143.3,10,E4,1,1,ost=3,baixo=2,tambor=3,coro=1,metal=2,rufo=.5,alto=2,tema=(61,2,1)); hit(141.12,.85,'C')
seg(143.3,145.6,6,['Em','C'],.5,.75,ost=2,pad=.9,baixo=1,coro=.5,rufo=.4,sobe=6); seg(145.6,146.26,2,['B'],.9,1,ost=3,rufo=1,metal=1,tambor=3); sobe(146.28,1.2,1)
hit(146.28,1,'E'); seg(146.28,149.0,6,['E','A'],1,.6,cada=3,coro=1,pad=1,metal=1,baixo=1,tambor=1); hit(147.6,.9,'A'); hit(148.62,.7,'A',False)
# ===== silêncio: o violão triste =====
seg(149.6,156.5,8,['Dm','Bb','F','C'],.4,.35,cada=2,violao=(-2,.75),pad=.3,tema=(0,0,.5,0,.5))
seg(156.68,160.06,8,['Bb','C'],.4,.85,ost=1,pad=.7,tique=.55,baixo=1,sobe=8)
for i,(t,a) in enumerate(((157.98,'Bb'),(158.6,'F'),(159.5,'C'))): hit(t,.5+.12*i,a,i>0)
sobe(160.06,1.4,.9); hit(160.06,.95,'F'); seg(160.06,161.3,3,['Bb'],.85,1,ost=3,rufo=.9,tambor=2,baixo=2); hit(161.3,1,'F'); seg(161.3,163.25,4,['F'],.8,.5,coro=1,pad=1,metal=1,baixo=1)
# ===== a Lara dá o nó: a mesma música do quarto =====
seg(163.4,168.9,8,['Bb','Gm','F','C'],.42,.35,cada=2,violao=(-3,.62),pad=.6,tema=(0,0,.62,0,.5))
for b,m in((166.4,77),(166.6,81),(166.89,84)): nota('caixinha',b,1.6,m,.55,10)
# o tempo não para: o tique-taque acelera e a ação volta
for j,t in enumerate(168.75+2.45*(np.arange(18)/17)**.72): nota('tique',t,.1,76 if j%2==0 else 71,.45+.025*j,115)
seg(168.9,171.2,4,['Dm'],.3,.5,pad=.9,baixo=1); [nota('caixinha',171.25+j*.06,.5,96-j*2,.65,10) for j in range(10)]
sobe(172.5,1.1,.9); hit(172.5,1); seg(172.5,175.4,8,['Dm','Bb'],.75,.95,ost=3,baixo=2,tambor=3,metal=2,coro=.8,rufo=.5); hit(173.6,.7,'Dm',False)
seg(175.4,176.88,4,['A'],.95,1,ost=3,rufo=1,tambor=3,metal=1,sobe=12); PEDRA.append((176.88,.5)); HIT.append((176.88,.6))
seg(176.95,178.7,3,['Asus'],.3,.6,pad=.9,baixo=1); sobe(178.7,1.7,1)      # deságua no primeiro acorde do vídeo

# ---------- toca com instrumentos gravados ----------
def renderiza(s):
    mf=mido.MidiFile(ticks_per_beat=1000); tr=mido.MidiTrack(); mf.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo',tempo=1000000)); pr=sorted({n[4] for n in N[s]}); can={}; c=0; ev=[]
    for p in pr:
        if p<0: can[p]=9; ev.append((0,0,mido.Message('program_change',channel=9,program=48))); continue
        can[p]=c; ev.append((0,0,mido.Message('program_change',channel=c,program=p))); ev.append((0,0,mido.Message('control_change',channel=c,control=91,value=0))); c+=1+(c==8)
    for t,d,m,v,p in N[s]: ve=int(np.clip(20+107*v,1,127)); t=max(0,t)+.02; ev+=[(int(t*1000),2,mido.Message('note_on',channel=can[p],note=m,velocity=ve)),(int((t+max(.05,d))*1000),1,mido.Message('note_off',channel=can[p],note=m))]
    ev.sort(key=lambda e:(e[0],e[1])); a=0
    for t,_,x in ev: x.time=t-a; a=t; tr.append(x)
    mf.save(f'st_{s}.mid'); subprocess.run(['fluidsynth','-ni','-q','-R','0','-C','0','-g','0.5','-r',str(SR),'-F',f'st_{s}.wav',SF,f'st_{s}.mid'],check=True,capture_output=True)
    x=wavfile.read(f'st_{s}.wav')[1].astype(np.float64)/32768; x=x[int(.02*SR):]; y=np.zeros((L,2)); n=min(len(x),L); y[:n]=x[:n]; r=x[L:2*L]; y[:len(r)]+=r; return y      # a cauda do fim entra no começo
st={s:renderiza(s) for s in N if N[s]}
def poe(b,t,y,g=(1,1)): i=(int(round(t*SR))+np.arange(len(y)))%L; np.add.at(b[:,0],i,y*g[0]); np.add.at(b[:,1],i,y*g[1])
exec(open('loop.py').read().split('bus={')[0].split("f=lambda")[1].join(["f=lambda",""])) if False else None
f=lambda m:440*2**((m-69)/12)
def corda(m,dur,v,br=.5):
    n=int(dur*SR); P=SR/f(m)-br; k0=int(P); fr=P-k0; x=np.zeros(n); k=int(P)+1; e=lfilter([.35],[1,-.65],rg.uniform(-1,1,k)); e=e-np.roll(e,max(2,int(k*.18)))*.8; x[:k]=e/np.abs(e).max(); g=.996 if m>58 else .9975
    a=np.zeros(k0+3); a[0]=1; a[k0]-=g*(1-fr)*(1-br); a[k0+1]-=g*((1-fr)*br+fr*(1-br)); a[k0+2]-=g*fr*br; y=lfilter([1],a,x); s=min(n,int(.12*SR)); y[-s:]*=np.linspace(1,0,s); return y*v/(np.abs(y).max()+1e-9)
st['violao']=np.zeros((L,2)); [poe(st['violao'],t,corda(m,d+.9,v*.4),(.8,.62)) for t,d,m,v in VIO]
st['grave']=np.zeros((L,2)); t_=np.arange(int(1.6*SR))/SR
for t,v in HIT: poe(st['grave'],t,v*.8*np.sin(2*np.pi*(38*t_+3.2*(1-np.exp(-t_/.05))))*np.exp(-t_*3.4)*np.minimum(1,t_/.003))
st['sobe']=np.zeros((L,2))
for t,d,v in SOBE:
    n=int(d*SR); u=np.arange(n)/n; r=sosfilt(butter(2,[700,9000],'band',fs=SR,output='sos'),rg.normal(0,1,n)); poe(st['sobe'],(t-d)%DUR,r*u**3.2*v*.3,(1,.9))
# ---------- mesa de som ----------
F=np.fft.rfftfreq(L,1/SR); eq=lambda x,g:np.fft.irfft(np.fft.rfft(x,axis=0)*g[:,None],L,axis=0); lp=lambda c,o=2:1/np.sqrt(1+(F/c)**(2*o)); hp=lambda c:(F/c)**2/np.sqrt(1+(F/c)**4); sino=lambda c,db,w:10**(db/20*np.exp(-(np.log2(np.maximum(F,1)/c)/w)**2))
G=dict(ost=2.3,baixo=.95,pad=.95,metal=1.15,coro=1.25,mel=1.6,caixinha=1.25,piano=1.2,perc=.95,tique=.55,violao=1.0,grave=.42,sobe=.7)
trava=np.ones(L); tt=np.arange(L)/SR
for t,vo in PEDRA:      # congela: corta o som seco em 40 ms (a reverberação continua) e volta devagar
    i=(tt>=t+.16)&(tt<t+.16+vo+.5); q=tt[i]-t-.16; trava[i]*=np.where(q<vo,np.maximum(.06,1-q/.05),.06+.94*np.clip((q-vo)/.5,0,1))
seco=np.zeros((L,2)); manda=np.zeros((L,2))
for s,x in st.items():
    rms=20*np.log10(np.sqrt((x**2).mean())+1e-9); y=x*G[s]
    if s not in('grave','piano','perc'): y=y*trava[:,None]
    seco+=y; manda+=y*dict(ost=.22,baixo=.08,pad=.35,metal=.34,coro=.5,mel=.38,caixinha=.4,piano=.35,perc=.2,tique=.25,violao=.28,grave=0,sobe=.2)[s]; print(f'{s:9}{rms:7.1f} dB',len(N.get(s,[])))
n=int(3*SR); h=rg.normal(0,1,(n,2))*np.exp(-np.arange(n)/SR*2.6)[:,None]; h[:int(.018*SR)]=0; h/=np.sqrt((h**2).sum(0)); rev=np.fft.irfft(np.fft.rfft(manda,axis=0)*np.fft.rfft(np.pad(h,((0,L-n),(0,0))),axis=0),L,axis=0)
mx=seco+eq(rev,lp(5200)*hp(220)); mx=eq(mx,hp(32)*sino(75,-3,.7)*sino(300,-2,.8)*sino(2600,2.5,1.1)*sino(7500,3,1))
np.save('mx.npy',mx.astype(np.float32))
