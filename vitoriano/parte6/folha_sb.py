from PIL import Image, ImageDraw, ImageFont
import textwrap,glob
F='/usr/share/fonts/truetype/'
import subprocess
fp=lambda b:subprocess.check_output(['fc-match','-f','%{file}','DejaVu Sans:bold' if b else 'DejaVu Sans']).decode()
B=fp(1);R=fp(0)
f=lambda z,b=0:ImageFont.truetype(B if b else R,z)
W,H=432,768; Q=[]
for s,n in (('s0',11),('s1',11),('s2',10)):
    im=Image.open(f'/tmp/ep6/{s}.jpg')
    for i in range(n): x=(i%6)*(W+(im.width-6*W)//5); y=(i//6)*(im.height-H); Q.append(im.crop((x,y,x+W,y+H)))
C=[
('1. A ESCOLHA','0:00 a 0:13',[0,1],'Osvaldo: "Vocês escolheram salvar ela! Segura a cartola, que eu vou voltar no tempo!"','Um take só: da fita queimada na mão, arco até o rosto, o portão vira areia e o relógio nasce na palma.'),
('2. O TEMPO AO CONTRÁRIO','0:13 a 0:20',[2,3],'Osvaldo (caído): "Galera, acho que agora é o fim."','Voo para trás pelo túnel de engrenagens, com as cenas dos eps. 5 e 4 ao contrário. Freia no Osvaldo caído.'),
('3. O OUTRO LADO','0:20 a 0:40',[4,5,6,7],'Mascarada: "Pra ele, era o fim. Pra mim, era só o caminho." "Eu preciso correr." "Um esqueleto? Contra um dragão?" "Eu tenho que ajudar ele!"','Um take só: sai do Osvaldo, passa por baixo do dragão, entra na mata, acha as botas dela, sobe até a máscara. Ela salta por cima da câmera.'),
('4. ISSO NÃO É GOLPE','0:40 a 0:59',[8,9,10],'Mascarada: "Ele está... escorregando? De joelhos? Isso não é golpe!" "Tá. Isso é golpe."','A luta do ep. 4 vista por trás dela. A câmera viaja junto com a adaga e para no golpe duplo.'),
('5. A FITA QUE FICOU','0:59 a 1:18',[11,12],'Osvaldo (longe): "Moça, valeu!" Mascarada: "Sem três pessoas, ninguém volta de lá. Eu, a Lara... e falta um." "Cadê a fita da Lia?"','A fita cai em câmera lenta. Ela para, olha o pulso vazio e olhos de fogo acendem nos arbustos.'),
('6. A EMBOSCADA','1:18 a 1:31',[13,14,15],'Mascarada: "Emboscada!" "Um!" "Dois!" "A minha adaga!" "Sem ela, eu não faço nem cócegas."','Câmera do alto gira enquanto o círculo fecha. Dois golpes fortes (-480, -510). A adaga crava na árvore.'),
('7. DESCULPA, LIA','1:31 a 1:44',[16,18,17],'Mascarada: "Eu só precisava de mais um dia." "Desculpa, Lia. Eu falhei."','Tanques vistos do chão, chão tremendo. Lembrança da irmã amarrando a fita. A máscara racha e mostra um olho.'),
('8. O GOLPE QUE NÃO CHEGA','1:44 a 2:01',[19,20,21,22],'Osvaldo: "Dragão do Relógio... levante-se!" Sistema: "Custo: cinco mil. Vida: um." Osvaldo: "Da outra vez eu não vim. Dessa vez, eu cheguei."','O martelo desce e a tela apaga. O relógio acende atrás dela, dois olhos verdes abrem. O dragão trava o martelo. A câmera desce do dragão até o Osvaldo.'),
('9. A CABEÇADA','2:01 a 2:10',[23,24],'Sistema: "Duque Carmesim despertado." Osvaldo: "Sobrou um. É o bastante."','O dragão varre os três tanques passando rente à câmera. Carmesim de frente, com o dragão atrás dele.'),
('10. A ADAGA VOLTA','2:10 a 2:19',[25,26],'Osvaldo: "Moça! Isso aqui é seu!" Mascarada: "Agora sim."','A câmera segue a adaga até a mão dela. Dois teletransportes, dois golpes, com pausa no impacto.'),
('11. TACA FOGO NO PARQUINHO','2:19 a 2:30',[27,28],'Osvaldo: "Dracarys!" (silêncio, um grilo) "Ih, não. Esse é de outro dragão. Draquinho... taca fogo no parquinho!"','Câmera parada no silêncio. Depois os dois andam de costas para a explosão, em silhueta.'),
('12. ESTAMOS QUITES','2:30 a 2:58',[29,30,31],'Osvaldo: "Estamos quites. E isso aqui é seu." Mascarada: "E agora? A: eu busco a Lara primeiro? Ou B: tento a sorte com esse esqueleto?" Osvaldo: "Esqueleto, não! Osvaldo!"','Aproxima na fita. O pensamento dela aparece em volta: a Lara de um lado, a masmorra nível S do outro. Os dois olham para a gente.')]
G=24; PW=4*W+5*G
def cartao(c):
    n,t,q,fa,ca=c; d0=ImageDraw.Draw(Image.new('RGB',(9,9)))
    def quebra(x,ft,w):
        o=[];l=''
        for p in x.split():
            if d0.textlength(l+' '+p,ft)>w and l: o.append(l); l=p
            else: l=(l+' '+p).strip()
        return o+[l]
    L=len(q)*W+(len(q)-1)*G; lado=len(q)<=2; tw=PW-3*G-L-G if lado else PW-2*G
    fa2,ca2=quebra(fa,f(31),tw),quebra(ca,f(31),tw); ht=(len(fa2)+len(ca2))*42+2*48+40
    alt=78+H+(0 if lado else ht)+G; im=Image.new('RGB',(PW,alt),'#17121f'); d=ImageDraw.Draw(im); d.rectangle((0,0,PW,60),fill='#2b2038'); d.text((G,10),n,font=f(34,1),fill='#ffd888'); d.text((PW-G,12),t,font=f(30),fill='#cfc4e0',anchor='ra')
    for i,k in enumerate(q): im.paste(Q[k],(G+i*(W+G),78))
    x,y=(G+L+G+8,100) if lado else (G,78+H+18)
    for tit,tx,co in (('FALA',fa2,'#ffffff'),('CÂMERA E AÇÃO',ca2,'#d8d0e8')):
        d.text((x,y),tit,font=f(26,1),fill='#ff8aa0'); y+=40
        for l in tx: d.text((x,y),l,font=f(31),fill=co); y+=42
        y+=22
    return im
for p in range(3):
    I=[cartao(c) for c in C[p*4:p*4+4]]; A=sum(i.height+G for i in I)+G; im=Image.new('RGB',(PW,A),'#0c0912'); y=G
    for i in I: im.paste(i,(0,y)); y+=i.height+G
    im.save(f'/home/claude/saida/Storyboard_Ep6_parte{p+1}.jpg',quality=88); print(im.size)
