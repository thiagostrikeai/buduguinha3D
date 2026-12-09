# build.py: grava assets/malhas/cabelos.json (formato do motor: pos/uv/idx em base64) a partir dos .obj e do fit.json.
import json, os, base64, numpy as np
from fit import D, E, loadobj, rot, ry, cabeloDe
fit = json.load(open(os.path.join(D, 'fit.json')))
NOMES = {'enzo': 'MessyHair', 'zeca': 'PalHair', 'vo': 'LavanderHair', 'prefeito': 'BrownCharmerHair', 'menina': 'LongStraightHair', 'mae': 'SidePonytail', 'lia': 'LongRedHair'}
VIRA = set()   # ponha aqui o nome do .obj se o cabelo sair virado (frente para trás) na folha
b = lambda a: base64.b64encode(a.tobytes()).decode()
out = {}
for nome, (sc, c, malha, acess, yaw) in fit.items():
    if nome not in NOMES: continue   # 'cabelo longo 1' é o mesmo LongStraightHair da menina
    V, T, F = loadobj(os.path.join(D, nome + '.obj')); Vc = V - (V.max(0) + V.min(0)) / 2
    L = Vc @ (ry(yaw) @ rot(E[c]['partes']['Head']['c']) @ rot(cabeloDe(c, malha)['c']))
    if nome in VIRA: L = L @ ry(180).T
    L = L - (L.max(0) + L.min(0)) / 2
    uv = np.zeros((len(V), 2), np.float32); idx = []
    for f in F:
        for vi, ti in f:
            if ti and len(T) > 1: uv[vi - 1] = T[ti - 1]
        for k in range(1, len(f) - 1): idx += [f[0][0] - 1, f[k][0] - 1, f[k + 1][0] - 1]
    out[malha] = {'nome': NOMES[nome], 'origem': nome + '.obj', 'pos': b(L.astype(np.float32)), 'uv': b(uv), 'idx': b(np.array(idx, np.uint32)), 'n': len(V), 'caixa': [L.min(0).round(4).tolist(), L.max(0).round(4).tolist()]}
    print(nome, malha, NOMES[nome], 'giro', yaw)
saida = os.path.join(D, '..', '..', 'assets', 'malhas', 'cabelos.json')
json.dump(out, open(saida, 'w')); print('gravado', saida, os.path.getsize(saida), 'bytes')
