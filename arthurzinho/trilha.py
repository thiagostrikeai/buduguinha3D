# trilha.py: trilha original do Arthurzinho Descalço, composta em código -> musica.wav (estéreo). A cena da dança fica com a música da trend (mix_teste.py).
# instrumentos: "MS Basic.sf3" do MuseScore (licença MIT). uso: python3 trilha.py <caminho do sf3>
import sys,types,json,os,wave,numpy as np
sys.modules.setdefault('pyaudio',types.ModuleType('pyaudio'));import tinysoundfont as TS
from scipy.signal import fftconvolve,butter,sosfilt
SF=sys.argv[1] if len(sys.argv)>1 else '/tmp/sf/ms/share/sound/MS Basic.sf3';A=os.path.dirname(os.path.abspath(__file__));SR=44100;FIM=json.load(open(A+'/projeto.json'))['fim'];N=int(FIM*SR)
F=json.load(open(A+'/tempos.json'));C=[0]+[x for x in json.load(open(A+'/cortes.json')) if x>.05];q=lambda n,p:next(t for w,t in F[n-1]['w'] if w.lower().startswith(p.lower()));c=lambda n:C[n-1]
rg=np.random.default_rng(11)
# nome: (banco, programa, volume, pan, eco)
I={'violao':(0,24,112,54,.20),'cavaco':(0,25,92,84,.12),'cavaco2':(0,25,84,40,.12),'piano':(0,0,100,60,.25),'cordas':(0,49,88,64,.34),'arco':(0,48,92,70,.30),'cello':(0,42,108,50,.32),'pizz':(0,45,104,74,.22),'trem':(0,44,86,64,.3),'sanfona':(0,21,84,60,.14),'flauta':(0,73,100,76,.28),'metais':(0,61,96,60,.24),'trompete':(0,56,92,72,.24),'baixo':(0,33,108,64,.04),'contra':(0,32,112,64,.08),'tuba':(0,58,104,56,.15),'fagote':(0,70,112,72,.18),'harpa':(0,46,100,80,.34),'coro':(0,52,80,64,.4),'vibra':(0,11,96,84,.34),'cravo':(0,6,88,72,.2),'sub':(0,38,96,64,.02),'timp':(0,47,112,50,.3),'bat':(128,0,104,64,.09),'orq':(128,48,104,64,.25),'trap':(128,25,104,64,.06)}
K={k:i for i,k in enumerate(I)}
# ajuste de volume por instrumento (dB), medido com -v
DB={'baixo':-7,'contra':-8,'tuba':-8,'cavaco':13,'cavaco2':13,'pizz':13,'piano':15,'sanfona':12,'cravo':13,'cello':-3,'timp':-5,'flauta':3,'trompete':2,'arco':3,'cordas':3,'coro':3,'sub':6,'vibra':6,'trap':-2}
class Cue:
    def __init__(s,t0,t1,bars,db,sai=.12,entra=.004,fermata=.0): s.t0,s.t1,s.db,s.sai,s.entra,s.ferm=t0,t1,db,sai,entra,fermata;s.b=(t1-t0)/bars/4;s.L=[]
    def n(s,i,bar,beat,d,p,v=90,j=.006): s.L.append((max(0,(bar*4+beat)*s.b+rg.normal(0,j)),d*s.b,i,int(p),int(np.clip(v+rg.normal(0,4),8,127))))
    def ac(s,i,bar,beat,d,P,v=80,arr=0.0):
        for k,p in enumerate(P): s.n(i,bar,beat+k*arr,d,p,v)
    def mel(s,i,bar,notas,v=96,tr=0):   # notas: [(tempo, dur, altura)]
        for b,d,p in notas: s.n(i,bar,b,d*.96,p+tr,v+(6 if b%2==0 else 0))
    def p(s,i,bar,passos,nota,v=90,d=.2):   # percussão em 16 passos: 'x' fraco 'X' forte
        for k,ch in enumerate(passos):
            if ch in 'xX': s.n(i,bar,k/4,d,nota,v if ch=='X' else v*.62,.004)
