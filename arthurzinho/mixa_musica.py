# mixa_musica.py <video sem som> <saida.mp4>: mix.wav (voz + efeitos + dança, do mixa.py) + musica.wav (trilha), com a música abaixando quando alguém fala
import sys,os,subprocess,wave,re,numpy as np
A=os.path.dirname(os.path.abspath(__file__));SR=44100;dec=lambda f,c:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(c),'-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,c).copy()
m=dec(A+'/mix.wav',1);v=dec(A+'/voz.wav',1)[:,0];t=dec(A+'/musica.wav',2);n=min(len(m),len(t));m,t=m[:n],t[:n];v=np.pad(v,(0,max(0,n-len(v))))[:n]
k=int(.05*SR);e=np.sqrt(np.convolve(v*v,np.ones(k)/k,'same'));fala=(e>.02).astype(np.float32)
jan=int(.30*SR);fala=(np.convolve(fala,np.ones(jan),'same')>0).astype(np.float32);w=int(.22*SR);fala=np.convolve(fala,np.hanning(w)/np.hanning(w).sum(),'same')
va=np.sqrt((m[(e>.02)]**2).mean());g=va*10**(-3.5/20)/np.sqrt((t[np.abs(t).max(1)>.01]**2).mean());d=10**(-(8.5*fala)/20)
mus=t*(g*d)[:,None];x=m+mus
sil=(e<=.02);print('voz x música falando: %.1f dB'%(20*np.log10(va/np.sqrt((mus[e>.02]**2).mean()))),'| pico',round(float(abs(x).max()),2))
x*=min(1,.95/abs(x).max());o=wave.open('/tmp/mixf.wav','wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((x*32767).astype(np.int16).tobytes());o.close()
subprocess.run(['ffmpeg','-v','error','-y','-i',sys.argv[1],'-i','/tmp/mixf.wav','-map','0:v','-map','1:a','-c:v','copy','-af','acompressor=threshold=-18dB:ratio=2.2:attack=8:release=160:makeup=3dB,alimiter=limit=0.84,loudnorm=I=-14:TP=-1.2:LRA=10','-c:a','aac','-b:a','192k','-ar','44100','-shortest','-movflags','+faststart',sys.argv[2]],check=True)
