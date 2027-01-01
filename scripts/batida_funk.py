"""batida_funk.py: música do edit em estilo funk brasileiro (original, sem samples): tamborzão, grave distorcido e resposta em 3-3-2.
Uso: python scripts/batida_funk.py saida.wav --bpm 128.5714 --calma 4 --edit 20 --fim 3
128,5714 bpm a 30 fps = 14 quadros por batida. Desenho do compasso (16 passos): TUM . . tcha . . tcha . TUM . TUM . tcha . . .
--estilo seco (padrão, 117,3913 bpm = 46 quadros a cada 3 batidas): bumbo em toda batida, palma em 3-3-3-3-4 e silêncio entre os golpes. --estilo tamborzao: o clássico, mais cheio."""
import sys, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
A = sys.argv; opt = lambda n, d: float(A[A.index('--' + n) + 1]) if '--' + n in A else d
SECO = '--estilo' not in A or A[A.index('--estilo') + 1] == 'seco'; SR = 48000; Q = 60 / opt('bpm', 117.3913 if SECO else 128.5714); CA, ED, FI = opt('calma', 4), opt('edit', 20), opt('fim', 3); N = int((CA + ED + FI) * Q * SR); rg = np.random.default_rng(11)
M = {k: np.zeros(N + SR * 3) for k in ('bumbo', 'grave', 'tcha', 'voz', 'agudo', 'pad', 'fx')}
f = lambda m: 440 * 2 ** ((m - 69) / 12); t_ = lambda d: np.arange(int(d * SR)) / SR; ru = lambda n: rg.normal(0, 1, n)
flt = lambda x, a, tipo, o=4: sosfilt(butter(o, a, tipo, fs=SR, output='sos'), x)
def poe(k, b, x, v=1): i = int(round(b * Q * SR)); x = x[:max(0, len(M[k]) - i)]; M[k][i:i + len(x)] += x * v
def tum(v=1, d=.30): t = t_(d); return np.tanh(4.2 * v * np.sin(2 * np.pi * (50 * t + 190 * .024 * (1 - np.exp(-t / .024)))) * np.exp(-t / .13)) * np.clip((d - t) / .02, 0, 1) + .5 * flt(ru(len(t)), 3000, 'high') * np.exp(-t / .004)
def grave(m, d): t = t_(d); h = f(m) * (1 + .5 * np.exp(-t / .018)); p = 2 * np.pi * np.cumsum(h) / SR; x = np.tanh(5 * (np.sin(p) + .35 * np.sin(2 * p + .4))); return flt(x, 900, 'low', 2) * np.minimum(1, t / .003) * np.clip((d - t) / .03, 0, 1) * np.exp(-t / .5)
def tcha(alto=1): t = t_(.24); c = np.sin(2 * np.pi * (205 * alto * t + 130 * .02 * (1 - np.exp(-t / .02)))) * np.exp(-t / .055); n = flt(ru(len(t)), [1100, 8500], 'band') * (np.exp(-t / .05) + .7 * np.exp(-np.abs(t - .012) / .003)); return np.tanh(1.3 * c + 1.0 * n)
FORM = {'e': (480, 1900, 2600), 'a': (760, 1250, 2500), 'o': (450, 850, 2400), 'i': (300, 2200, 2900)}
def voz(m, d, v='e'):   # timbre de voz sintética: serra + três formantes
    t = t_(d); h = f(m) * (1 + .06 * np.exp(-t / .02)); p = np.cumsum(h) / SR; x = 2 * (p % 1) - 1 + .7 * (2 * ((p * 1.007) % 1) - 1); y = sum(flt(x, [q * .86, q * 1.16], 'band', 2) * g for q, g in zip(FORM[v], (1.4, 1.1, .6))); return np.tanh(3.4 * y) * np.minimum(1, t / .004) * np.clip((d - t) / .025, 0, 1)