AC={'D':(50,[62,66,69]),'Bm':(47,[62,66,71]),'G':(43,[62,67,71]),'A':(45,[61,64,69]),'A7':(45,[61,67,69]),'F#m':(42,[61,66,69]),'Em':(40,[64,67,71]),'Gm':(43,[62,67,70]),'Dm':(50,[62,65,69]),'Bb':(46,[62,65,70]),'C':(48,[60,64,67]),'Dadd':(50,[62,64,69]),'D/F#':(42,[62,66,69])}
# tema do Arthurzinho (ré maior), 1 linha = 1 compasso
TEMA=[[(0,1.5,69),(1.5,.5,66),(2,1,69),(3,1,71)],[(0,1.5,69),(1.5,.5,66),(2,1,64),(3,1,62)],[(0,1,67),(1,1,71),(2,1.5,74),(3.5,.5,73)],[(0,3,69)],[(0,1.5,69),(1.5,.5,66),(2,1,69),(3,1,74)],[(0,1.5,73),(1.5,.5,71),(2,1,69),(3,1,66)],[(0,1,67),(1,.5,71),(1.5,.5,69),(2,1,66),(3,1,64)],[(0,3,62)]]
def samba(s,b,f=1.,cui=False,cheio=True):   # bateria de escola
    s.p('bat',b,'x...X.....x.X...' if b%2 else 'x...X.....x.X.x.',87,118*f);s.p('bat',b,'X.......X.......',86,84*f);s.p('bat',b,'x...X.......X...',41,96*f)
    s.p('bat',b,'XxxXxxXxXxxXxxXx',70,66*f);s.p('bat',b,'X..xX..xX..xX..x',54,58*f)
    if cheio: s.p('bat',b,'X.X.XX.X.X.X.XX.' if b%2==0 else '.X.XX.X.X.XX.X.X',76,72*f);s.p('bat',b,'xxXxxXxxXxxXxxXx',38,44*f);s.p('bat',b,'X...x.x.X..x.x..',67,54*f);s.p('bat',b,'..x.....X...x...',68,50*f)
    if cui: s.p('bat',b,'X...x.X.....X.x.',79,70*f,.5);s.p('bat',b,'..X.....x.X.....',78,66*f)
def cavaco(s,b,ch,f=1.,i='cavaco'):   # palhetada de samba
    for k,ch2 in enumerate('X.xX.xX.x.X.xX.x'):
        if ch2!='.': s.ac(i,b,k/4,.2,[p+12 for p in AC[ch][1]]+[AC[ch][1][0]+24],(84 if ch2=='X' else 60)*f,.012 if k%2==0 else -.012)
def baiao(s,b,f=1.): s.p('bat',b,'X..X....X..X..x.',36,112*f);s.p('bat',b,'X..X....X..X....',41,90*f);s.p('bat',b,'....x...x...x.x.',37,74*f);s.p('bat',b,'xx.xxx.xxx.xxx.x',80,66*f);s.p('bat',b,'..X...X...X...X.',81,72*f);s.p('bat',b,'XxxxXxxxXxxxXxxx',70,46*f)
def baixo(s,b,ch,i='baixo',f=1.,tipo='samba'):
    r=AC[ch][0]-(12 if AC[ch][0]>47 else 0)
    for t,d,p in ([(0,.7,r),(.75,.25,r),(1,.9,r+7),(2,.7,r),(2.75,.25,r),(3,.9,r+7)] if tipo=='samba' else [(0,.7,r),(.75,1.1,r+7),(2,.7,r),(2.75,1,r+7)]): s.n(i,b,t,d,p,96*f)
def dedilha(s,b,ch,v=74,i='violao',passo=.5):   # violão dedilhado
    r,P=AC[ch];o=[P[0],P[1],P[2],P[1]+0,P[2],P[1],P[0],P[1]];s.n(i,b,0,3.8,r-(12 if r>50 else 0),v+12)
    for k in range(int(4/passo)): s.n(i,b,k*passo+.02,1.6,o[k%8],v-(k%2)*10)
    s.n(i,b,2,1.9,r+7-(12 if r>50 else 0),v)
