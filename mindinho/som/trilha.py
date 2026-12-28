# trilha.py: músicas originais de "Só o Mindinho", feitas em código (sem amostra de ninguém)
# python trilha.py <pasta>  ->  funk_edit.wav, fundo_riso.wav, fundo_evento.wav, fundo_monstro.wav
import sys, numpy as np, wave
SR = 48000; R = np.random.default_rng(7)
def t(d): return np.arange(int(d * SR)) / SR
def env(n, a=.002, d=.2): x = np.arange(n) / SR; return np.minimum(1, x / a) * np.exp(-x / d)
def fft_f(x, lo=0, hi=1e9, s=.15):   # filtro suave por FFT
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-6
    g = 1 / (1 + np.exp(np.clip((lo - f) / (lo * s + 1), -60, 60))) if lo else 1.0
    if hi < 1e8: g = g / (1 + np.exp(np.clip((f - hi) / (hi * s + 1), -60, 60)))
    return np.fft.irfft(X * g, len(x))
def sat(x, k=2.): return np.tanh(x * k) / np.tanh(k)
def nota(m): return 440 * 2 ** ((m - 69) / 12)
def fase(f): return 2 * np.pi * np.cumsum(f) / SR
def serra(f, n, det=(0,)):
    y = 0
    for c in det:
        p = (np.arange(n) * f * 2 ** (c / 1200) / SR + R.random()) % 1; y = y + 2 * p - 1
    return y / len(det)
def eq(x, sub, med, pres, ar):   # ganhos em dB por região, com passagem suave
    f = np.fft.rfftfreq(len(x), 1 / SR) + 1; d = np.interp(np.log2(f), np.log2([30, 90, 220, 500, 1500, 4000, 9000, 20000]), [sub - 3, sub, med - 1, med, pres, pres + 1, ar, ar - 4]); return np.fft.irfft(np.fft.rfft(x) * 10 ** (d / 20), len(x))
class Mix:
    def __init__(s, d): s.L = np.zeros(int(d * SR) + SR * 3); s.Ri = s.L.copy(); s.sL = s.L.copy(); s.sR = s.L.copy(); s.d = d
    def poe(s, x, em, g=1., pan=0., rev=0.):
        i = int(em * SR); n = min(len(x), len(s.L) - i)
        if n <= 0: return
        l, r = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414
        s.L[i:i+n] += x[:n] * g * l; s.Ri[i:i+n] += x[:n] * g * r; s.sL[i:i+n] += x[:n] * g * rev * l; s.sR[i:i+n] += x[:n] * g * rev * r
    def fim(s, nome, alvo=.89, dec=1.2, loop=False, forca=1.4, cor=(-6, 0, 4, 6)):
        n = int(dec * 1.6 * SR); e = np.exp(-np.arange(n) / SR / (dec / 3)); irs = [fft_f(R.standard_normal(n) * e, 250, 6500) for _ in range(2)]; N = len(s.L) + n; out = []
        for d, w, ir in ((s.L, s.sL, irs[0]), (s.Ri, s.sR, irs[1])):
            q = 1 << int(np.ceil(np.log2(N))); y = np.fft.irfft(np.fft.rfft(w, q) * np.fft.rfft(ir / np.sqrt((ir ** 2).sum()), q), q)[:len(s.L)]; out.append(d + y * .5)
        y = np.stack([eq(o, *cor) for o in out], 1); y -= y.mean(0); y = y / np.percentile(np.abs(y), 99.7) * .7; y = sat(y, forca); y = y / np.abs(y).max() * alvo; m = int((s.d + 0) * SR)
        if loop: y[:len(y) - m] += y[m:]; y = y[:m]
        else: m2 = min(len(y), m + int(.9 * SR)); y = y[:m2]; f = int(.7 * SR); y[-f:] *= np.linspace(1, 0, f)[:, None]
        with wave.open(nome, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype('<i2').tobytes())
        print(nome, round(len(y) / SR, 2), 's')
