import json,subprocess,glob,numpy as np
from scipy.io import wavfile
from faster_whisper import WhisperModel
M=WhisperModel('medium',device='cpu',compute_type='int8'); d={}
for f in sorted(glob.glob('voz/orig/*.mp3')):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-ac','1','-ar','16000','voz/tmp.wav']); a=wavfile.read('voz/tmp.wav')[1].astype(np.float32)/32768
    s,_=M.transcribe(a,language='pt',word_timestamps=True,condition_on_previous_text=False)
    d[f]=[[w.word.strip(),round(w.start,2),round(w.end,2)] for g in s for w in g.words]; print(f,len(a)/16000,' '.join(w[0] for w in d[f]))
json.dump(d,open('voz/palavras.json','w'),ensure_ascii=False)
