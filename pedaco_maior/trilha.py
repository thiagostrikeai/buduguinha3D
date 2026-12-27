# Trilha original de "O Pedaço Maior": um tema só (o do picolé), que muda com a cena.
# instrumentos: "MS Basic.sf3" do MuseScore (licenca MIT), em github.com/musescore/MuseScore share/sound
# maior = os irmãos crianças | menor = o irmão vilão. uso: python3 trilha.py <MS Basic.sf3> [saida.wav]
import sys, os, random, wave, numpy as np, tinysoundfont as T
from scipy.signal import fftconvolve, butter, sosfilt
SF = sys.argv[1]; AQUI = os.path.dirname(os.path.abspath(__file__)); OUT = sys.argv[2] if len(sys.argv) > 2 else AQUI + "/musica.wav"
SR, FIM = 44100, 173.9; N = int(SR * FIM); random.seed(7)
# nome: (banco, programa, dB, reverb, pan)
I = dict(piano=(0,0,0,.30,-.1), celesta=(0,8,-1,.4,.3), glock=(0,9,-7,.4,.35), caixinha=(0,10,1,.45,.1), violao=(0,24,0,.25,-.25),
 cello=(0,42,0,.4,.2), baixo=(0,43,0,.25,.25), trem=(0,44,-3,.35,-.1), pizz=(0,45,1,.3,.15), harpa=(0,46,0,.4,-.35), timp=(0,47,0,.35,0),
 rapida=(0,48,-2,.25,.1), cordas=(0,49,-1,.4,-.05), coro=(0,52,-4,.55,0), tromb=(0,57,-4,.35,.3), tuba=(0,58,-3,.3,.25), trompa=(0,60,-2,.45,-.3),
 fagote=(0,70,-1,.3,.2), clarinete=(0,71,-2,.35,-.15), flauta=(0,73,-3,.4,-.2), taiko=(0,116,2,.3,0), perc=(128,48,-3,.35,0))
EV = {k: [] for k in I}; CC = {k: [] for k in I}
P = {'C':0,'Db':1,'C#':1,'D':2,'Eb':3,'E':4,'F':5,'F#':6,'Gb':6,'G':7,'Ab':8,'A':9,'Bb':10,'B':11}
def m(n): return n if isinstance(n, int) else P[n[:-1]] + 12 * (int(n[-1]) + 1)
def nota(i, t, d, n, v=70, hum=.008):
    for x in (n.split() if isinstance(n, str) else [n]):
        a = max(0, t + (random.uniform(-hum, hum) if t > .05 else 0))
        EV[i].append((a, d, m(x), max(1, min(127, int(v + random.uniform(-4, 4))))))
def cresce(i, t0, t1, a, b, fica=False):
    for k in range(41): CC[i].append((t0 + (t1 - t0) * k / 40, int(a + (b - a) * k / 40)))
    if not fica: CC[i].append((t1 + .9, 110))
class S:
    def __init__(s, t0, t1, n): s.t0, s.b = t0, (t1 - t0) / n
    def __call__(s, b): return s.t0 + b * s.b
    def n(s, i, b, d, n, v=70): nota(i, s(b), d * s.b * .97, n, v)
MAIOR = [(0,.5,'A4'),(.5,.5,'C5'),(1,1,'F5'),(2,.5,'E5'),(2.5,.5,'D5'),(3,1,'C5'),(4,.5,'D5'),(4.5,.5,'F5'),(5,1,'A5'),(6,.5,'G5'),(6.5,.5,'E5'),(7,1,'F5')]
MENOR = [(0,.5,'F4'),(.5,.5,'A4'),(1,1,'D5'),(2,.5,'C5'),(2.5,.5,'Bb4'),(3,1,'A4'),(4,.5,'Bb4'),(4.5,.5,'D5'),(5,1,'F5'),(6,.5,'E5'),(6.5,.5,'C#5'),(7,1,'D5')]
def tema(s, i, b0, lista, v=75, oit=0, de=0, ate=99, esc=1):
    for b, d, n in lista:
        if de <= b < ate: nota(i, s(b0 + (b - de) * esc), d * esc * s.b * 1.02, m(n) + 12 * oit, v + (6 if d >= 1 else 0))
