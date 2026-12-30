# título animado do começo, por cima do drone: python3 arthurzinho/titulo.py <video 0-5s> <saida> <fonte.ttf>
import sys, os, subprocess, math, tempfile
from PIL import Image, ImageDraw, ImageFont, ImageFilter
ent, sai, FT = sys.argv[1:4]; W, H, FPS = 1080, 1920, 30; LARG = int(sys.argv[4]) if len(sys.argv) > 4 else 1080
def texto(t, tam, cor, borda='#1b0f3a', b=.17, cor2=None):
    f = ImageFont.truetype(FT, tam); bb = f.getbbox(t, stroke_width=int(tam * b)); m = 40; w, h = bb[2] - bb[0] + 2 * m, bb[3] - bb[1] + 2 * m; o = (m - bb[0], m - bb[1]); im = Image.new('RGBA', (w, h + 14)); d = ImageDraw.Draw(im); sw = int(tam * b)
    d.text((o[0], o[1] + int(tam * .07) + 4), t, font=f, fill=borda, stroke_width=sw, stroke_fill=borda); d.text(o, t, font=f, fill=borda, stroke_width=sw, stroke_fill=borda)
    ms = Image.new('L', im.size); ImageDraw.Draw(ms).text(o, t, font=f, fill=255); g = Image.new('RGBA', im.size, cor)
    if cor2:
        a, z = Image.new('RGBA', (1, 1), cor).getpixel((0, 0)), Image.new('RGBA', (1, 1), cor2).getpixel((0, 0)); dg = ImageDraw.Draw(g)
        for y in range(im.height): k = min(1, max(0, (y - m) / max(1, h - 2 * m))); dg.line((0, y, im.width, y), fill=tuple(int(a[i] + (z[i] - a[i]) * k) for i in range(4)))
    im.paste(g, (0, 0), ms); return im
def placa(t, tam):
    f = ImageFont.truetype(FT, tam); bb = f.getbbox(t); w, h = bb[2] - bb[0] + 76, tam + 34; im = Image.new('RGBA', (w + 20, h + 24)); d = ImageDraw.Draw(im); d.rounded_rectangle((10, 14, w + 10, h + 14), h // 2, fill='#1b0f3a'); d.rounded_rectangle((10, 6, w + 10, h + 6), h // 2, fill='#ff3f7f', outline='#1b0f3a', width=7); d.text((10 + w / 2, 6 + h / 2 + 4), t, font=f, fill='#ffffff', anchor='mm'); return im
# (imagem, centro y, entra em, inclinação)
L = [(texto('TURMA DO BUDUGÃO', 92, '#fff27a', cor2='#ffb31a'), 235, -.12, -2), (placa('CAPÍTULO DE HOJE', 46), 345, .16, 0), (texto('A CHUTEIRA', 158, '#ffffff', cor2='#ffd34a'), 468, .32, -2), (texto('NO RIO DE JANEIRO', 82, '#7dffb8', cor2='#12c46e'), 596, .5, -2)]
FIM = 2.68
def mola(t): return 0 if t <= 0 else 1 - math.exp(-9 * t) * math.cos(17 * t)
with tempfile.TemporaryDirectory() as D:
    for n in range(int(3.4 * FPS)):
        T = n / FPS; q = Image.new('RGBA', (W, H))
        for i, (im, y, t0, r) in enumerate(L):
            s = min(1.07, mola(T - t0)); fora = max(0, (T - FIM - i * .02) / .26)
            if s < .02 or fora >= 1: continue
            w = im.width * s * (1 + .012 * math.sin(T * 5 + i)); k = im.resize((max(1, int(w)), max(1, int(im.height * w / im.width))), Image.LANCZOS).rotate(r, expand=True, resample=Image.BICUBIC); q.alpha_composite(k, (int(W / 2 - k.width / 2), 0)) if False else q.paste(k, (int(W / 2 - k.width / 2), int(y - k.height / 2 - 900 * fora ** 2.2)), k)
        (q if LARG == W else q.resize((LARG, LARG * 16 // 9), Image.LANCZOS)).save(f'{D}/{n:03d}.png')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', ent, '-framerate', str(FPS), '-i', f'{D}/%03d.png', '-filter_complex', '[0][1]overlay=0:0:eof_action=pass:format=auto,format=yuv420p', '-an', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-r', str(FPS), sai], check=True)
