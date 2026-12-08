import * as THREE from 'three';
import { OrigamiThemeConfig } from '../themes/origamiThemes';

export interface PaperTextureSet {
  albedoMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

/**
 * Generates procedural handmade washi / kozo paper textures:
 * - Organic crisscrossing cellulose fibers
 * - Subtle pulp mottling
 * - Crisp tactile surface relief
 */
export function createWashiTextures(size = 512): PaperTextureSet {
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  // Base neutral light pulp
  aCtx.fillStyle = '#e8e8e8';
  aCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#cfcfcf';
  rCtx.fillRect(0, 0, size, size);

  // Deterministic pseudo-random generator for consistent grain
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Mottled organic paper clouding
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 12 + rand() * 42;
    const v = Math.floor(210 + rand() * 45);
    const grad = aCtx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(${v},${v},${v},0.09)`);
    grad.addColorStop(1, `rgba(${v},${v},${v},0)`);
    aCtx.fillStyle = grad;
    aCtx.beginPath();
    aCtx.arc(x, y, r, 0, Math.PI * 2);
    aCtx.fill();

    const bv = Math.floor(105 + rand() * 50);
    const bGrad = bCtx.createRadialGradient(x, y, 0, x, y, r);
    bGrad.addColorStop(0, `rgba(${bv},${bv},${bv},0.12)`);
    bGrad.addColorStop(1, `rgba(${bv},${bv},${bv},0)`);
    bCtx.fillStyle = bGrad;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Fine kozo fibers (short curved strokes)
  for (let i = 0; i < 2600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 4 + rand() * 18;
    const angle = rand() * Math.PI * 2;
    const cx = x + Math.cos(angle + 0.4) * (len * 0.5);
    const cy = y + Math.sin(angle + 0.4) * (len * 0.5);
    const ex = x + Math.cos(angle) * len;
    const ey = y + Math.sin(angle) * len;

    const bright = rand() > 0.45 ? 255 : 175;
    const alpha = 0.06 + rand() * 0.14;
    aCtx.strokeStyle = `rgba(${bright},${bright},${bright},${alpha})`;
    aCtx.lineWidth = 0.5 + rand() * 0.9;
    aCtx.beginPath();
    aCtx.moveTo(x, y);
    aCtx.quadraticCurveTo(cx, cy, ex, ey);
    aCtx.stroke();

    const bShade = rand() > 0.5 ? 210 : 55;
    bCtx.strokeStyle = `rgba(${bShade},${bShade},${bShade},${0.1 + rand() * 0.16})`;
    bCtx.lineWidth = 0.6 + rand() * 0.8;
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.quadraticCurveTo(cx, cy, ex, ey);
    bCtx.stroke();

    const rShade = rand() > 0.5 ? 235 : 175;
    rCtx.strokeStyle = `rgba(${rShade},${rShade},${rShade},0.15)`;
    rCtx.lineWidth = 0.8;
    rCtx.beginPath();
    rCtx.moveTo(x, y);
    rCtx.quadraticCurveTo(cx, cy, ex, ey);
    rCtx.stroke();
  }

  // Subtle paper micro-specks
  for (let i = 0; i < 900; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const s = 0.6 + rand() * 1.1;
    const shade = rand() > 0.5 ? 245 : 140;
    aCtx.fillStyle = `rgba(${shade},${shade},${shade},0.12)`;
    aCtx.fillRect(x, y, s, s);
  }

  const configureTex = (canvas: HTMLCanvasElement, isSRGB = false) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.5, 1.5);
    if (isSRGB) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    tex.needsUpdate = true;
    return tex;
  };

  return {
    albedoMap: configureTex(albedoCanvas, true),
    bumpMap: configureTex(bumpCanvas, false),
    roughnessMap: configureTex(roughCanvas, false),
  };
}

/**
 * Creates a physical paper material with:
 * - Fibrous washi texture & micro-bump
 * - Backlit subsurface translucency driven by the top-right key light
 * - Soft sheen on grazing angles
 */
export function createOrigamiPaperMaterial(
  theme: OrigamiThemeConfig,
  textures: PaperTextureSet
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(theme.paperBase),
    map: textures.albedoMap,
    bumpMap: textures.bumpMap,
    bumpScale: 0.022,
    roughnessMap: textures.roughnessMap,
    roughness: 0.84,
    metalness: 0.03,
    sheen: 0.6,
    sheenRoughness: 0.62,
    sheenColor: new THREE.Color(theme.paperSheen),
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });

  const translucencyColor = new THREE.Color(theme.paperTranslucency);
  const keyDir = new THREE.Vector3(0.68, 0.64, -0.35).normalize();

  mat.userData.uTranslucencyColor = { value: translucencyColor };
  mat.userData.uKeyDir = { value: keyDir };

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTranslucencyColor = mat.userData.uTranslucencyColor;
    shader.uniforms.uKeyDir = mat.userData.uKeyDir;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <common>',
      `#include <common>
      uniform vec3 uTranslucencyColor;
      uniform vec3 uKeyDir;
      `
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `
      // Backlit washi subsurface translucency when light passes through thin paper
      vec3 viewDirW = normalize(vViewPosition);
      float backLight = pow(clamp(dot(viewDirW, -uKeyDir), 0.0, 1.0), 2.4);
      float rimFactor = pow(1.0 - abs(dot(normal, viewDirW)), 2.0);
      float fiberMod = 0.65 + 0.35 * diffuseColor.r;
      vec3 sssGlow = uTranslucencyColor * (backLight * 0.42 + rimFactor * 0.22) * fiberMod;
      gl_FragColor.rgb += sssGlow;
      #include <dithering_fragment>
      `
    );
  };

  return mat;
}
