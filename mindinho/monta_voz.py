# corta as falas dos 6 audios e coloca cada uma no tempo do filme -> narracao.wav + tempos.json
import json, wave, numpy as np
W = json.load(open('/tmp/v/palavras.json')); F = dict(budu1='1ff6a600', budu2='12ad6298', joana='4d65581a', ryan='8d6053e7', heroi='8576696b', pai='6afdce1f', narra='narra'); SR = 48000; FIM = 138.4
_r = W[F['ryan']]; _k = [w[2] for w in _r].index('Nem'); _r[_k:_k + 2] = [[_r[_k][0], _r[_k + 1][1], 'Né']]   # o ouvido automático separou "Né" em duas
COR = dict(budu1='#ffe14a', budu2='#ffe14a', joana='#ff8a5c', ryan='#ffffff', heroi='#7dffb0', pai='#8fc4ff', narra='#ffe14a')
# (arquivo, tempo no filme, texto do roteiro) na ordem do FILME; a ordem dentro de cada arquivo define o corte
L = [('budu1', 0.0, 'Nesse mundo, todo mundo tem uma armadura que dá poderes. Exceto eu. E tá todo mundo rindo de mim. Bom... quase todo mundo.'),
 ("joana", 8.6, 'Parem com isso! Zoar o Buduguinha não é legal!'), ("ryan", 11.95, 'Joana, ele é um fracote. Eu não ficaria do lado dele. Você vai acabar pegando ferrugem. Vamos, galera!'),
 ('budu1', 19.3, 'A Joana é a minha melhor amiga.'), ("joana", 21.45, 'Ei, não liga pra eles. Às vezes só não é a sua hora ainda.'),
 ('budu1', 26.2, 'Naquele dia ia ter o evento mais importante do Rio de Janeiro. Todo mundo mostra o que faz de mais especial com a armadura. É tipo um concurso de farmar aura. Quem ganha é coroado o herói da cidade, e ainda ganha açaí de graça!'),
 ('budu1', 40.35, 'Eu nunca participei. O meu pai falou pra eu nunca participar. E eu sou muito obediente. Eu nunca desobedeço.'),
 ('ryan', 47.2, 'Esse ano é meu, com certeza! Né, ferrugem?'), ('narra', 51.6, 'A Lara controla a água. Olha o tamanho dessa baleia!'), ('narra', 55.9, 'O Arthur é da terra. Pisou, nasceu montanha!'), ('narra', 59.3, 'A Joana é do fogo. E ela chama um dragão!'), ('narra', 62.45, 'E o Ryan escreve até o nome no céu.'), ('narra', 64.95, 'Aí o chão tremeu. E saiu o Devorador. Ele come poder!'),
 ('heroi', 69.12, 'Crianças, não se preocupem. Eu lido com isso!'), ('narra', 73.42, 'Em um segundo, o herói ficou sem poder. E sem o açaí.'), ('narra', 76.65, 'O Arthur atacou. A Lara atacou. E ele engoliu tudo!'), ('ryan', 80.38, 'Deixa comigo! Eu consigo!'),
 ('narra', 83.0, 'O Ryan tá atacando com tudo, mas o monstro só tá crescendo!'), ('joana', 86.65, 'Para, Ryan! Você tá deixando ele mais forte!'), ('narra', 89.55, 'Levou até o poder do Ryan. Agora o ferrugem é ele.'), ('joana', 92.7, 'Buduguinha, sai daqui! Eu não posso deixar ele te pegar!'), ('budu2', 96.3, 'Pai!'), ('pai', 97.4, 'Eu te autorizo, filho. Mas, por favor, só usa o dedinho mindinho.'),
 ('budu2', 102.7, 'Amigão, deixa o joinha aí. É só o mindinho, mas vai que precisa.'), ('budu2', 107.4, 'Joana, dá licença rapidinho?'),
 ('narra', 117.05, 'Ops. Acho que eu exagerei.'), ('narra', 118.95, 'Olha lá, os poderes voltaram pra todo mundo!'), ('budu2', 132.9, 'Pai, isso conta como participar?'), ('budu2', 135.05, 'Segue a gente, amigão!'), ('budu2', 136.6, 'E cadê o meu açaí?')]
def le(n): w = wave.open(f'/tmp/v/{n}.wav'); return np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768
som, pos = {k: le(v) for k, v in F.items()}, {k: 0 for k in F}; mix = np.zeros(int(FIM * SR), np.float32); T = []
for k, x in som.items(): e = x[np.abs(x) > .02]; som[k] = x * (10 ** (-17 / 20) / np.sqrt((e ** 2).mean()))
for n, (k, t, txt) in enumerate(L, 1):
    P = txt.replace('...', '').split(); ws = W[F[k]]; i = pos[k]
    # o texto "Bom... quase" e "Né," batem palavra a palavra com o que foi falado
    j = i + len(P); assert j <= len(ws), (k, txt); fala = ws[i:j]; pos[k] = j; x = som[k]
    a = fala[0][0]; b = ws[j][0] if j < len(ws) else len(x) / SR; ant = ws[i - 1][1] if i else 0
    # o silêncio de verdade entre duas falas: o maior trecho quieto perto da troca; a fala vai até o fim dele, sem comer a última sílaba
    env = np.sqrt(np.convolve(x ** 2, np.ones(960) / 960, 'same')); q = np.r_[0, (env < .0105).astype(int), 0]; d0 = np.diff(q); R = [(p, r) for p, r in zip(np.where(d0 == 1)[0], np.where(d0 == -1)[0]) if r - p > .06 * SR]
    def pausa(t0, t1): c = [(min(r, t1 * SR) - max(p, t0 * SR), p, r) for p, r in R if p < t1 * SR and r > t0 * SR]; return max(c)[1:] if c else None
    g = pausa(ws[i - 1][0] + .12, a + .3) if i else None; i0 = max(0, (g[1] if g else int(a * SR)) - int(.05 * SR)) if i else 0
    g = pausa(fala[-1][0] + .15, b + .3) if j < len(ws) else None; i1 = min(len(x), g[0] + int(min(.16, (g[1] - g[0]) / SR * .6) * SR)) if g else len(x) if j == len(ws) else int(b * SR)
    p = x[i0:i1].copy(); f = int(.012 * SR); p[:f] *= np.linspace(0, 1, f); p[-f * 2:] *= np.linspace(1, 0, f * 2); o = int(t * SR); m = min(len(p), len(mix) - o); mix[o:o + m] += p[:m]; d = t - i0 / SR
    T.append(dict(n=n, t=t, fim=round(t + len(p) / SR, 2), txt=txt, cor=COR[k], quem='budu' if k == 'narra' else k[:4], w=[[u, round(max(t, v[0] + d), 2)] for u, v in zip(P, fala)])); print(n, k, t, T[-1]['fim'], '|', ' '.join(f"{a}/{v[2]}" for a, v in zip(P, fala) if a.strip('.,!?').lower() != v[2].strip('.,!?').lower()))
for k in F: assert pos[k] == len(W[F[k]]), (k, pos[k], len(W[F[k]]))
for a, b in zip(T, T[1:]): assert a['fim'] <= b['t'] + .2, ('sobrepoe', a['n'], a['fim'], b['t'])
w = wave.open('mindinho/narracao.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes()); w.close(); json.dump(T, open('mindinho/tempos.json', 'w'), ensure_ascii=False)
for l in T: print(l['n'], ' '.join(f'{a}@{b}' for a, b in l['w']))
