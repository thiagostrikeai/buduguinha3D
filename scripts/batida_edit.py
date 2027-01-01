"""batida_edit.py: compõe a música do edit (original, sem samples), com cada pancada em cima do quadro.
Uso: python scripts/batida_edit.py saida.wav --bpm 112.5 --calma 4 --edit 14 --fim 4
calma = batidas de quase silêncio antes da virada; edit = batidas da parte forte; fim = batidas de cauda. A 30 fps, 112.5 bpm dá exatos 16 quadros por batida."""
import sys, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
A = sys.argv; opt = lambda n, d: float(A[A.index('--' + n) + 1]) if '--' + n in A else d
SR = 48000; Q = 60 / opt('bpm', 112.5); CA, ED, FI = opt('calma', 4), opt('edit', 14), opt('fim', 4); N = int((CA + ED + FI) * Q * SR); rg = np.random.default_rng(7)
M = {k: np.zeros(N + SR * 3) for k in ('bumbo', 'grave', 'mel', 'pad', 'perc', 'fx')}
f = lambda m: 440 * 2 ** ((m - 69) / 12); t_ = lambda d: np.arange(int(d * SR)) / SR
flt = lambda x, a, tipo: sosfilt(butter(4, a, tipo, fs=SR, output='sos'), x)
def poe(k, b, x, v=1): i = int(round(b * Q * SR)); x = x[:max(0, len(M[k]) - i)]; M[k][i:i + len(x)] += x * v
def bumbo(d=0.42): t = t_(d); return np.tanh(2.6 * np.sin(2 * np.pi * (46 * t + 150 * 0.028 * (1 - np.exp(-t / 0.028)))) * np.exp(-t / 0.15)) + np.exp(-t / 0.003) * rg.normal(0, .25, len(t))
def grave(m, d): t = t_(d); h = f(m); x = np.sin(2 * np.pi * h * t) + .45 * np.sin(4 * np.pi * h * t); return np.tanh(3.2 * x) * np.minimum(1, t / .006) * np.clip((d - t) / .04, 0, 1) * (0.55 + 0.45 * np.exp(-t / .25))
def sino(m, d=.34):   # timbre metálico (duas quadradas desafinadas)
    t = t_(d); h = f(m); x = np.sign(np.sin(2 * np.pi * h * t)) + .8 * np.sign(np.sin(2 * np.pi * h * 1.482 * t)); return flt(x, [h * .9, 6500], 'band') * np.exp(-t / .11) * np.minimum(1, t / .002)
