"""storyboard.py: storyboard a partir da cena.js (um quadro por plano, com a fala e a câmera).
Uso:  python scripts/storyboard.py <pasta> --estima   sem áudio: cria tempos.json estimado pelo roteiro.txt (185 palavras por minuto) e a storyboard em imagem
      python scripts/storyboard.py <pasta>            storyboard em imagem, com os tempos que já existem
      python scripts/storyboard.py <pasta> --audio    quadros parados no tempo da narração (storyboard.mp4), mais a imagem
Câmera (opcional): planos.json = {"0": "Dolly para fora", "1.26": ["Órbita", "o que acontece", "Música sobe"]}; chave = segundo em que o plano começa.
Opções: --escala 0.4   --colunas 4   --ate 30 (só o começo)
Cada plano é desenhado a 60% da duração dele. Na cena.js, use q(fala, "palavra"): quando o áudio chegar, os cortes se ajustam sozinhos."""
import json, re, shutil, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
AQUI = Path(__file__).resolve().parent; P = Path(sys.argv[1]).resolve(); A = sys.argv[2:]
opt = lambda n, d: A[A.index('--' + n) + 1] if '--' + n in A else d
esc, COL, ate = opt('escala', '0.4'), int(opt('colunas', 4)), float(opt('ate', 1e9))
pj = P / 'projeto.json'; cfg = json.loads(pj.read_text(encoding='utf-8'))
if '--estima' in A:
    if (P / 'narracao.wav').exists(): sys.exit('já existe narracao.wav: rode sem --estima')
    res, t = [], 0.0
    for i, l in enumerate(x.strip() for x in (P / 'roteiro.txt').read_text(encoding='utf-8-sig').splitlines() if x.strip()):
        w, ini = [], t
        for p in l.split(): w.append([p, round(t, 2)]); t += 0.05 * len(re.sub(r'\W', '', p)) + 0.05 + (0.28 if re.search(r'[.?!]"?$', p) else 0.12 if p[-1] in ',:;' else 0)
        res.append({'n': i + 1, 't': round(ini, 3), 'fim': round(t, 3), 'txt': l, 'w': w})
    n = sum(len(r['w']) for r in res); k = n / 185 * 60 / t
    for r in res: r['t'] = round(r['t'] * k, 3); r['fim'] = round(r['fim'] * k, 3); r['w'] = [[p, round(x * k, 2)] for p, x in r['w']]
    (P / 'tempos.json').write_text(json.dumps(res, ensure_ascii=False), encoding='utf-8'); print(f'tempo estimado: {t * k:.1f} s, {n} palavras')
def grava(tt, d):
    r = subprocess.run(['node', str(AQUI / 'grava.mjs'), str(P), '--folha', tt, '--escala', esc, '--quadros', d, '--saida', str(Path(d) / 'folha.jpg')], capture_output=True, text=True)
    if r.returncode: sys.exit(r.stdout[-800:] + r.stderr[-800:])
with tempfile.TemporaryDirectory() as d:
    grava('0.01', d); cortes = [c for c in json.loads((P / 'cortes.json').read_text()) if c < min(ate, cfg['fim'])]
    fins = cortes[1:] + [min(ate, cfg['fim'])]; meio = [f'{a + (b - a) * 0.6:.2f}' for a, b in zip(cortes, fins)]; grava(','.join(meio), d)
    ims = [Image.open(Path(d) / f'quadro_{m}.jpg').convert('RGB') for m in meio]
    vid = []   # vídeo: plano com mais de 2,2 s ganha um quadro a cada ~1,1 s
    for a, b, im in zip(cortes, fins, ims):
        n = max(1, round((b - a) / 1.1)) if b - a > 2.2 else 1; vid += [[a + (b - a) * j / n, (b - a) / n, im if n == 1 else f'{a + (b - a) * (j + 0.55) / n:.2f}'] for j in range(n)]
    ex = [v[2] for v in vid if isinstance(v[2], str)]
    if '--audio' in A and ex:
        grava(','.join(ex), d)
    vid = [[t, q, Image.open(Path(d) / f'quadro_{x}.jpg').convert('RGB') if isinstance(x, str) and '--audio' in A else x] for t, q, x in vid]
