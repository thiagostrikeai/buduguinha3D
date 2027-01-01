import cv2,numpy as np,json,os
cv2.setNumThreads(1)
H,W=1920,1080; gy,gx=np.mgrid[0:H,0:W].astype(np.float32)
dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
def cinza(im): return cv2.cvtColor(cv2.resize(im,(360,640),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY)
def fluxo(a,b):
    f=dis.calc(a,b,None); r=dis.calc(b,a,None)   # confere ida e volta
    y,x=np.mgrid[0:640,0:360].astype(np.float32); v=cv2.remap(r,x+f[...,0],y+f[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    e=np.linalg.norm(f+v,axis=2); m=np.linalg.norm(f,axis=2); return f,np.exp(-(e/(1.5+0.15*m))**2)
def borra(im,ant,dep,obt=0.5):
    """desfoca a imagem ao longo do movimento medido até os quadros vizinhos (ant/dep = cinzas pequenos ou None)"""
    g=cinza(im); num=np.zeros((640,360,2),np.float32); den=np.full((640,360),1e-3,np.float32)
    for viz,s in ((dep,1),(ant,-1)):
        if viz is None: continue
        f,c=fluxo(g,viz); num+=(s*f)*c[...,None]; den+=c
    # onde os dois lados discordam, puxa o movimento dos vizinhos confiáveis
    n2=cv2.GaussianBlur(num,(0,0),2.2); d2=cv2.GaussianBlur(den,(0,0),2.2); n3=cv2.GaussianBlur(num,(0,0),16); d3=cv2.GaussianBlur(den,(0,0),16); k=np.clip(d2/0.5,0,1)[...,None]
    v=(n2/d2[...,None])*k+(n3/d3[...,None])*(1-k); v=cv2.resize(v,(W,H),interpolation=cv2.INTER_LINEAR)*3
    L=np.percentile(np.linalg.norm(v[::8,::8],axis=2),98)*obt
    if L<1.2: return im
    n=int(np.clip(np.ceil(L/3),3,17)); ac=np.zeros((H,W,3),np.float32)
    for i in range(n):
        s=((i+.5)/n-.5)*obt; q=cv2.remap(im,gx+v[...,0]*s,gy+v[...,1]*s,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); cv2.accumulateSquare(q,ac)
    return cv2.convertScaleAbs(cv2.sqrt(ac/n))
def texto(im,png):
    t=cv2.imread(png,cv2.IMREAD_UNCHANGED); a=t[...,3]
    if not a.any(): return im
    y,x=np.where(a.any(1))[0],np.where(a.any(0))[0]; s=np.s_[y[0]:y[-1]+1,x[0]:x[-1]+1]; k=a[s].astype(np.float32)[...,None]/255; im=im.copy(); im[s]=(im[s]*(1-k)+t[s][...,:3]*k+.5).astype(np.uint8); return im