# ---------- instrumentos ----------
def bumbo(d=.42, f0=170, f1=46, k=2.6): x = t(d); return sat(np.sin(fase(f1 + (f0 - f1) * np.exp(-x / .028))) * np.exp(-x / (d * .42)) + .5 * R.standard_normal(len(x)) * np.exp(-x / .003), k)
def tcha(d=.2): x = t(d); a = fft_f(R.standard_normal(len(x)), 1100, 9000) * np.exp(-x / .045); b = np.sin(fase(190 + 160 * np.exp(-x / .012))) * np.exp(-x / .05); return sat(a / np.abs(a).max() + .8 * b, 2.2)
def palma(d=.26): x = t(d); e = sum(np.where(x > q, np.exp(-(x - q) / .009), 0) for q in (0, .011, .023)) + .8 * np.where(x > .03, np.exp(-(x - .03) / .06), 0); a = fft_f(R.standard_normal(len(x)), 900, 5200) * e; return a / np.abs(a).max()
def tom(m, d=.24): x = t(d); f = nota(m); return sat(np.sin(fase(f * (1 + .55 * np.exp(-x / .02)))) * np.exp(-x / .075) + .15 * R.standard_normal(len(x)) * np.exp(-x / .004), 1.8)
def chimbal(d=.06, dec=.018): x = t(d); a = fft_f(R.standard_normal(len(x)), 7500) * np.exp(-x / dec); return a / np.abs(a).max()
def agogo(m, d=.3): x = t(d); f = nota(m); return (np.sin(2*np.pi*f*x) + .6*np.sin(2*np.pi*f*1.504*x) + .3*np.sin(2*np.pi*f*2.67*x)) * np.exp(-x / .07) * .6
def grave(m, d, k=3.2, desce=0): x = t(d); f = nota(m) * 2 ** (desce * x / d / 12); p = fase(f * np.ones(len(x))); y = np.sin(p) + .45 * np.sin(2 * p + .4) + .25 * np.sin(3 * p); return sat(y * np.minimum(1, x / .004) * np.minimum(1, (d - x) / .02).clip(0), k)
def corneta(m, d=.16): n = int(d * SR); x = t(d); y = serra(nota(m), n, (-9, 0, 8)) + .6 * np.sign(np.sin(2 * np.pi * nota(m) * x)); return sat(fft_f(y, 260, 3600) * np.minimum(1, x / .004) * np.minimum(1, (d - x) / .03).clip(0), 1.8)
def metal(m, d=.18):
    n = int(d * SR); x = t(d); f = nota(m) * (1 - .05 * np.exp(-x / .015) + .004 * np.sin(2 * np.pi * 6 * x)); y = 0
    for c in (-14, -5, 6, 13): q = (np.cumsum(f * 2 ** (c / 1200)) / SR + R.random()) % 1; y = y + 2 * q - 1
    a = np.minimum(1, x / .012) * np.exp(-x / (d * 1.1)) * np.minimum(1, (d - x) / .03).clip(0); b = fft_f(y, 180, 1100) + fft_f(y, 1100, 4800) * np.minimum(1, x / .03) * .9 + fft_f(R.standard_normal(n), 1500, 5000) * np.exp(-x / .02) * .5
    return sat(b / np.abs(b).max() * a, 2.4)
def voz(m, d=.17, F=(700, 1150, 2600)):   # "ei!" sintetizado: serra passando por formantes
    n = int(d * SR); x = t(d); y = serra(nota(m) * 1., n, (-6, 5)); s = sum(fft_f(y, f * .86, f * 1.16, .05) * g for f, g in zip(F, (1, .8, .4))); s /= np.abs(s).max(); return s * np.minimum(1, x / .008) * np.minimum(1, (d - x) / .05).clip(0)
