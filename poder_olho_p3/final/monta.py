# monta.py ini fim saida: desfoca (onde não houve soma real), cola o texto e codifica
import sys,json,subprocess,cv2,numpy as np
from borra import *
a,b,o=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; S=json.load(open('subs.json')); D='/home/claude/final/'
# emendas entre planos: não medir movimento através do corte
cortes=set()
for p,x,y in (('poder_olho',0,24),('poder_olho_p2',24,69.4),('poder_olho_p3',69.4,179)):
    for t in json.load(open(f'/home/claude/bud/{p}/cortes.json')):
        if x-.05<=t<y: cortes.add(int(np.ceil(t*30-1e-3)))
R=lambda n:cv2.imread(f'{D}{n:05d}.jpg') if 0<=n<5361 else None
ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','medium','-crf','15','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',o],stdin=subprocess.PIPE)
im,ant=R(a),R(a-1); gi=cinza(im); ga=cinza(ant) if ant is not None else None
for n in range(a,b):
    dp=R(n+1); gd=cinza(dp) if dp is not None else None
    f=im if S[n]>1 else borra(im,None if n in cortes else ga,None if n+1 in cortes else gd)
    ff.stdin.write(texto(f,f'{D}{n:05d}.png').tobytes()); im,ga,gi=dp,gi,gd
ff.stdin.close(); sys.exit(ff.wait())
