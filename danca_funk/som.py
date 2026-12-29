# precisa de original.wav nesta pasta (a música não vai para o GitHub)
# música do vídeo de referência emendada no compasso (ciclo de 1,519 s) + whoosh baixinho nos cortes
import numpy as np,subprocess,os
A=os.path.dirname(os.path.abspath(__file__)); SR=44100
le=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy()
m=le(A+'/original.wav'); N=int(10.27*SR); J=int(4.2*SR); X=int(.02*SR)
# acha a emenda exata perto de 3,038 s por correlação
a=m[J-int(.25*SR):J].mean(1); best=max(range(int(3.0*SR),int(3.07*SR)),key=lambda d:float((a*m[J-int(.25*SR)-d:J-d].mean(1)).sum())); C=best
cor=float((a*m[J-int(.25*SR)-C:J-C].mean(1)).sum()/np.linalg.norm(a)/np.linalg.norm(m[J-int(.25*SR)-C:J-C].mean(1))); print('ciclo',C/SR,'corr',round(cor,2))
out=np.zeros((N+SR*2,2),np.float32); out[:J]=m[:J]; p=J
f=np.linspace(0,1,X)[:,None]
while p<N:
    s=m[J-C-X:J]; out[p-X:p]=out[p-X:p]*np.cos(f*np.pi/2)+s[:X]*np.sin(f*np.pi/2); e=min(len(out),p+len(s)-X); out[p:e]=s[X:X+e-p]; p+=len(s)-X
out=out[:N]; r=np.sqrt((out**2).mean())
for i,t in enumerate([1.7,4.2,5.719,7.238]):
    w=le(f'{A}/../assets/sons/whoosh{i%2+1}.mp3'); pk=int(np.argmax(np.convolve(abs(w).mean(1),np.ones(2000)/2000,'same'))); w*=r*.55/np.sqrt((w[max(0,pk-4000):pk+4000]**2).mean()); k=int(t*SR)-pk; w=w[max(0,-k):]; k=max(0,k); w=w[:N-k]; out[k:k+len(w)]+=w
out[-int(.03*SR):]*=np.linspace(1,0,int(.03*SR))[:,None]; out*=min(1,.95/abs(out).max())
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-',A+'/som.wav'],input=out.astype(np.float32).tobytes(),check=True)
