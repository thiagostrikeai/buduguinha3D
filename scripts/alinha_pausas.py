# alinha_pausas.py: estima tempos.json SEM Whisper, pelas pausas do áudio (para quando o modelo não pode ser baixado).
# Uso: python alinha_pausas.py roteiro.txt narracao.wav <pasta saida>
# 1) acha trechos de silêncio; 2) escolhe as fronteiras das falas entre os silêncios por programação dinâmica,
#    de modo que o tempo falado de cada fala fique proporcional ao número de letras; 3) distribui as palavras
#    dentro da fala pelo tempo falado (pulando as pausas), proporcional ao tamanho de cada palavra.
# Menos preciso que o Whisper (erro típico de 0,1-0,3 s por palavra), mas bom para legenda de 1 palavra.
import sys, json, wave, re, numpy as np
rot, wav, saida = sys.argv[1:4]
falas = [l.strip() for l in open(rot, encoding='utf-8') if l.strip()]
w = wave.open(wav); sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
if w.getnchannels() > 1: a = a.reshape(-1, w.getnchannels()).mean(1)
hop = int(sr * 0.01); e = np.array([np.sqrt(np.mean(a[i:i + hop] ** 2) + 1e-12) for i in range(0, len(a) - hop, hop)])
db = 20 * np.log10(e); lim = max(np.percentile(db, 30), db.max() - 38)
voz = db > lim
# silêncios com pelo menos 0,12 s
sil = []; i = 0; n = len(voz)
while i < n:
    if not voz[i]:
        j = i
        while j < n and not voz[j]: j += 1
        if (j - i) * 0.01 >= 0.12: sil.append((i * 0.01, j * 0.01))
        i = j
    else: i += 1
ini = next(k for k in range(n) if voz[k]) * 0.01; fim = (n - next(k for k in range(n) if voz[n - 1 - k])) * 0.01
cand = [ini] + [(s0 + s1) / 2 for s0, s1 in sil if s0 > ini and s1 < fim] + [fim]
falado = np.cumsum(np.concatenate([[0], voz.astype(float) * 0.01]))
def fal(t0, t1): return falado[min(n, int(t1 * 100))] - falado[min(n, int(t0 * 100))]
letras = np.array([len(re.sub(r'[^\w]', '', f)) + 2 for f in falas], float)
taxa = fal(ini, fim) / letras.sum()
L, N = len(falas), len(cand)
INF = 1e18; dp = np.full((L + 1, N), INF); pai = np.zeros((L + 1, N), int); dp[0][0] = 0
for k in range(1, L + 1):
    esp = letras[k - 1] * taxa
    for j in range(k, N):
        best = INF; bi = -1
        for i in range(k - 1, j):
            if dp[k - 1][i] >= INF: continue
            d = fal(cand[i], cand[j]); c = dp[k - 1][i] + ((d - esp) / max(esp, 0.4)) ** 2
            if c < best: best, bi = c, i
        dp[k][j] = best; pai[k][j] = bi
j = N - 1; fr = [j]
for k in range(L, 0, -1): j = pai[k][j]; fr.append(j)
fr = fr[::-1]
tempos = []
for k, f in enumerate(falas):
    t0, t1 = cand[fr[k]], cand[fr[k + 1]]
    # aperta nas bordas de voz
    k0 = int(t0 * 100); k1 = int(t1 * 100)
    while k0 < k1 and not voz[k0]: k0 += 1
    while k1 > k0 and not voz[k1 - 1]: k1 -= 1
    t0, t1 = k0 * 0.01, k1 * 0.01
    pal = f.split(); pesos = np.array([len(re.sub(r'[^\w]', '', p)) + 1.5 for p in pal], float); acum = np.concatenate([[0], np.cumsum(pesos)]) / pesos.sum()
    tot = fal(t0, t1); ws = []
    for p, fr0 in zip(pal, acum[:-1]):
        alvo = fr0 * tot; t = t0
        for kk in range(k0, k1):   # anda pelo tempo falado até o alvo
            if fal(t0, kk * 0.01) >= alvo: t = kk * 0.01; break
        ws.append([p, round(t, 2)])
    tempos.append({'n': k + 1, 't': round(t0, 2), 'fim': round(t1, 2), 'txt': f, 'w': ws})
json.dump(tempos, open(saida.rstrip('/') + '/tempos.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for x in tempos: print(f"{x['n']:2d} {x['t']:6.2f}-{x['fim']:6.2f}  {x['txt'][:60]}")
