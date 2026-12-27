"""som.py: sons e mixagem do careca e o mosquito (tudo sintetizado, sem samples). Uso: python som.py imagem.mp4 saida.mp4 --de 25.8 --ate 59.2"""
import sys, os, subprocess, json, numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
P = os.path.dirname(os.path.abspath(__file__)); A = sys.argv; opt = lambda n, d: float(A[A.index('--' + n) + 1]) if '--' + n in A else d
SR = 48000; FIM = json.load(open(P + '/projeto.json'))['fim']; N = int(FIM * SR); de, ate = opt('de', 0), opt('ate', FIM); rg = np.random.default_rng(7); X = np.zeros((N + SR * 6, 2)); VOZ = np.zeros(N + SR * 6)
t_ = lambda d: np.arange(int(d * SR)) / SR; ru = lambda n: rg.normal(0, 1, n); f = lambda x, a, k, o=2: sosfilt(butter(o, a, k, fs=SR, output='sos'), x)
def poe(t, x, g=1, pan=0):
    i = int(t * SR); x = np.asarray(x); x = x if x.ndim == 2 else np.stack([x * np.sqrt((1 - pan) / 2) * 1.414, x * np.sqrt((1 + pan) / 2) * 1.414], 1); X[i:i + len(x)] += g * x