def pad(s,b,ch,v=60,i='cordas',d=4.,beat=0): s.ac(i,b,beat,d,[AC[ch][0]]+AC[ch][1],v)
cues=[]
def cue(*a,**k): x=Cue(*a,**k);cues.append(x);return x
# 1. abertura com o título: samba-enredo épico
s=cue(0,c(6),7,0)
for b,ch in enumerate(['D','Bm','G','A7','D','Bm','G']):
    samba(s,b,.92+.03*b,cui=b in(1,3,5));cavaco(s,b,ch);baixo(s,b,ch);pad(s,b,ch,66,'arco')
s.ac('metais',0,0,.4,[62,66,69,74],112);s.ac('metais',0,1.5,.4,[62,66,69,74],100);s.ac('metais',0,2.5,1.4,[66,69,74,78],114);s.n('orq',0,0,2,49,112);s.n('bat',0,0,2,49,90)
for b,m in [(1,TEMA[1]),(2,TEMA[2]),(3,TEMA[3]),(4,TEMA[4]),(5,TEMA[5])]: s.mel('trompete',b,m,98,0);s.mel('metais',b,m,86,-12)
for k in range(4): s.ac('metais',6,k*.75,.4,[67+k,71+k,74+k],100+5*k)
s.p('bat',6,'xxXxxXxxXxXxXXXX',40,100);s.ac('metais',6,3.5,.5,[69,73,76,79],120);s.n('bat',6,3.5,1,49,110)
# 2. "E tem eu": só um violão
s=cue(c(6),c(7),1,-2,sai=.3);s.mel('violao',0,TEMA[0],92,0);s.ac('violao',0,0,3.6,[38,50,57],66,.03);s.ac('violao',0,2,1.8,[43,55,59],56,.03);pad(s,0,'D',34)
# 3. zoação: pizzicato e fagote
s=cue(c(7),c(8),1,-1);[s.n('fagote',0,k*.5,.35,p,104) for k,p in enumerate([50,53,57,56,55,53,52,49])];[s.n('pizz',0,k*.5+.25,.2,p,92) for k,p in enumerate([65,69,65,68,64,67,64,61])];s.p('bat',0,'X...x...X...x...',76,70);s.n('tuba',0,0,.5,38,100);s.n('tuba',0,2,.5,33,100)
# 4. sempre o último
s=cue(c(8),c(10),1,-2,sai=.35);s.mel('violao',0,TEMA[1],90);pad(s,0,'Bm',54,d=2);pad(s,0,'G',54,d=2,beat=2);s.ac('violao',0,0,2,[47,54],62,.03);s.ac('violao',0,2,2,[43,50],62,.03);s.mel('cello',0,TEMA[1],62,-12)
# 5. carro de som: forró
s=cue(c(10),c(12),4,0)
M=[[(0,.5,74),(.5,.5,78),(1,.5,81),(1.5,.5,79),(2,.75,78),(2.75,.25,76),(3,1,74)],[(0,.5,76),(.5,.5,79),(1,.5,83),(1.5,.5,81),(2,.75,79),(2.75,.25,78),(3,1,76)],[(0,.5,74),(.5,.5,78),(1,.5,81),(1.5,.5,83),(2,.75,81),(2.75,.25,79),(3,1,78)],[(0,.5,76),(.5,.5,78),(1,.5,79),(1.5,.5,73),(2,.5,74),(2.5,.5,69),(3,.8,74)]]
for b,ch in enumerate(['D','A7','G','A7']):
    baiao(s,b);baixo(s,b,ch,tipo='b');s.mel('sanfona',b,M[b],104);[s.ac('sanfona',b,k,.3,AC[ch][1],62) for k in(.5,1.5,2.5,3.5)];cavaco(s,b,ch,.55)
# 6. era o meu sonho
s=cue(c(12),c(13),1,-2,sai=.25);[s.n('harpa',0,k*.22,2,p,84) for k,p in enumerate([50,57,62,66,69,74,78,81,86,90,93])];pad(s,0,'Dadd',76);s.ac('coro',0,0,4,[62,66,69,74],64)
# 7. Ryan Ronaldo: luxo, cravo e 808
s=cue(c(13),c(17),4,0)
for b,ch in enumerate(['Dm','Bb','Gm','A7']):
    r,P=AC[ch];s.p('trap',b,'X.....x...X.....',36,118);s.p('trap',b,'........X.......',39,104);s.p('trap',b,'x.x.x.xxx.x.xxxx' if b%2 else 'x.x.x.x.x.xxx.x.',42,72);s.n('sub',b,0,1.4,r-12,108);s.n('sub',b,2.5,1.2,r-12,100)
    [s.n('cravo',b,k*.5,.5,p,84) for k,p in enumerate([P[0]+12,P[1]+12,P[2]+12,P[1]+12,P[2]+12,P[0]+24,P[2]+12,P[1]+12])];s.ac('metais',b,0,.35,[r]+P,104);s.ac('metais',b,1.5,.25,P,84);s.n('timp',b,0,2,r,86)
