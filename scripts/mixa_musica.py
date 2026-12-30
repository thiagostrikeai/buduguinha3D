# mixa_musica.py <pasta> <video sem som> <saida.mp4>: mix.wav (voz + efeitos, sai do mixa.py) + musica.wav (trilha), com a música baixa e abaixando mais quando alguém fala.
# usa voz.wav (só a voz) se existir, senão narracao.wav. "pausas": [[de, ate]] na partitura.json = a música para um instante (no toin).
import sys,os,subprocess,wave,re,numpy as np
A=os.path.abspath(sys.argv[1]);sys.argv.pop(1);SR=44100;dec=lambda f,c:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(c),'-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,c).copy()
m=dec(A+'/mix.wav',1);v=dec(A+('/voz.wav' if os.path.exists(A+'/voz.wav') else '/narracao.wav'),1)[:,0];t=dec(A+'/musica.wav',2);n=min(len(m),len(t));m,t=m[:n],t[:n];v=np.pad(v,(0,max(0,n-len(v))))[:n]
k=int(.05*SR);e=np.sqrt(np.convolve(v*v,np.ones(k)/k,'same'));fala=(e>.02).astype(np.float32)
jan=int(.30*SR);fala=(np.convolve(fala,np.ones(jan),'same')>0).astype(np.float32);w=int(.22*SR);fala=np.convolve(fala,np.hanning(w)/np.hanning(w).sum(),'same')
va=np.sqrt((m[(e>.02)]**2).mean());g=va*10**(-9/20)/np.sqrt((t[np.abs(t).max(1)>.01]**2).mean());d=10**(-(8.5*fala)/20)
x0=np.arange(n)/SR;import json
for a,b in json.load(open(A+'/partitura.json')).get('pausas',[]): d*=1-np.clip(np.minimum((x0-a)/.03+1,(b-x0)/.05+1),0,1)   # a música para um instante no toin
mus=t*(g*d)[:,None];x=m+mus
sil=(e<=.02);print('voz x música falando: %.1f dB'%(20*np.log10(va/np.sqrt((mus[e>.02]**2).mean()))),'| pico',round(float(abs(x).max()),2))
x*=min(1,.95/abs(x).max());o=wave.open('/tmp/mixf.wav','wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((x*32767).astype(np.int16).tobytes());o.close()
# volume final fixo (o loudnorm automático levantava a música nas pausas da voz)
CAD='acompressor=threshold=-16dB:ratio=2:attack=8:release=160'
def mede(af): return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner','-i','/tmp/mixf.wav','-af',af+',ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1])
G=0
for _ in range(4): G+=-14-mede(f'{CAD},volume={G:.2f}dB,alimiter=limit=0.84:level=0')
subprocess.run(['ffmpeg','-v','error','-y','-i',sys.argv[1],'-i','/tmp/mixf.wav','-map','0:v','-map','1:a','-c:v','copy','-af',f'{CAD},volume={G:.2f}dB,alimiter=limit=0.84:level=0','-c:a','aac','-b:a','192k','-ar','44100','-shortest','-movflags','+faststart',sys.argv[2]],check=True)
