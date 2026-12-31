# costura.py (parte 5, v2): python3 costura.py  -> narracao.wav, tempos.json, legenda.json
# Cada linha do roteiro usa, nesta ordem: gravação nova (voz/banco/nova_*.wav), gravação da v1 (voz/banco/v1_*.wav), voz provisória de robô (voz/banco/guia_*.wav)
# Nunca muda velocidade nem tom da voz gravada.
import json,re,os,hashlib,numpy as np
from scipy.io import wavfile
SR=48000; exec(open('pausas.py').read()); B='voz/banco/'; h=lambda s:hashlib.md5(s.encode()).hexdigest()[:10]
def guia(l,s,dst):
    global T
    if 'T' not in globals():
        import sherpa_onnx; D='/home/claude/tts/m/vits-piper-pt_BR-faber-medium'
        T=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=D+'/pt_BR-faber-medium.onnx',tokens=D+'/tokens.txt',data_dir=D+'/espeak-ng-data'),num_threads=2)))
    from scipy.signal import resample_poly
    out=[];W=[];t=.05; out.append(np.zeros(int(.05*SR)))
    for fr in re.findall(r'[^.!?…]+[.!?…]+',l):
        a=T.generate(fr.strip().replace('Dash','Désh').replace('Nãããão','Nããããããão'),sid=0,speed=1.12); x=np.array(a.samples,dtype=float); k=np.flatnonzero(np.abs(x)>.012); x=x[max(0,k[0]-300):k[-1]+500]; x=resample_poly(x,SR,int(a.sample_rate*(1 if s else 1.10)))
        if s: n=np.arange(len(x)); x=.7*x+.5*x*np.sin(2*np.pi*70*n/SR)
        x=x/np.abs(x).max()*.5; ws=fr.split(); p=[len(w)+1.5 for w in ws]; c=np.cumsum([0]+p)/sum(p); d=len(x)/SR
        for j,w in enumerate(ws): W.append([w,round(t+c[j]*d,2),round(t+c[j+1]*d-.02,2)])
        out+=[x,np.zeros(int(.16*SR))]; t+=d+.16
    y=np.concatenate(out); wavfile.write(dst+'.wav',SR,(y*32767).astype(np.int16)); json.dump(W,open(dst+'.json','w'),ensure_ascii=False)
out=[];t=0;L=[];seg=[];falta=[]
for i,l in enumerate(open('roteiro.txt').read().strip().split('\n')):
    s=l.startswith('SISTEMA: '); m=l.startswith('MASCARADA: '); l=l.split(': ',1)[1] if s or m else l; k=h(l); f=next((B+q+k for q in('nova_','v1_','guia_') if os.path.exists(B+q+k+'.wav')),None)
    if not f: f=B+'guia_'+k; guia(l,s,f)
    if 'guia_' in f: falta.append(i)
    y=wavfile.read(f+'.wav')[1].astype(float)/32768; W=json.load(open(f+'.json')); out.append(np.zeros(int(ANTES[i]*SR))); t+=len(out[-1])/SR; seg.append((round(t,2),'S' if s else 'M' if m else 'O',l[:46]))
    for w,a,b in W: L.append(dict(p=i,w=w+('.' if w.endswith('...') else ''),a=round(a+t,2),b=round(b+t,2),**({'c':'#7af0ff'} if s else {'c':'#ff9ab0'} if m else {})))
    out.append(y); t+=len(y)/SR
out.append(np.zeros(int(FINAL*SR))); t+=FINAL; y=np.concatenate(out); wavfile.write('narracao.wav',SR,(y/np.abs(y).max()*.9*32767).astype(np.int16)); json.dump(dict(fim=round(t,3),seg=seg),open('tempos.json','w'),ensure_ascii=False); json.dump(L,open('legenda.json','w'),ensure_ascii=False); print('fim',round(t,2),'| voz provisória nas linhas',falta); [print(i,*x) for i,x in enumerate(seg)]
