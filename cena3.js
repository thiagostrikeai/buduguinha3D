// cena3.js — 69,5 s ao fim: a peruca da cidade, as 4 cores, a vassoura, o poder guardado, o carro, o soco e a fila
// Animação cartoon: antecipação, exagero, ease in/out, cabeça virando pra olhar; câmera com snap zoom e tremor nas ações.
import { kit, RANK, chave, golpe, snap, ease, vivo } from './comum.js';
export default async function (C) {
  const { plano, V, pes, THREE, clamp, anda } = C;
  const k = await kit(C); const { R } = k; const B = k.barb, RU = k.rua;
  const HEROI = { careca: true, camisa: 'farda', calca: 'fardaCalca' };
  const HEROI_Y = { careca: true, camisa: 'budu', calca: '#17171b' };   // depois de atravessar a parede: só a camisa amarela BUDUGA
  const NAV = { doador: 'Pai', camisa: 'barbeiro', calca: 'barbeiroCalca', corCabelo: '#3a2416' };
  const cena = C.fx.cena;
  // ---- objetos ----
  const vass = k.vassoura(), vassA = k.vassoura(), vassB = k.vassoura(), maq = k.maquininha(), peru = k.perucaMulti();
  const carro = k.carro('#c8323a'), anel = new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 8, 48), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, toneMapped: false })); cena.add(anel);
  const onda = new THREE.Mesh(new THREE.TorusGeometry(1, 0.25, 10, 48), new THREE.MeshBasicMaterial({ color: '#fff4c0', transparent: true, toneMapped: false })); cena.add(onda);
  const brilhoPeito = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: '#ffe9a0', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); cena.add(brilhoPeito);
  const caixaM = k.caixaMacanetas(), mac = k.macaneta(true); cena.add(mac);
  // tijolos caídos e buraco na parede (rua)
  const tijolos = new THREE.Group(); cena.add(tijolos); { const m = new THREE.MeshStandardMaterial({ color: '#a24a35', roughness: 0.85 }); let s = 5; const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    for (let i = 0; i < 46; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 0.6), m); b.position.set(RU.x - 3 + r() * 6, 0.25 + r() * 0.5, RU.z - 9 + r() * 4); b.rotation.set(r(), r() * 3, r()); b.castShadow = b.receiveShadow = true; tijolos.add(b); } }
  // fios coloridos voando pra casa (riscos de luz)
  const riscos = new THREE.Group(); cena.add(riscos); { const g = new THREE.CylinderGeometry(0.06, 0.06, 1, 6); g.rotateX(Math.PI / 2);
    for (let i = 0; i < 60; i++) { const c = [RANK.vermelho, RANK.azul, RANK.dourado, RANK.branco][i % 4]; const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); m.userData = { a: i * 2.39, v: 0.7 + (i % 7) * 0.12, h: 2 + (i % 5) }; riscos.add(m); } }
  // fachada da barbearia na rua + fila (final)
  const fachada = new THREE.Group(); cena.add(fachada); { const fx0 = RU.x + 14, fz = RU.z - 17.6;
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 200; const g = cv.getContext('2d'); g.fillStyle = '#1d2238'; g.fillRect(0, 0, 1024, 200); g.font = '900 96px Montserrat'; g.fillStyle = '#f2d27a'; g.textAlign = 'center'; g.fillText('BARBEARIA', 512, 135);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const pl = new THREE.Mesh(new THREE.PlaneGeometry(10, 2), new THREE.MeshStandardMaterial({ map: t })); pl.position.set(fx0, 7.2, fz + 0.1); fachada.add(pl);
    const vit = new THREE.Mesh(new THREE.BoxGeometry(9, 5, 0.2), new THREE.MeshStandardMaterial({ color: '#7fa6cf', roughness: 0.1, metalness: 0.3 })); vit.position.set(fx0, 3.2, fz + 0.1); fachada.add(vit);
    for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.8, 16), new THREE.MeshStandardMaterial({ color: i % 2 ? '#e23b3b' : (i % 3 ? '#ffffff' : '#2456b8') })); p.position.set(fx0 + 5.4, 1.4 + i * 0.8, fz + 0.6); fachada.add(p); } }
  const PROPS = (k.PROPS ||= []); PROPS.push(vass, vassA, vassB, maq, peru, carro, anel, onda, brilhoPeito, caixaM, mac, tijolos, riscos, fachada);
  const so = (...vis) => { for (const p of PROPS) p.visible = false; for (const p of vis) p.visible = true; tijolos.children.forEach((b, i) => { b.position.y = b.userData.y0 ?? (b.userData.y0 = b.position.y); }); };

  // ---- câmera: +40% de distância, snap zoom e tremor ----
  const DIST = 1.28 * 1.4;
  const cam = (p0, p1, a0, a1, fov, u, { af = 1, fovK = 1, treme = 0, T = 0 } = {}) => {
    const s = ease.inOut(u); const a = a0.clone().lerp(a1 || a0, s); const p = p0.clone().lerp(p1 || p0, s);
    const d = p.sub(a), kk = DIST * af; const pos = V(a.x + d.x * kk, Math.max(1.0, a.y + d.y * (1 + (kk - 1) * 0.35)), a.z + d.z * kk);
    if (treme) { pos.x += Math.sin(T * 61) * 0.12 * treme; pos.y += Math.sin(T * 47) * 0.1 * treme; }
    return [pos, a, fov * fovK];
  };
  // órbita para luta (câmera gira em volta do ponto)
  const orbita = (centro, raio, alt, ang0, ang1, u, fov, o = {}) => { const a = (ang0 + (ang1 - ang0) * ease.inOut(u)) * Math.PI / 180; return cam(V(centro.x + Math.sin(a) * raio, alt, centro.z + Math.cos(a) * raio), null, centro, null, fov, 0, o); };
  const P = (t0, fn, interior = false) => plano(t0, (u, T) => { R.inicio(); so(); if (interior) { C.luz('salao'); for (const p of k.potes) p.material.emissiveIntensity = 1.2; } else C.luz('solbaixo'); B.fios.visible = interior; return fn(u, T); }, { livre: true });
  const fogo = (a, n, cor, T, o) => k.cabeloFogo(a, n, cor, T, o);
  const CORES = ['vermelho', 'azul', 'dourado', 'branco'];
  // Navalha: careca, ou com o cabelo de uma das cores (cada cor é um cabelo do Goku com brilho)
  const navalha = (x, z, ang, pose, rosto, extra, T, { cor = null, fala = false, y = 0.05, inclina = 0, forca = 1.15 } = {}) => {
    const a = R.ator('Navalha', { ...pes(x, z, ang, y), inclina }, pose, rosto, extra, { ...NAV, fala }); if (a.cab?.userData.cabelo) a.cab.userData.cabelo.visible = false;
    for (const c of CORES) fogo(a, 'Nav_' + c, RANK[c], T, { liga: c === cor ? 1 : 0, luz: false, forca: c === 'branco' ? Math.min(forca, 1) * 0.5 : Math.min(forca, 1.15) }); if (a.cab?.userData.cabelo) a.cab.userData.cabelo.visible = false; return a; };
  const budu = (x, z, ang, pose, rosto, extra, T, { amarelo = false, brilho = 0, fala = false, y = 0.05, inclina = 0 } = {}) => {
    const a = R.ator(amarelo ? 'BuduY' : 'Budu', { ...pes(x, z, ang, y), inclina }, pose, rosto, extra, { ...(amarelo ? HEROI_Y : HEROI), fala });
    if (a.pele) { a.pele.emissive = a.pele.emissive || new THREE.Color(); a.pele.emissive.set('#ffd98a'); a.pele.emissiveIntensity = brilho; } return a; };
  const naMao = (obj, a, off = [0, -1.05, 0], mao = 'RightHand') => obj.position.copy(a.ponto(mao, off));
  const soma = (...xs) => { const o = {}; for (const x of xs) if (x) for (const j in x) o[j] = (o[j] || [0, 0, 0]).map((v, i) => v + x[j][i]); return o; };
  const olha = (T, ks) => ({ Neck: [0, chave(T, ks), 0] });   // vira a cabeça (graus) com ease

  // ================= BARBEARIA =================
  // 69,52 "Eu prefiro ser todo mundo." braços abrem com exagero
  P(69.52, (u, T) => { const ab = chave(T, [[69.6, 0], [69.9, -15, 'out'], [70.2, 110, 'back']]);
    navalha(B.x, B.z - 1, 180, 'empe', 'orgulhoso', soma(vivo(T), { RightShoulder: [0, 0, ab], LeftShoulder: [0, 0, ab] }), T, { fala: true });
    return cam(V(B.x, 4.4, B.z + 7), V(B.x, 4.5, B.z + 6.2), V(B.x, 4.2, B.z - 1), null, 40, u); }, true);
  // 70,98 "Ele fez uma peruca com a cidade inteira." ergue a peruca — snap zoom
  P(70.98, (u, T) => { const sobe = chave(T, [[71.1, 0], [71.35, -0.3, 'out'], [71.6, 1, 'back']]);
    const a = navalha(B.x, B.z - 1, 180, 'empe', 'maligno', soma(vivo(T), { RightShoulder: [60 + sobe * 110, 0, -10], LeftShoulder: [60 + sobe * 110, 0, 10] }), T);
    so(peru); const h = a.ponto('Head', [0, 2.4 + sobe * 0.6, 0]); peru.position.copy(h); peru.rotation.y = T * 1.5; peru.scale.setScalar(1);
    return cam(V(B.x, 4.6, B.z + 7.4), V(B.x, 4.8, B.z + 6.8), V(B.x, 5.6, B.z - 1), null, 42, u, { fovK: snap(T, 71.62, 72.3, 0.7) }); }, true);
  // 72,50 "Cabelo cortado nunca perde o brilho," potes acendem forte
  P(72.5, (u, T) => { for (const p of k.potes) p.material.emissiveIntensity = 1.2 + 1.6 * ease.out(u);
    return cam(V(B.x - 6, 11.5, B.z - 3), V(B.x + 4, 11.8, B.z - 3), V(B.x - 6, 11.6, B.z - 12), V(B.x + 4, 11.6, B.z - 12), 44, u, { af: 0.9 }); }, true);
  // 74,04 "e eu varri cada fio." Buduguinha com a vassoura: olha um lado, o outro, susto
  P(74.04, (u, T) => { const a = budu(B.x + 3, B.z + 2, 180, 'empe', T < 74.5 ? 'curioso' : 'susto', soma(vivo(T, 1.3), olha(T, [[74.1, 0], [74.3, -45], [74.55, 40, 'back'], [74.8, 0]]), { RightShoulder: [50, 0, 0], LeftShoulder: [50, 0, 0] }), T);
    so(vass); naMao(vass, a, [0, -2.2, 0]); vass.position.y = 0.05; vass.position.z += 0.9; vass.rotation.set(-0.2, 0, 0);
    return cam(V(B.x + 3, 4.0, B.z + 9), V(B.x + 3, 4.2, B.z + 8.2), V(B.x + 3, 3.6, B.z + 2), null, 40, u, { fovK: snap(T, 74.55, 75.0, 0.75) }); }, true);
  // 75,04 "Ele colocou a peruca." antecipação (levanta) e PÁ na cabeça
  P(75.04, (u, T) => { const g = golpe(T, 75.5, { prep: 0.3 }); const a = navalha(B.x, B.z - 1, 180, 'empe', 'maligno', soma({ RightShoulder: [170 - g * 40, 0, -15], LeftShoulder: [170 - g * 40, 0, 15], Waist: [-g * 8, 0, 0] }), T);
    so(peru); const h = a.ponto('Head', [0, 0.25, 0]); peru.position.copy(h).add(V(0, Math.max(0, 1 - g) * 1.6, 0)); peru.rotation.set(0, Math.PI, 0); peru.scale.set(1.08 / 1.08, 1, 1);
    if (T > 75.5 && T < 75.62) C.fx.clarao?.(0.5, '#ffffff'); if (T > 75.5) C.tremor?.(75.5, 0.4);
    return cam(V(B.x, 4.8, B.z + 7), V(B.x, 4.8, B.z + 6.6), V(B.x, 5.2, B.z - 1), null, 38, u, { fovK: snap(T, 75.5, 75.85, 0.72) }); }, true);
  // 75,90 / 76,36 / 76,82 / 77,28 — Vermelho, Azul, Dourado, Branco: snap a cada cor, brilho e tremor crescentes
  [['vermelho', 75.9], ['azul', 76.36], ['dourado', 76.82], ['branco', 77.28]].forEach(([cor, t0], i) => P(t0, (u, T) => {
    const k2 = golpe(T, t0 + 0.08, { prep: 0.06, solta: 0.08 });
    navalha(B.x, B.z - 1, 180, 'poder', i === 3 ? 'gritando' : 'bravo', { Waist: [-k2 * 6, 0, 0], Neck: [-k2 * 10, 0, 0] }, T, { cor, forca: 1.1 + i * 0.25 });
    if (T < t0 + 0.08) C.fx.clarao?.(0.12 + i * 0.05, RANK[cor]); C.tremor?.(t0, 0.25 + i * 0.25);
    const ab = i === 3 ? 1.35 : 1;
    return cam(V(B.x + (i % 2 ? 1.2 : -1.2), 4.6 - i * 0.2, B.z + 6.4 * ab), V(B.x + (i % 2 ? 1.0 : -1.0), 4.6, B.z + 5.9 * ab), V(B.x, 5.4, B.z - 1), null, 40, u, { fovK: i === 3 ? snap(T, t0, t0 + 0.4, 0.6) : snap(T, t0, t0 + 0.3, 0.8), treme: 0.4 + i * 0.3, T }); }, true));
  // 78,06 "Eu bati nele com a vassoura." golpe com antecipação; ele DEFENDE com o antebraço
  P(78.06, (u, T) => { const g = golpe(T, 78.55, { prep: 0.35, solta: 0.12 }); const c = { x: B.x, z: B.z + 1 };
    const a = budu(c.x - 1.9, c.z + 0.6, 260, 'empe', g > 0.5 ? 'gritando' : 'bravo', { RightShoulder: [150 - g * 120, -20, 0], LeftShoulder: [150 - g * 120, 20, 0], Waist: [g * 15, -g * 35, 0] }, T);
    const def = clamp((T - 78.3) / 0.2); navalha(c.x + 1.6, c.z + 0.6, 100, 'empe', 'tedio', { LeftShoulder: [90 * def, 0, -30 * def], Waist: [0, 0, -6 * def] }, T, { cor: 'branco' });
    so(vass); naMao(vass, a, [0, -1.2, 0]); vass.rotation.set(0, 0, 1.2 - g * 1.6); vass.scale.setScalar(1);
    if (T > 78.55 && T < 78.65) C.fx.clarao?.(0.3, '#fff'); if (T > 78.55) C.tremor?.(78.55, 0.5);
    return orbita(V(c.x, 4.2, c.z + 0.6), 6.2, 4.4, 25, -10, u, 40, { fovK: snap(T, 78.55, 78.95, 0.72) }); }, true);
  // 79,24 "A vassoura perdeu." a vassoura parte em duas e cai girando
  P(79.24, (u, T) => { const c = { x: B.x, z: B.z + 1 }; const a = budu(c.x - 1.9, c.z + 0.6, 220, 'empe', 'susto', { RightShoulder: [40, 0, 0], LeftShoulder: [40, 0, 0], Neck: [10, chave(T, [[79.3, 0], [79.55, -30]]), 0] }, T);
    navalha(c.x + 1.6, c.z + 0.6, 140, 'empe', 'esperto', { LeftShoulder: [70, 0, -20] }, T, { cor: 'branco' });
    so(vassA, vassB); const q = ease.in(clamp((T - 79.3) / 0.6)); const h = a.ponto('RightHand', [0, -1, 0]);
    vassA.position.copy(h).add(V(0.4, -q * 3, 0.4)); vassA.position.y = Math.max(0.1, vassA.position.y); vassA.rotation.set(q * 4, 0, q * 6); vassA.scale.set(1, 0.5, 1);
    vassB.position.copy(h).add(V(1.4 + q * 1.5, 1.2 - q * 4, 0.3)); vassB.position.y = Math.max(0.1, vassB.position.y); vassB.rotation.set(-q * 3, 0, -q * 8); vassB.scale.set(1, 0.5, 1);
    return cam(V(c.x - 0.5, 4.2, c.z + 8.4), V(c.x - 0.5, 4.2, c.z + 7.8), V(c.x - 0.3, 3.6, c.z + 0.6), null, 40, u); }, true);

  // ================= RUA =================
  // 80,00 "Fiquei deitado nos tijolos…" voa pela parede (câmera acompanha) e cai nos tijolos — já de camisa amarela
  P(80.0, (u, T) => { const v = ease.out(clamp((T - 80.0) / 0.55)); const x = RU.x - 9 + v * 9, y = 5 - v * 4.4;
    budu(x, RU.z - 7, 90, v < 1 ? 'voa' : 'caido', 'susto', null, T, { amarelo: true, y: Math.max(0.6, y), inclina: v < 1 ? -1.0 : -1.5 });
    so(tijolos); tijolos.children.forEach((b, i) => { b.position.y = (b.userData.y0 ?? b.position.y) + Math.max(0, (1 - v) * (3 + (i % 5))); });
    if (T > 80.5) C.tremor?.(80.5, 0.7);
    return cam(V(x - 2, 4.5, RU.z + 4), V(RU.x + 1, 6.5, RU.z + 1), V(x, Math.max(1, y), RU.z - 7), V(RU.x, 0.8, RU.z - 7), 46, u, { af: 0.8 }); });
  // 80,80 deitado nos tijolos, de cima
  P(80.8, (u, T) => { budu(RU.x, RU.z - 7, 90, 'caido', 'dormindo', null, T, { amarelo: true, y: 0.75, inclina: -1.5 }); so(tijolos);
    return cam(V(RU.x + 0.5, 9, RU.z - 3.5), V(RU.x + 0.4, 8.4, RU.z - 3.8), V(RU.x, 0.8, RU.z - 7), null, 46, u, { af: 1.15 }); });
  // 81,54 "Tô esperando até hoje." close, abre um olho (piscadinha)
  P(81.54, (u, T) => { budu(RU.x, RU.z - 7, 90, 'caido', T < 82 ? 'dormindo' : 'desconfiado', null, T, { amarelo: true, y: 0.75, inclina: -1.5 }); so(tijolos);
    return cam(V(RU.x + 1.4, 5.2, RU.z - 4.2), V(RU.x + 1.3, 5.0, RU.z - 4.4), V(RU.x + 1.6, 0.9, RU.z - 7), null, 40, u, { af: 0.7 }); });
  // 82,54 "Quando alguém ativa o poder, todo mundo vai pro chão." Navalha BRANCO na rua, alunos caem com antecipação
  const povoRua = [[-4, -3, 'Zeca', 'vermelho'], [4.2, -2.6, 'Nina', 'azul'], [-6.5, 1.2, 'Enzo', 'azul'], [6.8, 1.6, 'Duda', 'vermelho'], [-2.6, 3.2, 'Caio', 'azul'], [3, 3.6, 'Beto', 'vermelho']];
  P(82.54, (u, T) => { const c = { x: RU.x + 2, z: RU.z - 4 }; navalha(c.x, c.z, 180, 'poder', 'gritando', null, T, { cor: 'branco', forca: 1.6 });
    povoRua.forEach(([dx, dz, d, cor], i) => { const t0 = 82.9 + i * 0.08; const cai = ease.in(clamp((T - t0) / 0.35)); const enc = chave(T, [[t0 - 0.25, 0], [t0, 1, 'out']]);
      R.ator('Rua' + i, { ...pes(c.x + dx, c.z + dz + 4, 180 + dx * 6, 0.05 + cai * 0.55), inclina: -1.5 * cai }, cai > 0.6 ? 'caido' : 'sustoP', 'susto', { Waist: [enc * 20, 0, 0] }, { doador: d, camisa: 'farda_' + cor, calca: 'calca_' + cor }); });
    if (T > 82.9) C.tremor?.(82.9, 0.6); if (T < 83.0 && T > 82.9) C.fx.clarao?.(0.25, '#ffffff');
    so(onda); const r = clamp((T - 82.9) / 0.5); onda.position.set(c.x, 1, c.z); onda.rotation.x = Math.PI / 2; onda.scale.setScalar(1 + r * 16); onda.material.opacity = 1 - r;
    return cam(V(c.x, 5.5, c.z + 15), V(c.x, 6.2, c.z + 13.5), V(c.x, 4.0, c.z + 1), null, 46, u, { fovK: snap(T, 82.9, 83.5, 0.8), treme: 0.3, T }); });
  // 84,48 "Eu não." ele em pé, calmo, no meio dos caídos
  P(84.48, (u, T) => { const c = { x: RU.x + 2, z: RU.z - 4 }; budu(c.x - 2.5, c.z + 5, 170, 'empe', 'neutro', soma(vivo(T), olha(T, [[84.5, 0], [84.7, -25]])), T, { amarelo: true });
    povoRua.forEach(([dx, dz, d, cor], i) => R.ator('Rua' + i, { ...pes(c.x + dx, c.z + dz + 4, 180 + dx * 6, 0.6), inclina: -1.5 }, 'caido', 'dormindo', null, {}));
    return cam(V(c.x - 2.5, 4.6, c.z + 13), V(c.x - 2.5, 4.7, c.z + 12), V(c.x - 2.5, 4.1, c.z + 5), null, 40, u); });
  // 84,83 "Nem uma vez." ombros sobem (antecipação) e caem
  P(84.83, (u, T) => { const c = { x: RU.x + 2, z: RU.z - 4 }; const o = chave(T, [[84.9, 0], [85.1, -0.2, 'out'], [85.3, 1, 'back'], [85.6, 0]]);
    budu(c.x - 2.5, c.z + 5, 180, 'empe', 'tedio', { RightShoulder: [10, 0, 25 * o], LeftShoulder: [10, 0, -25 * o], Neck: [-6 * o, 0, 8 * o] }, T, { amarelo: true });
    return cam(V(c.x - 2.5, 5.0, c.z + 10.2), V(c.x - 2.5, 5.0, c.z + 9.6), V(c.x - 2.5, 4.6, c.z + 5), null, 36, u); });
  // 85,66 "O poder não vem do cabelo." — aluno acende; o brilho sai pela cabeça
  P(85.66, (u, T) => { const a = R.ator('Expl', pes(0, 4, 180, 0.05), 'poder', 'bravo', null, { careca: true, camisa: 'farda_azul', calca: 'calca_azul' }); fogo(a, 'Expl', RANK.azul, T, { liga: 1, luz: true });
    so(brilhoPeito); brilhoPeito.position.copy(a.ponto('Head', [0, -2.0, 0])); brilhoPeito.scale.setScalar(0.9 + 0.1 * Math.sin(T * 9)); brilhoPeito.material.color.set(RANK.azul); brilhoPeito.material.opacity = 0.35;
    return cam(V(0, 4.6, 12), V(0, 4.8, 11), V(0, 4.6, 4), null, 38, u); });
  // 86,68 "O cabelo é só por onde ele sai." câmera sobe do peito até o cabelo
  P(86.68, (u, T) => { const a = R.ator('Expl', pes(0, 4, 180, 0.05), 'poder', 'gritando', null, {}); fogo(a, 'Expl', RANK.azul, T, { liga: 1, luz: true, forca: 1.4 });
    so(brilhoPeito); const s = ease.inOut(u); brilhoPeito.position.copy(a.ponto('Head', [0, -2.0 + s * 2.6, 0])); brilhoPeito.scale.setScalar(0.8); brilhoPeito.material.color.set(RANK.azul); brilhoPeito.material.opacity = 0.45;
    return cam(V(0, 3.0, 9), V(0, 7.2, 9), V(0, 3.0, 4), V(0, 6.8, 4), 36, u); });
  // 87,90 "Isso é o brilho." snap no cabelo
  P(87.9, (u, T) => { const a = R.ator('Expl', pes(0, 4, 180, 0.05), 'poder', 'gritando', null, {}); fogo(a, 'Expl', RANK.azul, T, { liga: 1, luz: true, forca: 1.7 });
    return cam(V(0, 6.6, 9.4), V(0, 6.6, 9.0), V(0, 6.4, 4), null, 38, u, { fovK: snap(T, 87.95, 88.6, 0.7) }); });
  // 88,78 "Era isso que ele tava roubando." potes brilhando, o Navalha olhando com cobiça
  P(88.78, (u, T) => { for (const p of k.potes) p.material.emissiveIntensity = 2.2 + 0.4 * Math.sin(T * 6 + p.position.x);
    navalha(B.x + 3, B.z - 7, 330, 'empe', 'maligno', olha(T, [[88.8, -20], [89.3, 15]]), T);
    return cam(V(B.x + 7, 6, B.z - 1), V(B.x + 6, 6.2, B.z - 1.6), V(B.x + 2, 9, B.z - 12), null, 46, u, { af: 0.8 }); }, true);
  // 89,90 "Eu nunca tive um fio sequer." Buduguinha passa a mão na cabeça
  P(89.9, (u, T) => { const m = chave(T, [[89.95, 0], [90.3, 1, 'back']]); budu(0, 4, 180, 'empe', 'curioso', soma(vivo(T), { RightShoulder: [160 * m, 0, -25 * m], Neck: [0, Math.sin(T * 3) * 10, 0] }), T, { amarelo: true });
    return cam(V(0, 4.8, 11), V(0, 4.8, 10.2), V(0, 4.6, 4), null, 38, u); });
  // 91,09 "Dezesseis anos de poder." ele se enche de luz dos pés à cabeça
  P(91.09, (u, T) => { const b = ease.inOut(u); budu(0, 4, 180, 'empe', 'esperto', vivo(T), T, { amarelo: true, brilho: b * 0.9 });
    so(brilhoPeito); brilhoPeito.position.set(0, 1 + b * 2.4, 4); brilhoPeito.scale.set(1.6, 1 + b * 2, 1.2); brilhoPeito.material.color.set('#ffe39a'); brilhoPeito.material.opacity = 0.25 + b * 0.2;
    return cam(V(0, 4.0, 13.5), V(0, 4.2, 12.5), V(0, 3.4, 4), null, 38, u); });
  // 92,42 "Tudo guardado aqui dentro." mão no peito, brilho pulsando
  P(92.42, (u, T) => { const m = chave(T, [[92.45, 0], [92.75, 1, 'back']]); const a = budu(0, 4, 180, 'empe', 'orgulhoso', soma(vivo(T), { LeftShoulder: [80 * m, 40 * m, 0] }), T, { amarelo: true, brilho: 0.6 + 0.3 * Math.sin(T * 8) });
    so(brilhoPeito); brilhoPeito.position.copy(a.ponto('Head', [0, -1.8, -0.4])); brilhoPeito.scale.setScalar(0.7 + 0.1 * Math.sin(T * 8)); brilhoPeito.material.color.set('#fff1b0'); brilhoPeito.material.opacity = 0.6;
    return cam(V(0, 4.8, 9.8), V(0, 4.8, 9.2), V(0, 4.3, 4), null, 36, u, { fovK: snap(T, 92.75, 93.3, 0.8) }); });
  // 93,48 "As maçanetas nunca foram vagabundas." ele ergue a maçaneta, APERTA (antecipação) e ela amassa — snap; o pai leva susto
  P(93.48, (u, T) => { const cx = k.casa.x, cz = k.casa.z; const ergue = ease.back(clamp((T - 93.55) / 0.35)); const ap = golpe(T, 94.4, { prep: 0.25, solta: 0.08 });
    const a = budu(cx - 3.8, cz - 0.6, 175, 'empe', ap > 0.3 ? 'bravo' : 'curioso', soma(vivo(T), { RightShoulder: [60 + ergue * 60, 0, 10 - ap * 8], Waist: [-ap * 6, 0, 0], Neck: [10, 15, 0] }), T, { amarelo: true });
    R.ator('Pai', pes(cx + 1, cz - 3.4, 180, 0.05), 'maosNaCintura', T < 94.45 ? 'neutro' : 'susto', soma(vivo(T), olha(T, [[94.3, 0], [94.55, -35, 'back']]), { Waist: [T > 94.45 ? -12 : 0, 0, 0] }), { doador: 'Pai', camisa: '#8a2f2f', calca: '#2a3550' });
    so(caixaM, mac); caixaM.position.set(cx + 1, 0.2, cz - 0.6); caixaM.scale.setScalar(0.72); naMao(mac, a, [0, -1.15, 0]); const ama = clamp((T - 94.4) / 0.1);
    mac.scale.set(1 + ama * 0.7, 1 - ama * 0.7, 1 + ama * 0.7); mac.rotation.set(0, 0, ama * 0.5);
    if (T > 94.4) C.tremor?.(94.4, 0.35); if (T > 94.4 && T < 94.5) C.fx.clarao?.(0.15, '#fff3c0');
    return cam(V(cx - 2.8, 5.2, cz + 7.5), V(cx - 2.8, 5.3, cz + 6.8), V(cx - 3.0, 4.6, cz - 0.6), null, 40, u, { fovK: snap(T, 94.4, 94.95, 0.65) }); });
  // 95,16 "Aí eu levantei e esfreguei a cabeça." levanta dos tijolos com antecipação, esfrega
  P(95.16, (u, T) => { const lv = ease.back(clamp((T - 95.3) / 0.5)); const esf = T > 95.9 ? Math.sin(T * 16) * 12 : 0;
    budu(RU.x, RU.z - 7 + (1 - lv) * 0.5, 180, lv < 0.6 ? 'senta' : 'empe', 'determinado', soma({ RightShoulder: [lv > 0.6 ? 160 : 0, esf, -20], Waist: [(1 - lv) * 30, 0, 0] }), T, { amarelo: true, y: 0.05 + (1 - lv) * 0.4 });
    so(tijolos); return cam(V(RU.x, 3.8, RU.z + 6), V(RU.x, 4.4, RU.z + 5), V(RU.x, 3.0 + lv, RU.z - 7), null, 42, u); });
  // 96,78 "Pra dar sorte." sorriso de canto + piscada
  P(96.78, (u, T) => { budu(RU.x, RU.z - 7, 180, 'empe', 'esperto', soma(vivo(T), { RightShoulder: [150, Math.sin(T * 16) * 10, -20] }), T, { amarelo: true });
    return cam(V(RU.x, 5.0, RU.z - 1.6), V(RU.x, 5.0, RU.z - 2.2), V(RU.x, 4.8, RU.z - 7), null, 34, u); });
  // 97,46 "Ele jogou um carro." antecipação enorme, arremesso, carro vem na câmera — snap in
  const LUTA = { x: RU.x, z: RU.z - 2 };
  P(97.46, (u, T) => { const g = golpe(T, 97.9, { prep: 0.35, solta: 0.12 });
    navalha(LUTA.x + 4, LUTA.z - 8, 200, 'empe', 'gritando', { RightShoulder: [160 - g * 140, 0, -10], LeftShoulder: [160 - g * 140, 0, 10], Waist: [g * 25, 0, 0] }, T, { cor: 'branco', forca: 1.4 });
    so(carro); const v = clamp((T - 97.9) / 0.4); carro.position.set(LUTA.x + 4 - v * 3, 8.4 - v * 3 + (g < 0 ? -g * 0.8 : 0), LUTA.z - 8 + v * 10); carro.rotation.set(v * 2, 0.4, v * 1.5);
    if (T > 97.9) C.tremor?.(97.9, 0.4);
    return cam(V(LUTA.x - 1, 3.2, LUTA.z + 6), V(LUTA.x - 1, 3.4, LUTA.z + 5.4), V(LUTA.x + 3, 6, LUTA.z - 8), V(LUTA.x + 1.5, 5, LUTA.z - 2), 44, u, { af: 0.8, fovK: snap(T, 97.9, 98.2, 0.65) }); });
  // 98,24 "Eu peguei e estacionei." pega com uma mão (anel de impacto), estaciona de leve — snap out
  P(98.24, (u, T) => { const pega = ease.out(clamp((T - 98.24) / 0.15)), pousa = ease.inOut(clamp((T - 98.6) / 0.45));
    const a = budu(LUTA.x, LUTA.z, 180, 'empe', pousa > 0.5 ? 'esperto' : 'determinado', { RightShoulder: [170 - pousa * 100, 0, -10], Waist: [-pega * 8 + pousa * 8, 0, 0] }, T, { amarelo: true });
    so(carro, anel); const m = a.ponto('RightHand', [0, -1.2, 0]); carro.position.set(LUTA.x + 3.2 * pousa, Math.max(0.05, m.y + 0.6 - pousa * (m.y + 0.6)), LUTA.z + 0.2 - pousa * 1.4); carro.rotation.set(0, 0.2 + pousa * 1.37, 0);
    const r = clamp((T - 98.24) / 0.35); anel.position.copy(m); anel.lookAt(V(LUTA.x, 4, LUTA.z + 10)); anel.scale.setScalar(0.5 + r * 4); anel.material.opacity = 1 - r;
    if (T < 98.4) C.tremor?.(98.24, 0.6);
    return cam(V(LUTA.x + 1.5, 4.2, LUTA.z + 10), V(LUTA.x + 1.6, 4.2, LUTA.z + 10.6), V(LUTA.x + 1.4, 3.6, LUTA.z), null, 42, u, { fovK: snap(T, 98.24, 98.5, 0.7) }); });
  // 99,18 "Ele gritou passando por todas as cores que roubou." cores trocando, tremor, câmera girando
  P(99.18, (u, T) => { const cor = CORES[Math.floor((T - 99.18) / 0.22) % 4]; navalha(LUTA.x + 3, LUTA.z - 6, 200, 'poder', 'gritando', { Waist: [Math.sin(T * 30) * 3, 0, 0] }, T, { cor, forca: 1.6 });
    C.tremor?.(99.18, 0.6);
    return orbita(V(LUTA.x + 3, 5.2, LUTA.z - 6), 8.5, 4.6, -30, 30, u, 40, { treme: 0.8, T }); });
  // 100,94 "Eu esperei." braços cruzados, batendo o pé
  P(100.94, (u, T) => { budu(LUTA.x, LUTA.z, 160, 'bracosCruzados', 'tedio', soma(vivo(T, 0.6), { RightHip: [Math.max(0, Math.sin(T * 14)) * 12, 0, 0] }), T, { amarelo: true }); so(carro); carro.position.set(LUTA.x + 3.2, 0.05, LUTA.z - 1.2); carro.rotation.set(0, 1.57, 0);
    return cam(V(LUTA.x - 0.5, 4.4, LUTA.z + 10.5), V(LUTA.x - 0.5, 4.5, LUTA.z + 9.8), V(LUTA.x, 4.0, LUTA.z), null, 38, u); });
  // 101,38 "Pareceu educado." aceno educado com a cabeça
  P(101.38, (u, T) => { budu(LUTA.x, LUTA.z, 175, 'empe', 'feliz', { Neck: [chave(T, [[101.4, 0], [101.55, 18, 'out'], [101.75, 0, 'back']]), 0, 0], RightShoulder: [30, 0, 0] }, T, { amarelo: true });
    return cam(V(LUTA.x, 5.0, LUTA.z + 8.4), V(LUTA.x, 5.0, LUTA.z + 8.0), V(LUTA.x, 4.7, LUTA.z), null, 34, u); });
  // 101,90 "Fica parado!" o Navalha avança com a maquininha (agachado → bote)
  P(101.9, (u, T) => { const g = golpe(T, 102.3, { prep: 0.3, solta: 0.15 }); const x = LUTA.x + 5 - Math.max(0, g) * 3.4;
    const a = navalha(x, LUTA.z - 0.4, 260, 'corre', 'gritando', soma(anda(T, 1.4, 1.6), { RightShoulder: [90 + g * 60, 0, 0], Waist: [20 - g * 30, 0, 0] }), T, { cor: 'branco', fala: true, forca: 1.4 });
    budu(LUTA.x, LUTA.z, 120, 'empe', 'neutro', null, T, { amarelo: true }); so(maq); naMao(maq, a, [0, -1.15, 0]);
    return orbita(V(LUTA.x + 2, 4.2, LUTA.z), 9, 4.2, 15, -15, u, 40, { fovK: snap(T, 102.3, 102.6, 0.75) }); });
  // 102,70 "E eu fiquei." a maquininha passa na careca (faíscas) e nada acontece
  P(102.7, (u, T) => { const a = navalha(LUTA.x + 1.6, LUTA.z - 0.4, 250, 'empe', 'bravo', { RightShoulder: [150, 0, -20 + Math.sin(T * 24) * 20] }, T, { cor: 'branco', forca: 1.3 });
    const b = budu(LUTA.x, LUTA.z, 160, 'empe', 'tedio', null, T, { amarelo: true }); so(maq, anel); const h = b.ponto('Head', [Math.sin(T * 24) * 0.4, 0.85, 0]); maq.position.copy(h); maq.rotation.set(0, 0, Math.PI / 2);
    anel.position.copy(h); anel.scale.setScalar(0.3 + (T * 5 % 1) * 0.6); anel.material.opacity = 1 - (T * 5 % 1); anel.lookAt(V(LUTA.x, 6, LUTA.z + 10));
    return cam(V(LUTA.x + 0.6, 5.6, LUTA.z + 8), V(LUTA.x + 0.6, 5.6, LUTA.z + 7.4), V(LUTA.x + 0.6, 5.0, LUTA.z), null, 34, u); });
  // 103,10 "Todo aquele poder." / 103,88 "E nada pra cortar." close nele, suando
  P(103.1, (u, T) => { navalha(LUTA.x + 1.6, LUTA.z - 0.4, 220, 'empe', 'nervoso', soma(vivo(T, 1.5, 2), olha(T, [[103.2, 0], [103.4, -20], [103.6, 20], [103.8, 0]])), T, { cor: 'branco', forca: 1.2 });
    return cam(V(LUTA.x + 1.6, 5.4, LUTA.z + 6.4), V(LUTA.x + 1.6, 5.4, LUTA.z + 5.8), V(LUTA.x + 1.6, 5.2, LUTA.z - 0.4), null, 36, u); });
  P(103.88, (u, T) => { const a = navalha(LUTA.x + 1.6, LUTA.z - 0.4, 250, 'empe', 'triste', { RightShoulder: [150, 0, -20] }, T, { cor: 'branco', forca: 0.9 });
    const b = budu(LUTA.x, LUTA.z, 160, 'empe', 'esperto', null, T, { amarelo: true }); so(maq); maq.position.copy(b.ponto('Head', [0, 0.85, 0])); maq.rotation.set(0, 0, Math.PI / 2);
    return cam(V(LUTA.x + 0.8, 5.0, LUTA.z + 10), V(LUTA.x + 0.8, 5.0, LUTA.z + 9.4), V(LUTA.x + 0.8, 4.6, LUTA.z), null, 38, u); });
  // 104,64 "Ele correu." vira de costas e dispara (antecipação: agacha)
  P(104.64, (u, T) => { const g = golpe(T, 104.85, { prep: 0.2 }); const x = LUTA.x + 1.6 + Math.max(0, g) * 2 + Math.max(0, T - 104.85) * 14;
    navalha(x, LUTA.z - 0.4, 270, 'corre', 'susto', soma(anda(T, 1.6, 2.2), { Waist: [25 - g * 10, 0, 0] }), T, { cor: 'branco' });
    budu(LUTA.x, LUTA.z, 120, 'empe', 'curioso', olha(T, [[104.8, 0], [105.0, 35]]), T, { amarelo: true });
    return cam(V(LUTA.x + 2, 4.2, LUTA.z + 11), V(LUTA.x + 4, 4.2, LUTA.z + 11), V(LUTA.x + 2, 3.8, LUTA.z), V(LUTA.x + 5, 3.8, LUTA.z), 40, u); });
  // 105,12 "Pra cima." salta pro céu — câmera inclina pra cima
  P(105.12, (u, T) => { const s = ease.out(clamp((T - 105.15) / 0.4)); navalha(LUTA.x + 6, LUTA.z - 2, 200, 'voa', 'susto', null, T, { cor: 'branco', y: 0.05 + s * 14 });
    return cam(V(LUTA.x + 4, 2.5, LUTA.z + 8), null, V(LUTA.x + 6, 4 + s * 12, LUTA.z - 2), null, 46, u); });
  // 105,52 "Eu nunca tinha dado um soco na vida." antecipação longa (agacha, braço pra trás), ele no ar se defende
  P(105.52, (u, T) => { const prep = ease.inOut(clamp((T - 105.6) / 0.9));
    budu(LUTA.x, LUTA.z, 200, 'empe', 'determinado', { RightShoulder: [-40 * prep, 0, 20 * prep], Waist: [10 * prep, 35 * prep, 0], RightHip: [-20 * prep, 0, 0], LeftHip: [25 * prep, 0, 0] }, T, { amarelo: true, y: 0.05 - prep * 0.4 });
    navalha(LUTA.x + 3, LUTA.z - 7, 200, 'empe', 'nervoso', { RightShoulder: [120, 0, 30], LeftShoulder: [120, 0, -30] }, T, { cor: 'branco', y: 9 });
    return orbita(V(LUTA.x, 4.2, LUTA.z), 8.5, 3.2, -35, -15, u, 42, { fovK: 1 - 0.15 * prep }); });
  // 106,90 "Então eu errei." SOCO — ele desvia no ar; snap e tremor
  P(106.9, (u, T) => { const g = golpe(T, 106.95, { prep: 0.05, solta: 0.08 });
    budu(LUTA.x, LUTA.z, 200, 'empe', 'gritando', { RightShoulder: [-40 + 130 * Math.max(0, g), 0, 20 - 20 * Math.max(0, g)], Waist: [-10 * g, 35 - 50 * g, 0], LeftHip: [25, 0, 0] }, T, { amarelo: true });
    const d = ease.out(clamp((T - 106.95) / 0.3)); navalha(LUTA.x + 3 + d * 2.5, LUTA.z - 7, 200, 'empe', 'susto', { Waist: [0, 0, 35 * d], RightShoulder: [120, 0, 30] }, T, { cor: 'branco', y: 9 - d * 1.5 });
    if (T > 106.95) C.tremor?.(106.95, 0.8); if (T < 107.05 && T > 106.95) C.fx.clarao?.(0.5, '#fff7d0');
    return cam(V(LUTA.x - 2.5, 3.0, LUTA.z + 7), V(LUTA.x - 2.5, 3.2, LUTA.z + 6.6), V(LUTA.x + 1, 6, LUTA.z - 4), null, 46, u, { af: 0.85, fovK: snap(T, 106.95, 107.4, 0.65), treme: 0.6, T }); });
  // 107,62 "O soco continuou indo." a onda atravessa a cidade e abre as nuvens
  P(107.62, (u, T) => { so(onda); const r = ease.out(u); onda.position.set(LUTA.x + r * 6, 6 + r * 30, LUTA.z - 10 - r * 120); onda.rotation.set(0.2, 0, 0); onda.scale.setScalar(2 + r * 20); onda.material.opacity = 0.9 - r * 0.6;
    budu(LUTA.x, LUTA.z, 200, 'soco', 'susto', null, T, { amarelo: true });
    return cam(V(LUTA.x - 1, 3.0, LUTA.z + 5), V(LUTA.x - 1, 4.0, LUTA.z + 5), V(LUTA.x + 1, 8, LUTA.z - 30), V(LUTA.x + 4, 30, LUTA.z - 120), 50, u, { af: 0.7, treme: 0.4, T }); });
  // 108,58 "A peruca saiu." o vento arranca a peruca
  P(108.58, (u, T) => { const v = ease.out(clamp((T - 108.65) / 0.5)); const a = navalha(LUTA.x + 4, LUTA.z - 7, 200, 'empe', 'susto', { RightShoulder: [140, 0, 30], LeftShoulder: [140, 0, -30] }, T, { cor: v > 0.1 ? null : 'branco', y: 8 });
    so(peru); peru.position.copy(a.ponto('Head', [0, 0.3, 0])).add(V(v * 3, v * 4, -v * 3)); peru.rotation.set(v * 5, v * 7, 0); peru.visible = v > 0.05;
    return cam(V(LUTA.x + 4, 12.5, LUTA.z - 1), V(LUTA.x + 4, 12.7, LUTA.z - 1.4), V(LUTA.x + 4, 12.6, LUTA.z - 7), null, 42, u); });
  // 109,42 "Cada fio voou pra casa." riscos coloridos voando pras casas
  P(109.42, (u, T) => { so(riscos); riscos.children.forEach((m) => { const d = m.userData, s = (T - 109.42) * 30 * d.v; const dir = V(Math.cos(d.a), 0.15, Math.sin(d.a)); m.position.set(LUTA.x + 4 + dir.x * s, 12 + d.h + s * 0.15, LUTA.z - 7 + dir.z * s); m.scale.set(1, 1, 3 + s * 0.4); m.lookAt(V(LUTA.x + 4 + dir.x * (s + 5), 12 + d.h + (s + 5) * 0.15, LUTA.z - 7 + dir.z * (s + 5))); });
    return cam(V(LUTA.x, 10, LUTA.z + 22), V(LUTA.x, 13, LUTA.z + 26), V(LUTA.x + 4, 11, LUTA.z - 7), null, 50, u, { af: 0.75 }); });
  // 110,62 "E lá estava ele." careca, sentado no chão
  P(110.62, (u, T) => { navalha(LUTA.x + 3, LUTA.z - 4, 200, 'senta', 'susto', olha(T, [[110.7, -30], [111.0, 25], [111.2, 0]]), T, { y: -0.2 });
    return cam(V(LUTA.x + 3, 4.0, LUTA.z + 7), V(LUTA.x + 3, 3.8, LUTA.z + 6.2), V(LUTA.x + 3, 2.6, LUTA.z - 4), null, 40, u); });
  // 111,32 "Careca que nem eu." os dois carecas lado a lado
  P(111.32, (u, T) => { navalha(LUTA.x + 3, LUTA.z - 4, 200, 'senta', 'triste', null, T, { y: -0.2 }); budu(LUTA.x + 0.4, LUTA.z - 3.4, 160, 'maosNaCintura', 'esperto', soma(vivo(T), olha(T, [[111.4, 0], [111.7, 30]])), T, { amarelo: true });
    return cam(V(LUTA.x + 1.8, 4.2, LUTA.z + 9), V(LUTA.x + 1.8, 4.3, LUTA.z + 8.2), V(LUTA.x + 1.8, 3.4, LUTA.z - 3.6), null, 40, u); });
  // 112,10 "Não combinou com ele." close do Navalha careca, triste, com um fio de cabelo caindo
  P(112.1, (u, T) => { navalha(LUTA.x + 3, LUTA.z - 4, 190, 'senta', 'chora', null, T, { y: -0.2 });
    return cam(V(LUTA.x + 3, 3.8, LUTA.z + 1.2), V(LUTA.x + 3, 3.8, LUTA.z + 0.6), V(LUTA.x + 3, 3.6, LUTA.z - 4), null, 36, u); });
  // 112,86 "Segunda de manhã tinha fila dobrando a esquina da barbearia." fila na calçada, câmera passeia
  const FILA = Array.from({ length: 12 }, (_, i) => [RU.x + 9 - i * 2.6, RU.z - 12.5 + (i % 2) * 0.4, ['Zeca', 'Nina', 'Enzo', 'Duda', 'Caio', 'Beto', 'Ivo', 'Rosa', 'Davi', 'Mae', 'Menina', 'Senhor'][i]]);
  const fila = (T, careca = false) => FILA.forEach(([x, z, d], i) => { const a = R.ator('Fila' + i, pes(x, z, 270, 0.05), 'empe', ['feliz', 'curioso', 'neutro', 'feliz'][i % 4], soma(vivo(T + i, 0.8), olha(T, [[112.9 + i * 0.05, 0], [113.4 + i * 0.05, (i % 2 ? 25 : -20)]])), { doador: d, camisa: ['farda_vermelho', 'farda_azul', 'farda_dourado', 'farda'][i % 4], calca: 'fardaCalca' }); if (a.cab?.userData.cabelo) a.cab.userData.cabelo.visible = !careca; });
  P(112.86, (u, T) => { so(fachada); fila(T);
    return cam(V(RU.x - 22, 4.8, RU.z + 2), V(RU.x - 4, 4.8, RU.z + 2), V(RU.x - 18, 4, RU.z - 12), V(RU.x + 6, 4.4, RU.z - 14), 44, u, { af: 0.7 }); });
  // 115,08 "A cidade inteira queria o mesmo corte." todos saem carecas e felizes
  P(115.08, (u, T) => { so(fachada); fila(T, true);
    return cam(V(RU.x + 2, 5, RU.z + 4), V(RU.x + 2, 5.2, RU.z + 3), V(RU.x + 2, 4, RU.z - 12.5), null, 44, u, { af: 0.75 }); });
  // 116,66 "O meu." Buduguinha na porta com a maquininha, pisca — snap in no final
  P(116.66, (u, T) => { so(fachada, maq); const a = budu(RU.x + 14, RU.z - 15.4, 180, 'empe', 'esperto', soma(vivo(T), { RightShoulder: [chave(T, [[116.7, 40], [116.9, 120, 'back']]), 0, 10] }), T, { amarelo: true }); naMao(maq, a, [0, -1.15, 0]);
    return cam(V(RU.x + 14, 4.8, RU.z - 8), V(RU.x + 14, 4.8, RU.z - 8.6), V(RU.x + 14, 4.4, RU.z - 15.4), null, 40, u, { fovK: snap(T, 116.75, 118, 0.8) }); });
}
