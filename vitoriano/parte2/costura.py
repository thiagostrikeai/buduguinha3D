# costura.py (parte 2): junta as 2 vozes, com as pausas da cena. Gera narracao.wav, legenda.json e tempos.json
import json,subprocess,re,numpy as np
from scipy.io import wavfile
SR=48000; P=json.load(open('voz/palavras.json')); A={}; W={}
for k,n in {k:n for k,n in dict(O='Jonas',S='Mayla',N='Jonas2',E='Jonas3').items() if f'voz/orig/{n}.mp3' in P}.items():
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'voz/orig/{n}.mp3','-ac','1','-ar',str(SR),'voz/t.wav']); A[k]=wavfile.read('voz/t.wav')[1].astype(float)/32768; W[k]=[list(w) for w in P[f'voz/orig/{n}.mp3']]
rms=lambda x:np.sqrt(np.mean(x**2)+1e-12)
def alto(a): b=np.array([rms(a[i:i+2400]) for i in range(0,len(a)-2400,2400)]); return rms(b[b>b.max()*.15])
A['S']*=alto(A['O'])/alto(A['S'])*.92
# junta "207" + ".316" e acha o começo de verdade pela energia
for i in range(len(W['O'])-1,0,-1):
    if W['O'][i][0]=='.316': W['O'][i-1][2]=W['O'][i][2]; W['O'][i-1][0]='207.316'; del W['O'][i]
NUM=[18.45,81.28]  # começo medido do "duzentas e sete mil..."
for w in W['O']:
    if w[0]=='207.316': w[1]=NUM.pop(0)
for i in range(len(W['O'])-1,0,-1):  # "doeu" saiu como "do eu"
    if W['O'][i][0]=='eu' and W['O'][i-1][0]=='do' and W['O'][i+1][0]=='mas': W['O'][i-1][0]='doeu'; W['O'][i-1][2]=W['O'][i][2]; del W['O'][i]
for k in A:
    if k in 'NE': A[k]*=alto(A['O'])/alto(A[k])
def vale(a,t,j=.14): i=[int((t+d)*SR) for d in np.arange(-j,j,.005)]; i=[x for x in i if 0<=x<len(a)-480]; return min(i,key=lambda x:rms(a[max(0,x-240):x+240]))/SR
def seg(k,p0,p1,oc0=0,oc1=0): # do começo da palavra p0 ao fim da p1 (índices)
    w=W[k]; a=max(0,w[p0][1]-.10); b=w[p1][2]+.16; nx=w[p1+1][1] if p1+1<len(w) else len(A[k])/SR; b=min(b,nx-.02); return k,a,b,p0,p1
n=lambda s:re.sub(r'[^\wáéíóúâêôãõç]','',s.lower())
def acha(k,frase,ini=0):
    f=[n(x) for x in frase.split()]; w=[n(x[0]) for x in W[k]]
    for i in range(ini,len(w)-len(f)+1):
        if w[i:i+len(f)]==f: return i
    raise SystemExit('não achei '+frase)
def O(de,ate): i=acha('O',de); j=acha('O',ate,i); return seg('O',i,j+len(ate.split())-1)
def S(de,ate): i=acha('S',de); j=acha('S',ate,i); return seg('S',i,j+len(ate.split())-1)
E=[('_',.12),O('vocês escolheram o','ser duque carmezin'),('_',.75),O('ué','nada aconteceu'),('_',.10),S('guarda de','nível 40'),('_',.12),O('e eu nível','terceiro me acertou'),('_',.10),S('vida 70','vida 70'),('_',.10),O('se eu fosse','escolheram o duque'),('_',.12),S('vida 40','vida 40'),('_',.12),O('doeu mas foi','ficou mais leve'),('_',.12),S('vida 15','vida 15'),('_',.10),O('doeu mais','bate de novo'),('_',.12),S('vida 1','vida 1'),('_',.55),O('ah esse','é o carmesim'),('_',.10),S('duque carmezim despertado','duque carmezim despertado'),('_',3.1),O('cinco soldados','muito fácil'),('_',.20),S('vitória','vida restaurada'),('_',.15),O('ih vida','na frente'),('_',.45),O('meu deus','outro degrau'),('_',.10),S('espere','relógio não bate'),('_',.15),O('demorei pra','tive medo'),('_',.25),S('evolução disponível','sua classe'),('_',.20),*([seg('E',0,len(W['E'])-1),('_',.30)] if 'E' in W else []),O('marquês do','vê o sol'),('_',.12),seg('N',0,len(W['N'])-1),('_',.35),O('aí a','coisa grande'),('_',1.30),O('qual eu','b ou c'),('_',1.6)]
out=[];t=0;L=[];M=[]
for e in E:
    if e[0]=='_': out.append(np.zeros(int(e[1]*SR))); M.append(dict(v='_',at=round(t,3),d=e[1])); t+=e[1]; continue
    k,a,b,i,j=e; y=A[k][int(a*SR):int(b*SR)].copy(); f=int(.010*SR); y[:f]*=np.linspace(0,1,f); y[-f*3:]*=np.linspace(1,0,f*3); out.append(y); M.append(dict(v=k,at=round(t,3),d=round(b-a,3),txt=' '.join(w[0] for w in W[k][i:j+1])))
    for w in W[k][i:j+1]: L.append(['O' if k=='N' else k,w[0],round(w[1]-a+t,2),round(min(w[2],b)-a+t,2)])
    t+=len(y)/SR
y=np.concatenate(out); y=y/np.abs(y).max()*.9; wavfile.write('narracao.wav',SR,(y*32767).astype(np.int16)); json.dump(dict(seg=M,pal=L,fim=round(t,3)),open('tempos.json','w'),ensure_ascii=False)
print('fim',round(t,2)); [print(m['at'],m['v'],m.get('txt',m['d'])) for m in M]
