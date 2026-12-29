# captura_danca.py: tira os movimentos de dança de um vídeo e grava o .json que o motor_hd/danca.js usa.
# Uso: python captura_danca.py video.mp4 saida.json [--x 0.5] [--modelo pose_landmarker_heavy.task]
#   --x = onde a pessoa está no 1º quadro (0 = esquerda, 1 = direita). Só os movimentos são gravados: nem imagem, nem som.
# Precisa: pip install mediapipe opencv-python-headless numpy scipy   (o modelo, 30 MB, é baixado na 1ª vez)
import sys, os, json, argparse, tempfile, urllib.request, numpy as np, cv2, mediapipe as mp
from scipy.signal import savgol_filter, medfilt
from mediapipe.tasks.python import vision, BaseOptions
a = argparse.ArgumentParser(); a.add_argument('video'); a.add_argument('saida'); a.add_argument('--x', type=float, default=.5); a.add_argument('--modelo', default=os.path.join(tempfile.gettempdir(), 'pose_landmarker_heavy.task')); a = a.parse_args()
if not os.path.exists(a.modelo): urllib.request.urlretrieve('https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_heavy/float16/1/pose_landmarker_heavy.task', a.modelo)
lm = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=a.modelo), running_mode=vision.RunningMode.IMAGE, num_poses=4, min_pose_detection_confidence=.3, min_pose_presence_confidence=.3))
cap = cv2.VideoCapture(a.video); fps = cap.get(5) or 30; W, tm, cor, cx, alt, viu = [], [], None, None, None, []
hist = lambda im, x, y, r: cv2.normalize(cv2.calcHist([cv2.cvtColor(im[max(0, int(y - r)):int(y + r), max(0, int(x - r)):int(x + r)], cv2.COLOR_BGR2HSV)], [0, 1], None, [24, 8], [0, 180, 0, 256]), None, 1, 0, cv2.NORM_L1)
n = 0
while True:
    ok, im = cap.read()
    if not ok: break
    H, L = im.shape[:2]; x = a.x * L if cx is None else cx; m = L * .3 if alt is None else alt * .62; x0, x1 = int(max(0, x - m)), int(min(L, x + m)); cr = im[:, x0:x1]; k = max(1, 1280 / H)
    cr = np.ascontiguousarray(cv2.resize(cr, None, fx=k, fy=k)[..., ::-1]); r = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=cr)); melhor = None
    for p, w in zip(r.pose_landmarks, r.pose_world_landmarks):
        P = np.array([[q.x * (x1 - x0) + x0, q.y * H] for q in p]); s = P[[11, 12, 23, 24]].mean(0); h = P[[27, 28], 1].max() - P[0, 1]; raio = max(8, h * .07); c = hist(im, *s, raio)
        nota = abs(s[0] - x) / L - (0 if cor is not None else h / H) + (0 if cor is None else 1.2 * cv2.compareHist(cor, c, cv2.HISTCMP_BHATTACHARYYA))   # perto de onde estava e com a mesma cor de roupa
        if melhor is None or nota < melhor[0]: melhor = (nota, s, h, c, np.array([[q.x, q.y, q.z] for q in w]))
    tm.append(n / fps); n += 1
    if melhor is None or (cor is not None and cv2.compareHist(cor, melhor[3], cv2.HISTCMP_BHATTACHARYYA) > .75): viu.append(False); W.append(W[-1] if W else np.zeros((33, 3))); continue
    _, s, h, c, w = melhor; cx = s[0] if cx is None else cx * .3 + s[0] * .7; alt = h if alt is None else alt * .9 + h * .1; cor = c if cor is None else cor * .95 + c * .05; W.append(w); viu.append(True)
viu = np.array(viu); assert viu.sum() > 5, 'não achei a pessoa: tente outro --x'
W = np.array(W); W -= W[:, [23, 24]].mean(1, keepdims=True); t = np.arange(len(W)); R = W.copy()
for j in range(33):   # tira os quadros em que o rastreio pulou e amacia
    X = np.stack([np.interp(t, t[viu], W[viu, j, e]) for e in range(3)], 1); M = np.stack([medfilt(np.pad(X[:, e], 4, 'edge'), 9)[4:-4] for e in range(3)], 1); ok = viu & (np.linalg.norm((W[:, j] - M) * [1, 1, .5], axis=1) < (.13 if j in (13, 14, 15, 16) else .08))
    if ok.sum() < 5: ok = viu
    for e in range(3): R[:, j, e] = savgol_filter(np.interp(t, t[ok], W[ok, j, e]), 9 if e == 2 else 5, 2)
T = np.arange(0, tm[-1] + 1e-6, 1 / 30); S = np.stack([[np.interp(T, tm, R[:, j, e]) for e in range(3)] for j in range(33)]).transpose(2, 0, 1)
# melhor ponto para repetir a dança sem tranco: pose e velocidade parecidas
J = [11, 12, 13, 14, 15, 16, 25, 26, 27, 28]; F = S[:, J].reshape(len(S), -1); V = np.gradient(F, axis=0) * 5; mb = None
for i in range(3, len(S) - 30):
    for k in range(i + 30, len(S) - 3):
        d = np.linalg.norm(F[i] - F[k]) + np.linalg.norm(V[i] - V[k]) - .003 * (k - i)
        if mb is None or d < mb[0]: mb = (d, i, k)
json.dump(dict(fps=30, laco=[round(mb[1] / 30, 3), round(mb[2] / 30, 3)] if mb else None, w=np.round(S, 4).tolist()), open(a.saida, 'w'), separators=(',', ':'))
print(f'{len(S)} quadros, {(~viu).sum()} refeitos, repete de {mb[1] / 30:.2f} a {mb[2] / 30:.2f} s' if mb else f'{len(S)} quadros')
