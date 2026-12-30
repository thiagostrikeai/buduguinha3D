# junta a voz limpa (voz.wav) com a música da dança só nas cenas de dança -> narracao.wav
import json,os,subprocess,numpy as np,wave
A=os.path.dirname(os.path.abspath(__file__));SR=44100
dec=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
v=dec(A+'/voz.wav');T=json.load(open(A+'/tempos.json'));m=dec(A+'/../danca_funk/som.wav');w=lambda n,p:next(t for a,t in T[n-1]['w'] if a.lower().startswith(p))
for a,b,g,vz in [(w(10,'dançar')-.55,T[10]['w'][5][1],.33,.10),(T[17]['t']-.1,T[20]['fim'],.33,.09)]:
    i,j=int(a*SR),int(b*SR);x=np.tile(m,2)[:j-i].copy();t=np.arange(j-i)/SR+a;k=np.full(len(x),g)
    for r in T: k=np.where((t>r['t']-.12)&(t<r['fim']+.1),vz,k)
    n=int(.12*SR);k=np.convolve(np.pad(k,n,'edge'),np.ones(n)/n,'same')[n:-n];f=int(.35*SR);k[-f:]*=np.linspace(1,0,f);v[i:j]+=x*k
v*=min(1,.95/abs(v).max());o=wave.open(A+'/narracao.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(SR);o.writeframes((v*32767).astype(np.int16).tobytes());o.close()
