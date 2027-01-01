// palco.js: render, luz e foto. window.API usado pelo gravador
import * as THREE from 'three';
import { V, LUZ, cor, RAD } from './base.js';
export function criaPalco(L, A, o = {}) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(L, A); document.body.appendChild(r.domElement); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NoToneMapping;
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, L / A, .05, 4000), sol = new THREE.DirectionalLight('#ffffff', Math.PI); sol.castShadow = true; sol.shadow.mapSize.set(o.sm || 2048, o.sm || 2048); sol.shadow.bias = -.0004; sol.shadow.normalBias = .012; sol.shadow.radius = 2; cena.add(sol, sol.target);
  const luz = (alvo, dir, raio = 2.2) => { sol.target.position.copy(alvo); sol.position.copy(alvo).addScaledVector(dir.clone().normalize(), window.SOL_D || 12); const c = sol.shadow.camera; c.left = c.bottom = -raio; c.right = c.top = raio; c.near = 1; c.far = (window.SOL_D || 12) + 18; c.updateProjectionMatrix(); sol.target.updateMatrixWorld(); };
  return { r, cena, cam, sol, luz, L, A };
}
