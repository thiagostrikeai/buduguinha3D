# fit.py: descobre como cada .obj (exportado do Studio em coordenadas do mundo) encaixa no acessório do personagem.
# Desfaz a inclinação da cabeça e procura o giro do boneco na place comparando a caixa do .obj com a do acessório.
# Uso: python fit.py  -> fit.json ;  depois python build.py -> assets/malhas/cabelos.json
import json, os, numpy as np
D = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(D, '..', '..', 'assets', 'personagens.json'), encoding='utf-8'))
# arquivo .obj -> personagem que usa esse cabelo na place (None = procura em todos)
PARES = {'enzo': 'Enzo', 'zeca': 'Zeca', 'vo': 'Vo', 'prefeito': 'Prefeito', 'menina': 'Menina', 'mae': 'Mae', 'lia': 'Lia', 'cabelo longo 1': None}
def rot(c): return np.array(c[3:12]).reshape(3, 3)
def ry(a):
    a = np.radians(a); return np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
def loadobj(f):
    V, T, F = [], [], []
    for l in open(f, encoding='utf-8', errors='ignore'):
        p = l.split()
        if not p: continue
        if p[0] == 'v': V.append(list(map(float, p[1:4])))
        elif p[0] == 'vt': T.append(list(map(float, p[1:3])))
        elif p[0] == 'f': F.append([tuple(int(x) if x else 0 for x in (q.split('/') + ['', ''])[:2]) for q in p[1:]])
    return np.array(V), (np.array(T) if T else np.zeros((1, 2))), F
def cabeloDe(c, malha):
    return [x for x in E[c]['extras'] if x.get('malha') == malha and x['anc'] == 'Head'][0]
if __name__ == '__main__':
    res = {}
    for nome, ch in PARES.items():
        V, T, F = loadobj(os.path.join(D, nome + '.obj')); Vc = V - (V.max(0) + V.min(0)) / 2
        best = None
        for c in ([ch] if ch else list(E)):
            for e in E[c]['extras']:
                if e['anc'] != 'Head' or e['f'] != 'malha': continue
                R = rot(E[c]['partes']['Head']['c']) @ rot(e['c'])
                for yaw in range(0, 360, 2):
                    L = Vc @ (ry(yaw) @ R); sz = L.max(0) - L.min(0)
                    sc = float(np.std(np.log(sz / np.array(e['s']))))
                    if best is None or sc < best[0]: best = (sc, c, e['malha'], e.get('acess') or e['n'], yaw)
        print(nome, '->', best[1:], 'erro', round(best[0], 4)); res[nome] = best
    json.dump(res, open(os.path.join(D, 'fit.json'), 'w'), ensure_ascii=False, indent=1)