s.n('bat',0,0,1.5,53,60)
# 8. todo mundo ama futebol: samba leve, para na dança
TD=q(10,'dançar')-.55;s=cue(c(17),TD,max(1,round((TD-c(17))*126/240)),-1,sai=.1)
for b in range(int(round((TD-s.t0)/s.b/4))): samba(s,b,.8,cui=True,cheio=False);cavaco(s,b,['D','G','A7'][b%3]);baixo(s,b,['D','G','A7'][b%3]);s.mel('flauta',b,[(0,.5,78),(.5,.5,81),(1,.75,83),(1.75,.75,81),(2.5,.5,78),(3,1,76)],90)
# 9. o pai: violão e cordas
D1=F[10]['w'][5][1];s=cue(D1-.25,c(24),4 if c(24)-D1>8.5 else 3,-2,sai=.5,entra=.3)
nb=int(round((s.t1-s.t0)/s.b/4))
for b,ch in enumerate(['G','D/F#','Em','A7'][:nb-1]+['A7']): dedilha(s,b,ch);pad(s,b,ch,46)
for b in range(nb): s.mel('flauta',b,[[(0,2,74),(2,1,71),(3,1,69)],[(0,2.5,69),(2.5,.5,66),(3,1,69)],[(0,2,71),(2,2,67)],[(0,3,69)]][b],70)
# 10. trabalha demais, ele nunca comeu
s=cue(c(24),c(26),1,-1,sai=.6)
for b,(x,y) in enumerate([('Bm','F#m')]):
    for k,ch in enumerate((x,y)): r,P=AC[ch];s.n('piano',b,k*2,2,r-12,80);s.n('piano',b,k*2,2,r,70);[s.n('piano',b,k*2+j*.5,.9,P[j%3]+(12 if j==3 else 0),64) for j in range(4)];pad(s,b,ch,52,d=2,beat=k*2)
