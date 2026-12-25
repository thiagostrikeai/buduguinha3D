# junta os quadros numa folha 3x3 por estilo e numa comparação lado a lado. uso: monta_folha.py <pasta dos quadros> <pasta de saída>
import sys
from PIL import Image, ImageDraw, ImageFont
Q, S = sys.argv[1:3]
N = ['Buduguinha e Ryan', 'A plataforma no meio do nada', 'Onda 1: por baixo da parede', 'Onda 3: lá se vai o Ryan', 'Onda 20: cabeçada!', 'Onda 80: o chão encolhe', 'Onda 99: por um dedo só', 'Onda 100: na ponta do nariz', 'Minecraft ou Roblox?']
E = {'r6': ('ESTILO 1: R6 HD', '#2f8fff'), 'tf': ('ESTILO 2: TRANCAFORTE', '#c05cff')}
lg = lambda t: ImageFont.truetype(Q + '/lg.ttf', t); mo = lambda t: ImageFont.truetype(Q + '/mo.ttf', t)
def q(e, i, w): return Image.open(f'{Q}/{e}/quadro_{i}.00.jpg').convert('RGB').resize((w, w * 16 // 9), Image.LANCZOS)
def rotulo(d, x, y, w, t, tam):
    f = mo(tam)
    while d.textlength(t, font=f) > w - 8: tam -= 1; f = mo(tam)
    d.text((x + w / 2, y), t, font=f, fill='#ffffff', anchor='mm')
w, h, m, r, topo = 620, 1102, 26, 62, 150
for e, (t, c) in E.items():
    im = Image.new('RGB', (3 * w + 4 * m, topo + 3 * (h + r) + m), '#14121f'); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, im.width, topo - 24), fill=c); d.text((im.width / 2, 68), t, font=lg(84), fill='#fff', anchor='mm', stroke_width=6, stroke_fill='#14121f')
    for i in range(9): x, y = m + i % 3 * (w + m), topo + i // 3 * (h + r); im.paste(q(e, i, w), (x, y)); rotulo(d, x, y + h + 30, w, N[i], 32)
    im.save(f'{S}/stumble_folha_{ {"r6": "1_R6_HD", "tf": "2_Trancaforte"}[e] }.jpg', quality=93)
w, h, r, topo = 460, 818, 56, 130; L = [0, 4, 6, 8]; im = Image.new('RGB', (4 * w + 5 * m, 2 * (topo + h) + r + m), '#14121f'); d = ImageDraw.Draw(im); y = 0
for k, (e, (t, c)) in enumerate(E.items()):
    d.rectangle((0, y, im.width, y + 104), fill=c); d.text((im.width / 2, y + 56), t, font=lg(68), fill='#fff', anchor='mm', stroke_width=5, stroke_fill='#14121f'); y += topo
    for a, i in enumerate(L): im.paste(q(e, i, w), (m + a * (w + m), y))
    y += h + m
    if k: [rotulo(d, m + a * (w + m), y + 8, w, N[i], 26) for a, i in enumerate(L)]
im.save(f'{S}/stumble_comparacao.jpg', quality=93)