def env(d, a, r): t = t_(d); return np.minimum(1, t / a) * np.clip((d - t) / r, 0, 1)
def zumbe(d, f0=560, prof=1): t = t_(d); w = np.cumsum(rg.normal(0, 1, len(t))); w = f(ru(len(t)), 3, 'low') ; w /= abs(w).max() + 1e-9; h = f0 * (1 + .045 * w + .012 * np.sin(2 * np.pi * 7 * t)); p = np.cumsum(h) / SR; x = 2 * (p % 1) - 1; x = f(x, [450, 5200], 'band') * (.75 + .25 * np.sin(2 * np.pi * 31 * t)); return x * prof
def vento(d, lo, hi, v=.5): x = f(ru(int(d * SR)), [lo, hi], 'band'); t = t_(d); return x * (1 - v + v * np.sin(2 * np.pi * .21 * t + 1) ** 2)
def ploc(f0=900, d=.16): t = t_(d); return np.sin(2 * np.pi * (f0 * t + f0 * .5 * t * t * 9)) * np.exp(-t / .035) * np.minimum(1, t / .002)
def bum(d, f0, f1, cai): t = t_(d); h = f1 + (f0 - f1) * np.exp(-t / .10); return np.tanh(3.2 * np.sin(2 * np.pi * np.cumsum(h) / SR) * np.exp(-t / cai))
# ---------- primeira metade: cidade viva ----------
d = 9.0; t = t_(d); am = np.interp(t, [0, .3, 7.4, 8.4, 9], [.5, 1, 1, .15, 0])   # ruído de rua e gente falando longe; abafa quando os dois se encaram
for ch in (-.6, .6): poe(0, f(ru(len(t)), [80, 420], 'band') * am, .030, ch); poe(0, f(ru(len(t)), [350, 1500], 'band') * (np.abs(f(ru(len(t)), 5, 'low')) * 60).clip(0, 1.6) * am, .040, ch)
for tt, l in ((1.3, -.6), (5.9, .5)): d = 2.4; t = t_(d); poe(tt, f(ru(len(t)), [120, 900], 'band') * np.sin(np.pi * t / d) ** 2, .07, l)   # carro passando
def passo(v=1): t = t_(.12); return v * (f(ru(len(t)), [500, 3600], 'band') * np.exp(-t / .014) * .5 + np.sin(2 * np.pi * 95 * t) * np.exp(-t / .03))
for i in range(12): k = .2 + i * .625; poe(k, passo(), (.30 if 3.7 < k < 5.3 else .13), .15 * (-1) ** i) if k < 7.3 else None
for k in (3.95, 4.55, 5.1): d = .22; t = t_(d); poe(k, f(ru(len(t)), 3500, 'high') * np.sin(np.pi * t / d) ** 2 * (rg.random(len(t)) > .6), .05)   # sacola
poe(7.36, bum(.28, 170, 62, .06), .55); poe(7.36, passo(1.2), .5); poe(7.44, ploc(700, .14), .16)   # esbarrão
d = 3.1; t = t_(d); poe(8.6, (np.sin(2 * np.pi * 55 * t) + .5 * np.sin(2 * np.pi * 82.6 * t)) * env(d, .8, .3), .035)
d = 1.3; poe(10.5, zumbe(d, 540) * np.linspace(0, .5, int(d * SR)) * env(d, .1, .02), .09, -.6); d = 2.1; poe(11.8, zumbe(d, 560) * env(d, .05, .1), .085, -.1)
for i, l in enumerate((-.7, 0, .7)): d = .6; poe(13.9 + i * .48, zumbe(d, 575 + 12 * i) * env(d, .12, .12), .19, l)   # passa de um ouvido para o outro
poe(15.4, zumbe(.62, 590) * env(.62, .02, .02), .13, .1); d = .55; t = t_(d); poe(15.82, f(ru(len(t)), [180, 2600], 'band') * np.sin(np.pi * (t / d) ** 1.5) ** 2, .42, .2)   # o tapa corta o ar
# 17 a 18: MUDO. Depois o primeiro estrondo, menor que o do final
B1 = 18.0; poe(B1, bum(2.8, 150, 38, .75), .62); t = t_(3.6); poe(B1, np.tanh(2.2 * f(ru(len(t)), 2200, 'low') * np.exp(-t / .32)), .34)
for ch in (-.7, .7): t = t_(4.2); poe(B1 + .02, f(ru(len(t)), [80, 600], 'band') * np.exp(-t / 1.3), .42, ch)
for i in range(46): t0 = B1 + .2 + 5 * rg.random() ** 1.5; q = t_(.12); poe(t0, f(ru(len(q)), [350 + 900 * rg.random(), 4000], 'band') * np.exp(-q / (.012 + .03 * rg.random())), .13 * (1 - (t0 - B1) / 6), rg.uniform(-.8, .8))
d = 2.9; t = t_(d); poe(20.15, f(ru(len(t)), [150, 1400], 'band') * np.sin(np.pi * (t / d) ** .8) ** 2, .13)   # voo por dentro
d = 3.1; poe(22.9, vento(d, 90, 700) * env(d, .4, .3), .03); t = t_(1.0); poe(24.6, f(ru(len(t)), [700, 2600], 'band') * (.5 + .5 * np.sign(np.sin(2 * np.pi * (17 + 9 * t) * t))) * env(1.0, .08, .1), .12, -.2); poe(25.62, ploc(520, .1), .15)   # gole
# cena 14-16: cidade furada, vento e mosquito
D = 33.3 - 25.8; poe(25.8, vento(D, 90, 700) * env(D, .3, .5), .035); d = 1.7; z = zumbe(d) * np.linspace(.35, 1, int(d * SR)) * env(d, .1, .25); poe(25.8, z, .16, -.2); poe(27.4, zumbe(3.7, 545) * env(3.7, .2, .4), .035, .35); poe(31.1, zumbe(2.2, 540) * env(2.2, .3, .5), .022, .5)
# gota escorrendo e caindo
d = 1.7; t = t_(d); poe(33.3, f(ru(len(t)), [1800, 5200], 'band') * (.5 + .5 * np.sin(2 * np.pi * 5.5 * t)) * env(d, .3, .1), .018); poe(34.95, ploc(620), .34)
d = 1.75; t = t_(d); poe(34.95, np.sin(2 * np.pi * (330 * t - 48 * t * t)) * env(d, .5, .3), .05); poe(34.95, bum(d, 60, 44, 1.2) * env(d, .4, .5), .10)
for b in (35.3, 36.05, 36.8, 37.55): poe(b, bum(.35, 80, 42, .09), .30); poe(b + .17, bum(.3, 70, 40, .07), .18)   # coração
d = 1.5; poe(36.75, zumbe(d, 585) * env(d, .25, .12), .055, .4); t = t_(.35); poe(36.62, f(ru(len(t)), [300, 2500], 'band') * np.sin(np.pi * t / .35) ** 2, .10)
# peteleco: estalo seco, gota subindo, e o ar é sugado
c = 38.3 + 1.2 * .43; t = t_(.05); poe(c, f(ru(len(t)), 1500, 'high') * np.exp(-t / .006), .55); poe(c, bum(.18, 420, 150, .03), .5); poe(c + .02, ploc(480, .2), .3); poe(38.3, zumbe(c - 38.3, 590) * env(c - 38.3, .03, .02), .05, .2)
d = 39.5 - c - .06; t = t_(d); s = f(ru(len(t)), [250, 6000], 'band') * (t / d) ** 3; poe(c + .06, s, .30)
# o estrondo
B = 39.5; poe(B, bum(4.5, 190, 31, 1.5), .95); poe(B + .03, bum(3.5, 95, 40, 1.1), .4); t = t_(5.4); n = f(ru(len(t)), 2600, 'low'); poe(B, np.tanh(2.6 * n * np.exp(-t / .55)), .55)
for ch in (-.7, .7): t = t_(5.4); poe(B + .02, f(ru(len(t)), [70, 520], 'band') * np.exp(-t / 1.9) * (.7 + .3 * np.sin(2 * np.pi * 3.1 * t + ch)), .95, ch); t = t_(3.2); r = f(ru(len(t)), [900, 7000], 'band') * np.sin(np.pi * np.clip(t / 3.2, 0, 1) ** .6) ** 2 * np.exp(-t / 1.6); poe(B + .12, r, .30, ch)   # o céu rasgando
for i in range(70): t0 = B + .25 + 4.6 * rg.random() ** 1.6; q = t_(.12); poe(t0, f(ru(len(q)), [300 + 900 * rg.random(), 3800], 'band') * np.exp(-q / (.012 + .03 * rg.random())), .16 * (1 - (t0 - B) / 6.5), rg.uniform(-.8, .8))
X[int(44.9 * SR):int(44.9 * SR) + SR * 9] *= 0   # corte seco: no espaço o som some
# espaço: grave distante, abafado
d = 3.0; t = t_(d); poe(44.9, (np.sin(2 * np.pi * 41 * t) + .6 * np.sin(2 * np.pi * 61.7 * t + .5 * np.sin(2 * np.pi * .4 * t))) * env(d, .02, .25), .20); poe(44.9, bum(2.4, 70, 27, 1.0), .5); poe(44.9, f(ru(len(t)), 190, 'low') * env(d, .02, .4), .35); a = sum(np.sin(2 * np.pi * q * t + i) for i, q in enumerate((523, 784, 1175))) * env(d, 1.2, .5); poe(44.9, a, .012)
# 47,9 a 52,9: silêncio total (só um fio de ar)
d = 4.9; poe(47.95, f(ru(int(d * SR)), 400, 'low') * env(d, .5, .3), .006)
# edit
M = '/tmp/batida_cm.wav'; subprocess.run([sys.executable, P + '/../scripts/batida_funk.py', M, '--calma', '4', '--edit', '12', '--fim', '1'], check=True, capture_output=True); sr, m = wavfile.read(M); m = m.astype(float) / (32768 if m.dtype == np.int16 else 1); m = m if m.ndim == 2 else np.stack([m, m], 1); q = 60 / 117.3913; m = m[int(4 * q * sr):]; assert sr == SR; m[-int(.2 * SR):] *= np.linspace(1, 0, int(.2 * SR))[:, None]; poe(52.9, m, .95)
# voz sempre na frente
sr, v = wavfile.read(P + '/narracao.wav'); v = v / 32768; v = np.interp(np.arange(0, len(v) / sr, 1 / SR), np.arange(len(v)) / sr, v); VOZ[:len(v)] = v[:len(VOZ)]
X *= .62; X[int(39.4 * SR):int(44.9 * SR)] *= .72; Y = X + VOZ[:, None] * .95; Y = Y[int(de * SR):int(ate * SR)]; Y = np.where(abs(Y) > .8, np.sign(Y) * (.8 + .18 * np.tanh((abs(Y) - .8) / .18)), Y); W = '/tmp/som_cm.wav'; wavfile.write(W, SR, (Y * 32767 * .84).astype(np.int16))
for a, b in ((.5, 3.5), (6, 8), (12, 13.6), (14, 15.3), (17.05, 17.95), (18, 19), (21, 22), (27.8, 30.6), (31.9, 32.4), (33.4, 34.8), (35, 38), (38.7, 39), (39.5, 41), (42, 44.8), (45, 47.8), (48.2, 52.7), (52.9, 59)):
    k = Y[int((a - de) * SR):int((b - de) * SR)]; print(f'{a:5.1f}-{b:4.1f}  {20 * np.log10(np.sqrt((k ** 2).mean()) + 1e-9):6.1f} dB') if len(k) else None
if A[1] != '-': subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', A[1], '-i', W, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', A[2]], check=True)
