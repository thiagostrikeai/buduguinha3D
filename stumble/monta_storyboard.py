# storyboard da abertura: monta_storyboard.py <pasta dos quadros> <saida.jpg> <pasta das fontes>
import sys
from PIL import Image, ImageDraw, ImageFont
Q, S, F = sys.argv[1:4]
P = [(0, '0:00', 'O MINI MUNDO', '"Nesse mundo..."', 'Satélite. O planeta inteiro gira entre as nuvens.'),
 (1.4, '0:01', 'FAZENDA DE CUBOS', '"...cada cidade é um jogo."', 'A câmera chega perto e passa por cima da casa e do trigo.'),
 (2.45, '0:02', 'CERCADOS DOS OVOS', '"E o Buduguinha vai entrar..."', 'Ainda do alto. Ele corre pela estrada que liga os mapas.'),
 (3.45, '0:03', 'PISTA DE GELO', '"...em todas pra descobrir..."', 'O mundo gira: montanhas, bolas de neve e canhão.'),
 (4.55, '0:04', 'PISTA AZUL', '"...qual é a melhor."', 'Último mapa. A cidade neon já aparece no horizonte.'),
 (5.5, '0:05', 'O ZOOM', '"A cidade de hoje é Stumble Guys!"', 'O drone mergulha do alto até as costas dele.'),
 (7.4, '0:07', 'O PORTÃO', '"Ele passou pelo portão..."', 'Ele entra feliz. A câmera dá meia-volta até o rosto.'),
 (9.72, '0:09', 'O CHÃO SUMIU', '"...e o chão sumiu."', 'Os ladrilhos caem e o buraco preto engole a tela.'),
 (10.3, '0:10', 'QUEDA NO BLOCK DASH', '"Quando abriu o olho..."', 'Dentro do buraco está a cidade. Ele cai na plataforma.')]
lg = lambda t: ImageFont.truetype(F + '/lg.ttf', t); mo = lambda t: ImageFont.truetype(F + '/mo.ttf', t)
w, h, m, tx, topo = 600, 1067, 30, 236, 170
im = Image.new('RGB', (3 * w + 4 * m, topo + 3 * (h + tx) + m), '#14121f'); d = ImageDraw.Draw(im)
d.rectangle((0, 0, im.width, topo - 30), fill='#2f8fff'); d.text((im.width / 2, 72), 'STORYBOARD DA ABERTURA', font=lg(88), fill='#fff', anchor='mm', stroke_width=6, stroke_fill='#14121f')
def quebra(t, f, lim):
    L, a = [], ''
    for p in t.split():
        if d.textlength((a + ' ' + p).strip(), font=f) > lim: L.append(a); a = p
        else: a = (a + ' ' + p).strip()
    return L + [a]
for i, (t, hr, nome, fala, cam) in enumerate(P):
    x, y = m + i % 3 * (w + m), topo + i // 3 * (h + tx); im.paste(Image.open(f'{Q}/quadro_{t:.2f}.jpg').convert('RGB').resize((w, h), Image.LANCZOS), (x, y))
    d.rounded_rectangle((x + 14, y + 14, x + 174, y + 84), 20, fill='#14121f'); d.text((x + 94, y + 50), f'{i + 1} · {hr}', font=mo(32), fill='#ffd91f', anchor='mm')
    f = lg(44); 
    while d.textlength(nome, font=f) > w: f = lg(f.size - 2)
    d.text((x, y + h + 36), nome, font=f, fill='#ffffff', anchor='lm'); d.text((x, y + h + 82), fala, font=mo(26), fill='#ffd91f', anchor='lm')
    for k, l in enumerate(quebra(cam, mo(25), w)): d.text((x, y + h + 122 + k * 34), l, font=mo(25), fill='#c9d3ee', anchor='lm')
im.save(S, quality=92)
