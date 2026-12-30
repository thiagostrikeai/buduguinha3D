# transicao.py <entrada> <saida> : luz dourada que funde uma cena na outra nos cortes entre as cenas do pai e as animadas (serve em qualquer resolução)
import sys,json,os,subprocess,numpy as np
from PIL import Image,ImageFilter
A=os.path.dirname(os.path.abspath(__file__));ent,sai=sys.argv[1:3];X=sys.argv[3:] or ['-crf','14','-preset','medium']
W,H=map(int,subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=width,height','-of','csv=p=0',ent],capture_output=True,text=True).stdout.strip().split(',')[:2])
c=[0]+[x for x in json.load(open(A+'/cortes.json')) if x>.05];N=15
TR={int(np.ceil(c[n-1]*30-1e-6)):(cor,f) for n,cor,f in [(28,(255,196,96),.85),(38,(255,170,120),.55),(40,(255,205,90),.95),(43,(255,196,96),.95)]}
r=subprocess.Popen(['ffmpeg','-v','error','-i',ent,'-fps_mode','passthrough','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE);w=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264',*X,'-pix_fmt','yuv420p',sai],stdin=subprocess.PIPE,stderr=subprocess.DEVNULL)
yy,xx=np.mgrid[0:H,0:W];bok=np.random.default_rng(5)
def luz(s,cor,f):   # vazamento de luz que atravessa a tela + bolinhas de brilho
    k=np.sin(np.pi*s);cx=(-.25+1.5*s)*W;d=np.exp(-(((xx-cx+(yy-H/2)*.25)/(W*.42))**2));o=d*k*f+.22*k*f
    for i in range(16):
        bx,by,br=((i*.618)%1+(s-.5)*.35)*W,((i*.377+.1)%1-(s-.5)*.12)*H,W*(.018+.05*((i*.27)%1));o+=.20*k*f/(1+np.exp((np.hypot(xx-bx,yy-by)-br)/(W*.004)))
    return np.clip(o,0,1)[...,None]*np.array(cor,np.float32)/255
def bl(a,k):
    z=1+.07*k;im=Image.fromarray(a).filter(ImageFilter.GaussianBlur(float(k*W*.016)));x,y=W*(1-1/z)/2,H*(1-1/z)/2;return np.asarray(im.resize((W,H),Image.BILINEAR,(x,y,W-x,H-y)),np.float32)/255
buf={};n=0;prox=0
def solta(ate):
    global prox
    while prox<ate and prox in buf:
        for t,(cor,f) in TR.items():
            if t-N<=prox<t+N:
                s=(prox-t+N+.5)/(2*N);s=s*s*(3-2*s);k=np.sin(np.pi*s);a=buf[min(prox,t-1)];b=buf[max(prox,t)];m=bl(a,k)*(1-s)+bl(b,k)*s;L=luz(s,cor,f);q=(np.clip(1-(1-m)*(1-L),0,1)*255).astype(np.uint8);break
        else: q=buf[prox]
        w.stdin.write(q.tobytes());prox+=1
        for z in [z for z in buf if z<prox-N-2 and z+1 not in TR]: del buf[z]
while True:
    d=r.stdout.read(W*H*3)
    if len(d)<W*H*3: break
    buf[n]=np.frombuffer(d,np.uint8).reshape(H,W,3);n+=1;solta(n-N-1)
solta(n);w.stdin.close();w.wait();print('quadros',n,prox,'cortes',sorted(TR))
