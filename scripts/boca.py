"""boca.py: faz a boca seguir a fala. Junta o VOLUME da voz (quanto abre) com as LETRAS de cada palavra (formato).
Uso:  python scripts/boca.py <pasta_do_video>      (lê narracao.wav + tempos.json, grava boca.json)
Cada quadro (60 por segundo): [abertura, largura, redondo, dentes, lingua, volume] de 0 a 100."""
import json, re, subprocess, sys, unicodedata
from pathlib import Path
import numpy as np
FPS, SR = 60, 16000
#            abre larg redo dent ling
FORMA = {'a': (1.0, .58, 0, .35, .35), 'e': (.62, .82, 0, .5, .3), 'i': (.34, 1.0, 0, .85, .1), 'o': (.78, .28, .8, 0, .1), 'u': (.36, .08, 1, 0, 0),
         'M': (0, .5, 0, 0, 0), 'F': (.13, .55, 0, 1, 0), 'L': (.38, .6, 0, .5, .8), 'S': (.24, .8, 0, 1, 0), 'K': (.42, .55, 0, .35, .2), 'X': (.3, .3, .55, .8, 0)}
CONS = {**dict.fromkeys('mbp', 'M'), **dict.fromkeys('fv', 'F'), **dict.fromkeys('ltdn', 'L'), **dict.fromkeys('szc', 'S'), **dict.fromkeys('xj', 'X'), **dict.fromkeys('kqgr', 'K')}
def letras(p):
    """palavra -> [(forma, peso, é_vogal)]"""
    p = re.sub(r'[^a-zà-ú]', '', p.lower()); ton = [bool(re.match('[áéíóúâêô]', c)) for c in p]
    s = ''.join(c for c in unicodedata.normalize('NFD', p) if not unicodedata.combining(c)); r = []; i = 0
    while i < len(s):
        c, d = s[i], s[i:i + 2]
        if d == 'ch': r.append(('X', .9, 0)); i += 2; continue
        if d in ('lh', 'nh'): r.append(('L', .8, 0)); i += 2; continue
        if d in ('rr', 'ss'): r.append(('K' if d == 'rr' else 'S', .9, 0)); i += 2; continue
        if d in ('qu', 'gu') and s[i + 2:i + 3] in ('e', 'i'): r.append(('K', .6, 0)); i += 2; continue
        if c in 'aeiou':
            fim = i == len(s) - 1 and i > 0 and not ton[i]; f = {'o': 'u', 'e': 'i'}.get(c, c) if fim else c   # "o" final soa "u", "e" final soa "i"
            r.append((f, 2.3 if ton[i] else 1.2 if fim else 1.7, 1))
        elif c == 'c': r.append(('S' if s[i + 1:i + 2] in ('e', 'i') else 'K', .8, 0))
        elif c == 'g': r.append(('X' if s[i + 1:i + 2] in ('e', 'i') else 'K', .8, 0))
        elif c in CONS: r.append((CONS[c], 1.0 if CONS[c] == 'M' else .75, 0))
        i += 1
    return r or [('a', 1, 1)]
def main(pasta):
    pasta = Path(pasta); raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(pasta / 'narracao.wav'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    y = np.frombuffer(raw, np.float32); n = int(len(y) / SR * FPS) + 1; jan = int(SR * .032)
    rms = np.array([np.sqrt(np.mean(y[max(0, c - jan // 2):c + jan // 2 + 1] ** 2) + 1e-12) for c in (np.arange(n) * SR // FPS)]); db = 20 * np.log10(rms)
    alto = np.percentile(db[db > -45], 97) if (db > -45).any() else -15; vol = np.clip((db - (alto - 26)) / 26, 0, 1)
    env = vol.copy()
    for i in range(1, n): env[i] = max(vol[i], env[i - 1] - 1 / FPS / .07)   # abre na hora, fecha em 70 ms
    alvo = np.zeros((n, 5)); alvo[:, 1] = .5; W = [w for L in json.load(open(pasta / 'tempos.json', encoding='utf8')) for w in [(a, t, L['fim']) for a, t in L['w']]]
    for k, (p, t0, fim) in enumerate(W):
        t1 = min(W[k + 1][1] if k + 1 < len(W) else fim, fim, t0 + .11 * len(p) + .16); L = letras(p); tot = sum(x[1] for x in L); t = t0
        for f, peso, vog in L:
            d = (t1 - t0) * peso / tot; a, b = int(t * FPS), max(int(t * FPS) + (4 if f == 'M' else 2), int((t + d) * FPS)); alvo[a:b] = FORMA[f]; alvo[a:b, 0] *= 1 if vog else .9; t += d
    r = np.arange(-6, 7); g = np.exp(-(r / 1.7) ** 2 / 2); g /= g.sum(); suave = np.stack([np.convolve(np.pad(alvo[:, j], 6, 'edge'), g, 'valid') for j in range(5)], 1)
    ad = 3; suave = np.vstack([suave[ad:], np.repeat(suave[-1:], ad, 0)])   # a boca chega 50 ms antes do som, como na vida real
    env = np.convolve(np.pad(env, 2, 'edge'), [.1, .2, .4, .2, .1], 'valid'); suave[:, 0] = np.clip(suave[:, 0] * (.32 + .95 * env ** 1.3) * (env > .06), 0, 1.15)
    json.dump({'fps': FPS, 'q': np.round(np.column_stack([suave, env]) * 100).astype(int).tolist()}, open(pasta / 'boca.json', 'w'), separators=(',', ':')); print('boca.json:', n, 'quadros;', len(W), 'palavras')
if __name__ == '__main__': main(sys.argv[1])
