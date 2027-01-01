import glob,json,subprocess,numpy as np
from scipy.io import wavfile
from faster_whisper import WhisperModel
m=WhisperModel('medium',device='cpu',compute_type='int8'); R={}
for f in sorted(glob.glob('voz/orig/*.mp3')):
    w='voz/tmp.wav'; subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-ac','1','-ar','16000',w]); a=wavfile.read(w)[1].astype(np.float32)/32768
    s,_=m.transcribe(a,language='pt',word_timestamps=True,condition_on_previous_text=False)
    W=[[x.word.strip(),round(x.start,2),round(x.end,2)] for g in s for x in g.words]; k=f.split('_')[3] if 0 else f; R[f]=W
    print(f,round(len(a)/16000,2)); print(' '.join(f'{x[0]}@{x[1]}' for x in W))
json.dump(R,open('voz/palavras.json','w'),ensure_ascii=False)
