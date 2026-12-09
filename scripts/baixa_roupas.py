# baixa_roupas.py: baixa do Roblox as imagens das camisas e calças do elenco (as do pacote vêm só como número).
# Roda no PC do Thiago (precisa de internet com acesso ao roblox.com). Experimental.
# Uso: python baixa_roupas.py            (usa assets/personagens.json)
#      set ROBLOSECURITY=<cookie>  antes, se o Roblox pedir login (erro 401/403)
# Resultado: assets/roupas/<id>.png + indice.json. O motor usa a imagem no lugar da cor sozinho.
# Se a roupa sair torta no boneco, apague a pasta assets/roupas e o motor volta para as cores.
import json, os, re, sys, urllib.request
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI); from assets_local import acha_assets; A = acha_assets(os.path.join(AQUI, "..")); D = os.path.join(A, "roupas")
os.makedirs(D, exist_ok=True)
E = json.load(open(os.path.join(A, "personagens.json"), encoding="utf-8"))
ids = sorted({v for c in E.values() for k, v in c.get("roupa", {}).items() if v})
cab = {"User-Agent": "Roblox/WinInet"}
if os.environ.get("ROBLOSECURITY"): cab["Cookie"] = ".ROBLOSECURITY=" + os.environ["ROBLOSECURITY"]
def baixa(i):
    r = urllib.request.urlopen(urllib.request.Request(f"https://assetdelivery.roblox.com/v1/asset/?id={i}", headers=cab), timeout=30); return r.read()
ind = {}
p = os.path.join(D, "indice.json")
if os.path.exists(p): ind = json.load(open(p))
for i in ids:
    if ind.get(i): continue
    try:
        b = baixa(i)
        if b[:4] != b"\x89PNG":  # é o item de roupa: dentro tem o número da imagem
            m = re.search(rb"id=(\d+)", b) or re.search(rb"rbxassetid://(\d+)", b)
            if not m: print("sem imagem dentro de", i); continue
            b = baixa(m.group(1).decode())
        if b[:4] != b"\x89PNG": print("nao e PNG:", i); continue
        open(os.path.join(D, i + ".png"), "wb").write(b); ind[i] = True; print("ok", i)
    except Exception as e:
        print("falhou", i, e)
json.dump(ind, open(p, "w"))
print(len(ind), "roupas em", D)
