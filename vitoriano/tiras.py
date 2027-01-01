# tiras.py video nome a b fps [colunas]: tira de quadros para revisar movimento
import subprocess,sys
v,n,a,b,fps=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5]); col=int(sys.argv[6]) if len(sys.argv)>6 else 12; k=int((b-a)*fps)+1
subprocess.run(['ffmpeg','-v','error','-y','-ss',str(a),'-t',str(b-a),'-i',v,'-vf',f'fps={fps},scale=200:-1,tile={col}x{-(-k//col)}:padding=2','-frames:v','1',f'/tmp/s_{n}.jpg'])
