# Converte o PACOTE_BUDUGUINHA (places .rbxl, malhas do Blender, rostos, sons) para os assets do motor three.js.
# Uso: python converte_pacote.py <pasta PACOTE_BUDUGUINHA> <pasta assets de saida>
import sys, os, json, base64, glob, shutil, subprocess, math
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rbxl

PK, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
for d in ("malhas", "cenarios", "rostos", "sons"): os.makedirs(os.path.join(OUT, d), exist_ok=True)
B64 = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
R3 = lambda v: [round(float(x), 4) for x in v]

# ---------- malhas (formato: pos Float32, uv Float32, idx Uint32, em base64) ----------
def malha(m, cf=None):
    v = np.array(m["v"], np.float32); f = np.array(m["f"], np.int64); uv = np.array(m["uv"], np.float32).reshape(-1, 3, 2)
    # desdobra (vertice, uv) em vertices unicos
    chave = {}; P = []; U = []; idx = []
    for fi in range(len(f)):
        for k in range(3):
            vi = int(f[fi, k]); u = (round(float(uv[fi, k, 0]), 4), round(float(uv[fi, k, 1]), 4))
            key = (vi, u)
            j = chave.get(key)
            if j is None:
                j = len(P); chave[key] = j; P.append(v[vi]); U.append(u)
            idx.append(j)
    P = np.array(P, np.float32); U = np.array(U, np.float32); idx = np.array(idx, np.uint32)
    lo, hi = P.min(0), P.max(0)
    return {"nome": m.get("nome", ""), "pos": B64(P), "uv": B64(U), "idx": B64(idx), "n": len(P), "caixa": [R3(lo), R3(hi)]}

BL = os.path.join(PK, "blender")
M = json.load(open(os.path.join(BL, "malhas.json")))
corpo = {"partes": {p["nome"]: malha(p) for p in M["normal"]}, "rig": M["rig_normal"]}
json.dump(corpo, open(os.path.join(OUT, "malhas", "corpo_r15.json"), "w"))
print("corpo R15", len(corpo["partes"]))
herois = {"HeroiGalaxia": {"partes": M["heroi"], "juntas": M["juntas_heroi"]}}
for h in ("HeroiFogoB", "HeroiAgua", "HeroiRaio", "HeroiTerra"):
    q = json.load(open(os.path.join(BL, h + ".json"))); herois[h] = q
for h, q in herois.items():
    json.dump({"partes": {p["nome"]: malha(p) for p in q["partes"]}, "juntas": {k: R3(v) for k, v in q["juntas"].items()}},
              open(os.path.join(OUT, "malhas", h + ".json"), "w")); print("heroi", h)
ext = {"luvaGalaxia": M["luvaGalaxia"], "luvaVelha": M["luvaVelha"], "cabeloSaiyan": M["cabelo"]}
L4 = json.load(open(os.path.join(BL, "luvas4.json")))
for k in ("Fogo", "Agua", "Raio", "Terra"): ext["luva" + k] = L4[k]
for k in ("CabAgua", "CabFogo"): ext[k] = L4[k]
ext["pedra"] = json.load(open(os.path.join(BL, "pedra.json")))["pedra"]
PR = json.load(open(os.path.join(BL, "nb", "princesa.json")))
ext["vestido"], ext["coroa"] = PR["vestido"], PR["coroa"]
extras = {}
for k, m in ext.items():
    o = malha(m)
    if "cor" in m: o["cor"] = R3(m["cor"])
    if m.get("enf"): o["enf"] = m["enf"]
    extras[k] = o
extras["_princesa_partes"] = PR["partes"]
json.dump(extras, open(os.path.join(OUT, "malhas", "extras.json"), "w")); print("extras", list(extras))

# ---------- places ----------
BASE = {"Part", "WedgePart", "CornerWedgePart", "MeshPart", "TrussPart", "UnionOperation", "SpawnLocation", "Seat"}
CORPO = "HumanoidRootPart Head UpperTorso LowerTorso LeftUpperArm LeftLowerArm LeftHand RightUpperArm RightLowerArm RightHand LeftUpperLeg LeftLowerLeg LeftFoot RightUpperLeg RightLowerLeg RightFoot".split()

def cf_mat(c):
    m = np.eye(4); m[:3, 3] = c[:3]; m[:3, :3] = np.array(c[3:12]).reshape(3, 3); return m
def mat_cf(m): return R3(list(m[:3, 3]) + list(m[:3, :3].reshape(-1)))
def num(s):
    s = str(s or ""); d = "".join(ch for ch in s.split("id=")[-1].split("//")[-1] if ch.isdigit()); return d