def acorde(s, i, lst, v=60):
    for b, d, n in lst: s.n(i, b, d, n, v)
def pancada(t, f=1.0, prato=True):
    nota('taiko', t, 1.2, 'D2 A1', 118 * f, 0); nota('timp', t, 1.2, 'D2', 112 * f, 0); nota('tromb', t, .45, 'D2 D3', 105 * f, 0); nota('tuba', t, .5, 'D1', 110 * f, 0)
    if prato: nota('perc', t, 2, 49, 92 * f, 0)
def batalha(s, b0, voltas, v=88, tambor=True):
    for r in range(voltas):
        o = b0 + r * 8
        for b, d, raiz in ((0,2,'D'),(2,2,'F'),(4,2,'Bb'),(6,1,'A'),(7,1,'D')):
            k = m(raiz + ('2' if raiz in ('A','Bb') else '3'))
            for q in range(d * 4):
                s.n('rapida', o + b + q / 4, .2, [k, k, k + 7, k, k + 12, k, k + 7, k][q % 8], v + (14 if q % 4 == 0 else 0))
            s.n('baixo', o + b, d * .95, k - 12, v)
        if tambor:
            for q, f in ((0,1),(.75,.6),(1.5,.8),(2,.9),(3,.7),(3.5,.85),(4,1),(4.75,.6),(5.5,.8),(6,.9),(6.5,.7),(7,.85),(7.5,.8),(7.75,.7)): s.n('taiko', o + q, .5, 'D2' if f > .75 else 'A2', 104 * f)

