import cv2,numpy as np,json
c=cv2.VideoCapture('/home/claude/out/poder_completo_rascunho.mp4'); d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST); p=None; R=[]
while 1:
    ok,f=c.read()
    if not ok: break
    g=cv2.cvtColor(cv2.resize(f,(270,480),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY)
    if p is not None:
        m=np.linalg.norm(d.calc(p,g,None),axis=2)*4; R.append([float(np.percentile(m,x)) for x in (50,85,95)])
    p=g
R.insert(0,R[0]); json.dump(R,open('/home/claude/fluxo.json','w')); a=np.array(R); print(len(a))
for j in (0,1,2): print([round(float(x),1) for x in np.percentile(a[:,j],[10,25,50,75,85,90,95,99])])
