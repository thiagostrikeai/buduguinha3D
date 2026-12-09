# alinha.py <roteiro.txt> <pasta> a1.mp3 a2.mp3 ... : junta os audios (sem mudar velocidade/tom), alinha com o roteiro -> narracao.wav + tempos.json
import sys, os, json, wave, difflib, subprocess, unicodedata
import numpy as np, imageio_ffmpeg
from faster_whisper import WhisperModel
rot, out, fs = sys.argv[1], sys.argv[2], sys.argv[3:]
os.makedirs(out, exist_ok=True)
SR = 44100; buf = []; t = 0
for f in fs:
    raw = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32); on = np.where(np.abs(a) > .012)[0]
    b = a[max(0, on[0] - int(.03 * SR)): on[-1] + int(.12 * SR)]  # tira so o silencio das pontas
    print(f"{t:7.2f}  {len(a)/SR:6.2f}s -> {len(b)/SR:6.2f}s  {os.path.basename(f)[:70]}")
    buf += [b, np.zeros(int(.12 * SR), np.float32)]; t += len(b) / SR + .12
pcm = np.concatenate(buf); pcm = pcm / np.abs(pcm).max() * .92
o = wave.open(os.path.join(out, "narracao.wav"), "wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((pcm * 32767).astype(np.int16).tobytes()); o.close()
dur = len(pcm) / SR
a16 = np.interp(np.arange(0, dur, 1 / 16000), np.arange(len(pcm)) / SR, pcm).astype(np.float32)
norm = lambda s: "".join(c for c in unicodedata.normalize("NFD", s.lower()) if c.isalnum())
m = WhisperModel("small", device="cpu", compute_type="int8")
segs, _ = m.transcribe(a16, language="pt", word_timestamps=True, condition_on_previous_text=False)
hw = []
for s in segs:
    print(f"[{s.start:6.2f}-{s.end:6.2f}] {s.text.strip()}"); hw += s.words
L = [l.strip() for l in open(rot, encoding="utf-8-sig") if l.strip()]
W = [(i, w) for i, l in enumerate(L) for w in l.split()]
st = [None] * len(W); en = [None] * len(W)
for b in difflib.SequenceMatcher(None, [norm(w) for _, w in W], [norm(x.word) for x in hw], autojunk=False).get_matching_blocks():
    for k in range(b.size): st[b.a + k] = hw[b.b + k].start; en[b.a + k] = hw[b.b + k].end
print("sem par:", [w for (i, w), s in zip(W, st) if s is None])
st.append(dur); k = 0
if st[0] is None: st[0] = 0.0
while k < len(W):
    j = k + 1
    while st[j] is None: j += 1
    base = en[k] if False else st[k]; tot = sum(len(W[q][1]) + 1 for q in range(k, j)); ac = 0
    for q in range(k, j):
        if q > k: st[q] = base + (st[j] - base) * ac / tot
        ac += len(W[q][1]) + 1
    k = j
res = []
for i, l in enumerate(L):
    ix = [q for q, (a, _) in enumerate(W) if a == i]
    fim = en[ix[-1]] or st[ix[-1] + 1]
    res.append({"n": i + 1, "t": round(st[ix[0]], 3), "fim": round(fim, 3), "txt": l, "w": [[W[q][1], round(st[q], 2)] for q in ix]})
json.dump(res, open(os.path.join(out, "tempos.json"), "w", encoding="utf8"), ensure_ascii=False)
print("dur", round(dur, 2))
for r in res: print(r["n"], " ".join(f"{w}@{t}" for w, t in r["w"]))