s.mel('cello',0,[(0,1,62),(1,.5,61),(1.5,.5,59),(2,1.4,57),(3.4,.6,54)],108)
# 11. pé no chão, filho
s=cue(c(26),c(28),1,-2,sai=1.1);s.mel('violao',0,TEMA[4],96);s.ac('violao',0,0,2,[50,57],66,.03);s.ac('violao',0,2,2,[43,50],66,.03);pad(s,0,'D',58,d=2);pad(s,0,'G',58,d=2,beat=2)
# 12. treino na ladeira: baião subindo
s=cue(c(28),c(30),3,0,entra=.8)
for b,ch in enumerate(['D','G','A7']): baiao(s,b,.85+.08*b);baixo(s,b,ch,tipo='b');cavaco(s,b,ch,.7+.1*b);s.mel('flauta',b,TEMA[[0,2,5][b]],104,12);s.mel('sanfona',b,TEMA[[0,2,5][b]],78);pad(s,b,ch,54+8*b,'arco')
s.p('bat',2,'........xxxxXXXX',40,96)
# 13. e se a gente fizer um vídeo?
M0=F[17]['t']-.1;s=cue(c(30),M0,2,-1,sai=.08)
for b,ch in enumerate(['G','A7']): cavaco(s,b,ch,.8);s.p('bat',b,'X..xX..xX..xX..x',54,74);s.p('bat',b,'x...X.......X...',87,92);[s.n('pizz',b,k*.5,.3,p,96) for k,p in enumerate([[67,71,74,71,79,74,71,74],[69,73,76,73,79,76,73,81]][b])];baixo(s,b,ch,'contra')
s.p('bat',1,'........x.x.xxXX',40,92)
# 14. o dinheiro da comida
s=cue(c(38),c(40),1,-2,sai=1.0,entra=.7);s.L+=[]
for k,ch in enumerate(('Em','Bm')): r,P=AC[ch];s.n('piano',0,k*2,2,r,74);[s.n('piano',0,k*2+j*.5,1,P[j%3],62) for j in range(4)];pad(s,0,ch,50,d=2,beat=k*2)
s.mel('cello',0,[(0,1,59),(1,1,64),(2,1.5,62),(3.5,.5,61)],104)
# 15. viralizou!
s=cue(c(40),c(41),2,0,entra=.6)
for b,ch in enumerate(['G','A7']): samba(s,b,1,cui=True);cavaco(s,b,ch);baixo(s,b,ch);s.ac('metais',b,0,.4,AC[ch][1]+[AC[ch][1][0]+12],110);s.ac('metais',b,1.5,.8,[p+2 for p in AC[ch][1]],100);s.mel('trompete',b,[(0,.5,74),(.5,.5,79),(1,.5,83),(1.5,1,86),(2.5,.5,83),(3,1,81)] if b==0 else [(0,.5,76),(.5,.5,81),(1,.5,85),(1.5,1.5,88)],96)
# 16. guarda, pai: abraço
s=cue(c(41),c(43),1,0,sai=1.2);s.mel('arco',0,TEMA[0],100,12);s.mel('cello',0,TEMA[0],92,-12);pad(s,0,'D',70,d=2);pad(s,0,'G',72,d=2,beat=2);s.ac('coro',0,0,4,[62,66,69],58);s.ac('violao',0,0,2,[38,50,57,62,66],74,.05);s.ac('violao',0,2,2,[43,55,59,62,67],74,.05)
# 17. peneira: batucada e metais, para no "furou"
fu=q(27,'furou')-.04;tv=q(26,'travessão')+.12;s=cue(c(43),fu,7,0,sai=.03,entra=.9)
for b,ch in enumerate(['Bm','Bm','G','A','Bm','G','A7']):
    samba(s,b,1.02,cui=False);baixo(s,b,ch,f=1.05);r,P=AC[ch];[s.n('arco',b,k*.25,.2,(P*2+[P[0]+12])[[0,1,2,1][k%4]],84+(k%4==0)*18) for k in range(16)];s.ac('metais',b,0,.3,[r]+P,114);s.ac('metais',b,.75,.3,P,96);s.ac('metais',b,2.5,.6,[p+(1 if b%2 else 0) for p in P],102)
s.p('bat',6,'xxxxxxxxXxXxXXXX',40,112);[s.n('arco',6,k*.25,.25,69+k,86+2*k) for k in range(16)];x=(tv-s.t0)/s.b;s.ac('metais',0,x,1.2,[47,50,53,56],124);s.n('orq',0,x,2,49,110)
# 18. sem a bola nos pés
s=cue(c(52),c(55),2,-1,sai=.4,entra=.25)
for b,(x,y) in enumerate([('Bm','G'),('D','A')]):
    for k,ch in enumerate((x,y)): pad(s,b,ch,46+14*b,d=2,beat=k*2);r,P=AC[ch];s.ac('violao',b,k*2,2,[r]+P,60+8*b,.06)
