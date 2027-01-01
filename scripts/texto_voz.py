"""texto_voz.py: texto pronto para colar no gerador de voz, sem espaço depois da pontuação e sem enter.
Uso:  python scripts/texto_voz.py roteiro.txt inteiro      -> uma linha só (ElevenLabs)
      python scripts/texto_voz.py roteiro.txt dividido     -> blocos de até 500 caracteres, sem cortar frase (Fish Studio)
Grava voz_inteiro.txt ou voz_dividido.txt ao lado do roteiro."""
import re, sys
from pathlib import Path
arq, modo = Path(sys.argv[1]), (sys.argv[2] if len(sys.argv) > 2 else 'inteiro')
MAX = 500
t = re.sub(r'\s+', ' ', arq.read_text(encoding='utf-8-sig')).strip()
t = re.sub(r'\b[Rr]yan\b', 'Riān', t)
junta = lambda s: re.sub(r'([.,:;?!…]["”\']?)\s+', r'\1', s)
if modo == 'inteiro': partes = [junta(t)]
else:
    frases = [f.strip() for f in re.findall(r'.+?[.?!…]+["”\']?(?=\s|$)|.+$', t)]
    for f in frases:
        if len(junta(f)) > MAX: sys.exit(f'frase com mais de {MAX} caracteres, quebre no roteiro: {f[:80]}...')
    def divide(lim):
        ps, atual = [], ''
        for f in frases:
            novo = junta((atual + ' ' + f).strip())
            if atual and len(novo) > lim: ps.append(atual); atual = junta(f)
            else: atual = novo
        return ps + [atual]
    n = len(divide(MAX)); maior = max(len(junta(f)) for f in frases)
    partes = next(p for p in (divide(l) for l in range(maior, MAX + 1)) if len(p) == n)   # mesmo número de blocos, tamanhos parecidos
assert ''.join(partes).replace(' ', '') == t.replace(' ', ''), 'perdeu texto'
Path(arq.with_name(f'voz_{modo}.txt')).write_text('\n\n'.join(partes) + '\n', encoding='utf-8')
for i, p in enumerate(partes, 1): print(f'--- {i}/{len(partes)} ({len(p)} caracteres)\n{p}')
