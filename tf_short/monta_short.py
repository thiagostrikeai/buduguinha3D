import cv2,numpy as np,subprocess,wave,math
from PIL import Image,ImageDraw,ImageFont
LG=lambda s:ImageFont.truetype('/home/claude/lg.ttf',s)
def rot(ls,larg=1080):   # linhas: (texto, tamanho, cor)
    im=Image.new('RGBA',(1080,sum(int(t*1.12) for _,t,_ in ls)+60),(0,0,0,0));d=ImageDraw.Draw(im);y=30
    for s,t,c in ls:
        while d.textlength(s,font=LG(t))>980: t-=2
        p=(540,y+t*.55)
        for dy in (8,0): d.text((p[0],p[1]+dy),s,font=LG(t),fill=(20,8,26),anchor='mm',stroke_width=16,stroke_fill=(20,8,26))
        d.text(p,s,font=LG(t),fill=c,anchor='mm'); y+=int(t*1.12)
    return np.array(im)
def cola(f,o,cx,cy,k):
    if k<=.02: return
    o=cv2.resize(o,None,fx=k,fy=k,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_LINEAR);h,w=o.shape[:2];x0=int(cx-w/2);y0=int(cy-h/2);a0,b0=max(0,-x0),max(0,-y0);x1=min(1080,x0+w);y1=min(1920,y0+h);o=o[b0:y1-y0,a0:x1-x0];r=f[max(0,y0):y1,max(0,x0):x1];a=o[...,3:]/255.;r[:]=(r*(1-a)+o[...,2::-1]*a).astype('uint8')
pula=lambda u:1+2.4*0+ (3.4*(min(1,max(0,u))-1)**3+2.4*(min(1,max(0,u))-1)**2)
AM=(255,217,31);BR=(255,255,255)
G=rot([('ELE LIGOU O',104,BR),('JOGO PROIBIDO!',132,AM)]);E1=rot([('SERÁ QUE',120,BR),('ELE ESCAPA?',150,AM)]);E2=rot([('VÍDEO COMPLETO',100,BR),('NO CANAL!',130,AM)])
S=48000;enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','/home/claude/shortp_v.mkv'],stdin=subprocess.PIPE)
n=0;ult=None
import glob
for k in sorted(glob.glob('/home/claude/shp/p??.mkv')):
    c=cv2.VideoCapture(k)
    while True:
        ok,f=c.read()
        if not ok: break
        if n<130:
            s=min(1,.9+n*.02) if n<118 else 1-(n-117)/13; cola(f,G,540,330,s)
        enc.stdin.write(f.tobytes());ult=f;n+=1
print('quadros',n);N=84
for i in range(N):
    z=1+.12*i/N;M=cv2.getRotationMatrix2D((540,900),0,z);f=cv2.warpAffine(ult,M,(1080,1920));f=cv2.convertScaleAbs(cv2.GaussianBlur(f,(0,0),min(26,1+i*3)),alpha=max(.5,1-i*.06))
    cola(f,E1,540,560,pula(i/7)); cola(f,E2,540,1130,pula((i-18)/7)*(1+.03*math.sin(i*.45)))
    if i>22:   # seta apontando para o link do vídeo relacionado
        y=int(1370+22*math.sin(i*.45));p=np.array([[-60,0],[60,0],[60,90],[120,90],[0,220],[-120,90],[-60,90]])+[540,y];cv2.fillPoly(f,[p],(31,217,255),cv2.LINE_AA);cv2.polylines(f,[p],True,(26,8,20),14,cv2.LINE_AA)
    enc.stdin.write(f.tobytes());n+=1
enc.stdin.close();enc.wait()
# som
def ler(p):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(S),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
v=ler('/home/claude/narr.wav');SEG=[(0,142),(222,83),(2201,214),(2418,236),(2658,729),(3601,94)]
import json;P=[x[0] for x in json.load(open('/home/claude/b3d/trancaforte/planos.json'))];out=np.zeros(int(n/30*S),'f4');cortes=[];q=0
for a,m in SEG:
    s=v[int(a/30*S):int((a+m)/30*S)].copy();h=240;s[:h]*=np.linspace(0,1,h);s[-h:]*=np.linspace(1,0,h);i=int(q/30*S);out[i:i+len(s)]+=s
    if q: cortes.append((q/30,-31))
    for p in P:
        if a/30+.1<p<(a+m)/30: cortes.append((q/30+p-a/30,-38))
    q+=m
cortes+= [(q/30,-29),(q/30+18/30,-33)]
w=[ler(f'/home/claude/b3d/assets/sons/whoosh{i}.mp3') for i in (1,2)];w=[x/np.sqrt((x**2).mean()) for x in w]
for j,(t,db) in enumerate(cortes):
    x=w[j%2]*10**(db/20);pk=int(np.argmax(np.convolve(np.abs(x),np.ones(960)/960,'same')));a=max(0,int(t*S)-pk);x=x[:len(out)-a];out[a:a+len(x)]+=x
f=wave.open('/home/claude/shortp_a.wav','wb');f.setnchannels(1);f.setsampwidth(2);f.setframerate(S);f.writeframes((np.clip(out,-1,1)*32767).astype('<i2').tobytes());f.close();print(n,n/30)
