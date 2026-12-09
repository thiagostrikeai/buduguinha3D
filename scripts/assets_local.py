def acha_assets(skill):
    import os
    for p in (os.environ.get("BUDUGUINHA_ASSETS"), os.path.join(skill, "assets"),
              r"C:\Users\epthi\OneDrive\Área de Trabalho\CLAUDE AI\buduguinha-assets"):
        if p and os.path.exists(os.path.join(p, "personagens.json")): return p
    raise SystemExit("Assets nao encontrados: defina BUDUGUINHA_ASSETS ou use a pasta CLAUDE AI\\buduguinha-assets")
