# mixa.py <pasta_do_projeto> [imagem.mp4] : voz + efeitos da partitura.json (musica so se o projeto.json pedir), whoosh em cada corte,
# junta com a imagem e entrega <nome>_DD-MM_HHhMM.mp4 + _leve.mp4 (celular, < 30 MB).
# Baseado no mixa.py do roblox-tools (mesmos niveis: voz -15 dB rms, efeitos -17, final -14 LUFS).
import sys, os, json, wave, subprocess, re, shutil, datetime
import numpy as np
pasta = os.path.abspath(sys.argv[1]); vin = sys.argv[2] if len(sys.argv) > 2 else os.path.join(pasta, "imagem.mp4")
SKILL = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from assets_local import acha_assets; SONS = os.path.join(acha_assets(SKILL), "sons")
FF = os.environ.get("FFMPEG") or shutil.which("ffmpeg")
if not FF:
    try: import imageio_ffmpeg; FF = imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError: sys.exit("ffmpeg nao encontrado (instale ou pip install imageio-ffmpeg)")
P = json.load(open(os.path.join(pasta, "projeto.json"), encoding="utf-8"))
PT = json.load(open(os.path.join(pasta, "partitura.json"), encoding="utf-8")) if os.path.exists(os.path.join(pasta, "partitura.json")) else {"fx": []}
FIM = P["fim"]; SR = 44100; N = int(FIM * SR); cache = {}
def le(f):
    return np.frombuffer(subprocess.run([FF, "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).copy()
def carrega(n):
    if n not in cache:
        for f in (os.path.join(pasta, "sons", n + ".wav"), os.path.join(pasta, "sons", n + ".mp3"), os.path.join(SONS, n + ".mp3"), os.path.join(SONS, n + ".wav")):
            if os.path.exists(f): cache[n] = le(f); break
        else: sys.exit("som nao existe: " + n + " (veja assets/sons)")
    return cache[n]
def env(a, ms=50):
    k = max(1, int(SR * ms / 1000)); return np.sqrt(np.convolve(a * a, np.ones(k) / k, "same") + 1e-12)
def fade(a, i, o):
    i, o = min(int(i * SR), len(a) // 2), min(int(o * SR), len(a) // 2)
    if i: a[:i] *= np.linspace(0, 1, i)
    if o: a[-o:] *= np.linspace(1, 0, o)
    return a
db = lambda x: 10 ** (x / 20)
nv = os.path.join(pasta, P.get("narracao", "narracao.wav"))
voz = le(nv) if os.path.exists(nv) else np.zeros(N, np.float32)
voz = np.pad(voz, (0, max(0, N - len(voz))))[:N]
ev = env(voz)
if (ev > .02).any(): voz *= db(-15) / np.sqrt((voz[ev > .02] ** 2).mean())
# efeitos da partitura + whoosh nos cortes (alternando, -6 dB; -11 se ja tem efeito ali)
FX = [tuple(c) for c in PT.get("fx", [])]
cortes = json.load(open(os.path.join(pasta, "cortes.json"))) if os.path.exists(os.path.join(pasta, "cortes.json")) else []
if PT.get("whoosh", True):
    for i, t in enumerate(c for c in cortes if c > 0.05):
        perto = any(abs(f[0] - t) < 0.15 for f in FX)
        FX.append((t - 0.08, "whoosh1" if i % 2 == 0 else "whoosh2", PT.get("whooshDb", -6) - (5 if perto else 0)))
fx = np.zeros(N, np.float32); R = []
for c in FX:
    t, n, g = c[:3]; o = c[3] if len(c) > 3 else {}
    a = carrega(n); a = a[int(o.get("de", 0) * SR): int(o["ate"] * SR) if "ate" in o else None].copy()
    if len(a) < 10: continue
    e = env(a, 20); on = np.where(e > e.max() * .05)[0]; a = a[max(0, on[0] - 200): on[-1] + 2000]
    if "tom" in o: a = np.interp(np.arange(0, len(a) - 1, o["tom"]), np.arange(len(a)), a).astype(np.float32)
    if "dur" in o: a = np.tile(a, int(np.ceil(o["dur"] * SR / len(a))))[: int(o["dur"] * SR)]
    e = env(a); a = fade(a * db(g - 17) / e.max(), .004, o.get("sai", .06))
    i = int(t * SR) - (int(e.argmax()) if o.get("pico") else 0)
    if i < 0: a = a[-i:]; i = 0
    a = a[: max(0, N - i)]; fx[i:i + len(a)] += a; R.append((t, n))
k = int(.12 * SR); gv = np.convolve((env(voz, 60) > .03).astype(np.float32), np.ones(k * 2) / (k * 2), "same")
fx *= db(PT.get("volume", 0))  # volume geral dos efeitos
fx *= 1 - gv * (1 - db(-PT.get("fxAbaixa", 3)))  # a voz sempre ganha
mix = voz + fx
# música do projeto: PT["musica"] = [[inicio, arquivo em <pasta>/som, dB rms, {ate, entra, sai, de, abaixa}]] em volta (loop), estéreo; abaixa sozinha quando alguém fala
MUS = np.zeros((N, 2), np.float32)
for t, nome_m, g, *o in PT.get("musica", []):
    o = o[0] if o else {}; m = np.frombuffer(subprocess.run([FF, "-v", "error", "-i", os.path.join(pasta, "som", nome_m + ".wav"), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
    m = m[int(o.get("de", 0) * SR):] * (db(g) / np.sqrt((m ** 2).mean())); d = int((o["ate"] - t) * SR) if "ate" in o else len(m); m = np.tile(m, (int(np.ceil(d / len(m))), 1))[:d].copy()
    a, b = int(o.get("entra", .02) * SR), int(o.get("sai", .3) * SR); m[:a] *= np.linspace(0, 1, a)[:, None]; m[-b:] *= np.linspace(1, 0, b)[:, None]
    i = int(t * SR); m = m[:max(0, N - i)]; k2 = int(.25 * SR); gl = np.convolve((env(voz, 60) > .03).astype(np.float32), np.ones(k2) / k2, "same")[i:i + len(m)]; MUS[i:i + len(m)] += m * (1 - gl * (1 - db(-o.get("abaixa", 7))))[:, None]
TEMM = bool(PT.get("musica")); est = lambda: np.stack([mix, mix], 1) + MUS
if TEMM: mix = est()
# musica opcional: "musica": {"arquivo": "musica.wav", "db": 0, "baixa": -8} no projeto.json. estereo; abaixa sozinha quando a voz fala
MU = None if TEMM else P.get("musica")   # o jeito antigo (projeto.json); se a partitura já tem música, vale a partitura
mus = None
if MU:
    mus = np.frombuffer(subprocess.run([FF, "-v", "error", "-i", os.path.join(pasta, MU.get("arquivo", "musica.wav")), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
    mus = np.pad(mus, ((0, max(0, N - len(mus))), (0, 0)))[:N]
    fala = (env(voz, 60) > .02).astype(np.float32); jan = int(.45 * SR); acum = np.cumsum(np.pad(fala, (jan, jan)))
    fala = np.minimum(1, (acum[2 * jan:] - acum[:-2 * jan])[:N] / (jan * .6)); suave = int(.15 * SR); fala = np.convolve(fala, np.ones(suave, np.float32) / suave, "same")
    mus *= (db(MU.get("db", 0)) * (1 - fala * (1 - db(MU.get("baixa", -8)))))[:, None]
    ligada = env(voz, 60) > .02
    # garante a folga da voz: onde ela fala, a musica fica pelo menos "folga" dB abaixo (janela de 1,6 s)
    J = int(1.6 * SR); med = lambda x: np.convolve(x, np.ones(J, np.float32) / J, "same") if len(x) < J else (lambda c: (c[J:] - c[:-J])[:len(x)] / J)(np.cumsum(np.pad(x.astype(np.float64), (J // 2 + 1, J // 2 + 1))))
    nl = med(ligada.astype(np.float32)); fv = med(voz ** 2 * ligada) / np.maximum(nl, .05); fm = med((mus ** 2).mean(1)) + 1e-9
    corta = np.minimum(1, np.sqrt(fv / fm) * db(-MU.get("folga", 11))); corta = 1 - (1 - corta) * fala
    mus *= corta[:, None].astype(np.float32)
    print("voz acima da musica (dB, enquanto fala):", round(20 * np.log10(np.sqrt((voz[ligada] ** 2).mean()) / np.sqrt((mus[ligada] ** 2).mean())), 1))
    # com musica: comprime e nivela so a voz+efeitos; a musica entra depois, sem ser puxada para cima nas pausas
    v = np.frombuffer(subprocess.run([FF, "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", "acompressor=threshold=-20dB:ratio=3:attack=4:release=120:makeup=5dB,alimiter=limit=0.84:level=0", "-f", "f32le", "-"], input=mix.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32)
    v = np.pad(v, (0, max(0, N - len(v))))[:N]
    mus *= np.sqrt((v[ligada] ** 2).mean() / (voz[ligada] ** 2).mean())
    mix = v[:, None] + mus
def lufs(a):
    r = subprocess.run([FF, "-hide_banner", "-f", "f32le", "-ar", str(SR), "-ac", str(a.ndim), "-i", "-", "-af", "ebur128=peak=true", "-f", "null", "-"], input=a.astype(np.float32).tobytes(), capture_output=True).stderr.decode("utf8", "ignore")
    try: return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1])
    except IndexError: return -70.0
for _ in range(3):
    mix = mix * db(-14 - lufs(mix)); pk = np.abs(mix).max()
    if TEMM: mix = np.where(np.abs(mix) > .7, np.sign(mix) * (.7 + .19 * np.tanh((np.abs(mix) - .7) / .19)), mix)   # segura só os picos, sem esmagar o silêncio
    elif MU:
        if pk > .87: mix = np.frombuffer(subprocess.run([FF, "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "alimiter=limit=0.84:level=0:attack=3:release=60", "-f", "f32le", "-"], input=mix.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32).reshape(-1, 2)[:N].copy()
    elif pk > .89: mix *= .89 / pk
print("final LUFS", round(lufs(mix), 1), "| efeitos", len(R), "| whoosh nos cortes", sum(1 for r in R if r[1].startswith("whoosh")))
w = wave.open(os.path.join(pasta, "mix.wav"), "wb"); w.setnchannels(mix.ndim); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
agora = datetime.datetime.now().strftime("%d-%m_%Hh%M"); nome = P.get("nome", "video")
cheio = os.path.join(P.get("saida", pasta), f"{nome}_{agora}.mp4"); leve = cheio.replace(".mp4", "_leve.mp4")
os.makedirs(os.path.dirname(cheio), exist_ok=True)
subprocess.run([FF, "-v", "error", "-y", "-i", vin, "-i", os.path.join(pasta, "mix.wav"), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "alimiter=limit=0.89:level=false" if TEMM else "anull" if MU else "acompressor=threshold=-20dB:ratio=3:attack=4:release=120:makeup=5dB,alimiter=limit=0.84,loudnorm=I=-14:TP=-1.2:LRA=9", "-c:a", "aac", "-b:a", "192k", "-ar", "44100", "-ac", "2", "-shortest", "-movflags", "+faststart", cheio], check=True)
subprocess.run([FF, "-v", "error", "-y", "-i", cheio, "-vf", "scale=720:1280", "-c:v", "libx264", "-b:v", "950k", "-maxrate", "1100k", "-bufsize", "2000k", "-preset", "medium", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", leve], check=True)
print("PRONTO:", cheio, "|", leve, f"({os.path.getsize(leve) / 1e6:.1f} MB)")