s.mel('cello',0,TEMA[1],106,-12);s.mel('violao',1,TEMA[4],100);s.mel('cello',1,TEMA[4],84,-12);[s.n('bat',1,k,.5,86,70+12*k) or s.n('bat',1,k+.35,.5,86,50+10*k) for k in range(4)]
# 19. ele tirou a chuteira?
s=cue(c(55),c(58),2,-1)
for b in range(2): [s.n('pizz',b,k*.5,.3,p,88+4*k) for k,p in enumerate([50,57,53,57,50,58,55,57])];s.p('bat',b,'X...x...X...x.x.',87,96+10*b);s.p('bat',b,'xxxxxxxxxxxxxxxx',70,44+16*b);s.ac('trem',b,0,4,[62,65,69+b],58+20*b)
s.p('bat',1,'........xxxxxXXX',40,96)
# 20. gelo
s=cue(c(58),c(61),2,0,sai=.2);s.n('timp',0,0,2,38,120);s.n('orq',0,0,3,49,104)
for b in range(2): s.ac('trem',b,0,4,[62,65,68,73],92);[s.n('vibra',b,k*.25,.8,p,82) for k,p in enumerate([98,93,89,86,97,92,88,85,96,91,87,84,95,90,86,83])];[s.n('fagote',b,k*1.,.6,p,110) for k,p in enumerate([56,55,54,53])];[s.n('timp',b,k,.6,p,92) for k,p in enumerate([38,39,38,36])];s.p('bat',b,'x.xx.x.xx.x.xx.x',76,64)
s.ac('coro',0,0,8,[74,77,80],60)
# 21. virada: o tema inteiro até o gol
g=q(35,'gol')-.02;s=cue(c(61),g,4,1,sai=.05)
for b,ch in enumerate(['D','Bm','G','A7']):
    baiao(s,b,.95) if b<1 else samba(s,b,1.05);cavaco(s,b,ch);cavaco(s,b,ch,.7,'cavaco2');baixo(s,b,ch,f=1.05);pad(s,b,ch,80,'arco')
    if b<3: s.mel('trompete',b,TEMA[[0,1,2,5][b]],104);s.mel('arco',b,TEMA[[0,1,2,5][b]],100,12);s.mel('sanfona',b,TEMA[[0,1,2,5][b]],84)
[s.ac('metais',3,k*.5,.35,[p+k for p in(61,64,69)],98+3*k) for k in range(8)];s.p('bat',3,'xxxxXxXxXXXXXXXX',40,116);[s.n('timp',3,k*.25,.3,45,70+3*k) for k in range(16)]
s=cue(g,c(68),1,2,sai=.3);samba(s,0,1.1,cui=True);cavaco(s,0,'D');baixo(s,0,'D');s.ac('metais',0,0,3.6,[62,66,69,74,78],122);s.ac('arco',0,0,3.6,[74,78,81,86],110);s.ac('coro',0,0,3.6,[62,66,69,74],100);s.n('orq',0,0,3,49,120);s.n('bat',0,0,2,49,115);s.mel('trompete',0,[(0,.5,81),(.5,.5,86),(1,3,90)],112)
# 22. a escalação
de=q(36,'descalço')-.05;s=cue(c(68),de,1,-1,sai=.05);s.ac('trem',0,0,4,[57,61,64],72);[s.n('timp',0,k*.25,.3,45,44+3.4*k) for k in range(16)];[s.n('bat',0,k*.125,.12,38,26+1.7*k) for k in range(32)]
# 23. o último... foi escolhido: o tema grande
TEMA.append([(0,1,67),(1,.5,71),(1.5,.5,69),(2,2.4,62)])
s=cue(de,c(72),2,2,sai=.7)
for b,ch in enumerate(['D','G']):
    samba(s,b,.8 if b<1 else .55,cheio=b<1);cavaco(s,b,ch,.6);baixo(s,b,ch);pad(s,b,ch,84,'arco');s.ac('coro',b,0,4,AC[ch][1],80);s.mel('arco',b,TEMA[[4,8][b]],108,12);s.mel('metais',b,TEMA[[4,8][b]],92);s.mel('cello',b,TEMA[[4,8][b]],96,-12)
s.ac('arco',1,2,2,[62,66,69,74],96);s.ac('metais',0,0,1.5,[50,62,66,69],108);s.n('orq',0,0,3,49,108)
# 24. já comeu, campeão?
s=cue(c(72),c(74),2 if c(74)-c(72)>3.2 else 1,-2,sai=.2)
for b in range(int(round((s.t1-s.t0)/s.b/4))): dedilha(s,b,['G','A7'][b]);s.mel('violao',b,[[(0,1,74),(1,1,71),(2,2,69)],[(0,1,69),(1,1,73),(2,2,76)]][b],88)
# 25. "porque nessa cidade...": chamada que cai no começo (loop)
s=cue(c(74),FIM,1,0,sai=.01);s.p('bat',0,'X.xXx.X.xxXxXXXX',40,108);s.p('bat',0,'X...X...X.X.XXXX',87,112);cavaco(s,0,'A7');s.ac('metais',0,0,.4,[61,64,69,73],100);s.ac('metais',0,1.5,.4,[61,64,69,73],100);[s.ac('metais',0,2.5+k*.5,.35,[p+k*2 for p in(64,67,73)],108) for k in range(3)];s.p('bat',0,'XxxXxxXxXxxXxxXx',70,66)

