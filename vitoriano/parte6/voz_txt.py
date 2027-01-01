import re
L=open('parte6/roteiro.txt').read().strip().split('\n'); D='/home/claude/saida/ep6_vozes/'
f=lambda x:re.sub(r'([.,!?:…]) ',r'\1',' '.join(x)).replace('Dracarys','Dracáris')
EM={'Vocês escolheram':'animado','Pode levar':'decidido','Galera':'fraco, quase sem voz','Moça, valeu':'animado, de longe','Dragão do Relógio':'voz grave, firme, baixa','Da outra vez':'sério, emocionado','Sobrou um':'confiante','Moça! Isso':'gritando','Dracarys':'gritando épico','Ih, não':'sem graça','Draquinho':'carinhoso, depois gritando','Parece que':'gentil','Esqueleto, não':'indignado, divertido',
'Pra ele':'calma, misteriosa','Eu preciso correr':'ofegante, com pressa','Espera':'surpresa','Eu não tenho':'irritada, depois decidida','Você não deveria':'fria, firme','Por que aquele':'confusa','Ele está':'incrédula','Tá. Isso':'impressionada','Eu bato':'animada','Pronto':'com pressa','O Elixir':'séria, ofegante','Ele é maluco':'pensativa','A fita':'assustada','Emboscada':'gritando','Um!':'esforço, golpe','Dois!':'esforço, golpe','A minha adaga':'desesperada','Sem ela':'cansada','Eu só precisava':'triste, voz falhando','Desculpa, Lia':'chorando baixinho','Agora sim':'determinada','Obrigada':'aliviada, suave','Eu preciso ir':'com pressa','A masmorra':'pensando, em dúvida','E agora':'pedindo ajuda'}
for nome,p in (('Osvaldo',''),('Sistema','SISTEMA: '),('Mascarada','MASCARADA: ')):
    X=[l[len(p):] for l in L if (l.startswith(p) if p else not re.match(r'[A-Z]{5,}: ',l))]
    open(D+f'{nome}_texto.txt','w').write(f(X)); print(nome,len(X),'falas',len(f(X)),'caracteres')
    if nome!='Sistema':
        o=[]
        for l in X: t=next((v for k,v in EM.items() if l.startswith(k)),None); assert t,l; o.append(f'[{t}] '+l.replace('Dracarys','Dracáris'))
        open(D+f'{nome}_com_emocao_v3.txt','w').write('\n\n'.join(o))
