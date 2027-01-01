# monta_sb.py: cria parte6_sb.js = ferramentas do parte5.js (sem os planos) + os quadros do storyboard
import re,json,shutil
s=open('parte5.js').read().split('\n'); out=[]; pula=0
for l in s:
    if l.startswith('C.push(FIM'): break
    if re.match(r'(P5|PH)\(',l): pula=1; continue
    if pula and l.startswith('  '): continue
    pula=0
    if l.startswith('breu('): continue
    out.append(l)
txt='\n'.join(out)
txt=txt.replace("import { CE } from './campo.js';","import { CE } from './campo.js'; import { floresta } from './floresta.js'; import { MSa, GIRA, dk, EC, c0, caido, QB, qb, QP, pocaA, bafo, VERM, travado, some, olhoAz, CENA, fitaVoa } from './kit4.js'; import { raios, sol } from './campo.js';",1)
open('parte6_sb.js','w').write(txt+'\n'+open('parte6/quadros.js').read())
for f in ('legenda','env','tempos'): shutil.copy(f'parte5/{f}.json',f'parte6/{f}.json')
P=json.load(open('parte5/projeto.json')); P['imagens']+= [[f'r{i}',f'q/r{i}.jpg'] for i in range(9)]; json.dump(P,open('parte6/projeto.json','w'),ensure_ascii=False)