W = [w for r in json.loads((P / 'tempos.json').read_text(encoding='utf-8')) for w in r['w']] if (P / 'tempos.json').exists() else []
cam = {round(float(k), 1): v for k, v in json.loads((P / 'planos.json').read_text(encoding='utf-8')).items()} if (P / 'planos.json').exists() else {}
def fonte(t, neg=False):
    for f in (['DejaVuSans-Bold.ttf', 'arialbd.ttf'] if neg else ['DejaVuSans.ttf', 'arial.ttf']) + ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']:
        try: return ImageFont.truetype(f, t)
        except OSError: pass
    return ImageFont.load_default(t)
def quebra(d, s, f, larg):
    L, a = [], ''
    for p in s.split():
        if d.textlength((a + ' ' + p).strip(), font=f) > larg and a: L.append(a); a = p
        else: a = (a + ' ' + p).strip()
    return L + [a]
CW = 420; ch = round(ims[0].height * CW / ims[0].width); TX = 200; M = 24; f1, f2, f3 = fonte(22, True), fonte(21), fonte(20, True)
POR = COL * (3 if ch > CW else 5); pags = []
for q in range(0, len(ims) if len(ims) % POR != 1 or len(ims) < POR else len(ims) - 1, POR):
    lote = range(q, len(ims) if len(ims) - q == POR + 1 else min(len(ims), q + POR));   # quadro que sobraria sozinho vai na página anterior
    lin = (len(lote) + COL - 1) // COL; pg = Image.new('RGB', (M + COL * (CW + M), M + lin * (ch + TX + M)), '#12151f'); dr = ImageDraw.Draw(pg)
    for j, i in enumerate(lote):
        x, y = M + j % COL * (CW + M), M + j // COL * (ch + TX + M); pg.paste(ims[i].resize((CW, ch), Image.LANCZOS), (x, y)); a, b = cortes[i], fins[i]
        dr.text((x, y + ch + 8), f'{i + 1}   {a:.1f} a {b:.1f} s', font=f1, fill='#ffd23a'); c = cam.get(round(a, 1), ''); c, acao, mus = (list(c) + ['', ''])[:3] if isinstance(c, list) else (c, '', ''); dr.text((x + CW, y + ch + 8), mus, font=f3, fill='#ff8fd0' if mus.startswith('Música') else '#8d94a8', anchor='ra'); dr.text((x, y + ch + 38), c, font=f3, fill='#6fd0ff')
        fala = ' '.join(w for w, t in W if a - 0.06 <= t < b - 0.06).replace('Riān', 'Ryan')
        L = [(l, '#ffffff') for l in quebra(dr, fala, f2, CW)[:3] if l] + [(l, '#a9b0c4') for l in quebra(dr, acao, f2, CW) if l]
        for n, (l, cor) in enumerate(L[:4]): dr.text((x, y + ch + 68 + n * 28), l, font=f2, fill=cor)
    s = P / (f'storyboard_{len(pags) + 1}.jpg' if len(ims) > POR else 'storyboard.jpg'); pg.save(s, quality=90); pags.append(s)
if len(pags) > 1:
    L = [Image.open(p) for p in pags]; L[0].save(P / 'storyboard.pdf', save_all=True, append_images=L[1:], quality=88)
print(f'{len(ims)} planos ->', ', '.join(p.name for p in pags))
if '--audio' in A:
    ff = shutil.which('ffmpeg')
    if not ff: import imageio_ffmpeg; ff = imageio_ffmpeg.get_ffmpeg_exe()
    with tempfile.TemporaryDirectory() as d:
        L = []
        for i, (_, q, im) in enumerate(vid):
            im.crop((0, 0, im.width // 2 * 2, im.height // 2 * 2)).save(Path(d) / f'{i:04}.jpg', quality=93); L += [f"file '{i:04}.jpg'", f'duration {q:.4f}']
        L += [f"file '{len(vid) - 1:04}.jpg'", 'duration 5', f"file '{len(vid) - 1:04}.jpg'"]; (Path(d) / 'l.txt').write_text('\n'.join(L)); s = P / 'storyboard.mp4'
        subprocess.run([ff, '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(Path(d) / 'l.txt'), '-i', str(P / 'narracao.wav'), '-vf', 'fps=30,tpad=stop_mode=clone:stop_duration=6', '-t', f'{fins[-1]:.3f}', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', str(s)], check=True)
    print('storyboard com áudio:', s)
