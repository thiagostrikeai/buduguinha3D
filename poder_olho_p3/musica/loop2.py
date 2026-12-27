# Loop original "historinha": kalimba/caixinha de música, fá maior, 94 BPM, 8 compassos. Versão leve e versão com batida
import numpy as np, sys
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR=48000; BPM=93; Q=60/BPM/2; L=int(round(64*Q*SR)); f=lambda m:440*2**((m-69)/12)
def faz(batida):
    rg=np.random.default_rng(21); b={k:np.zeros((L,2)) for k in('kal','mel','bai','bat')}
    def poe(k,t,y,pan=0):
        i=(int(round(t*SR))+np.arange(len(y)))%L; np.add.at(b[k][:,0],i,y*np.cos((pan+1)*np.pi/4)); np.add.at(b[k][:,1],i,y*np.sin((pan+1)*np.pi/4))
    def kal(m,v,dur=1.5):
        t=np.arange(int(dur*SR))/SR; w=rg.normal(0,9); fr=f(m)*2**(w/1200); fi=2*np.pi*fr*(t+.00035*np.sin(2*np.pi*4.3*t+rg.uniform(0,6))); y=np.zeros(len(t))
        for h,a,d in((1,.62,3.4),(2,1,4.6),(3,.13,8),(5,.15,12),(10.03,.09,22)):
            if fr*h<14000: y+=a*np.sin(h*fi+(.3*h if h>1 else 0))*np.exp(-t*d)
        cl=sosfilt(butter(2,[1400,5200],'band',fs=SR,output='sos'),rg.normal(0,1,len(t)))*np.exp(-t*140)*.22
        return (y*(1-np.exp(-t/.006))+cl)*v*np.minimum(1,(dur-t)/.1)
    # acordes (3 vozes + baixo): F | Bb/F | F | Gm7 | Dm | Bb | Gm7 | C
    AC=[(65,69,72,41),(65,70,74,46),(65,69,72,41),(65,67,70,43),(62,65,69,38),(62,65,70,46),(62,67,70,43),(64,67,72,48)]
    # desenho próprio de 16 colcheias: saltos entre grave e agudo, com um respiro no fim
    D=[0,2,1,2,0,None,2,1, 0,1,2,None,1,2,0,2]
    for c,(x,y,z,bx) in enumerate(AC):
        for e in range(8):
            i=D[(c%2)*8+e]
            if i is None: continue
            t=c*8*Q+e*Q+abs(rg.normal(0,.005)); n=(x,y,z)[i]; ac=1 if e in(0,3,6) else .72
            poe('kal',t,kal(n,.30*ac*(1+rg.normal(0,.06))),(-.35,.05,.4)[i])
            if e==0: poe('kal',t+.006,kal(n-12 if n-12>=52 else n,.16),-.1)
    # respostinha curiosa por cima, só em alguns compassos
    ME=[(1,5,77),(1,6,79),(1,7,81),(3,3,79),(3,5,77),(3,6,74),(5,4,81),(5,5,79),(5,7,77),(7,2,79),(7,3,76),(7,6,84)]
    for c,e,m in ME: poe('mel',(c*8+e)*Q+abs(rg.normal(0,.005)),kal(m,.24,1.8),.2)
    if batida:
        for c,(_,_,_,bx) in enumerate(AC):
            for e,d,v in((0,1.3,1),(3,1.2,.8),(6,.9,.7)):       # baixo saltitante em 3-3-2
                t=np.arange(int(d*Q*SR))/SR; m=bx if bx>=41 else bx+12; fr=f(m); y=np.sin(2*np.pi*fr*t)+.45*np.sin(4*np.pi*fr*t)+.18*np.sin(6*np.pi*fr*t); poe('bai',(c*8+e)*Q,np.tanh(y*np.minimum(1,t/.006)*np.exp(-t*4.5)*np.minimum(1,(d*Q-t)/.03))*.30*v)
            for e in(0,4) if c%4!=3 else (0,3,4): t=np.arange(int(.25*SR))/SR; poe('bat',(c*8+e)*Q,.42*np.sin(2*np.pi*(52*t+2.0*(1-np.exp(-t/.025))))*np.exp(-t*17)*np.minimum(1,t/.002))
            for e in(2,6):                                        # estalo de dedo
                t=np.arange(int(.12*SR))/SR; poe('bat',(c*8+e)*Q+.006,.30*sosfilt(butter(2,[1300,3800],'band',fs=SR,output='sos'),rg.normal(0,1,len(t)))*np.exp(-t*48),.12)
            for e in range(8): t=np.arange(int(.07*SR))/SR; poe('bat',(c*8+e)*Q,(.05 if e%2 else .085)*sosfilt(butter(2,[5000,9500],'band',fs=SR,output='sos'),rg.normal(0,1,len(t)))*np.sin(np.pi*np.minimum(1,t/.06)),-.3)
    F=np.fft.rfftfreq(L,1/SR); eq=lambda x,g:np.fft.irfft(np.fft.rfft(x,axis=0)*g[:,None],L,axis=0); lp=lambda c,o=2:1/np.sqrt(1+(F/c)**(2*o)); hp=lambda c:(F/c)**2/np.sqrt(1+(F/c)**4)
    n=int(.9*SR); h=rg.normal(0,1,(n,2))*np.exp(-np.arange(n)/SR*7)[:,None]; h/=np.sqrt((h**2).sum(0)); sec=b['kal']+b['mel']; H=np.pad(h,((0,L-n),(0,0)))
    rev=np.fft.irfft(np.fft.rfft(sec,axis=0)*np.fft.rfft(H,axis=0),L,axis=0); eco=np.roll(sec[:,::-1],int(1.5*Q*SR),0)*.13
    mx=sec+eq(rev,lp(4200)*hp(300))*.2+eq(eco,lp(3000)*hp(350))+b['bai']+b['bat']
    t=np.arange(L)/SR; T=L/SR; at=(.0016*np.sin(2*np.pi*9*t/T)+.0004*np.sin(2*np.pi*41*t/T+1))*SR; ps=(np.arange(L)+at)%L; i=ps.astype(int); fr=(ps-i)[:,None]; mx=mx[i%L]*(1-fr)+mx[(i+1)%L]*fr   # fita
    mx=eq(mx,lp(8000)*hp(35 if batida else 140)); mx/=np.sqrt((mx**2).mean())/.125; mx=np.tanh(mx*1.1)/1.1; mx*=min(1,.84/np.abs(mx).max()); return mx
for nome,bt in(('leve',0),('batida',1)):
    m=faz(bt); wavfile.write(f'historinha_{nome}.wav',SR,(m*32767).astype(np.int16)); d=np.abs(np.diff(np.vstack([m,m[:1]]),axis=0)).max(1); print(nome,'dur',round(L/SR,3),'emenda',d[-1].round(4),'max',d.max().round(4),'pico',np.abs(m).max().round(2))
