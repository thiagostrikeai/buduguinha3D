# costura.py: junta as 5 vozes numa narração só e grava os tempos (narracao.wav, tempos.json)
import glob,json,subprocess,numpy as np
from scipy.io import wavfile
SR=48000; A={}
for k,n in dict(O='Jonas',V='Brian',C='Igor',T='Gyro',S='Mayla').items():
    f=glob.glob(f'voz/orig/*{n}*')[0]; subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-ac','1','-ar',str(SR),'voz/t.wav']); a=wavfile.read('voz/t.wav')[1].astype(float)/32768; A[k]=a
W={k:json.load(open('voz/palavras.json'))[glob.glob(f'voz/orig/*{n}*')[0]] for k,n in dict(O='Jonas',V='Brian',C='Igor',T='Gyro',S='Mayla').items()}
def rms(x): return np.sqrt(np.mean(x**2)+1e-12)
def alto(a): b=np.array([rms(a[i:i+2400]) for i in range(0,len(a)-2400,2400)]); return rms(b[b>b.max()*.15])
ref=alto(A['O']); 
for k in 'VCTS': A[k]*=ref/alto(A[k])*(1.05 if k!='S' else .92)
def vale(a,t,j=.16): # ponto mais silencioso perto de t
    i=[int((t+d)*SR) for d in np.arange(-j,j,.005)]; i=[x for x in i if 0<=x<len(a)-480]; return min(i,key=lambda x:rms(a[max(0,x-240):x+240]))/SR
E=[('O',0,38.46),('V',0,2.08),('C',0,1.86),('O',38.46,41.46),('T',0,1.72),('O',41.46,58.92),('_',1.05),('O',58.92,63.98),('V',2.08,3.95),('O',63.98,67.78),('_',.45),('O',67.78,74.56),('S',0,2.6),('O',74.56,90.58),('_',1.15),('O',90.58,92.84),('S',2.6,4.52),('O',92.84,94.2),('S',4.52,7.7),('O',94.2,112.96)]
out=[];t=0;M=[];S=[]
for e in E:
    if e[0]=='_': out.append(np.zeros(int(e[1]*SR))); S.append(dict(v='_',at=round(t,3),d=e[1])); t+=e[1]; continue
    k,a,b=e; x=A[k]; a=vale(x,a) if a>.05 else 0; b=vale(x,b) if b<len(x)/SR-.05 else len(x)/SR; y=x[int(a*SR):int(b*SR)].copy(); n=int(.008*SR); y[:n]*=np.linspace(0,1,n); y[-n:]*=np.linspace(1,0,n); out.append(y); S.append(dict(v=k,a=round(a,3),b=round(b,3),at=round(t,3)))
    for w,p,q in W[k]:
        if a-.03<=p<b-.03: M.append([k,w,round(p-a+t,3),round(min(q,b)-a+t,3)])
    t+=len(y)/SR
y=np.concatenate(out); y=y/np.abs(y).max()*.9; wavfile.write('narracao.wav',SR,(y*32767).astype(np.int16)); json.dump(dict(seg=S,pal=M,fim=round(t,3)),open('tempos.json','w'),ensure_ascii=False); print('fim',t); [print(s) for s in S]
