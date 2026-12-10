# vila_feudal.py: gera assets/cenarios/vila_feudal.json (vila do Japão feudal) no mesmo formato das places.
# Uso: python vila_feudal.py   (rode de novo depois de mudar algo; a semente fixa deixa sempre igual)
# Mapa (studs, Y para cima): praça de pedra em volta de (0, 0); portal torii em z=-28; pagode de 5 andares em z=-70;
# ruas de casas dos dois lados (x = ±34 a ±90); muro com telhado no fundo; montanhas-pilar em z < -170; neve opcional.
import json, math, os, random

R = random.Random(7)
P = []
LIBERA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'cenarios', 'vila_feudal.json')
MAT = dict(liso=272, neon=288, madeira=512, tabuas=528, ardosia=800, concreto=816, pedra=788, grama=1280, areia=1296, tecido=1312, paralelepipedo=880, granito=832)

def rot(yaw=0, pitch=0, roll=0):
    cy, sy = math.cos(math.radians(yaw)), math.sin(math.radians(yaw))
    cp, sp = math.cos(math.radians(pitch)), math.sin(math.radians(pitch))
    cr, sr = math.cos(math.radians(roll)), math.sin(math.radians(roll))
    Ry = [[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]
    Rx = [[1, 0, 0], [0, cp, -sp], [0, sp, cp]]
    Rz = [[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]]
    mul = lambda A, B: [[sum(A[i][k] * B[k][j] for k in range(3)) for j in range(3)] for i in range(3)]
    M = mul(mul(Ry, Rx), Rz)
    return [M[0][0], M[0][1], M[0][2], M[1][0], M[1][1], M[1][2], M[2][0], M[2][1], M[2][2]]

def tr(px, pz, yaw, x, z):
    c, s = math.cos(math.radians(yaw)), math.sin(math.radians(yaw))
    return px + x * c + z * s, pz - x * s + z * c

def peca(f, s, pos, cor, mat='liso', yaw=0, pitch=0, roll=0, n='Peca', luz=None, tr_=None):
    p = {'f': f, 's': [round(v, 3) for v in s], 'c': [round(v, 4) for v in list(pos) + rot(yaw, pitch, roll)], 'cor': list(cor), 'mat': MAT.get(mat, mat), 'n': n}
    if f == 'bola': p['sm'] = {'tipo': 3, 'esc': [1, 1, 1]}   # elipsoide (bola sem SpecialMesh vira esfera)
    if luz: p['luz'] = luz
    if tr_: p['tr'] = tr_
    P.append(p); return p

def cil_v(diam, alt, pos, cor, mat='madeira', n='Pilar', luz=None):   # cilindro de pé (o do Roblox deita no eixo X)
    return peca('cilindro', [alt, diam, diam], pos, cor, mat, roll=90, n=n, luz=luz)

# ---------- cores ----------
TELHA = (58, 62, 74); TELHA2 = (46, 50, 60); MADEIRA = (92, 58, 38); MADEIRA2 = (120, 78, 48); REBOCO = (236, 228, 210)
VERMELHO = (196, 44, 36); PAPEL = (246, 236, 206); PEDRA = (150, 144, 136); PEDRA2 = (118, 114, 108); PINHO = (44, 82, 52); PINHO2 = (58, 104, 60)

# ---------- chão ----------
peca('bloco', [700, 1, 700], (0, -0.5, 0), (98, 132, 70), 'grama', n='Chao')
peca('bloco', [84, 0.4, 84], (0, 0.05, 0), PEDRA, 'paralelepipedo', n='Praca')
for i in range(-3, 4):   # juntas das lajes
    peca('bloco', [84, 0.05, 0.25], (0, 0.27, i * 12), PEDRA2, 'pedra', n='Junta')
    peca('bloco', [0.25, 0.05, 84], (i * 12, 0.27, 0), PEDRA2, 'pedra', n='Junta')
peca('bloco', [14, 0.3, 260], (0, 0.02, -90), (196, 186, 166), 'areia', n='RuaPagode')
peca('bloco', [260, 0.3, 12], (0, 0.02, 0), (196, 186, 166), 'areia', n='RuaCasas')

# ---------- telhado de abas (4 cunhas + quinas viradas) ----------
def telhado(cx, cy, cz, w, d, h, aba=2.2, cor=TELHA, yaw=0, n='Telhado'):
    W, D = w + 2 * aba, d + 2 * aba
    for lado in range(4):
        ang = yaw + lado * 90
        larg = W if lado % 2 == 0 else D
        prof = (D if lado % 2 == 0 else W) / 2
        x, z = tr(cx, cz, ang, 0, prof / 2)
        peca('cunha', [larg - (lado % 2) * 0.06, h + lado * 0.03, prof], (x, cy + h / 2 + lado * 0.012, z), cor, 'ardosia', yaw=ang + 180, n=n)   # leve diferença entre as abas: evita z-fighting (telhado piscando)
    peca('bloco', [W * 0.18 + 1, 0.6, 0.6], (cx, cy + h + 0.16, cz), TELHA2, 'ardosia', yaw=yaw, n=n + 'Cume')
    for sx in (-1, 1):   # pontas viradas para cima nas quinas
        for sz in (-1, 1):
            x, z = tr(cx, cz, yaw, sx * W / 2, sz * D / 2)
            peca('cunha', [0.7, 1.1, 2.2], (x, cy + 0.35, z), cor, 'ardosia', yaw=yaw + math.degrees(math.atan2(sx, sz)), n=n + 'Ponta')

def faixa_beiral(cx, cy, cz, w, d, cor=MADEIRA, yaw=0):
    peca('bloco', [w + 0.6, 0.5, d + 0.6], (cx, cy - 0.02, cz), cor, 'madeira', yaw=yaw, n='Beiral')

# ---------- pagode ----------
def pagode(cx, cz, andares=5, base=26):
    peca('bloco', [base + 10, 2.4, base + 10], (cx, 1.2, cz), PEDRA2, 'granito', n='PagodeBase')
    for i in range(3):
        peca('bloco', [10, 0.6, 2.4], (cx, 0.3 + i * 0.6, cz + base / 2 + 5 + 3.6 - i * 1.2), PEDRA, 'granito', n='Escada')
    y = 2.4
    for a in range(andares):
        w = base - a * 3.6; h = 7.5 if a == 0 else 6.2
        peca('bloco', [w, h, w], (cx, y + h / 2, cz), (204, 70, 54) if a % 2 == 0 else REBOCO, 'liso', n='PagodeParede')
        for lado in range(4):   # janelas de papel com grade
            for k in (-1, 0, 1):
                x, z = tr(cx, cz, lado * 90, k * w * 0.27, w / 2 + 0.06)
                peca('bloco', [w * 0.17, h * 0.42, 0.15], (x, y + h * 0.55, z), PAPEL, 'liso', yaw=lado * 90, n='Janela')
                peca('bloco', [w * 0.17 + 0.4, 0.3, 0.25], (x, y + h * 0.55 + h * 0.21, z), MADEIRA, 'madeira', yaw=lado * 90, n='Verga')
                peca('bloco', [0.22, h * 0.42, 0.24], (x, y + h * 0.55, z), MADEIRA, 'madeira', yaw=lado * 90, n='Grade')
            x, z = tr(cx, cz, lado * 90, 0, w / 2 + 0.4)
            peca('bloco', [w + 0.8, 0.5, 0.8], (x, y + h - 0.2, z), MADEIRA, 'madeira', yaw=lado * 90, n='Viga')
        faixa_beiral(cx, y + h, cz, w, w)
        telhado(cx, y + h + 0.25, cz, w, w, 2.6, aba=3.2, n='PagodeTelhado')
        for sx in (-1, 1):   # lanternas penduradas nas quinas
            for sz in (-1, 1):
                L = w / 2 + 2.6
                peca('bola', [1.0, 1.3, 1.0], (cx + sx * L, y + h - 0.6, cz + sz * L), (255, 150, 60), 'neon', n='LanternaPagode',
                     luz={'cor': [1, 0.62, 0.3], 'brilho': 1.4, 'raio': 14} if a < 2 else None)
        y += h + 2.6
    cil_v(0.6, 9, (cx, y + 4.5, cz), (196, 160, 70), 'metal' if False else 'liso', n='Agulha')
    for i in range(6):
        cil_v(1.4 - i * 0.12, 0.35, (cx, y + 1.2 + i * 1.1, cz), (196, 160, 70), 'liso', n='Aneis')

# ---------- torii ----------
def torii(cx, cz, larg=18, alt=15, yaw=0):
    for sx in (-1, 1):
        x, z = tr(cx, cz, yaw, sx * larg / 2, 0)
        cil_v(1.6, alt, (x, alt / 2, z), VERMELHO, 'liso', n='ToriiPilar')
        cil_v(2.2, 1.2, (x, 0.6, z), (30, 30, 34), 'liso', n='ToriiPe')
    x, z = tr(cx, cz, yaw, 0, 0)
    peca('bloco', [larg + 3, 1.1, 1.4], (x, alt - 3.2, z), VERMELHO, 'liso', yaw=yaw, n='ToriiNuki')
    peca('bloco', [larg + 7, 1.3, 2.2], (x, alt + 0.1, z), VERMELHO, 'liso', yaw=yaw, n='ToriiKasagi')
    peca('bloco', [larg + 8, 0.7, 2.5], (x, alt + 1.0, z), (34, 30, 32), 'liso', yaw=yaw, n='ToriiTopo')
    for sx in (-1, 1):   # pontas levantadas
        x2, z2 = tr(cx, cz, yaw, sx * (larg / 2 + 4.6), 0)
        peca('cunha', [2.5, 1.2, 2.2], (x2, alt + 1.6, z2), (34, 30, 32), 'liso', yaw=yaw + (90 if sx > 0 else -90), n='ToriiPonta')
    peca('bloco', [2.2, 3.2, 0.5], (x, alt - 1.5, z), (34, 30, 32), 'liso', yaw=yaw, n='ToriiPlaca')

# ---------- casa (machiya de 2 andares) ----------
def casa(cx, cz, yaw, w=14, d=11, andares=2):
    peca('bloco', [w + 1, 0.8, d + 1], (cx, 0.4, cz), PEDRA2, 'granito', yaw=yaw, n='CasaBase')
    y = 0.8
    for a in range(andares):
        h = 7 if a == 0 else 5.6
        ww = w if a == 0 else w * 0.86
        peca('bloco', [ww, h, d * (1 if a == 0 else 0.86)], tr(cx, cz, yaw, 0, 0)[:1] + (y + h / 2,) + tr(cx, cz, yaw, 0, 0)[1:], REBOCO, 'liso', yaw=yaw, n='CasaParede')
        dd = d * (1 if a == 0 else 0.86) / 2 + 0.08
        for k in range(-2, 3):   # vigas de madeira na frente
            x, z = tr(cx, cz, yaw, k * ww / 4.4, dd)
            peca('bloco', [0.45, h, 0.3], (x, y + h / 2, z), MADEIRA, 'madeira', yaw=yaw, n='Viga')
        x, z = tr(cx, cz, yaw, 0, dd)
        peca('bloco', [ww, 0.45, 0.32], (x, y + h - 0.25, z), MADEIRA, 'madeira', yaw=yaw, n='Viga')
        if a == 0:   # portas de correr de madeira e papel
            for k in (-1, 1):
                x, z = tr(cx, cz, yaw, k * ww * 0.2, dd + 0.05)
                peca('bloco', [ww * 0.3, h * 0.72, 0.15], (x, y + h * 0.36, z), MADEIRA2, 'tabuas', yaw=yaw, n='Porta')
            x, z = tr(cx, cz, yaw, 0, dd + 0.06)
            peca('bloco', [ww * 0.14, h * 0.55, 0.15], (x, y + h * 0.3, z), PAPEL, 'liso', yaw=yaw, n='PortaPapel')
            # aba de telhado no térreo
            x, z = tr(cx, cz, yaw, 0, d / 2 + 1.6)
            peca('cunha', [w + 1.5, 1.4, 3.4], (x, y + h + 0.45, z), TELHA, 'ardosia', yaw=yaw + 180, n='Aba')
            # lanterna de papel na porta
            x, z = tr(cx, cz, yaw, ww * 0.42, d / 2 + 1.4)
            peca('bola', [1.1, 1.5, 1.1], (x, y + h - 1.8, z), (255, 120, 60), 'neon', n='LanternaPapel', luz={'cor': [1, 0.55, 0.3], 'brilho': 1.2, 'raio': 12})
        else:   # janelas com grade e varanda
            for k in (-1, 1):
                x, z = tr(cx, cz, yaw, k * ww * 0.25, dd + 0.05)
                peca('bloco', [ww * 0.3, h * 0.5, 0.12], (x, y + h * 0.5, z), PAPEL, 'liso', yaw=yaw, n='Janela')
                for g in range(-2, 3):
                    x2, z2 = tr(cx, cz, yaw, k * ww * 0.25 + g * ww * 0.06, dd + 0.12)
                    peca('bloco', [0.15, h * 0.5, 0.12], (x2, y + h * 0.5, z2), MADEIRA, 'madeira', yaw=yaw, n='Grade')
            x, z = tr(cx, cz, yaw, 0, dd + 1.0)
            peca('bloco', [ww * 0.9, 0.3, 2.0], (x, y + 0.2, z), MADEIRA2, 'tabuas', yaw=yaw, n='Varanda')
            x, z = tr(cx, cz, yaw, 0, dd + 1.9)
            peca('bloco', [ww * 0.9, 0.25, 0.25], (x, y + 1.6, z), MADEIRA, 'madeira', yaw=yaw, n='Parapeito')
            for g in range(-5, 6):
                x2, z2 = tr(cx, cz, yaw, g * ww * 0.08, dd + 1.9)
                peca('bloco', [0.2, 1.5, 0.2], (x2, y + 0.9, z2), MADEIRA, 'madeira', yaw=yaw, n='Balaustre')
        y += h
        if a == andares - 1:
            x, z = tr(cx, cz, yaw, 0, 0)
            telhado(x, y, z, ww, d * 0.86, 3.4, aba=1.8, cor=TELHA if R.random() < 0.7 else (72, 54, 48), yaw=yaw, n='CasaTelhado')

# ---------- natureza ----------
def pinheiro(x, z, alt=None, esc=1.0):
    alt = alt or R.uniform(12, 20) * esc
    inc = R.uniform(-12, 12)
    cil_v(1.1 * esc, alt, (x, alt / 2, z), (86, 60, 42), 'madeira', n='Tronco')
    for k in range(R.randint(3, 5)):   # copas achatadas em camadas (estilo bonsai)
        a = R.uniform(0, 360); r = R.uniform(1.5, 4.5) * esc; yy = alt * R.uniform(0.55, 1.0)
        peca('bola', [R.uniform(5, 9) * esc, R.uniform(1.6, 2.6) * esc, R.uniform(4, 7) * esc],
             (x + r * math.cos(math.radians(a)), yy, z + r * math.sin(math.radians(a))), PINHO if k % 2 else PINHO2, 'grama', yaw=a, n='Copa')

def cerejeira(x, z):
    alt = R.uniform(9, 12)
    cil_v(1.0, alt, (x, alt / 2, z), (90, 62, 52), 'madeira', n='Tronco')
    for k in range(6):
        a = k * 60 + R.uniform(-20, 20)
        peca('bola', [R.uniform(4, 6.5)] * 3, (x + 2.6 * math.cos(math.radians(a)), alt + R.uniform(-1, 2), z + 2.6 * math.sin(math.radians(a))),
             (246, 176, 200) if k % 2 else (238, 150, 182), 'grama', n='Flor')

def lanterna_pedra(x, z):
    peca('bloco', [1.8, 0.6, 1.8], (x, 0.3, z), PEDRA2, 'granito', n='TouroPe')
    cil_v(0.8, 2.6, (x, 1.9, z), PEDRA, 'granito', n='TouroHaste')
    peca('bloco', [1.9, 0.5, 1.9], (x, 3.45, z), PEDRA2, 'granito', n='TouroApoio')
    peca('bloco', [1.3, 1.3, 1.3], (x, 4.35, z), (255, 196, 110), 'neon', n='TouroLuz', luz={'cor': [1, 0.72, 0.4], 'brilho': 1.1, 'raio': 13})
    peca('cunha', [2.6, 1.0, 1.3], (x, 5.5, z + 0.65), PEDRA2, 'granito', yaw=0, n='TouroTeto')
    peca('cunha', [2.6, 1.0, 1.3], (x, 5.5, z - 0.65), PEDRA2, 'granito', yaw=180, n='TouroTeto')

def muro(x0, x1, z, alt=4.5):
    L = abs(x1 - x0); cx = (x0 + x1) / 2
    peca('bloco', [L, alt, 1.4], (cx, alt / 2, z), REBOCO, 'liso', n='Muro')
    peca('bloco', [L, 0.8, 1.5], (cx, 0.4, z), PEDRA2, 'granito', n='MuroBase')
    peca('cunha', [L, 1.0, 1.6], (cx, alt + 0.5, z + 0.8), TELHA, 'ardosia', yaw=180, n='MuroTelha')
    peca('cunha', [L, 1.0, 1.6], (cx, alt + 0.5, z - 0.8), TELHA, 'ardosia', yaw=0, n='MuroTelha')

def montanha(x, z, alt, larg, longe=0.0):   # pilar de pedra arredondado (elipsoides empilhados) com tufos verdes
    base = (128, 132, 142); ceu = (170, 186, 206)          # mais longe = mais azulado (perspectiva do ar)
    mix = lambda c, t: tuple(int(c[i] + (ceu[i] - c[i]) * t) for i in range(3))
    cor = mix(base, longe); verde = mix((76, 122, 72), longe)
    n = R.randint(3, 5); y = -4; w = larg
    for k in range(n):
        h = alt / n * 1.6
        peca('bola', [w, h, w * R.uniform(0.8, 1.0)], (x + R.uniform(-w * 0.12, w * 0.12), y + h * 0.42, z), cor, 'pedra', yaw=R.uniform(0, 180), n='Rocha')
        if R.random() < 0.7:
            peca('bola', [w * 0.55, w * 0.2, w * 0.45], (x + R.uniform(-w / 3, w / 3), y + h * 0.75, z + w * 0.35), verde, 'grama', n='RochaVerde')
        y += h * 0.62; w *= R.uniform(0.7, 0.85)
    peca('bola', [w * 1.2, w * 0.55, w * 1.1], (x, y + w * 0.1, z), verde, 'grama', n='RochaVerde')

# ---------- montagem ----------
pagode(0, -78)
torii(0, -30)
for lado in (-1, 1):   # ruas de casas dos dois lados da praça
    for i, z in enumerate((-20, 6, 32)):
        casa(lado * 50, z, 90 if lado < 0 else -90, w=R.choice([13, 15, 17]), d=R.choice([10, 12]))
    for z in (-40, 52):
        casa(lado * 22, z, 0 if z > 0 else 180, w=14, d=11)
    for i, z in enumerate((-60, -6, 22, 58)):
        casa(lado * 86, z, 90 if lado < 0 else -90, w=14, d=11, andares=R.choice([1, 2]))
for x in (-30, -14, 14, 30):   # lanternas de pedra em volta da praça
    for z in (-30, 30):
        lanterna_pedra(x, z)
for x in (-24, 24):
    lanterna_pedra(x, -52); lanterna_pedra(x, -64)
# varal de lanternas de papel cruzando a rua
for lado in (-1, 1):
    for i in range(9):
        t = i / 8; x = lado * (43 - 2) ; z = -22 + t * 54
        peca('bola', [0.9, 1.2, 0.9], (lado * 41.5, 9.4 - 0.8 * math.sin(math.pi * t), z), (230, 60, 44) if i % 2 else (255, 170, 70), 'neon', n='Varal')
muro(-110, 110, -118)
muro(-110, 110, 120)
for x in (-75, -60, 60, 75, -100, 100):
    pinheiro(x + R.uniform(-3, 3), -100 + R.uniform(-6, 6))
for x, z in ((-36, -60), (36, -60), (-66, 70), (66, 80), (-100, 40), (100, -30), (-102, -88), (104, 92)):
    pinheiro(x, z)
for x, z in ((-34, 46), (34, 46), (-66, -96), (66, -96)):
    cerejeira(x, z)
for k in range(22):   # cordilheira de pilares bem ao fundo e dos lados
    a = -330 + k * 31
    zz = -280 - R.uniform(0, 120); montanha(a + R.uniform(-8, 8), zz, R.uniform(80, 180), R.uniform(34, 60), longe=min(0.75, (-zz - 260) / 200 + 0.3))
for k in range(8):
    for lado in (-1, 1):
        montanha(lado * (260 + R.uniform(0, 60)), -200 + k * 50, R.uniform(50, 110), R.uniform(28, 44), longe=0.35)
for k in range(40):   # floresta de pinheiros fora do muro
    pinheiro(R.uniform(-200, 200), R.uniform(-240, -125), esc=R.uniform(1.2, 1.8))

xs = [p['c'][0] for p in P]; ys = [p['c'][1] for p in P]; zs = [p['c'][2] for p in P]
json.dump({'nome': 'VilaFeudal', 'pecas': P, 'caixa': [[min(xs), min(ys), min(zs)], [max(xs), max(ys), max(zs)]]},
          open(LIBERA, 'w'), separators=(',', ':'))
print(len(P), 'peças ->', os.path.abspath(LIBERA))