# 1. a briga (0-13,3): tema do irmão, menor, metais e tambores
a = S(0, 12.72, 24); batalha(a, 0, 3)
tema(a, 'trompa', 0, MENOR, 88); tema(a, 'trompa', 8, MENOR, 92); tema(a, 'tromb', 8, MENOR, 78, -1); tema(a, 'trompa', 16, MENOR, 100); tema(a, 'tromb', 16, MENOR, 92, -1)
for b in (8, 16): a.n('coro', b, 2, 'D4 F4 A4', 80); a.n('coro', b + 2, 2, 'C4 F4 A4', 80); a.n('coro', b + 4, 2, 'D4 F4 Bb4', 84); a.n('coro', b + 6, 1, 'C#4 E4 A4', 84); a.n('coro', b + 7, 1, 'D4 F4 A4', 84)
for t, f in ((0, 1), (5.2, .8), (9.42, .85), (10.95, .95), (11.78, .95), (12.74, 1.05)): pancada(t, f)
# 2. o picolé na guerra: graça (caixinha de música + pizzicato)
b = S(13.8, 18.3, 9.5); tema(b, 'caixinha', 0, MAIOR, 92, 1)
for q, n in enumerate(('F2','C3','C2','G2','Bb2','F3','C3','F2')): b.n('pizz', q, .4, n, 84); b.n('pizz', q + .5, .3, ('A3 C4','A3 C4','G3 C4','G3 C4','Bb3 D4','Bb3 D4','Bb3 E4','A3 C4')[q], 66)
for q, n in ((8, 'C3'), (8.5, 'E3'), (9, 'F3')): b.n('fagote', q, .4, n, 88)
nota('trem', 19.2, 1.28, 'A4 E5', 60); cresce('trem', 19.2, 20.45, 50, 120)          # olha... e TRAVA (silêncio)
c = S(22.3, 25.9, 6); acorde(c, 'cordas', [(0, 6, 'D3 A3 F4')], 48); tema(c, 'piano', 0, MENOR, 58, 0, 0, 2, 2); c.n('piano', 4.3, 1.7, 'A3 C4', 48)
# 3. o pai: marcha orgulhosa que murcha em "o segundo"
d = S(25.98, 29.6, 7)
for q in range(7): d.n('tuba', q, .5, 'Bb1' if q % 2 == 0 else 'F2', 78); d.n('perc', q, .2, 38, 44); d.n('perc', q + .5, .2, 38, 30); d.n('perc', q + .75, .2, 38, 32)
for q, l, n in ((0,.75,'F4 D4'),(.75,.25,'F4 D4'),(1,1.5,'Bb4 F4'),(2.5,.5,'C5 F4'),(3,1.5,'D5 Bb4'),(4.5,.5,'C5 A4'),(5,2,'F5 D5')): d.n('trompa', q, l, n, 86)
for t, n in ((29.8, 'Bb2'), (30.08, 'A2'), (30.34, 'Ab2')): nota('fagote', t, .27, n, 92); nota('tromb', t, .27, n, 62)
e = S(30.6, 35.0, 8); acorde(e, 'cordas', [(0,2,'G3 Bb3 D4'),(2,2,'F3 A3 D4'),(4,2,'Eb3 Bb3 G4'),(6,2,'F3 C4 A4')], 62); acorde(e, 'cello', [(0,2,'G2'),(2,1,'F2'),(3,1,'D3'),(4,2,'Eb3'),(6,2,'F3')], 72)
f = S(35.06, 37.5, 4); acorde(f, 'cordas', [(0,2,'Bb3 D4 F4'),(2,2,'C4 E4 G4')], 74); acorde(f, 'trompa', [(0,1,'F4'),(1,1,'Bb4'),(2,2,'C5')], 72)
for q in range(16): f.n('harpa', q / 4, .5, ['Bb3','D4','F4','Bb4','D5','F5','Bb5','D6','C4','E4','G4','C5','E5','G5','C6','E6'][q], 66)
for t, n in ((37.6,'A5'),(37.95,'F5'),(38.3,'D5'),(38.65,'E5'),(39.0,'C#5'),(39.4,'A4')): nota('celesta', t, .9, n, 74)
nota('cordas', 37.6, 2.3, 'D3 A3', 44)
nota('trem', 40.0, 3.5, 'A3 C#4 E4 Bb4', 78); cresce('trem', 40.0, 43.5, 40, 122); nota('baixo', 40.0, 3.5, 'A1', 74)
for t in (40, 40.9, 41.65, 42.3, 42.8, 43.2): nota('taiko', t, .4, 'A1', 60 + (t - 40) * 10)
g = S(44.3, 49.2, 7)
for q, n in ((0,'D4'),(1,'A3'),(2,'F3')): g.n('piano', q, 1.6, n, 50)
tema(g, 'piano', 3, MENOR, 54, 1, 0, 2, 1.0); nota('piano', 47.95, .5, 'C5', 62); nota('piano', 48.42, 1.1, 'A4', 58); nota('cordas', 46.1, 3.2, 'D3 F3', 40)
nota('timp', 49.62, 1, 'D2', 84); nota('piano', 49.62, 1.1, 'D1 D2', 72)              # a porta fecha
# 4. nasce o Buduguinha: brincadeira em fá maior
h = S(50.68, 61.9, 24)
for r in range(2):
    for q, n in enumerate(('F2','C3','C2','G2','Bb2','F3','C3','F2')): h.n('pizz', r * 8 + q, .4, n, 82); h.n('pizz', r * 8 + q + .5, .3, ('A3 C4','A3 C4','G3 C4','G3 C4','Bb3 D4','Bb3 D4','Bb3 E4','A3 C4')[q], 62)
