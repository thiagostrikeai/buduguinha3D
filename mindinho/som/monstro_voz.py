# rugido e sucção do Devorador, feitos em código
import numpy as np, sys, os
sys.path.insert(0, os.path.dirname(__file__)); from trilha import *
def grava(n, y): 
    y = y / np.abs(y).max() * .9; w = wave.open(n, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype('<i2').tobytes()); w.close()
d = 2.3; x = t(d); jit = fft_f(R.standard_normal(len(x)), 0, 22); jit /= np.abs(jit).max(); f0 = (62 + 34 * np.exp(-((x - .35) / .3) ** 2) - 14 * x / d) * (1 + .16 * jit); y = 0
for k, g in ((1, 1), (.5, .9), (1.51, .5)): p = np.cumsum(f0 * k) / SR % 1; y = y + g * (2 * p - 1)
am = .6 + .4 * np.sign(np.sin(2 * np.pi * np.cumsum(27 + 9 * jit) / SR)); ru = fft_f(R.standard_normal(len(x)), 180, 2600); ru /= np.abs(ru).max(); b = y * am + 1.3 * ru * (.5 + .5 * np.abs(y) / 2.4)
b = fft_f(b, 60, 520) + .9 * fft_f(b, 520, 1300) + .55 * fft_f(b, 1700, 3400); b = sat(b / np.abs(b).max(), 5) * np.minimum(1, x / .06) * np.minimum(1, (d - x) / .7).clip(0) ** 1.2; grava('mindinho/sons/rugido.wav', b)
d = 1.5; x = t(d); k = x / d; n = R.standard_normal(len(x)); s = sum(fft_f(n, 300 * 2 ** i, 600 * 2 ** i) * np.exp(-((k * 4.2 - i) / 1.1) ** 2) for i in range(5)); tm = np.sin(fase(90 * 2 ** (3.4 * k ** 1.5) * (1 + .05 * np.sin(2 * np.pi * 13 * x)))); s = (s / np.abs(s).max() + .45 * tm * k) * (k ** 1.3) * np.minimum(1, (d - x) / .05).clip(0); grava('mindinho/sons/suga.wav', sat(s, 2))
