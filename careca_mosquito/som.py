"""som.py: sons e mixagem do careca e o mosquito (tudo sintetizado, sem samples). Uso: python som.py imagem.mp4 saida.mp4 --de 25.8 --ate 59.2"""
import sys, os, subprocess, json, numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
P = os.path.dirname(os.path.abspath(__file__)); A = sys.argv; opt = lambda n, d: float(A[A.index('--' + n) + 1]) if '--' + n in A else d
SR = 48000; FIM = json.load(open(P + '/projeto.json'))['fim']; N = int(FIM * SR); de, ate = opt('de', 0), opt('ate', FIM); rg = np.random.default_rng(7); X = np.zeros((N + SR * 6, 2)); VOZ = np.zeros(N + SR * 6)
t_ = lambda d: np.arange(int(d * SR)) / SR; ru = lambda n: rg.normal(0, 1, n); f = lambda x, a, k, o=2: sosfilt(butter(o, a, k, fs=SR, output='sos'), x)
def poe(t, x, g=1, pan=0):
    i = int(t * SR); x = np.asarray(x); x = x if x.ndim == 2 else np.stack([x * np.sqrt((1 - pan) / 2) * 1.414, x * np.sqrt((1 + pan) / 2) * 1.414], 1); X[i:i + len(x)] += g * x
