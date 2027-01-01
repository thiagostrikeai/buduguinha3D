import numpy as np, subprocess
from scipy.io import wavfile
from scipy.signal import butter,sosfiltfilt
SR=48000; m=np.load('mx.npy').astype(np.float64); L=len(m); tt=np.arange(L)/SR
def lufs(x,w=.4):   # nível com peso K aproximado, em janelas
    y=sosfiltfilt(butter(1,110,'high',fs=SR,output='sos'),x,axis=0); p=(y**2).sum(1); n=int(w*SR); c=np.cumsum(np.concatenate([p[-n//2:],p,p[:n//2]])); return -.7+10*np.log10((c[n:n+L]-c[:L])/n+1e-9)
# curva de intensidade do filme: alvo de volume da música (LUFS) em cada momento
AL=[(0,-17),(9.4,-16.5),(14.4,-15.5),(18.5,-15),(19.2,-20),(23.9,-18),(24.2,-20),(29.1,-19),(33.2,-16),(35.1,-18),(35.3,-17),(39.1,-17),(39.4,-23),(44,-22),(44.2,-18),(47.7,-17),(48,-22),(49.5,-17),(50.2,-25),(54.2,-26),(62.8,-26),(69,-25),(69.5,-19),(73.5,-16),(76.4,-16.5),(77.4,-25),(79.6,-23),(79.9,-17),(81.4,-16),(82.2,-20),(83,-16),(86.6,-16),(87.6,-18),(90.2,-16),(90.9,-24),(93.3,-24),(93.7,-16),(96.5,-14.5),(98,-15),(99.1,-15.5),(100.3,-27),(106.2,-23),(107.6,-22),(110.4,-19),(111.1,-18.5),(114.5,-16),(114.8,-21),(117.8,-17),(118.9,-17),(119.4,-27),(122.4,-25),(124.5,-22),(129,-16.5),(129.3,-14),(131.6,-14.5),(132,-21),(133.1,-19),(133.4,-16),(136.8,-14.5),(139.6,-14.5),(139.8,-13.5),(143.2,-14),(143.6,-19.5),(145.5,-17),(146.2,-14),(146.4,-12.5),(148.9,-17),(149.6,-26),(156.6,-26),(157,-23),(160,-17.5),(160.2,-15),(161.4,-14),(163.2,-19),(163.6,-25),(168.8,-25.5),(171.2,-22),(172.4,-19),(172.6,-15.5),(175.4,-14.5),(176.85,-13.5),(177.1,-24),(178.2,-20),(178.7,-17)]
a=np.interp(tt,*zip(*AL)); n1=lufs(m,3.0); g=np.clip(a-n1,-14,16)
k=int(.25*SR); h=np.hanning(k); h/=h.sum(); g=np.convolve(np.concatenate([g[-k:],g,g[:k]]),h,'same')[k:-k]
x=m*10**(g/20)[:,None]
# limitador suave
pk=np.abs(x).max(1); w=int(.006*SR); from scipy.ndimage import maximum_filter1d,uniform_filter1d
C=.5; ga=np.minimum(1,C/np.maximum(maximum_filter1d(pk,2*w+1,mode='wrap'),1e-6)); ga=np.minimum(ga,uniform_filter1d(ga,2*w,mode='wrap')); x=x*ga[:,None]; print('limitador dB máx',20*np.log10(ga.min()).round(1),'em %',(ga<.9).mean().round(3)*100)
wavfile.write('trilha_crua.wav',SR,(np.clip(x,-1,1)*32767).astype(np.int16)); d=np.abs(np.diff(np.vstack([x[-1:],x[:1]]),axis=0)).max(); print('emenda',d.round(4))
n=lufs(x,1.0); 
for t in range(0,179,6): print(f'{t:3}s {n[t*SR:(t+6)*SR].mean():6.1f}','#'*int(max(0,n[t*SR:(t+6)*SR].mean()+34)*1.6))
