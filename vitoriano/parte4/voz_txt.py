import re
D={}
for l in open('roteiro.txt').read().strip().split('\n'):
    m=re.match(r'([A-Z][A-Z-]+): (.*)',l); k,t=(m[1],m[2]) if m else ('OSVALDO',l); D.setdefault(k,[]).append(t)
for k,v in D.items(): t=re.sub(r'([.,!?:…]) ',r'\1',' '.join(v)); t=t.replace('Arise','Aráise'); print('##',k,len(t)); print(t)
