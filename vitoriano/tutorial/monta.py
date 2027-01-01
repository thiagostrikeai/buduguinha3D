import json,re
from PIL import Image,ImageDraw,ImageFont
P=json.load(open('tutorial/q/planos.json')); T='/usr/share/fonts/truetype/dejavu/DejaVuSans'
ft=lambda n,b=0:ImageFont.truetype(T+('-Bold' if b else '')+'.ttf',n)
import os
t=0
for p in P:
    n=len(re.findall(r'\w+',p['fala'].replace('207.316','a b c d e f'))); d=p.get('d') or max(1.1,n/185*60+.35); p['t0']=t; t+=d; p['t1']=t
print(len(P),'planos',round(t,1),'s, média',round(t/len(P),2))
COL,LIN,CW,M=3,3,460,28; CH=round(CW*1280/720); TX=222
def q(d,s,f,w):
    L,a=[],''
    for x in s.split():
        if d.textlength((a+' '+x).strip(),font=f)>w and a: L.append(a); a=x
        else: a=(a+' '+x).strip()
    return L+[a] if a else L
N=COL*LIN; pg=0
for k in range(0,len(P),N):
    im=Image.new('RGB',(M+COL*(CW+M),96+LIN*(CH+TX+M)),'#14101e'); d=ImageDraw.Draw(im); pg+=1
    d.text((M,26),'O CHEFE DO TUTORIAL',font=ft(34,1),fill='#e8b64c'); d.text((im.width-M,34),f'storyboard {pg} de {-(-len(P)//N)}',font=ft(24),fill='#a9a0c0',anchor='ra')
    for j,p in enumerate(P[k:k+N]):
        x=M+j%COL*(CW+M); y=96+j//COL*(CH+TX+M); f=Image.open(f'tutorial/q/{k+j:02d}.jpg'); im.paste(f.resize((CW,CH),Image.LANCZOS),(x,y))
        d.rectangle((x,y,x+58,y+44),fill='#e8b64c'); d.text((x+29,y+22),str(k+j+1),font=ft(26,1),fill='#14101e',anchor='mm')
        yy=y+CH+10; d.text((x,yy),f"{p['t0']:.1f} a {p['t1']:.1f} s",font=ft(20,1),fill='#e8b64c'); 
        if p.get('som'): d.text((x+CW,yy),p['som'],font=ft(18),fill='#ff9ac8',anchor='ra')
        yy+=30; fa=(p['quem']+': ' if p.get('quem') else '')+(p['fala'] or '(sem fala)')
        for l in q(d,fa,ft(23,1),CW)[:4]: d.text((x,yy),l,font=ft(23,1),fill='#ffffff' if p['fala'] else '#8a84a0'); yy+=30
        yy+=2
        for l in q(d,'Câmera: '+p['cam'],ft(19),CW)[:2]: d.text((x,yy),l,font=ft(19),fill='#7ad8ff'); yy+=25
        for l in q(d,p['acao'],ft(19),CW)[:3]: d.text((x,yy),l,font=ft(19),fill='#c4bdd4'); yy+=25
        assert yy<=y+CH+TX+M-2,(k+j,yy-(y+CH))
    im.save(f'tutorial/Storyboard_Chefe_do_Tutorial_{pg}.jpg',quality=90)
open('tutorial/roteiro.txt','w').write('\n'.join((p['quem']+': ' if p.get('quem') else '')+p['fala'] for p in P if p['fala'])+'\n')