def lata(): t = t_(.09); return np.tanh(2 * flt(ru(len(t)), [1800, 3400], 'band') * np.exp(-t / .016) + .8 * np.sin(2 * np.pi * (420 * t + 260 * .008 * (1 - np.exp(-t / .008)))) * np.exp(-t / .02))   # batida seca de lata
def chique(d=.02): t = t_(d * 5); return flt(ru(len(t)), 7000, 'high') * np.exp(-t / d)
def estrondo(v, dur=2.2): t = t_(dur); return v * (np.tanh(3.4 * np.sin(2 * np.pi * (36 * t + 130 * .05 * (1 - np.exp(-t / .05)))) * np.exp(-t / .5)) + .4 * flt(ru(len(t)), 3200, 'low') * np.exp(-t / .3))
# ---------- calma ----------
t = t_((CA - .5) * Q); poe('pad', 0, (np.sin(2 * np.pi * f(26) * t) + .5 * np.sin(2 * np.pi * f(33) * t)) * np.minimum(1, t / .5) * np.clip((t[-1] - t) / .1, 0, 1), .10)
for b in (0, 2): poe('bumbo', b, flt(tum(), 150, 'low'), .20); poe('bumbo', b + .5, flt(tum(), 130, 'low'), .12)
t = t_(1.5 * Q); poe('fx', CA - 2, flt(ru(len(t)), [500, 5000], 'band') * (t / t[-1]) ** 3, .15)
for i, s in enumerate((0, .25)): poe('tcha', CA - .5 + s, tcha(1 + .2 * i), .22 + .12 * i)   # chamada curtinha antes da virada
# ---------- edit ----------
RZ_S = [31, 31, 31, 29]; passos = int(ED * 4); RZ = [26, 26, 26, 24]   # SEM melodia (pedido do Thiago): só batida, grave e voz picotada numa nota só
def pancada(m, d):   # bumbo e grave num golpe só: ataque estalado, corpo distorcido e corte seco
    t = t_(d); h = f(m); p = 2 * np.pi * (h * t + 210 * .020 * (1 - np.exp(-t / .020))); x = np.tanh(6 * np.sin(p) * np.exp(-t / .32)); x = flt(x, 1400, 'low', 2) + 1.5 * flt(np.tanh(9 * np.sin(p)), [350, 1900], 'band', 2) * np.exp(-t / .10)
    return (x + .55 * flt(ru(len(t)), 2500, 'high') * np.exp(-t / .004)) * np.clip((d - t) / .018, 0, 1)
def palmao(v=1): t = t_(.20); n = flt(ru(len(t)), [650, 3000], 'band'); return np.tanh(v * 2.2 * n * (np.exp(-t / .032) + .8 * np.exp(-np.abs(t - .010) / .003) + .6 * np.exp(-np.abs(t - .021) / .003))) + .6 * np.sin(2 * np.pi * (185 * t + 160 * .012 * (1 - np.exp(-t / .012)))) * np.exp(-t / .035)
if SECO:
    for s in range(passos):
        c, p = divmod(s, 16); b = CA + s / 4; vira = c % 2 == 1 and p >= 12
        if p % 4 == 0: poe('bumbo', b, pancada(RZ_S[c % 4], Q * (.60 if p != 12 else .42)), 1.0 if p in (0, 8) else .88)
        if c % 2 == 1 and p == 14: poe('bumbo', b, pancada(RZ_S[c % 4], Q * .2), .7)
        if p in (0, 3, 6, 9, 12): poe('tcha', b, palmao(), {0: .55, 3: .95, 6: .60, 9: .95, 12: .80}[p])
        if vira and p > 12: poe('tcha', b, palmao(.8), .5); poe('tcha', b + .125, palmao(.7), .36)
        if p in (7, 15) or (c >= 2 and p == 10): poe('tcha', b, lata(), .34)
        if c >= 1 and p in ((2, 5, 11) if c % 2 else (5, 13)): poe('voz', b, voz(43, Q / 4 * .62, 'eao'[(p + c) % 3]), .62)
        poe('agudo', b, chique(.012), .20 if p in (0, 3, 9, 12) else .09)
    passos_t = 0
