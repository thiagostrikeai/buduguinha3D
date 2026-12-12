import numpy as np, subprocess, wave, os
SR=44100; DUR=20.0; N=int(SR*DUR); rng=np.random.default_rng(5)
SONS='../assets/sons'
out=np.zeros((N,2))
def le(nome, tom=1.0):
    a=subprocess.run(['ffmpeg','-v','error','-i',f'{SONS}/{nome}.mp3','-ac','2','-ar',str(int(SR/tom)),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(a,np.float32).reshape(-1,2).astype(float)
def add(sig,t,db=0,ate=None,sai=0.05,dur=None):
    if sig.ndim==1: sig=np.stack([sig,sig],1)
    if dur: sig=np.concatenate([sig]*int(np.ceil(dur*SR/len(sig))))[:int(dur*SR)]
    if ate: sig=sig[:int(ate*SR)]
    s=sig.copy(); R=int(sai*SR)
    if R and len(s)>R: s[-R:]*=np.linspace(1,0,R)[:,None]
    i=int(t*SR); j=min(N,i+len(s)); out[i:j]+=s[:j-i]*10**(db/20)
def lp(x,a):
    y=np.empty_like(x); s=0.
    for k,v in enumerate(x): s+=a*(v-s); y[k]=s
    return y
# sala: ar + relógio
add(lp(rng.standard_normal(N),.02)*.06,0)
add(le('e_relogio'),0,-14,ate=7.6,sai=.6,dur=7.6)
add(le('e_tapete'),3.0,-14,ate=1.0,sai=.2)          # lápis riscando
add(le('impact'),4.0,-3); add(le('sub'),4.0,-6,ate=1.2,sai=.4)
add(le('e_gasp'),4.25,-12)
for k,(t,p) in enumerate([(4.5,0),(7.6,0),(13.65,0),(15.3,0),(16.35,0),(18.5,0)]): add(le('whoosh1' if k%2==0 else 'whoosh2'),t,-7)
# terremoto
d=16.6-7.4; x=np.arange(int(d*SR))/SR; r=lp(lp(rng.standard_normal(len(x)),.01),.03)*16
r*=np.clip(np.minimum(x/1.0,(d-x)/1.0),0,1)*(.8+.2*np.sin(2*np.pi*.7*x)); add(r,7.4,-1)
add(le('e_trovao',0.7),7.5,-8,ate=3,sai=1.5)
for k in range(120):
    t=7.8+rng.random()*8.3; c=rng.standard_normal(int(.03*SR))*np.exp(-np.arange(int(.03*SR))/SR*150); add(c,t,-24+6*rng.random())
# alto-falante
add(le('ding'),8.15,-8); add(le('ding',0.8),8.5,-8)
add(le('e_rangido'),12.0,-10,ate=.8,sai=.3)
add(le('e_passos'),13.5,-6,dur=3.1,sai=.3)
add(le('star'),19.2,-14,sai=.4)
out/=np.abs(out).max()/0.89
f=np.ones(N); f[-int(.4*SR):]=np.linspace(1,0,int(.4*SR)); out*=f[:,None]
with wave.open('som.wav','wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes())
print('ok')