def coro(ms, d): t = t_(d); x = sum(np.sum([(2 * ((f(m) * (1 + dt) * t + rg.random()) % 1) - 1) for dt in (-.006, -.002, .003, .007)], 0) for m in ms); return flt(flt(x, 1500, 'low'), 180, 'high') * np.minimum(1, t / .05) * np.clip((d - t) / .12, 0, 1)
def palma(): t = t_(.3); n = flt(rg.normal(0, 1, len(t)), [900, 7000], 'band'); return n * (np.exp(-t / .07) + sum(.6 * np.exp(-np.abs(t - z) / .003) for z in (.0, .011, .021)))
def chimb(d=.05): t = t_(d * 4); return flt(rg.normal(0, 1, len(t)), 7500, 'high') * np.exp(-t / d)
# ---------- calma: zumbido grave, dois batimentos, subida e um vazio antes da virada ----------
t = t_((CA - .5) * Q); poe('pad', 0, (np.sin(2 * np.pi * f(26) * t) + .5 * np.sin(2 * np.pi * f(33) * t)) * np.minimum(1, t / .6) * np.clip((t[-1] - t) / .1, 0, 1), .11)
for b in np.arange(0, CA - 1.01, 2): poe('bumbo', b, flt(bumbo(), 170, 'low'), .24); poe('bumbo', b + .5, flt(bumbo(), 140, 'low'), .14)
t = t_(1.5 * Q); poe('fx', CA - 2, flt(rg.normal(0, 1, len(t)), [500, 5000], 'band') * (t / t[-1]) ** 3, .16)
# ---------- edit: Ré menor, grave que responde o bumbo e melodia metálica curta ----------
RAIZ = [26, 26, 22, 24]; MEL = [74, None, 77, 74, None, 72, 74, None, 81, None, 77, 74, 72, None, 70, 69]; AC = {26: [50, 57, 62, 65], 22: [46, 53, 58, 62], 24: [48, 55, 60, 64]}
for i in range(int(ED * 2)):
    b = i / 2; r = RAIZ[int(b // 4) % 4]; B = CA + b
    if i % 2 == 0 or i % 8 == 5 or b >= ED - 2: poe('bumbo', B, bumbo(), 1)
    if i % 4 == 2: poe('perc', B, palma(), .5)
    m = r + 12 if i % 8 != 7 else r + 19; poe('grave', B, grave(m, Q * .47), .55 if i % 2 else .42)
for i in range(int(ED * 4)):
    b = CA + i / 4; poe('perc', b, chimb(.09 if i % 4 == 2 else .03), .16 if i % 4 == 2 else .09); n = MEL[(i // 2) % 16] if i % 2 == 0 else None
    if n: poe('mel', b, sino(n), .34); poe('mel', b + .75, sino(n), .09)
for b in np.arange(0, ED, 4): d = min(4, ED - b); poe('pad', CA + b, coro(AC[RAIZ[int(b // 4) % 4]], d * Q), .055 + .02 * (b >= 8))
def estrondo(v, dur=2.2): t = t_(dur); return v * (np.tanh(3 * np.sin(2 * np.pi * (34 * t + 120 * .05 * (1 - np.exp(-t / .05)))) * np.exp(-t / .55)) + .35 * flt(rg.normal(0, 1, len(t)), 2600, 'low') * np.exp(-t / .35))
for b in (0, 4, 8, 12): 
    if b < ED: poe('fx', CA + b, estrondo(.75 if b in (0, 8) else .5))
# ---------- fim: uma pancada e o acorde morrendo ----------
poe('fx', CA + ED, estrondo(.9, 3)); t = t_(FI * Q); poe('pad', CA + ED, coro([38, 50, 57, 62], FI * Q) * np.exp(-t / .8), .07)
bomba = np.ones(N + SR * 3); 
for i in range(int(ED)): a = int((CA + i) * Q * SR); k = int(.22 * SR); bomba[a:a + k] = np.minimum(bomba[a:a + k], .25 + .75 * np.linspace(0, 1, k) ** 1.5)   # o bumbo abre espaço
ir = np.stack([rg.normal(0, 1, int(1.6 * SR)) * np.exp(-t_(1.6) / .42) for _ in range(2)]); ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
seco = M['bumbo'] * .8 + M['grave'] * bomba * .62 + M['perc'] * .75 + M['fx'] * .8; molh = M['mel'] * bomba + M['pad'] * bomba + M['perc'] * .25 + M['fx'] * .15
L = np.stack([seco + molh * .8 + .28 * fftconvolve(flt(molh, 200, 'high'), ir[c])[:len(seco)] for c in (0, 1)])[:, :N]
L = np.tanh(L * 1.25); L[:, -int(.12 * SR):] *= np.linspace(1, 0, int(.12 * SR)); L *= .89 / np.abs(L).max()
wavfile.write(A[1], SR, (L.T * 32767).astype(np.int16)); e = lambda a, b: 20 * np.log10(np.sqrt((L[:, int(a * Q * SR):int(b * Q * SR)] ** 2).mean()) + 1e-9)
print(f'{N / SR:.2f} s | calma {e(0, CA):.1f} dB | edit {e(CA, CA + ED):.1f} dB | fim {e(CA + ED, CA + ED + FI):.1f} dB | virada em {CA * Q:.4f} s')
