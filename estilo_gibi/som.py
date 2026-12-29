"""som.py: efeitos do teste (sintetizados). Uso: python som.py imagem.mp4 saida.mp4"""
import sys, subprocess, numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR = 48000; FIM = 11.75; rg = np.random.default_rng(5); X = np.zeros((int(FIM * SR) + SR * 4, 2)); g = lambda n: n / 12; F = 4
t_ = lambda d: np.arange(int(d * SR)) / SR; ru = lambda n: rg.normal(0, 1, n); f = lambda x, a, k: sosfilt(butter(2, a, k, fs=SR, output='sos'), x)
def poe(t, x, v=1, p=0): i = max(0, int(t * SR)); X[i:i + len(x)] += np.stack([x * np.sqrt((1 - p) / 2), x * np.sqrt((1 + p) / 2)], 1) * 1.414 * v
def bum(d, a, b, c): t = t_(d); return np.tanh(3 * np.sin(2 * np.pi * np.cumsum(b + (a - b) * np.exp(-t / .07)) / SR) * np.exp(-t / c))
def whoosh(d, lo=250, hi=3200): t = t_(d) / d; return f(ru(len(t)), [lo, hi], 'band') * np.sin(np.pi * t ** 1.5) ** 2
def passo(): t = t_(.13); return f(ru(len(t)), [500, 3600], 'band') * np.exp(-t / .013) * .5 + np.sin(2 * np.pi * 95 * t) * np.exp(-t / .03)
def seco(): t = t_(.12); return np.tanh(4 * f(ru(len(t)), [700, 5200], 'band') * np.exp(-t / .012))
def cacos(t0, n, v): [poe(t0 + .9 * rg.random() ** 1.4, f(ru(5760), [400 + 900 * rg.random(), 4200], 'band') * np.exp(-t_(.12) / (.01 + .03 * rg.random())), v, rg.uniform(-.7, .7)) for _ in range(n)]
d = 4.; t = t_(d); poe(0, f(ru(len(t)), [80, 420], 'band') * np.interp(t, [0, .2, 3.3, 4], [0, 1, .8, 0]), .05)            # rua ao longe
for k in range(1, 20):                                                                                                       # um passo a cada meio ciclo (contato)
    q = (k * .5 + .25) / 1.5 - .06
    if q < g(38): poe(q, passo(), .5 if g(24) < q else .28, .12 * (-1) ** k)
for i in range(3): poe(g(11) + i * 5 / 24 - .05, whoosh(.16, 700, 5000), .22, (-.5, .5, 0)[i])                               # fundo troca de cor
poe(g(24) - .12, whoosh(.3), .30, -.3); poe(g(43) - .12, whoosh(.24, 400, 6000), .50); poe(g(43), bum(.5, 140, 45, .12), .5)
d = g(16); t = t_(d); poe(F, f(ru(len(t)), [140, 1400], 'band') * (t / d) ** 2, .45); poe(F, np.tanh(2 * np.sin(2 * np.pi * (36 * t + 22 * t * t))) * (t / d) ** 1.4, .30)   # carga
tB = F + g(16); poe(tB, bum(1.2, 160, 40, .28), .75); poe(tB, whoosh(.5, 200, 2600), .5); cacos(tB + .05, 12, .16)
tc = F + g(29); poe(tc - g(4) - .05, whoosh(.38, 300, 5200), .85, -.3); poe(tc, seco(), .9); poe(tc, bum(.5, 220, 46, .13), 1.0)
R = tc + .5; X[int((tc + .20) * SR):int(R * SR)] *= np.linspace(.5, .03, int(R * SR) - int((tc + .20) * SR))[:, None]        # quadro parado: o som também segura
poe(R - .16, whoosh(.2, 500, 6000), .35); poe(R, bum(1.4, 170, 38, .35), .9); cacos(R, 14, .2)
d = 1.4; t = t_(d); poe(R + .08, f(ru(len(t)), [250, 2400], 'band') * np.interp(t, [0, .1, 1.2, 1.4], [0, .8, 1, 0]), .32)      # voo
for n in (5, 10): poe(F + g(37 + n) - .04, whoosh(.14, 900, 6000), .3)
tp = F + g(55); poe(tp, bum(1.8, 150, 36, .45), 1.0); poe(tp, seco(), .6); t = t_(1.6); poe(tp, np.tanh(2.2 * f(ru(len(t)), 2200, 'low') * np.exp(-t / .22)), .45); cacos(tp + .1, 34, .2)
poe(F + g(73) - .1, whoosh(.28), .28); poe(11.25 - .1, whoosh(.2, 500, 6000), .45); poe(11.25, bum(.7, 170, 46, .16), .7)
X = X[:int(FIM * SR)]; X = np.tanh(X / np.abs(X).max() * 1.7) * .84; X[-2400:] *= np.linspace(1, 0, 2400)[:, None]; wavfile.write('/tmp/gibi.wav', SR, (X * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', sys.argv[1], '-i', '/tmp/gibi.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'volume=-2dB,alimiter=limit=0.84', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', sys.argv[2]], check=True)
