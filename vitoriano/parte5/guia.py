# guia.py: voz provisória (robô) só para marcar tempo. Gera narracao.wav, legenda.json e tempos.json. A voz de verdade entra por costura.py
import json,re,numpy as np,sherpa_onnx
from scipy.io import wavfile
from scipy.signal import resample_poly
SR=48000; D='/home/claude/tts/m/vits-piper-pt_BR-faber-medium'; exec(open('pausas.py').read())
T=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=D+'/pt_BR-faber-medium.onnx',tokens=D+'/tokens.txt',data_dir=D+'/espeak-ng-data'),num_threads=2)))
out=[];t=0;L=[];seg=[]
for i,l in enumerate(open('roteiro.txt').read().strip().split('\n')):
    s=l.startswith('SISTEMA: '); l=l[9:] if s else l; out.append(np.zeros(int(ANTES[i]*SR))); t+=len(out[-1])/SR; seg.append((round(t,2),'S' if s else 'O',l[:46]))
    for fr in re.findall(r'[^.!?…]+[.!?…]+',l):
        a=T.generate(fr.strip().replace('boss','bós').replace('Necromancer','Necromâncer'),sid=0,speed=1.12 if s else 1.18); x=np.array(a.samples,dtype=float); m=np.abs(x)>.012; k=np.flatnonzero(m); x=x[max(0,k[0]-300):k[-1]+500]
        x=resample_poly(x,SR,int(a.sample_rate*(1.0 if s else 1.10))); 
        if s: n=np.arange(len(x)); x=.7*x+.5*x*np.sin(2*np.pi*70*n/SR)
        x=x/np.abs(x).max()*.7; W=fr.split(); p=[len(w)+1.5 for w in W]; c=np.cumsum([0]+p)/sum(p); d=len(x)/SR
        for j,w in enumerate(W): L.append(dict(p=i,w=w,a=round(t+c[j]*d,2),b=round(t+c[j+1]*d-.02,2),**({'c':'#7af0ff'} if s else {})))
        out+= [x,np.zeros(int(.14*SR))]; t+=(len(x)+int(.14*SR))/SR
out.append(np.zeros(int(FINAL*SR))); t+=FINAL; y=np.concatenate(out); wavfile.write('narracao.wav',SR,(y/np.abs(y).max()*.85*32767).astype(np.int16)); json.dump(dict(fim=round(t,3),seg=seg),open('tempos.json','w'),ensure_ascii=False); json.dump(L,open('legenda.json','w'),ensure_ascii=False); print('fim',t); [print(*s) for s in seg]