# pontes: harpa subindo por cima do corte, junto com a transição de luz (cenas do pai -> cenas animadas)
for k in (28,40,43):
    s=cue(c(k)-.75,c(k)+.25,1,-3,sai=1.0,entra=.1);[s.n('harpa',0,j*.27,2,p,70+3*j) for j,p in enumerate([57,62,64,66,69,74,76,78,81,86,88,90])];s.ac('cordas',0,0,4,[62,69,74],50)
ti=np.arange(int(1.3*SR))/SR;IR=np.stack([rg.normal(size=len(ti))*np.exp(-ti*5.2) for _ in(0,1)],1);IR=sosfilt(butter(2,[220,5200],'band',fs=SR,output='sos'),IR,axis=0);IR/=np.sqrt((IR**2).sum(0))
sy=TS.Synth(samplerate=SR);sf=sy.sfload(SF,gain=-6)
def toca(L,dur):   # L: (t,d,instr,nota,vel) -> estéreo
    ev=sorted([(t,1,i,p,v) for t,d,i,p,v in L]+[(t+d,0,i,p,0) for t,d,i,p,v in L],key=lambda e:(e[0],e[1]));n=int(dur*SR);o=np.zeros((n,2),np.float32);at=0;sy.sounds_off()
    for i in {e[2] for e in ev}:
        b,pr,vol,pan,_=I[i];ch=K[i]+(1 if K[i]>=9 else 0);sy.program_select(ch,sf,b,pr);sy.control_change(ch,7,vol);sy.control_change(ch,10,pan)
    def gera(a,b):
        if b>a: o[a:b]=np.frombuffer(bytes(sy.generate(b-a)),np.float32).reshape(-1,2)
    for t,on,i,p,v in ev:
        k=min(n,int(t*SR));gera(at,k);at=max(at,k);ch=K[i]+(1 if K[i]>=9 else 0);sy.noteon(ch,p,v) if on else sy.noteoff(ch,p)
    gera(at,n);sy.sounds_off();sy.generate(2048);return o
out=np.zeros((N+3*SR,2),np.float32);rel=[]
for k,s in enumerate(cues):
    dur=s.t1-s.t0+1.4;x=np.zeros((int(dur*SR),2),np.float32)
    R={}
    for inst in sorted({e[2] for e in s.L}):
        eco=I[inst][4];y=toca([e for e in s.L if e[2]==inst],dur)*10**(DB.get(inst,0)/20);R[inst]=np.sqrt((y**2).mean());x+=y+eco*1.1*np.stack([fftconvolve(y[:,j],IR[:,j])[:len(y)] for j in(0,1)],1)
    if '-v' in sys.argv: mx=max(R.values());print(round(s.t0,1),{i:round(20*np.log10(v/mx+1e-9)) for i,v in sorted(R.items(),key=lambda z:-z[1])})
    n1=int((s.t1-s.t0)*SR);e=np.ones(len(x));f=int(s.sai*SR);e[n1:]=0;m=int(s.sai*SR);tail=min(len(x)-n1,int(max(.03,s.sai)*SR));e[n1:n1+tail]=np.cos(np.linspace(0,np.pi/2,tail))**2;en=max(1,int(s.entra*SR));e[:en]*=np.linspace(0,1,en);x*=e[:,None]
    w=x[:n1];blk=w[:len(w)//4410*4410].reshape(-1,4410*2);r=np.sqrt((blk**2).mean(1));r=np.sqrt((np.sort(r)[len(r)//3:]**2).mean());x*=10**((s.db*1.9-20)/20)/r;i=int(s.t0*SR);x=x[:len(out)-i];out[i:i+len(x)]+=x;rel.append((round(s.t0,2),round(s.t1,2),round(60/s.b),round(float(abs(x).max()),2)))
out=out[:N];out=np.tanh(out*1.1)/1.1
w=wave.open(A+'/musica.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(out,-1,1)*32767).astype(np.int16).tobytes());w.close()
for r in rel: print(*r)
print('dança:',round(TD,2),'a',round(D1,2),'e',round(M0,2),'a',round(F[20]['fim'],2))
