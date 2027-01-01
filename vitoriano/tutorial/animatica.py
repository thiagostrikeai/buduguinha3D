import json,re,subprocess,numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
f=TTFont('../../motor/vendor/fontes/luckiest-guy-latin-400-normal.woff2'); f.flavor=None; f.save('luck.ttf')
L=json.load(open('legenda.json')); C=json.load(open('cortes.json')); FIM=json.load(open('tempos.json'))['fim']+.9; W,H=720,1280
G=[];i=0; stop=re.compile(r'^(o|a|os|as|de|do|da|e|que|em|um|uma|no|na|pela|eu|mais)$',re.I)
while i<len(L):
    w=[L[i]]
    while i+len(w)<len(L) and len(w)<3 and not re.search(r'[.,?!:]$',w[-1]['w']) and sum(len(x['w'])+1 for x in w)+len(L[i+len(w)]['w'])<=13: w.append(L[i+len(w)])
    while len(w)>1 and stop.match(w[-1]['w']): w.pop()
    i+=len(w); G.append([re.sub(r'[.,:]+$','',' '.join(x['w'] for x in w)).upper(),w[0]['a'],w[-1]['b'],w[0]['p']])
P=json.load(open('q/planos.json')); COR={'VALENTIM':'#ffd23a','CAETANO':'#7dffb0','TOMÉ':'#ffb46a','SISTEMA':'#7af0ff'}; cap={}
def leg(k):
    if k not in cap:
        t,_,_,p=G[k]; z=66; F=ImageFont.truetype('luck.ttf',z)
        while F.getlength(t)>W*.88: z-=2; F=ImageFont.truetype('luck.ttf',z)
        im=Image.new('RGBA',(W,130)); ImageDraw.Draw(im).text((W/2,65),t,font=F,fill=COR.get(P[p].get('quem'),'#ffffff'),stroke_width=8,stroke_fill='#1a0f1c',anchor='mm'); a=np.array(im).astype(np.float32); cap[k]=(a[...,:3],a[...,3:]/255)
    return cap[k]
ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-','-i','som_tudo.wav','-c:v','libx264','-crf','21','-pix_fmt','yuv420p','-af','loudnorm=I=-14:TP=-1.5','-ar','48000','-c:a','aac','-b:a','160k','-movflags','+faststart','-shortest','Storyboard_com_audio.mp4'],stdin=subprocess.PIPE)
v=cv2.VideoCapture('Abertura_Chefe_do_Tutorial.mp4'); n=0; N=int(FIM*24)
while True:
    ok,x=v.read()
    if not ok or n/24>=C[7]+.05: break
    ff.stdin.write(cv2.cvtColor(cv2.resize(x,(W,H),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB).tobytes()); n+=1
S={i:cv2.cvtColor(cv2.imread(f'q/{i:02d}.jpg'),cv2.COLOR_BGR2RGB) for i in range(len(P))}
while n<N:
    T=n/24; i=max(k for k in range(len(C)) if T>=C[k]-1e-6); a=C[i]; b=C[i+1] if i+1<len(C) else FIM; u=(T-a)/(b-a); u=u*u*(3-2*u); z=1+.07*(u if i%2 else 1-u)
    x=cv2.warpAffine(S[i],np.float32([[z,0,W/2*(1-z)],[0,z,H*.45*(1-z)]]),(W,H),flags=cv2.INTER_LINEAR)
    k=next((k for k,g in enumerate(G) if T>=g[1]-.03 and T<min(G[k+1][1]-.03 if k+1<len(G) else 1e9,g[2]+.45)),None)
    if k is not None: c,m=leg(k); y=int(H*.735)-65; r=x[y:y+130]; x[y:y+130]=(r*(1-m)+c*m).astype(np.uint8)
    ff.stdin.write(x.tobytes()); n+=1
ff.stdin.close(); ff.wait()