def textos(I, r):
    o = []
    for k in I[r]["_kids"]:
        x = I[k]
        if x["_c"] == "SurfaceGui":
            for kk in x["_kids"]:
                y = I[kk]
                if y["_c"] in ("TextLabel", "TextBox", "TextButton") and isinstance(y.get("Text"), str) and y.get("Text").strip():
                    o.append({"t": y["Text"][:120], "face": x.get("Face", 5), "cor": R3(y.get("TextColor3", (0, 0, 0))), "fundo": R3(y.get("BackgroundColor3", (1, 1, 1))), "fundoT": round(y.get("BackgroundTransparency", 1), 2)})
        if x["_c"] in ("Decal", "Texture"):
            idd = num(x.get("TextureContent") or x.get("Texture"))
            if idd: o.append({"decal": idd, "face": x.get("Face", 5), "transp": round(x.get("Transparency", 0), 2)})
    return o

def peca(I, x, rel=None):
    c = x.get("CFrame"); 
    if c is None: return None
    m = cf_mat(c)
    if rel is not None: m = rel @ m
    forma = {"Part": ["bola", "bloco", "cilindro", "cunha", "quina"][x.get("shape", 1)] if x.get("shape", 1) < 5 else "bloco",
             "WedgePart": "cunha", "CornerWedgePart": "quina", "TrussPart": "bloco", "SpawnLocation": "bloco", "Seat": "bloco"}.get(x["_c"], "bloco")
    o = {"f": forma, "s": R3(x.get("size") or x.get("Size") or (1, 1, 1)), "c": mat_cf(m), "cor": list(x.get("Color3uint8", (163, 162, 165))),
         "mat": x.get("Material", 256)}
    if x.get("Transparency", 0) > 0.01: o["tr"] = round(x["Transparency"], 2)
    if x.get("Reflectance", 0) > 0.01: o["rf"] = round(x["Reflectance"], 2)
    if x.get("Name"): o["n"] = x["Name"]
    if x["_c"] == "MeshPart":
        o["f"] = "malha"; o["malha"] = num(x.get("MeshContent")); o["tex"] = num(x.get("TextureContent"))
    if x["_c"] == "UnionOperation": o["f"] = "uniao"
    for k in x["_kids"]:
        y = I[k]
        if y["_c"] == "SpecialMesh":
            o["sm"] = {"tipo": y.get("MeshType", 0), "esc": R3(y.get("Scale", (1, 1, 1))), "off": R3(y.get("Offset", (0, 0, 0))), "malha": num(y.get("MeshContent")), "tex": num(y.get("TextureContent"))}
        if y["_c"] == "PointLight" or y["_c"] == "SpotLight":
            o["luz"] = {"cor": R3(y.get("Color", (1, 1, 1))), "brilho": round(y.get("Brightness", 1), 2), "raio": round(y.get("Range", 8), 1)}
    t = textos(I, x["_ref"])
    if t: o["txt"] = t
    return o

def pecas(I, r, rel=None, pular=None):
    o = []
    def w(k):
        x = I[k]
        if pular and pular(x): return
        if x["_c"] in BASE:
            p = peca(I, x, rel)
            if p: o.append(p)
        for kk in x["_kids"]: w(kk)
    w(r); return o

def cenario(I, r, nome, arq):
    P = pecas(I, r)
    if not P: return
    pos = np.array([p["c"][:3] for p in P]); lo, hi = pos.min(0), pos.max(0)
    json.dump({"nome": nome, "pecas": P, "caixa": [R3(lo), R3(hi)]}, open(os.path.join(OUT, "cenarios", arq + ".json"), "w"), separators=(",", ":"))
    print("cenario", arq, len(P), R3(lo), R3(hi))

