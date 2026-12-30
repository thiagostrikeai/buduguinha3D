# monta_voz.py: separa as falas dos áudios de cada personagem e monta na ordem do filme -> narracao.wav + tempos.json (sem mudar velocidade nem tom)
# Uso: python monta_voz.py <pasta com os mp3>
import sys,glob,json,subprocess,unicodedata,difflib,wave,os,numpy as np
from faster_whisper import WhisperModel
from scipy.signal import butter,sosfilt
A=os.path.dirname(os.path.abspath(__file__));SR=44100;U=sys.argv[1]
ARQ={'ARTHURZINHO':['124f1392','b23aafc0'],'PAI':['8b7a1b70'],'JOANA':['beb26433'],'LOCUTOR':['e03b9fbb'],'TÉCNICO':['89b679a9'],'CARRO DE SOM':['c1cc1e12'],'RYAN':['21cb8695'],'PAI DO RYAN':['10eb212c'],'BUDUGUINHA':['a12f6c18'],'MENINO':['6a955dee']}
# pausa (s) antes de cada fala, na ordem do falas.txt; é onde a ação respira
PAUSA={1:.0,2:.55,3:.25,4:.3,5:.45,6:.3,7:.35,8:.3,9:.3,10:.4,11:2.6,12:.45,13:.35,14:.3,15:.35,16:.4,17:.55,18:.45,19:1.9,20:.2,21:.2,22:.7,23:.45,24:.35,25:.6,26:.7,27:.45,28:.7,29:.5,30:1.1,31:.15,32:.3,33:.45,34:.55,35:.45,36:1.5,37:.4,38:.6,39:.3,40:.5}
norm=lambda s:''.join(c for c in unicodedata.normalize('NFD',s.lower()) if c.isalnum()).replace('th','t')
dec=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
F=[(l.split(' (')[0].split(':')[0],l.strip().split(':',1)[1].strip()) for l in open(A+'/falas.txt') if not l.startswith('#') and ':' in l]
F=[(q.split(' (')[0],t) for q,t in F]; assert len(F)==40,len(F)
m=WhisperModel('medium',device='cpu',compute_type='int8',local_files_only=True); clip={}
for q,ks in ARQ.items():
    L=[i for i,(p,_) in enumerate(F) if p==q]; hw=[];pcm=[];off=0
    for k in ks:
        a=dec(glob.glob(f'{U}/{k}*')[0]); a16=np.interp(np.arange(0,len(a)/SR,1/16000),np.arange(len(a))/SR,a).astype(np.float32)
        for s in m.transcribe(a16,language='pt',word_timestamps=True,beam_size=5,condition_on_previous_text=False)[0]: hw+=[(norm(w.word),w.start+off,w.end+off) for w in s.words]
        pcm.append(a); off+=len(a)/SR
    a=np.concatenate(pcm); W=[(i,w) for i in L for w in F[i][1].split()]; st=[None]*len(W);en=[None]*len(W)
    for b in difflib.SequenceMatcher(None,[norm(w) for _,w in W],[h[0] for h in hw],autojunk=False).get_matching_blocks():
        for k in range(b.size): st[b.a+k]=hw[b.b+k][1];en[b.a+k]=hw[b.b+k][2]
    kn=[k for k in range(len(W)) if st[k] is not None]; falta=[W[k][1] for k in range(len(W)) if st[k] is None]
    st=np.interp(range(len(W)),kn,[st[k] for k in kn]); en=np.array([en[k] if en[k] is not None else st[k]+.25 for k in range(len(W))]); print(q,'sem par:',falta)
    h=int(.02*SR); e=np.sqrt(np.convolve(a**2,np.ones(h)/h,'same')); g=np.sqrt((a[e>.03]**2).mean())
    cut=[0.]
    for x,y in zip(L,L[1:]):   # corta no ponto mais silencioso entre o fim de uma fala e o começo da outra
        f=max(k for k in range(len(W)) if W[k][0]==x); lo,hi=en[f]-.12,max(st[f+1]+.12,en[f]+.05); s=e[int(lo*SR):int(hi*SR)]; v=np.where(s<=s.min()+.002)[0]; cut.append(lo+v[len(v)//2]/SR)
    cut.append(len(a)/SR)
    for i,c0,c1 in zip(L,cut,cut[1:]):
        on=np.where(e[int(c0*SR):int(c1*SR)]>.010)[0]; s0=max(c0,c0+on[0]/SR-.04); s1=min(c1,c0+on[-1]/SR+.09); seg=a[int(s0*SR):int(s1*SR)].copy(); es=e[int(s0*SR):int(s1*SR)]
        w=[[p,st[k]-s0] for k,(z,p) in enumerate(W) if z==i]; keep=np.ones(len(seg),bool); q0=None   # pausa de dentro maior que 0,34 s vira 0,34
        for n in range(0,len(seg)+441,441):
            si=n<len(seg) and es[n]<.008
            if si and q0 is None:q0=n
            if not si and q0 is not None:
                if n-q0>.27*SR and q0>0 and n<len(seg): keep[q0+int(.135*SR):n-int(.135*SR)]=False
                q0=None
        cs=np.cumsum(keep)/SR; w=[[p,max(0,float(cs[min(len(cs)-1,max(0,int(t*SR)))]))] for p,t in w]; seg=seg[keep]*(.125/g); f=int(.008*SR); seg[:f]*=np.linspace(0,1,f); seg[-f*3:]*=np.linspace(1,0,f*3)
        if q=='CARRO DE SOM': seg=np.tanh(sosfilt(butter(4,[380,3400],'band',fs=SR,output='sos'),seg)*4)*.24   # alto-falante de rua
        if q=='LOCUTOR': seg=sosfilt(butter(2,150,'high',fs=SR,output='sos'),seg)*1.05
        clip[i]=(seg,w)
out=[];t=0.;res=[];n=0
for i,(q,x) in enumerate(F):
    p=PAUSA[i+1]*(.85 if PAUSA[i+1]<.7 else 1); t+=p; out.append(np.zeros(int(round(p*SR)),np.float32)); seg,w=clip[i]; res.append(dict(n=i+1,t=round(t,3),fim=round(t+len(seg)/SR-.06,3),quem=q,txt=x,w=[[a,round(t+b,2)] for a,b in w])); out.append(seg); t+=len(seg)/SR
out.append(np.zeros(int(.12*SR))); a=np.concatenate(out); a*=min(1,.95/abs(a).max())
o=wave.open(A+'/voz.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(SR);o.writeframes((a*32767).astype(np.int16).tobytes());o.close()
json.dump(res,open(A+'/tempos.json','w'),ensure_ascii=False,indent=0)
for r in res: print(r['n'],r['t'],r['fim'],r['quem'][:8],r['txt'][:60])
print('total',len(a)/SR)
