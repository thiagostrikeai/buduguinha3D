import numpy as np, subprocess
from scipy.io import wavfile
from scipy.signal import butter,sosfiltfilt,resample_poly
from scipy.ndimage import uniform_filter1d,maximum_filter1d
SR=48000; m=wavfile.read('trilha_crua.wav')[1]/32768; L=len(m)
def le(p,sr=SR):
    b=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout; x=np.frombuffer(b,np.float32).reshape(-1,2).astype(float); y=np.zeros((L,2)); y[:min(L,len(x))]=x[:L]; return y
voz=le('/home/claude/som_final/som.wav'); nar=le('/home/claude/som_final/narracao.wav')
def niv(x,w): p=(x**2).mean(1); return 10*np.log10(uniform_filter1d(p,int(w*SR),mode='wrap')+1e-9)
# achata um pouco a diferença entre calmo e forte (no celular o calmo sumiria) e deixa embaixo da voz
a=niv(m,2.0); alvo=np.maximum(-19.2+(a-a.max())*.72,-26); g=alvo-a
fala=np.clip((niv(nar,.12)+46)/14,0,1); fala=uniform_filter1d(maximum_filter1d(fala,int(.25*SR),mode='wrap'),int(.22*SR),mode='wrap')
def faixa(x,f1,f2): return sosfiltfilt(butter(1,[f1,f2],'band',fs=SR,output='sos'),x,axis=0)
x=m*10**(np.clip(g,-14,8)/20)[:,None]; x=x-faixa(x,1100,4200)*(.42*fala)[:,None]; x*=10**(-3.2*fala/20)[:,None]
s=voz+x; pk=np.abs(s).max(1); w=int(.005*SR); ga=np.minimum(1,.84/np.maximum(maximum_filter1d(pk,2*w+1,mode='wrap'),1e-6)); ga=np.minimum(ga,uniform_filter1d(ga,2*w,mode='wrap')); s*=ga[:,None]
wavfile.write('filme.wav',SR,(s*32767).astype(np.int16)); on=fala>.8; q=lambda x,i:round(10*np.log10((x[i]**2).mean()),1)
for n,a,b in(('abertura',0,18.5),('camera lenta',19,23.9),('amigos',24,49.5),('quarto+Lara',54.3,69),('viram pedra',69.5,99),('olho encara',100,106),('cores',106.3,114.5),('joinha',122.5,129),('acendeu',129.2,133),('luta',133.3,146),('golpe',146.2,149),('silencio',149.6,156),('seguir',156.7,160),('puxei',160,163),('no',163.4,168.7),('volta',171.2,176.8)):
    i=np.zeros(L,bool); i[int(a*SR):int(b*SR)]=1; print(f'{n:13} voz {q(voz,i&on)}  musica com fala {q(x,i&on)}  nas pausas {q(x,i&~on) if (i&~on).any() else "-"}')