def personagem(I, r):
    x = I[r]; kids = {I[k].get("Name"): k for k in x["_kids"]}
    if "HumanoidRootPart" not in kids: return None
    hrp = I[kids["HumanoidRootPart"]]; Mi = np.linalg.inv(cf_mat(hrp["CFrame"]))
    partes = {}; atts = {}
    for n in CORPO:
        if n in kids and I[kids[n]]["_c"] in BASE:
            y = I[kids[n]]; partes[n] = {"c": mat_cf(Mi @ cf_mat(y["CFrame"])), "s": R3(y["size"]), "cor": list(y.get("Color3uint8", (163, 162, 165))),
                                          "malha": num(y.get("MeshContent")), "tr": round(y.get("Transparency", 0), 2)}
            for k in y["_kids"]:
                a = I[k]
                if a["_c"] == "Attachment": atts.setdefault(n, {})[a["Name"]] = R3(a["CFrame"])
    juntas = []
    def acha(rr):
        for k in I[rr]["_kids"]:
            y = I[k]
            if y["_c"] in ("AnimationConstraint", "Motor6D"):
                if y["_c"] == "Motor6D":
                    p0, p1 = I.get(y.get("Part0"), {}).get("Name"), I.get(y.get("Part1"), {}).get("Name")
                    c0, c1 = y.get("C0"), y.get("C1")
                else:
                    a0, a1 = I.get(y.get("Attachment0"), {}), I.get(y.get("Attachment1"), {})
                    p0, p1 = I.get(a0.get("_p"), {}).get("Name"), I.get(a1.get("_p"), {}).get("Name")
                    c0, c1 = a0.get("CFrame"), a1.get("CFrame")
                if p0 in partes and p1 in partes and c0:
                    juntas.append({"n": y.get("Name"), "a": p0, "b": p1, "c0": R3(c0), "c1": R3(c1 or [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1])})
            acha(k)
    acha(r)
    roupa = {}
    extras = []
    def w(k, ac=None):
        y = I[k]
        if y["_c"] == "Shirt": roupa["camisa"] = num(y.get("ShirtTemplateContent") or y.get("ShirtTemplate"))
        if y["_c"] == "Pants": roupa["calca"] = num(y.get("PantsTemplateContent") or y.get("PantsTemplate"))
        if y["_c"] == "ShirtGraphic": roupa["estampa"] = num(y.get("GraphicContent") or y.get("Graphic"))
        if y["_c"] == "Accessory": ac = y.get("Name")
        if y["_c"] in BASE and not (y.get("Name") in CORPO and y.get("_p") == r) and y.get("Name") not in ("RostoPlaca", "CabecaV"):
            at = rbxl.attrs(y); anc = at.get("Anc")
            if not anc or anc not in partes:
                anc = "Head"
                for kk in y["_kids"]:
                    a = I[kk]
                    if a["_c"] == "Attachment":
                        for pn, d in atts.items():
                            if a["Name"] in d: anc = pn
                if not ac and y.get("CFrame"):
                    pp = np.array(y["CFrame"][:3]); best = 1e9
                    for pn, d in partes.items():
                        q = (cf_mat(hrp["CFrame"]) @ cf_mat(d["c"]))[:3, 3]; dd = np.linalg.norm(q - pp)
                        if dd < best: best, anc = dd, pn
            if anc in partes and y.get("CFrame"):
                A = cf_mat(hrp["CFrame"]) @ cf_mat(partes[anc]["c"])
                p = peca(I, y, np.linalg.inv(A))
                if p:
                    p["anc"] = anc
                    if ac: p["acess"] = ac
                    extras.append(p)
        for kk in y["_kids"]: w(kk, ac)
    for k in x["_kids"]: w(k)
    at = rbxl.attrs(x)
    alt = at.get("AltRaiz") or 3.0
    hum = [I[k] for k in x["_kids"] if I[k]["_c"] == "Humanoid"]
    return {"nome": x.get("Name"), "altRaiz": round(alt, 3), "partes": partes, "juntas": juntas, "roupa": roupa, "extras": extras,
            "fem": bool(at.get("Fem")), "hrp": R3(hrp["size"])}

LUGARES = {
    "LUVAS2.rbxl": {"Workspace.Praca": "cidade_luvas", "Workspace.Outra": "outra_cidade", "ServerStorage.PracaVelha": "praca_castelo",
                    "ServerStorage.SalaoVelha": "salao", "ServerStorage.QuartoVelha": "quarto"},
    "MONSTRO.rbxl": {"Workspace.Praca": "praca_monstro"},
    "NEBLINA.rbxl": {"Workspace.Praca": "praca_neblina", "Workspace.Lago": "lago", "Workspace.Quarto": "quarto_neblina"},
    "Place1.rbxl": {"Workspace.CasaDaVo": "casa_da_vo", "Workspace.CasaDaMae": "casa_da_mae", "Workspace.SalaDoTrono": "sala_do_trono"},
    "teste 2.rbxl": {"Workspace.Steal An Egg Treadmill Skibidi Sigma Obby": "obby_ovo", "Workspace.Plot - Steal an Egg": "lote_ovo"},
}
OBJ = {"LUVAS2.rbxl": ["Workspace.Objetos"], "MONSTRO.rbxl": ["Workspace.Objetos"], "NEBLINA.rbxl": ["Workspace.Objetos"],
       "base_video.rbxl": ["Workspace.Objetos"], "Place1.rbxl": ["ServerStorage.PropsHistoria", "ServerStorage.MoveisExtras"], "LUVAS.rbxl": ["ServerStorage.ObjetosVelhos"]}