def corda(m, d=.9, br=.5):   # cavaquinho: Karplus-Strong
    f = nota(m); P = int(SR / f); n = int(d * SR); b = fft_f(R.standard_normal(P), 0, 3000 + 6000 * br); y = np.zeros(n + P); y[:P] = b / np.abs(b).max()
    for i in range(1, n // P + 1): a = y[(i-1)*P:i*P]; seg = .5 * (a + np.roll(a, 1)) * .994; q = min(P, len(y) - i * P); y[i*P:i*P+q] = seg[:q]
    return y[:n] * np.exp(-t(d) / (d * .5))
def pad(ms, d, hi=1400): n = int(d * SR); x = t(d); y = sum(serra(nota(m), n, (-11, -4, 5, 12)) for m in ms) / len(ms); return fft_f(y, 120, hi) * np.minimum(1, x / .5) * np.minimum(1, (d - x) / .6).clip(0)
def surdo(m=38, d=.6): x = t(d); return np.sin(fase(nota(m) * (1 + .25 * np.exp(-x / .03)))) * np.exp(-x / .2)
def sobe(d): x = t(d); a = R.standard_normal(len(x)); y = fft_f(a, 800, 9000) * (x / d) ** 2.6; s = np.sin(fase(200 * 2 ** (3.2 * (x / d) ** 1.6))) * (x / d) ** 2; return y / np.abs(y).max() * .7 + .35 * s

def funk(p):
    b = 60 / 130; s = b / 4; C = 5; M = Mix(C * 4 * b); BU, TC, PA, CH = bumbo(), tcha(), palma(), chimbal(); som = lambda c, k: (c * 16 + k) * s
    raiz = [33, 33, 36, 31, 33, 28]   # lá, lá, dó, sol, lá, mi
    for c in range(C):
        for k in (0, 8, 10): M.poe(BU, som(c, k), 1.05 if k != 8 else .8)
        for k in (3, 6, 12): M.poe(TC, som(c, k), .62, .05, .10)
        for k, m, g in ((2, 57, .30), (5, 62, .34), (7, 57, .30), (11, 60, .34), (13, 64, .38), (14, 60, .34), (15, 57, .32)): M.poe(tom(m), som(c, k), g, -.35 + .1 * (k % 7), .12)
        for k in range(0, 16, 2): M.poe(CH, som(c, k + 1 * (k % 4 == 2) * 0), .13 if k % 4 else .08, .4)
        r = raiz[c]
        for k, d, m in ((0, 2.6, 0), (3, 2.4, 0), (6, 1.8, 0), (8, 1.8, 0), (10, 1.8, 3), (12, 3.6, 0 if c % 2 else -2)): M.poe(grave(r + m, d * s), som(c, k), .62)
        if c >= 1:   # gancho: corneta seca em cima do tresillo
            G = ((0, 81), (3, 81), (6, 84), (8, 83), (11, 81), (14, 76)) if c % 2 else ((0, 81), (3, 79), (6, 76), (10, 79), (12, 81), (14, 83))
            for k, m in G: M.poe(metal(m - 12), som(c, k), .40, .3, .28); M.poe(metal(m - 5, .14), som(c, k), .20, -.4, .28); 
            if c >= 3:
                for k, m in G: M.poe(metal(m - 24, .16), som(c, k), .26, 0, .1)
        if c >= 2:
            for k in (4, 12): M.poe(PA, som(c, k), .42, 0, .25)
        for k, m in (((2, 69), (14, 72)) if c % 2 else ((6, 69), (7, 69), (14, 67))): M.poe(voz(m, .15), som(c, k), .5, -.2 + .4 * (k % 2), .3)
        if c >= 3:
            for k, m in ((1, 88), (4, 93), (7, 88), (9, 93), (13, 88)): M.poe(agogo(m), som(c, k), .15, .55, .2)
        if c in (2, 4):
            for j in range(8): M.poe(TC, som(c, 14) + j * s / 4, .22 + .05 * j, .3 * (-1) ** j, .1)
    x = t(1.1); imp = sat(np.sin(fase(30 + 90 * np.exp(-x / .09))) * np.exp(-x / .4), 2) ; M.poe(imp, 0, .9, 0, .2); M.poe(imp, C * 4 * b, 1.0, 0, .3); M.poe(TC, C * 4 * b, .8, 0, .8); M.poe(metal(69, .4), C * 4 * b, .5, 0, .7); M.fim(p + '/funk_edit.wav', forca=1.7, dec=.9, cor=(-6, 1, 4, 7))
def riso(p):   # triste e doce, 84 bpm: cavaquinho dedilhado, colchão e um surdo distante
    b = 60 / 84; A = [([57, 60, 64, 69], 45), ([53, 57, 60, 69], 41), ([55, 60, 64, 67], 48), ([55, 59, 62, 67], 43)]; M = Mix(8 * 4 * b)
    for c in range(8):
        ac, bx = A[c % 4]; o = c * 4 * b; M.poe(pad([m for m in ac] + [bx + 12], 4 * b + .6, 1000), o, .28, 0, .5)
        for i, k in enumerate((0, 1, 2, 3, 2, 1, 2, 3)): M.poe(corda(ac[k] + 12, 1.1, .3), o + i * b / 2 + R.random() * .008, .34 - .03 * (i % 2), -.25 + .07 * i, .45)
        M.poe(surdo(bx - 0, .9), o, .5, 0, .1); M.poe(surdo(bx, .7), o + 2.5 * b, .3)
        if c >= 4: m = [76, 74, 72, 71][c % 4]; x = t(2.4 * b); v = np.sin(fase(nota(m) * (1 + .006 * np.sin(2 * np.pi * 5 * x) * np.minimum(1, x / .5)))) * np.minimum(1, x / .15) * np.minimum(1, (x[-1] - x) / .4).clip(0); M.poe(v + .25 * fft_f(R.standard_normal(len(x)), 1800, 4000) * .1, o + b, .16, .2, .7)
    M.fim(p + '/fundo_riso.wav', loop=True, dec=2.2, forca=.9, cor=(-3, 0, 1, 8))
def evento(p):   # samba-funk alegre, 112 bpm: surdo, tamborim, pandeiro, cavaco e metais
    b = 60 / 112; s = b / 4; A = [([62, 66, 69, 73], 38), ([59, 62, 66, 69], 35), ([64, 67, 71, 74], 40), ([57, 61, 64, 67], 33)]; M = Mix(8 * 4 * b); CH = chimbal(.08, .025); TC = tcha(.12)
    TAM = (0, 2, 3, 5, 7, 8, 10, 12, 14, 15); CAV = (0, 3, 4, 6, 8, 11, 12, 14)
    for c in range(8):
        ac, bx = A[c % 4]; o = c * 16 * s
        for q in range(2): M.poe(surdo(40, .35), o + q * 8 * s, .4); M.poe(surdo(35, .7), o + (q * 8 + 4) * s, .85); M.poe(surdo(38, .3), o + (q * 8 + 7) * s, .35)
        for k in TAM: M.poe(tom(81, .06), o + k * s, .24 if k % 4 else .16, .45, .1)
        for k in range(16): M.poe(CH, o + k * s + (.006 if k % 4 == 1 else 0), (.2, .07, .1, .15)[k % 4], -.4)
        for k in CAV:
            for i, m in enumerate(ac): M.poe(corda(m + 12, .22, .8), o + k * s + i * .006, .13, -.2 + .1 * i, .15)
        for k, m in ((0, 0), (3, 0), (6, 7), (8, 0), (11, 7), (14, 12)): M.poe(grave(bx + m, 1.7 * s, 1.4), o + k * s, .3)
        if c % 2: 
            for k, d in ((0, 1.4), (3, 1.4), (6, 3.5), (12, 1), (14, 1.4)):
                for m in (ac[1] + 12, ac[2] + 12, ac[3] + 12): M.poe(metal(m, d * s), o + k * s, .11, .1, .3)
        for k in (4, 12): M.poe(palma(), o + k * s, .2, 0, .25)
    M.fim(p + '/fundo_evento.wav', loop=True, dec=1.0, forca=1.2, cor=(-7, 0, 3, 5))
def monstro(p):   # tensão, 96 bpm: grave que respira, tambor gigante, cordas em semitom e alarme
    b = 60 / 96; M = Mix(8 * 4 * b); 
    for c in range(8):
        o = c * 4 * b; r = [26, 26, 27, 25][c % 4]; x = t(4 * b + .3); y = serra(nota(r), len(x), (-14, 0, 13)) + .6 * serra(nota(r + 12), len(x), (-9, 9)); M.poe(sat(fft_f(y, 0, 420) * (.6 + .4 * np.sin(2 * np.pi * x / (2 * b))) * np.minimum(1, x / .05) * np.minimum(1, (x[-1] - x) / .2).clip(0), 1.6), o, .5, 0, .15)
        if c % 2 == 0: z = t(2.6); br = sat(fft_f(sum(serra(nota(m), len(z), (-8, 8)) for m in (r + 12, r + 19, r + 24)), 60, 1500) * np.minimum(1, z / .03) * np.exp(-z / 1.0), 2.2); M.poe(br, o, .55, 0, .6)
        for k, g in ((0, 1), (1.5, .55), (2, .8), (3, .6), (3.5, .7), (3.75, .5)): M.poe(sat(tom(33, .6) * 1.2 + .5 * bumbo(.6, 120, 38), 1.5), o + k * b, .62 * g, -.2 + .1 * k, .35)
        for i in range(16):
            n = int(b / 4 * SR); m = r + 36 + (1 if i % 4 in (1, 2) else 0) + (3 if c >= 4 and i % 8 > 5 else 0); q = t(b / 4); M.poe(fft_f(serra(nota(m), n, (-7, 7)), 300, 2600) * np.exp(-q / .07) * np.minimum(1, q / .004), o + i * b / 4, .2 + .1 * (i % 4 == 0), .35 * (-1) ** i, .25)
    M.fim(p + '/fundo_monstro.wav', loop=True, dec=2.4, forca=1.4, cor=(-7, 0, 7, 12))
def tensao(p): x = sobe(2.2); M = Mix(2.2); M.poe(x, 0, .8, 0, .3); M.fim(p + '/sobe.wav')
if __name__ == '__main__':
    p = sys.argv[1]; funk(p); riso(p); evento(p); monstro(p); tensao(p)
