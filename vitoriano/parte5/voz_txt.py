# python3 voz_txt.py : texto de cada voz numa linha só, sem espaço depois da pontuação (ElevenLabs)
import re
D={'Osvaldo':[],'Sistema':[]}
for l in open('roteiro.txt').read().strip().split('\n'):
    s=l.startswith('SISTEMA: '); D['Sistema' if s else 'Osvaldo'].append(l[9:] if s else l)
for i,(k,v) in enumerate(D.items(),1):
    t=re.sub(r'([.,!?:…]) ',r'\1',' '.join(v)); open(f'voz/{i}_Voz_{k}.txt','w').write(t); print(k,len(t),'\n'+t)