OLD = [0, 3.8, 5.3, 6.6, 8.6, 10.2, 11.7, 13.9, 15.4, 17.0, 20.2, 23, 24.4, 25.8, 27.4, 30.9, 33.3, 34.9, 36.7, 38.3, 39.5, 42.7, 44.9, 47.9, 51.1, 52.9, 59.2]
NEW = [0, 4.35, 6.1, 7.5, 9.3, 10.1, 10.9, 13.1, 14.1, 19.15, 20.05, 22.25, 23.15, 24.15, 25.45, 28.65, 30.55, 31.75, 33.05, 34.25, 35.25, 37.85, 39.45, 41.55, 43.15, 44.15, 50.45]
Mt = lambda t: float(np.interp(t, OLD, NEW))   # os sons foram escritos nos tempos do primeiro corte; aqui viram os tempos novos
cru = poe
def poe(t, x, g=1, pan=0): cru(Mt(t), x, g, pan)
def env(d, a, r): t = t_(d); return np.minimum(1, t / a) * np.clip((d - t) / r, 0, 1)
def zumbe(d, f0=560, prof=1): t = t_(d); w = np.cumsum(rg.normal(0, 1, len(t))); w = f(ru(len(t)), 3, 'low') ; w /= abs(w).max() + 1e-9; h = f0 * (1 + .045 * w + .012 * np.sin(2 * np.pi * 7 * t)); p = np.cumsum(h) / SR; x = 2 * (p % 1) - 1; x = f(x, [450, 5200], 'band') * (.75 + .25 * np.sin(2 * np.pi * 31 * t)); return x * prof
def vento(d, lo, hi, v=.5): x = f(ru(int(d * SR)), [lo, hi], 'band'); t = t_(d); return x * (1 - v + v * np.sin(2 * np.pi * .21 * t + 1) ** 2)
def ploc(f0=900, d=.16): t = t_(d); return np.sin(2 * np.pi * (f0 * t + f0 * .5 * t * t * 9)) * np.exp(-t / .035) * np.minimum(1, t / .002)
def bum(d, f0, f1, cai): t = t_(d); h = f1 + (f0 - f1) * np.exp(-t / .10); return np.tanh(3.2 * np.sin(2 * np.pi * np.cumsum(h) / SR) * np.exp(-t / cai))
# ---------- primeira metade: cidade viva ----------
def metal(v=1, f0=70, d=2.2): t = t_(d); return v * (np.tanh(3 * np.sin(2 * np.pi * (f0 * t + 70 * .05 * (1 - np.exp(-t / .05)))) * np.exp(-t / .35)) * .8 + sum(a * np.sin(2 * np.pi * f0 * q * t + i) * np.exp(-t / c) for i, (q, a, c) in enumerate(((3.17, .30, .9), (5.43, .24, .7), (8.21, .18, .45), (12.7, .14, .3), (19.3, .08, .2)))) + .7 * f(ru(len(t)), [500, 5000], 'band') * np.exp(-t / .07))
def tambor(v=1): t = t_(.6); return v * np.tanh(2.4 * np.sin(2 * np.pi * (46 * t + 90 * .03 * (1 - np.exp(-t / .03)))) * np.exp(-t / .16))
# abertura: vento do drone, robôs, armadura passando e freada
d = 3.25; t = t_(d); ve = np.interp(t, [0, .2, 1.6, 2.7, 3.1, 3.25], [.5, .8, .9, 1.5, .9, 0]); [cru(0, f(ru(len(t)), [160, 1500], 'band') * ve * (.8 + .2 * np.sin(2 * np.pi * 1.7 * t + ch)), .13, ch) for ch in (-.7, .7)]
cru(.33, metal(1, 62), .75, .3); cru(1.53, metal(1, 54), .70, -.3)
for tt, l in ((.0, .1), (1.18, -.1)): q = t_(.36); cru(tt, f(ru(len(q)), [90, 900], 'band') * (q / .36) ** 2 + .5 * np.sin(2 * np.pi * (70 * q + 90 * q * q)) * (q / .36), .34, l)   # braço gigante cortando o ar
for i in range(6): cru(.02 + i * .511, tambor(1 if i % 2 == 0 else .7), .42)
for i in range(34): t0 = .4 + 2.6 * rg.random(); q = t_(.1); cru(t0, f(ru(len(q)), [400 + 900 * rg.random(), 4200], 'band') * np.exp(-q / (.01 + .03 * rg.random())), .12, rg.uniform(-.8, .8))
d = 1.5; t = t_(d); vj = np.exp(-((t - .42) / .20) ** 2) + .35 * np.exp(-np.maximum(0, t - .42) / .4) * (t > .42); jj = np.tanh(3 * f(ru(len(t)), [200, 3800], 'band')) * vj; pj = np.interp(t, [0, .3, .7, 1.5], [.9, .5, -.6, -.9]); cru(.58, np.stack([jj * np.sqrt((1 - pj) / 2), jj * np.sqrt((1 + pj) / 2)], 1) * 1.4, .55)   # a armadura passa do ouvido direito para o esquerdo
d = .9; t = t_(d); cru(2.28, f(ru(len(t)), [300, 5200], 'band') * (t / d) ** 3, .36); cru(3.17, bum(.4, 130, 48, .10), .55); cru(3.17, f(ru(int(.2 * SR)), 2600, 'high') * np.exp(-t_(.2) / .03), .14)   # mergulho e freada seca
# rua: gente correndo e robôs longe
d = 6.1; t = t_(d); am = np.interp(t, [0, .15, 4.1, 5.7, 6.1], [0, 1, .9, .2, 0])
for ch in (-.6, .6): cru(3.2, f(ru(len(t)), [80, 420], 'band') * am, .03, ch); cru(3.2, f(ru(len(t)), [400, 1700], 'band') * (np.abs(f(ru(len(t)), 6, 'low')) * 60).clip(0, 1.6) * am, .05, ch)
cru(7.0, f(metal(.8, 48), 420, 'low'), .14, -.5); cru(8.7, f(metal(.8, 45), 300, 'low'), .10, .5)
def passo(v=1): t = t_(.12); return v * (f(ru(len(t)), [500, 3600], 'band') * np.exp(-t / .014) * .5 + np.sin(2 * np.pi * 95 * t) * np.exp(-t / .03))
for i in range(9): k = 3.3 + i * .625; cru(k, passo(), .32 if 6.0 < k < 7.5 else .15, .15 * (-1) ** i) if k < 8.2 else None
for k in (6.2, 6.8, 7.3): d = .22; t = t_(d); cru(k, f(ru(len(t)), 3500, 'high') * np.sin(np.pi * t / d) ** 2 * (rg.random(len(t)) > .6), .05)
PI = 4.77; q = t_(.40); cru(PI - .40, np.sin(2 * np.pi * (190 * q - 150 * q * q)) * (q / .4) ** 2, .10); cru(PI, metal(1, 44, 1.6) * np.interp(t_(1.6), [0, .5, 1.6], [1, .6, 0]), .80); t = t_(1.5); cru(PI, np.tanh(2 * f(ru(len(t)), 1800, 'low') * np.exp(-t / .22)), .34)   # o pé do robô
BQ = 7.5 + .76; cru(BQ, bum(.28, 170, 62, .06), .55); cru(BQ, passo(1.2), .5); cru(BQ + .08, ploc(700, .14), .16)
d = 3.1; t = t_(d); poe(8.6, (np.sin(2 * np.pi * 55 * t) + .5 * np.sin(2 * np.pi * 82.6 * t)) * env(d, .8, .3), .035)
d = 1.3; poe(10.5, zumbe(d, 540) * np.linspace(0, .5, int(d * SR)) * env(d, .1, .02), .09, -.6); d = 2.1; poe(11.8, zumbe(d, 560) * env(d, .05, .1), .085, -.1)
for i, l in enumerate((-.7, 0, .7)): d = .6; poe(13.9 + i * .48, zumbe(d, 575 + 12 * i) * env(d, .12, .12), .19, l)   # passa de um ouvido para o outro
# ---------- o tapa: carrega, bate, nada... e aí tudo vai embora ----------
d = 1.45; t = t_(d); cru(14.1, zumbe(d, 585) * env(d, .04, .03), .10, .4); cru(14.15, f(ru(len(t)), [140, 1100], 'band') * (t / d) ** 2.2, .55); cru(14.15, f(ru(len(t)), [1500, 6000], 'band') * (t / d) ** 4, .16); cru(14.15, np.tanh(2 * np.sin(2 * np.pi * (34 * t + 17 * t * t))) * (t / d) ** 1.6, .34)   # o ar sendo puxado, grave subindo
for k, v in ((14.45, .5), (14.95, .7), (15.3, .85), (15.5, 1)): cru(k, tambor(v), .36)
d = .16; q = t_(d); cru(15.79, f(ru(len(q)), [300, 5200], 'band') * np.sin(np.pi * (q / d) ** 1.4) ** 2, .95)   # braço cortando o ar
CO = 15.92; q = t_(.12); cru(CO, np.tanh(4 * f(ru(len(q)), [700, 5200], 'band') * (np.exp(-q / .010) + .6 * np.exp(-np.abs(q - .012) / .004))), .85); cru(CO, bum(.42, 210, 46, .11), 1.0)   # PÁ
X[int(16.28 * SR):] *= 0; d = .7; cru(16.3, f(ru(int(d * SR)), 500, 'low') * env(d, .1, .1), .012); q = t_(.05); cru(16.75, f(ru(len(q)), 2500, 'high') * np.exp(-q / .006), .05, .4)   # nada
frente = lambda q: 9 + 130 * q + 620 * q * q
quando = lambda z: (-130 + np.sqrt(130 ** 2 + 4 * 620 * (z - 9))) / 1240
def quebra(t0, v, l, g=42): q = t_(1.3); cru(t0, bum(1.3, 170, g, .30), .62 * v, l * .3); cru(t0, np.tanh(2.4 * f(ru(len(q)), 2400, 'low') * np.exp(-q / .16)), .40 * v, l); [cru(t0 + .05 + .7 * rg.random(), f(ru(4800), [400 + 900 * rg.random(), 4200], 'band') * np.exp(-t_(.1) / .02), .15 * v, rg.uniform(-.8, .8)) for _ in range(7)]
for i, z in enumerate((38, 54, 92, 132, 172, 212, 252, 292)): quebra(17.02 + quando(z), .55 + .05 * i, (-.4, .4)[i % 2], 46 - i)
X[int(17.98 * SR):int(18.0 * SR)] *= np.linspace(1, .5, int(18.0 * SR) - int(17.98 * SR))[:, None]
for i, z in enumerate((54, 92, 132, 172, 212, 252, 292, 372)): quebra(18.0 + max(0, (quando(z) - .10) / .92), .6 + .05 * i, (-.6, .6)[i % 2], 44 - i)
d = 3.2; t = t_(d); [cru(17.05, f(ru(len(t)), [70, 520], 'band') * np.interp(t, [0, .9, 1.6, 3.2], [.1, 1, 1, 0]), .55, ch) for ch in (-.7, .7)]
cru(18.55, metal(1, 50, 2.0), .5, -.5); cru(18.68, metal(1, 44, 2.0), .5, .5); cru(19.15, bum(2.4, 130, 36, .6), .55)   # robôs caindo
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
B = 35.25; cru(B, bum(4.5, 190, 31, 1.5), .95); cru(B + .03, bum(3.5, 95, 40, 1.1), .4); t = t_(5.4); n = f(ru(len(t)), 2600, 'low'); cru(B, np.tanh(2.6 * n * np.exp(-t / .55)), .55)
for ch in (-.7, .7): t = t_(5.4); cru(B + .02, f(ru(len(t)), [70, 520], 'band') * np.exp(-t / 1.9) * (.7 + .3 * np.sin(2 * np.pi * 3.1 * t + ch)), .95, ch); t = t_(3.2); r = f(ru(len(t)), [900, 7000], 'band') * np.sin(np.pi * np.clip(t / 3.2, 0, 1) ** .6) ** 2 * np.exp(-t / 1.6); cru(B + .12, r, .30, ch)   # o céu rasgando
for i in range(70): t0 = B + .25 + 4.6 * rg.random() ** 1.6; q = t_(.12); cru(t0, f(ru(len(q)), [300 + 900 * rg.random(), 3800], 'band') * np.exp(-q / (.012 + .03 * rg.random())), .16 * (1 - (t0 - B) / 6.5), rg.uniform(-.8, .8))
X[int(39.45 * SR):] *= 0   # corte seco: no espaço o som some
# espaço: grave distante, abafado
d = 3.0; t = t_(d); poe(44.9, (np.sin(2 * np.pi * 41 * t) + .6 * np.sin(2 * np.pi * 61.7 * t + .5 * np.sin(2 * np.pi * .4 * t))) * env(d, .02, .25), .20); poe(44.9, bum(2.4, 70, 27, 1.0), .5); poe(44.9, f(ru(len(t)), 190, 'low') * env(d, .02, .4), .35); a = sum(np.sin(2 * np.pi * q * t + i) for i, q in enumerate((523, 784, 1175))) * env(d, 1.2, .5); poe(44.9, a, .012)
X[int(41.55 * SR):] *= 0   # silêncio total (só um fio de ar)
d = 2.5; poe(47.95, f(ru(int(d * SR)), 400, 'low') * env(d, .5, .3), .006)
# edit
M = '/tmp/batida_cm.wav'; subprocess.run([sys.executable, P + '/../scripts/batida_funk.py', M, '--calma', '4', '--edit', '12', '--fim', '1'], check=True, capture_output=True); sr, m = wavfile.read(M); m = m.astype(float) / (32768 if m.dtype == np.int16 else 1); m = m if m.ndim == 2 else np.stack([m, m], 1); q = 60 / 117.3913; m = m[int(4 * q * sr):]; assert sr == SR; m[-int(.2 * SR):] *= np.linspace(1, 0, int(.2 * SR))[:, None]; poe(52.9, m, .95)
# voz sempre na frente
sr, v = wavfile.read(P + '/narracao.wav'); v = v / 32768; v = np.interp(np.arange(0, len(v) / sr, 1 / SR), np.arange(len(v)) / sr, v); VOZ[:len(v)] = v[:len(VOZ)]
X *= .62; X[int(35.2 * SR):int(39.45 * SR)] *= .85; X[int(14.0 * SR):int(20.0 * SR)] *= .80; ab = np.sqrt(np.convolve(VOZ ** 2, np.ones(4800) / 4800, 'same')); ab = np.convolve((ab > .02).astype(float), np.ones(7200) / 7200, 'same'); X *= (1 - .52 * ab)[:, None]   # efeitos abaixam enquanto alguém fala
Y = X + VOZ[:, None] * 1.05; Y = Y[int(de * SR):int(ate * SR)]; Y = np.where(abs(Y) > .8, np.sign(Y) * (.8 + .18 * np.tanh((abs(Y) - .8) / .18)), Y); W = '/tmp/som_cm.wav'; wavfile.write(W, SR, (Y * 32767 * .84).astype(np.int16))
for a, b in ((0, 1), (1, 2), (3.3, 4.3), (4.8, 5.5), (6.2, 7.3), (9.4, 10.8), (14.2, 14.8), (15, 15.75), (15.9, 16.2), (16.35, 16.95), (17.05, 18), (18, 19.1), (20.6, 21.8), (25.7, 28.4), (29.4, 30), (30.7, 31.7), (35.25, 36.6), (39.5, 41.4), (41.7, 44), (44.15, 50)):
    k = Y[int((a - de) * SR):int((b - de) * SR)]; print(f'{a:5.1f}-{b:4.1f}  {20 * np.log10(np.sqrt((k ** 2).mean()) + 1e-9):6.1f} dB') if len(k) else None
if A[1] != '-': subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', A[1], '-i', W, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', A[2]], check=True)