ATORES = ["Workspace.Atores", "ServerStorage.Catalogo"]
objetos = {}; elenco = {}
for f in sorted(glob.glob(os.path.join(PK, "places", "*.rbxl")), key=lambda a: (os.path.basename(a) != "LUVAS2.rbxl", a)):
    b = os.path.basename(f); I = rbxl.read(f)
    pth = {}
    for r in I:
        try: pth[rbxl.path(I, r)] = r
        except Exception: pass
    for p, arq in LUGARES.get(b, {}).items():
        if p in pth: cenario(I, pth[p], p.split(".")[-1], arq)
    for p in OBJ.get(b, []):
        if p not in pth: continue
        for k in I[pth[p]]["_kids"]:
            y = I[k]; n = y.get("Name")
            if not n or n in objetos: continue
            P = pecas(I, k)
            if not P or len(P) > 400: continue
            pos = np.array([q["c"][:3] for q in P]); lo = pos.min(0); hi = pos.max(0)
            base = np.array([(lo[0] + hi[0]) / 2, min(q["c"][1] - q["s"][1] / 2 for q in P), (lo[2] + hi[2]) / 2])
            T = np.eye(4); T[:3, 3] = -base
            for q in P: q["c"] = mat_cf(T @ cf_mat(q["c"]))
            objetos[n] = {"origem": b, "pecas": P}
    for p in ATORES:
        if p not in pth: continue
        for k in I[pth[p]]["_kids"]:
            n = I[k].get("Name")
            if not n or n in elenco: continue
            try:
                c = personagem(I, k)
            except Exception as e:
                print("falhou", n, e); c = None
            if c and len(c["partes"]) >= 10:
                c["origem"] = b + ":" + p; elenco[n] = c
    print("place", b, "objetos", len(objetos), "elenco", len(elenco))
json.dump(objetos, open(os.path.join(OUT, "cenarios", "objetos.json"), "w"), separators=(",", ":"))
json.dump(elenco, open(os.path.join(OUT, "personagens.json"), "w"), separators=(",", ":"))

# ---------- rostos ----------
F = os.path.join(PK, "faces")
for a in glob.glob(os.path.join(F, "*.png")): shutil.copy(a, os.path.join(OUT, "rostos", os.path.basename(a)))
for a in ("indice.json", "misc.json"): shutil.copy(os.path.join(F, a), os.path.join(OUT, "rostos", a))
os.makedirs(os.path.join(OUT, "rostos", "folhas"), exist_ok=True)
for a in glob.glob(os.path.join(F, "_*.jpg")): shutil.copy(a, os.path.join(OUT, "rostos", "folhas", os.path.basename(a)))
# FacesPack.luau -> JSON
src = open(os.path.join(PK, "codigo_studio_LUVAS2", "ReplicatedStorage.FacesPack.luau"), encoding="utf-8-sig").read()
import re
def lua2py(t):
    t = re.sub(r"(\w+)=", r'"\1":', t); t = t.replace("{", "[").replace("}", "]")
    return t
pack = {}
for nome in ("OLHOS", "FECHADO", "SOBR", "BOCA", "MEME"):
    m = re.search(r"F\." + nome + r"\s*=\s*(\{.*?\n\})", src, re.S) or re.search(r"F\." + nome + r"\s*=\s*(\{[^\n]*\})", src)
    if not m: print("sem", nome); continue
    txt = m.group(1)
    if nome in ("OLHOS",):
        lst = []
        for linha in re.findall(r"\{cilio=.*?\}\}", txt):
            d = {k: [int(a), int(b)] for k, a, b in re.findall(r"(\w+)=\{(\d+),(\d+)\}", linha)}; lst.append(d)
        pack[nome] = lst
    elif nome == "BOCA":
        pack[nome] = {k: int(v) for k, v in re.findall(r"(\w+)=(\d+)", txt)}
    elif nome == "MEME":
        pack[nome] = [int(v) for v in re.findall(r"\d{6,}", txt)]
    else:
        pack[nome] = [[int(a), int(b)] for a, b in re.findall(r"\{(\d+),(\d+)\}", txt)]
faltam = []
def ids(o):
    if isinstance(o, dict): [ids(v) for v in o.values()]
    elif isinstance(o, list): [ids(v) for v in o]
    elif isinstance(o, int) and not os.path.exists(os.path.join(F, "%d.png" % o)): faltam.append(o)
ids(pack)
json.dump(pack, open(os.path.join(OUT, "rostos", "pack.json"), "w"))
print("rostos", {k: len(v) for k, v in pack.items()}, "faltam", len(faltam), faltam[:8])

# ---------- sons (wav -> mp3) ----------
for pasta in ("sons_livres", "sons_earshot"):
    for a in glob.glob(os.path.join(PK, "sons", pasta, "*.wav")):
        n = os.path.splitext(os.path.basename(a))[0]; d = os.path.join(OUT, "sons", n + ".mp3")
        if not os.path.exists(d):
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a, "-ac", "2", "-ar", "44100", "-b:a", "128k", d], check=True)
    fj = os.path.join(PK, "sons", pasta, "fontes.json")
    if os.path.exists(fj): shutil.copy(fj, os.path.join(OUT, "sons", "fontes_" + pasta + ".json"))
print("sons", len(glob.glob(os.path.join(OUT, "sons", "*.mp3"))))