else: passos_t = passos
for s in range(passos_t):
    c, p = divmod(s, 16); b = CA + s / 4; vira = c % 2 == 1 and p >= 12 and s < passos - 4; ultimo = s >= passos - 4
    if p in (0, 8, 10): poe('bumbo', b, tum(1), 1)
    if c % 2 == 1 and p == 7: poe('bumbo', b, tum(.8, .16), .7)
    if p in (3, 6, 12): poe('tcha', b, tcha(1 if p != 6 else 1.18), .80 if p == 12 else .66)
    if p in (14, 15) and c % 2 == 0: poe('tcha', b, tcha(1.5), .34)
    if vira: poe('tcha', b, tcha([1, 1.15, 1.35, 1.6][p - 12]), .5); poe('tcha', b + .125, tcha([1, 1.15, 1.35, 1.6][p - 12]), .36)
    if p in (0, 3, 6, 8, 11, 14):
        i = (0, 3, 6, 8, 11, 14).index(p); L = (3, 3, 2, 3, 3, 2)[i]; poe('grave', b, grave(RZ[c % 4], Q / 4 * L * .92), .66)
        if s >= 16 and i in (1, 2, 4): poe('voz', b, voz(50, Q / 4 * .75, 'eao'[(i + c) % 3]), .24)
    if s < 16 and p in (4, 5, 7): poe('voz', b, voz(50, Q / 4 * .7, 'e'), .24)
    poe('agudo', b, chique(.05 if p % 4 == 2 else .016), .26 if p % 4 == 2 else .12)
    if c >= 2 and p in (1, 4, 9, 13): poe('tcha', b, lata(), .30)
for b in np.arange(0, ED, 4): poe('fx', CA + b, estrondo(.8 if b % 8 == 0 else .45) * (.55 if SECO else 1), 1)
poe('fx', CA + ED, estrondo(1, 3)); t = t_(FI * Q)
for m in ((31, 43) if SECO else (26, 38)): poe('pad', CA + ED, flt(2 * ((f(m) * t + rg.random()) % 1) - 1, 1100, 'low') * np.exp(-t / .7), .07)
bomba = np.ones(N + SR * 3)
for s in range(passos_t):
    if s % 16 in (0, 8, 10): a = int((CA + s / 4) * Q * SR); k = int(.13 * SR); bomba[a:a + k] = np.minimum(bomba[a:a + k], .15 + .85 * np.linspace(0, 1, k) ** 1.4)
ir = np.stack([ru(int(.7 * SR)) * np.exp(-t_(.7) / .14) for _ in range(2)]); ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
if SECO: M['tcha'] *= 2.0; M['agudo'] *= 1.5; M['bumbo'] *= .80
seco = M['bumbo'] * .98 + M['grave'] * bomba * .66 + M['tcha'] * 1.15 + M['fx'] * .7 + M['voz'] * bomba * .95; sala = M['tcha'] * .5 + M['voz'] * .7 + M['agudo'] * .6 + M['pad']
L = np.stack([seco + M['agudo'] * (.9 if c else 1.0) + M['pad'] * bomba + .20 * fftconvolve(flt(sala, 350, 'high'), ir[c])[:len(seco)] for c in (0, 1)])[:, :N]
L = np.tanh(L * (1.7 if SECO else 1.35)); L[:, -int(.12 * SR):] *= np.linspace(1, 0, int(.12 * SR)); L *= .80 / np.abs(L).max()
wavfile.write(A[1], SR, (L.T * 32767).astype(np.int16)); e = lambda a, b: 20 * np.log10(np.sqrt((L[:, int(a * Q * SR):int(b * Q * SR)] ** 2).mean()) + 1e-9)
print(f'{N / SR:.3f} s | calma {e(0, CA):.1f} dB | edit {e(CA, CA + ED):.1f} dB | fim {e(CA + ED, CA + ED + FI):.1f} dB | virada em {CA * Q:.5f} s | batida {Q:.5f} s')
