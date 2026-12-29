# boca.py: python3 boca.py <pasta>  (lê <pasta>/narracao.wav, grava <pasta>/env.json: abertura da boca, 0 a 1, 24 por segundo)
import sys,json,wave,numpy as np
p=sys.argv[1]; w=wave.open(p+'/narracao.wav'); sr=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,w.getnchannels()).mean(1)/32768
n=sr/24; e=np.array([np.sqrt((x[int(i*n):int((i+1)*n)]**2).mean()+1e-12) for i in range(int(len(x)/n))]); e=np.clip((e/np.percentile(e[e>.01],92)-.08)/.92,0,1)
json.dump([round(float(v),2) for v in e],open(p+'/env.json','w')); print(len(e),'quadros')
