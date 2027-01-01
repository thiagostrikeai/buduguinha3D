# transc.py: palavras e tempos de cada voz (parakeet v3 pelo sherpa-onnx)
import json,subprocess,numpy as np,sherpa_onnx
from scipy.io import wavfile
import glob,os; M=glob.glob('/home/claude/tts/sherpa-onnx-nemo*')[0]; AQ=os.getcwd(); os.chdir(M)
R=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=M+'/encoder.int8.onnx',decoder=M+'/decoder.int8.onnx',joiner=M+'/joiner.int8.onnx',tokens=M+'/tokens.txt',model_type='nemo_transducer',num_threads=2); os.chdir(AQ); d={}
for f in ('jonas','mayla','ana1','ana2'):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'voz/orig/{f}.mp3','-ac','1','-ar','16000','voz/t.wav']); a=wavfile.read('voz/t.wav')[1].astype(np.float32)/32768
    s=R.create_stream(); s.accept_waveform(16000,a); R.decode_stream(s); r=s.result; W=[]
    for k,t in zip(r.tokens,r.timestamps):
        if k.startswith((' ','▁')) or not W: W.append([k.strip(' ▁'),round(t,2),round(t+.08,2)])
        else: W[-1][0]+=k; W[-1][2]=round(t+.08,2)
    d[f]=W; print(f,round(len(a)/16000,2),' '.join(f'{w[0]}@{w[1]}' for w in W))
json.dump(d,open('voz/palavras.json','w'),ensure_ascii=False)
