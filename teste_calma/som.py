"""som.py: efeitos do teste (sintetizados). Uso: python som.py imagem.mp4 saida.mp4"""
import sys, subprocess, numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR = 48000; FIM = 11.0; rg = np.random.default_rng(5); X = np.zeros((int(FIM * SR) + SR * 4, 2)); g = lambda n: n / 12; F = 4
t_ = lambda d: np.arange(int(d * SR)) / SR; ru = lambda n: rg.normal(0, 1, n); f = lambda x, a, k: sosfilt(butter(2, a, k, fs=SR, output='sos'), x)
def poe(t, x, v=1, p=0): i = max(0, int(t * SR)); X[i:i + len(x)] += np.stack([x * np.sqrt((1 - p) / 2), x * np.sqrt((1 + p) / 2)], 1) * 1.414 * v
def bum(d, a, b, c): t = t_(d); return np.tanh(3 * np.sin(2 * np.pi * np.cumsum(b + (a - b) * np.exp(-t / .07)) / SR) * np.exp(-t / c))
def whoosh(d, lo=250, hi=3200): t = t_(d) / d; return f(ru(len(t)), [lo, hi], 'band') * np.sin(np.pi * t ** 1.5) ** 2
def passo(): t = t_(.13); return f(ru(len(t)), [500, 3600], 'band') * np.exp(-t / .013) * .5 + np.sin(2 * np.pi * 95 * t) * np.exp(-t / .03)
def seco(): t = t_(.12); return np.tanh(4 * f(ru(len(t)), [700, 5200], 'band') * np.exp(-t / .012))
def cacos(t0, n, v): [poe(t0 + .9 * rg.random() ** 1.4, f(ru(5760), [400 + 900 * rg.random(), 4200], 'band') * np.exp(-t_(.12) / (.01 + .03 * rg.random())), v, rg.uniform(-.7, .7)) for _ in range(n)]
d = 9.5; t = t_(d); am = np.interp(t, [0, .3, 8.9, 9.5], [0, 1, 1, 0])                                                     # conversa: rua ao longe e gente falando baixo, sem whoosh nos cortes
for ch in (-.6, .6): poe(0, f(ru(len(t)), [80, 420], 'band') * am, .045, ch); poe(0, f(ru(len(t)), [350, 1500], 'band') * (np.abs(f(ru(len(t)), 5, 'low')) * 60).clip(0, 1.6) * am, .045, ch)
for k in (g(4), g(16), g(38), g(60), g(74)): poe(k, whoosh(.22, 900, 4500), .035)                                              # roupa mexendo
d = g(6); t = t_(d); poe(g(108), f(ru(len(t)), [140, 1600], 'band') * (t / d) ** 2, .40)
poe(g(114) - .14, whoosh(.24, 400, 6000), .5); poe(g(114), bum(1.2, 160, 40, .28), .85); d = 1.4; t = t_(d); poe(g(115), f(ru(len(t)), [120, 1400], 'band') * np.interp(t, [0, .1, 1.1, 1.4], [0, 1, .8, 0]), .28)
X = X[:int(FIM * SR)]; X = np.tanh(X / np.abs(X).max() * 1.7) * .84; X[-2400:] *= np.linspace(1, 0, 2400)[:, None]; wavfile.write('/tmp/calma.wav', SR, (X * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', sys.argv[1], '-i', '/tmp/calma.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'volume=-2dB,alimiter=limit=0.84', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', sys.argv[2]], check=True)
