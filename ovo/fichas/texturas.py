from PIL import Image,ImageDraw,ImageFont
F=ImageFont.truetype('/home/claude/lg.ttf',66)
m=Image.new('RGB',(2200,1330),'#21152e');d=ImageDraw.Draw(m)
for i,(n,t) in enumerate((('fosco','1. Fosco'),('acetinado','2. Acetinado'),('brilhante','3. Brilhante'))):
    k='lego' if i==2 else n
    a=Image.open(f'/home/claude/m_{k}/quadro_1.00.jpg');b=Image.open(f'/home/claude/m_{k}/quadro_0.00.jpg')
    a.save(f'textura_{i+1}_{n}.jpg',quality=95);b.save(f'textura_{i+1}_{n}_aberta.jpg',quality=95)
    x=i*740;m.paste(a.crop((0,840,1080,1920)).resize((720,720),3),(x,100));m.paste(b.crop((300,360,1380,1080)).resize((720,480),3),(x,840))
    d.text((x+360,56),t,font=F,fill='#ffd21f',anchor='mm')
m.save('texturas_comparacao.jpg',quality=94)
