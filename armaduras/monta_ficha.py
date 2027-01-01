# junta os quadros da ficha numa folha com nomes: python monta_ficha.py <quadros> <fonte.ttf> <saida.jpg>
import sys
from PIL import Image, ImageDraw, ImageFont
q,fo,out=sys.argv[1:4]
I=[(0,'JOANA','Fogo'),(1,'LARA','Água'),(2,'RYAN','Raio'),(3,'ARTHUR','Terra'),(4,'BUDUGUINHA','Metade enferrujada'),(8,'O PISCA-PISCA','4 luzinhas'),(5,'BUDUGUINHA','Galáxia (depois do toc)'),(6,'VÔ','A outra metade'),(7,'VÓ','"É defeito"')]
W,H,g=520,900,18
F=ImageFont.truetype(fo,50);f=ImageFont.truetype(fo,28)
S=Image.new('RGB',(5*W+6*g,2*H+3*g),'#17172b');D=ImageDraw.Draw(S)
for k,(n,a,b) in enumerate(I):
    im=Image.open(f'{q}/quadro_{n}.50.jpg').convert('RGB');w,h=im.size
    im=im.crop((0,int(h*.13),w,int(h*.99)));im=im.resize((W,round(im.height*W/im.width)));im=im.crop((0,0,W,H-116))
    r,c=(0,k) if k<5 else (1,k-5);off=0 if r==0 else (W+g)//2
    x=g+off+c*(W+g);y=g+r*(H+g)
    D.rectangle((x,y,x+W,y+H),fill='#262647');S.paste(im,(x,y))
    D.text((x+W/2,y+H-78),a,font=F,fill='#ffd21f',anchor='mm');D.text((x+W/2,y+H-32),b,font=f,fill='white',anchor='mm')
S.save(out,quality=92);print(S.size)