tema(h, 'glock', 0, MAIOR, 78, 1); tema(h, 'flauta', 0, MAIOR, 78); tema(h, 'fagote', 8, MAIOR, 90, -2); tema(h, 'clarinete', 8, MAIOR, 62)
acorde(h, 'cordas', [(16,2,'F3 A3 C4'),(18,2,'E3 G3 C4'),(20,2,'D3 F3 Bb3'),(22,1,'C#3 E3 A3'),(23,1,'D3 F3 A3')], 56); tema(h, 'clarinete', 16, MENOR, 76)
# 5. a montanha: sobe, fica lindo, passa do ponto
i = S(61.98, 65.9, 8)
for q, n in enumerate(('D2','E2','F2','G2','A2','Bb2','C3','C#3')): i.n('baixo', q, 1, n, 78); i.n('cello', q, 1, m(n) + 12, 72)
for q in range(32): i.n('rapida', q / 4, .22, [62,65,69,74][q % 4] + (q // 8) * (2 if q < 24 else 1), 56 + q)
nota('perc', 64.9, 1, 59, 50)
nota('coro', 65.92, 1.95, 'D4 F#4 A4 D5', 104, 0); nota('cordas', 65.92, 1.95, 'D3 A3 F#4 D5', 96, 0); nota('trompa', 65.92, 1.9, 'D4 A4', 92, 0); nota('perc', 65.92, 2, 49, 78, 0); nota('timp', 65.92, 1, 'D2', 96, 0)
for q in range(14): nota('harpa', 65.95 + q * .07, .8, [62,66,69,74,78,81,86,90,86,81,78,74,69,66][q], 76)
nota('trem', 67.85, 1.5, 'D4 Eb4 A4 Bb4', 92); cresce('trem', 67.85, 69.3, 50, 127); nota('coro', 67.85, 1.45, 'D4 Eb4 Ab4', 92); nota('tuba', 67.85, 1.5, 'D1', 90)
j = S(69.4, 70.95, 4)
for q in range(16): j.n('rapida', q / 4, .2, [38,38,45,38,39,39,46,39][q % 8], 96 + (10 if q % 4 == 0 else 0)); 
for q in range(8): j.n('taiko', q / 2, .3, 'D2', 84 + q * 3)
nota('timp', 71.0, 1.2, 'D2', 104, 0)
k = S(71.7, 74.4, 4); tema(k, 'piano', 0, MAIOR, 56, 0, 0, 2, 1.5); k.n('piano', 3, 1, 'E5', 46); acorde(k, 'cordas', [(0, 4, 'D3 A3')], 36)   # tema pela metade
# 6. ele está vivo: suspense
l = S(74.58, 80.5, 12); nota('baixo', 74.6, 5.9, 'D1 D2', 82); cresce('baixo', 74.6, 80.4, 70, 125)
for q in range(12): l.n('taiko', q, .3, 'D2', 52 + q * 5); (q > 7) and l.n('taiko', q + .5, .3, 'A2', 60 + q * 4)
tema(l, 'trompa', 3, MENOR, 66, -1, 0, 4); nota('trem', 77.6, 2.9, 'D4 F4 A4', 80); cresce('trem', 77.6, 80.45, 30, 125); nota('perc', 79.3, 1.2, 59, 62)
# 7. a luta
u = S(80.54, 92.94, 28); pancada(80.54, 1.05)
acorde(u, 'coro', [(0,4,'D4 F4 A4 D5'),(4,3,'Bb3 D4 F4 Bb4')], 100); acorde(u, 'cordas', [(0,4,'D3 A3 F4'),(4,3,'Bb2 F3 D4')], 86); tema(u, 'trompa', 0, MENOR, 92, 0, 0, 7)
for q in (0, 1, 2, 3, 4, 5, 6, 6.25, 6.5, 6.75): u.n('taiko', q, .4, 'D2', 96)
batalha(u, 7, 2, 98); u2 = S(u(23), 92.94, 5)
tema(u, 'trompa', 7, MENOR, 108); tema(u, 'tromb', 7, MENOR, 98, -1); tema(u, 'trompa', 15, MENOR, 106); tema(u, 'tromb', 15, MENOR, 98, -1)
acorde(u, 'coro', [(7,2,'D4 F4 A4 D5'),(9,2,'C4 F4 A4'),(11,2,'D4 F4 Bb4'),(13,1,'C#4 E4 A4'),(14,1,'D4 F4 A4'),(15,4,'D4 F4 A4 D5'),(19,4,'D4 F4 Bb4 D5')], 100)
for q in range(20): u2.n('rapida', q / 4, .2, 38 + [0,0,7,0][q % 4] + q // 4, 100)
for q in range(10): u2.n('taiko', q / 2, .3, 'D2', 80 + q * 4)
for t in (89.35, 90.5, 91.65): pancada(t, .9)
pancada(92.94, 1.05)
# 8. "Pai, olha": violoncelo sozinho; o fogo do pai apaga e a música também
n_ = S(93.9, 99.2, 8); tema(n_, 'cello', 0, MENOR, 84, -1); acorde(n_, 'cordas', [(0,2,'D3 F3 A3'),(2,2,'C3 F3 A3'),(4,2,'Bb2 F3 D4'),(6,1,'A2 E3 C#4'),(7,1,'D3 A3')], 46)
nota('piano', 95.7, .5, 'C5', 58); nota('piano', 96.15, 1.3, 'A4', 54)
nota('cordas', 99.24, 3.4, 'D3 A3 F4', 60); cresce('cordas', 99.6, 102.6, 110, 8); nota('piano', 99.3, 1.4, 'F4', 50); nota('piano', 100.5, 1.4, 'E4', 44); nota('piano', 101.7, 1.6, 'D4', 38)
# 9. o fogo perde o controle
o = S(103.12, 108.32, 12); pancada(103.12, .85)
for q in range(48): o.n('rapida', q / 4, .2, 38 + (q // 8) + [0,0,7,0][q % 4], 84 + q * .6)
for q in range(12): o.n('taiko', q, .4, 'D2', 80 + q * 3)
acorde(o, 'coro', [(0,4,'D4 F4 A4'),(4,4,'Eb4 G4 Bb4'),(8,4,'F4 Ab4 C5')], 98); acorde(o, 'tromb', [(0,4,'D3 A3'),(4,4,'Eb3 Bb3'),(8,4,'F3 C4')], 84); cresce('coro', 103.2, 108.2, 80, 127); pancada(108.34, 1)
# 10. "ele estava chorando": tema bem devagar
q_ = S(109.3, 116.2, 8); tema(q_, 'piano', 0, MAIOR, 62); acorde(q_, 'cordas', [(0,2,'D3 A3 F4'),(2,2,'C3 G3 E4'),(4,2,'Bb2 F3 D4'),(6,2,'C3 G3 Bb3')], 50); acorde(q_, 'cello', [(0,2,'D3'),(2,2,'C3'),(4,2,'Bb2'),(6,1.9,'C3')], 60)
# 11. fala com quem assiste, joinha, mil luzes
r_ = S(116.3, 122.55, 14)
for z, (x, bx) in enumerate(((['F3','A3','C4','F4'],'F2'),(['E3','G3','C4','E4'],'E2'),(['D3','F3','A3','D4'],'D2'),(['Bb2','F3','Bb3','D4'],'Bb1'),(['F3','A3','C4','F4'],'F2'),(['E3','G3','C4','E4'],'C2'),(['C3','G3','C4','E4'],'C2'))):
    for w in range(8): r_.n('piano', z * 2 + w / 4, .3, x[[0,1,2,3,2,3,2,1][w]], 60 + z * 5)
    r_.n('pizz', z * 2, .5, bx, 78 + z * 4)
    if z > 2: r_.n('cordas', z * 2, 2, ' '.join(x[1:]), 46 + z * 6)
nota('timp', 121.2, .6, 'C2', 88); nota('perc', 121.3, 1.2, 59, 56)
nota('glock', 122.72, 1.2, 'C7', 84); nota('celesta', 122.72, 1.2, 'C6', 90)
for w in range(20): nota('harpa', 123.5 + w * .036, .7, [53,57,60,65,69,72,77,81,84,89][w // 2] + (w % 2) * 2, 60 + w * 2)
v_ = S(124.2, 128.0, 8); nota('perc', 124.2, 2.5, 49, 96, 0); nota('timp', 124.2, 1, 'F2', 110, 0)
tema(v_, 'trompa', 0, MAIOR, 104, -1); tema(v_, 'cordas', 0, MAIOR, 104); tema(v_, 'flauta', 0, MAIOR, 84, 1); tema(v_, 'glock', 0, MAIOR, 70, 1)
acorde(v_, 'coro', [(0,2,'F4 A4 C5'),(2,2,'E4 G4 C5'),(4,2,'D4 F4 Bb4'),(6,2,'E4 G4 Bb4')], 98); acorde(v_, 'baixo', [(0,2,'F1 F2'),(2,2,'E2'),(4,2,'Bb1'),(6,2,'C2')], 96)
for w in range(5): v_.n('taiko', w, .4, 'F2', 88)
nota('trem', 126.8, 1.2, 'G4 Bb4 E5', 74)
# 12. hora de atacar... com água morna
nota('baixo', 128.05, 2.7, 'A1', 84); nota('trem', 128.05, 2.75, 'A3 E4 Bb4', 80); cresce('trem', 128.05, 130.8, 50, 122)
for t in (128.05, 128.55, 129.05, 129.45, 129.85, 130.15, 130.45, 130.65): nota('taiko', t, .3, 'A1', 70 + (t - 128) * 13)
for w, z in enumerate((81, 86, 90)): nota('celesta', 130.86 + w * .1, .7, z, 82)
nota('trompa', 131.4, .6, 'A3 D4', 84); nota('timp', 131.4, .6, 'D2', 80)
x_ = S(132.2, 136.3, 8); tema(x_, 'fagote', 0, MAIOR, 88, -2)
for w, z in enumerate(('F2','C3','C2','G2','Bb2','F3','C3','F2')): x_.n('pizz', w, .4, z, 80); x_.n('pizz', w + .5, .3, ('A3 C4','A3 C4','G3 C4','G3 C4','Bb3 D4','Bb3 D4','Bb3 E4','A3 C4')[w], 58)
for w in range(12): nota('harpa', 136.4 + w * .055, .8, [60,64,67,70,72,76,79,82,84,88,91,94][w], 58 + w * 2)
# 13. o abraço e a lembrança
nota('cordas', 137.08, 1.5, 'Bb2 F3 D4 A4 F5', 104, .003); nota('trompa', 137.08, 1.5, 'Bb3 F4', 78); nota('coro', 137.08, 1.5, 'D4 F4 A4', 76); nota('baixo', 137.08, 1.5, 'Bb1', 90)
y_ = S(138.62, 143.66, 8); tema(y_, 'caixinha', 0, MAIOR, 98, 1); acorde(y_, 'cordas', [(0,2,'F3 C4 A4'),(2,2,'E3 C4 G4'),(4,2,'D3 Bb3 F4'),(6,1,'C3 Bb3 E4'),(7,1,'F3 C4 A4')], 42)
for w, z in enumerate(('F3','C4','E3','C4','Bb2','F3','C3','F3')): y_.n('harpa', w, .9, z, 56)
z_ = S(143.7, 147.0, 6); acorde(z_, 'cordas', [(0,2,'Bb2 F3 D4 Bb4'),(2,2,'A2 F3 C4 A4'),(4,2,'G2 D3 Bb3 G4')], 78); acorde(z_, 'flauta', [(0,1,'F5'),(1,1,'D5'),(2,1,'E5'),(3,1,'C5'),(4,2,'D5')], 74); cresce('cordas', 143.8, 146.9, 118, 70)
# 14. o pai de joelhos; ele não perdoou
A_ = S(147.1, 154.0, 10); acorde(A_, 'cello', [(0,1,'D3'),(1,1,'F3'),(2,2,'A3'),(4,1,'G3'),(5,1,'F3'),(6,2,'E3'),(8,2,'D3')], 84); acorde(A_, 'cordas', [(0,2,'D3 F3 A3'),(2,2,'Bb2 F3 D4'),(4,2,'G2 D3 Bb3'),(6,2,'A2 E3 A3'),(8,1.9,'D3 F3 A3')], 44)
nota('piano', 149.0, .6, 'C5', 54); nota('piano', 149.55, 1.4, 'A4', 52)
# 15. a cadeira vazia: violão, esperança
B_ = S(154.14, 161.1, 14)
for z, (x, bx) in enumerate(((['C4','F4','A4'],'F2'),(['C4','E4','G4'],'E2'),(['A3','D4','F4'],'D2'),(['Bb3','D4','F4'],'Bb2'),(['C4','F4','A4'],'F2'),(['Bb3','D4','F4'],'Bb2'),(['Bb3','C4','E4'],'C3'))):
    B_.n('violao', z * 2, 1.9, bx, 80)
    for w in range(1, 8): B_.n('violao', z * 2 + w / 4, .6, x[[0,1,2,1][w % 4]], 60)
tema(B_, 'clarinete', 6, MAIOR, 70); B_.n('glock', 13, 1, 'C6', 56)
nota('cordas', 161.2, 1.75, 'C3 G3 C4 F4', 66); cresce('cordas', 161.2, 162.9, 50, 115); nota('celesta', 163.0, 1.4, 'F5 A5', 56); nota('cordas', 162.98, 1.6, 'F2 C3 A3', 44)
# 16. o pedaço maior: o tema inteiro, devagar, e fecha em "Você lembrou"
C_ = S(165.18, 172.38, 8); tema(C_, 'piano', 0, MAIOR, 74); tema(C_, 'caixinha', 0, MAIOR, 66, 1)
acorde(C_, 'piano', [(0,2,'F3 C4'),(2,2,'E3 C4'),(4,2,'D3 Bb3'),(6,1,'C3 Bb3'),(7,1.2,'F2 C3 A3')], 56)
acorde(C_, 'cordas', [(2,2,'E3 G3 C4'),(4,2,'D3 F3 Bb3'),(6,1,'C3 G3 Bb3 E4'),(7,1.1,'F2 C3 A3 F4 C5')], 60); cresce('cordas', 167.0, 171.5, 60, 122); tema(C_, 'cello', 4, MAIOR, 78, -1, 4, 8)
nota('trem', 172.35, 1.5, 'D3 A3 D4 F4 A4', 96); cresce('trem', 172.35, 173.85, 40, 127); nota('coro', 172.4, 1.45, 'D4 A4 D5', 104); cresce('coro', 172.4, 173.85, 40, 127); nota('perc', 172.7, 1.2, 59, 70)   # cresce e emenda na pancada do começo

def toca(nome):
    bk, pr, db, rv, pan = I[nome]; s = T.Synth(samplerate=SR, gain=-12); f = s.sfload(SF); ch = 9 if bk == 128 else 0
    s.program_select(ch, f, bk, pr, bk == 128) if bk == 128 else s.program_select(ch, f, bk, pr)
    L = [(0, 0, 'c', 110, 0)]  # (tempo, ordem, tipo, valor, força)
    for t, d, n, v in EV[nome]: L += [(t, 2, 'on', n, v), (t + max(.05, d) - .004, 1, 'off', n, 0)]
    L += [(t, 0, 'c', v, 0) for t, v in CC[nome]]; L.sort(key=lambda x: (x[0], x[1])); L = [(min(N, int(x[0] * SR)),) + x[2:] if len(x) == 5 and x[1] in (0, 1, 2) else x for x in L]
    out = np.zeros((N, 2), np.float32); p = 0
    for at, k, x, v in L:
        if at > p: out[p:at] = np.frombuffer(s.generate(at - p), np.float32).reshape(-1, 2); p = at
        if k == 'on': s.noteon(ch, x, v)
        elif k == 'off': s.noteoff(ch, x)
        else: s.control_change(ch, 11, x)
    if p < N: out[p:] = np.frombuffer(s.generate(N - p), np.float32).reshape(-1, 2)
    out *= 10 ** (db / 20); out[:, 0] *= 1 - max(0, pan) * .7; out[:, 1] *= 1 + min(0, pan) * .7
    return out, rv
# cada instrumento é igualado pela força média das suas notas; a tabela diz quanto fica à frente ou atrás
ALVO = dict(piano=-21, celesta=-23, glock=-27, caixinha=-21, violao=-22, cello=-20, baixo=-22, trem=-24, pizz=-22, harpa=-24, timp=-19, rapida=-22, cordas=-22,
  coro=-22, tromb=-21, tuba=-23, trompa=-19, fagote=-21, clarinete=-23, flauta=-25, taiko=-17, perc=-23)
seco = np.zeros((N, 2), np.float32); env = np.zeros((N, 2), np.float32)
for nome in I:
    if not EV[nome]: continue
    x, rv = toca(nome); q = (x[: N // 4410 * 4410] ** 2).mean(1).reshape(-1, 4410).mean(1); q = q[q > q.max() * 3e-3]
    x *= 10 ** (ALVO[nome] / 20) / np.sqrt(q.mean()); seco += x; env += x * rv
    print(f"{nome:10s} notas {len(EV[nome]):4d}  pico {np.abs(x).max():.2f}")
g_ = np.random.default_rng(3); L_ = int(2.4 * SR); tt = np.arange(L_) / SR
ir = g_.standard_normal((L_, 2)) * np.exp(-tt / .42)[:, None]; ir = sosfilt(butter(2, [180, 5200], 'band', fs=SR, output='sos'), ir, axis=0); ir[: int(.018 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
rev = np.stack([fftconvolve(env[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
y = seco + rev * .9; y = sosfilt(butter(2, 32, 'high', fs=SR, output='sos'), y, axis=0); 
r = lambda a, b: 20 * np.log10(np.sqrt((y[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
# força de cada cena (dB): (começo, fim, alvo). a luta e as mil luzes em cima, as lembranças embaixo
CENAS = [(0,13.3,-16),(13.7,19.05,-21),(19.2,20.5,-21),(22.3,25.9,-22),(25.98,30.55,-19),(30.6,35,-20),(35.06,37.5,-19),(37.6,39.9,-21),(40,43.6,-20),(44.3,50.5,-21),(50.68,58.1,-21),(58.2,61.9,-20),(61.98,65.85,-19),(65.92,67.75,-14.5),(67.85,71.4,-17),(71.7,74.5,-21),(74.58,80.4,-19),(80.54,83.6,-15),(83.7,88.9,-13),(88.95,93.6,-15),(93.9,99.2,-20),(99.24,102.9,-22),(103.12,108.9,-15.5),(109.3,116.2,-20),(116.3,122.5,-20),(122.7,124.1,-21),(124.2,127.95,-14),(128.05,132.0,-20),(132.2,137.0,-21),(137.08,138.55,-16),(138.62,143.65,-20),(143.7,147.0,-19),(147.1,154.0,-20),(154.14,161.1,-21),(161.2,165.0,-20),(165.18,170.0,-20),(170.1,172.3,-18.5),(172.35,173.9,-15)]
for _ in range(2):
    gx, gy = [], []
    for a, b, alvo in CENAS:
        v = float(np.clip(alvo - r(a, b), -14, 14)); gx += [a + .02, b - .02]; gy += [v, v]
    y *= 10 ** (np.interp(np.arange(N) / SR, gx, gy) / 20)[:, None].astype(np.float32)
y = np.tanh(y * 1.1) / 1.1; y[-int(.02 * SR):] *= np.linspace(1, 0, int(.02 * SR))[:, None]; print("pico", np.abs(y).max())
with wave.open(OUT, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype('<i2').tobytes())
print(" ".join(f"{a:.0f}:{r(a, b):.0f}" for a, b, _ in CENAS))
