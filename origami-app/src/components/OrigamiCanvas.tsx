import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ORIGAMI_THEMES, ThemeId } from '../themes/origamiThemes';

interface OrigamiCanvasProps {
  themeId: ThemeId;
}

const THEME_IMAGE_URLS: Record<ThemeId, string> = {
  obsidian: '/themes/obsidian.jpg',
  emerald: '/themes/emerald.jpg',
  amber: '/themes/amber.jpg',
};

export const OrigamiCanvas: React.FC<OrigamiCanvasProps> = ({ themeId }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ themeId });
  stateRef.current = { themeId };

  const sceneRef = useRef<{
    mat: THREE.ShaderMaterial;
    bgRayMat: THREE.ShaderMaterial;
    dustMat: THREE.PointsMaterial;
    farMat: THREE.PointsMaterial;
    textures: Partial<Record<ThemeId, THREE.Texture>>;
    currentTex: THREE.Texture | null;
    transition: number;
  } | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0, 5.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const loader = new THREE.TextureLoader();
    const textures: Partial<Record<ThemeId, THREE.Texture>> = {};
    (['obsidian', 'emerald', 'amber'] as ThemeId[]).forEach((id) => {
      const tex = loader.load(THEME_IMAGE_URLS[id]);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      textures[id] = tex;
    });

    const initialTex = textures[stateRef.current.themeId]!;
    const theme = ORIGAMI_THEMES[stateRef.current.themeId];

    // Animated volumetric light-ray backdrop behind the origami
    const bgRayGeo = new THREE.PlaneGeometry(14, 9);
    const bgRayMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: new THREE.Color(theme.rayColor) },
        uOpacity: { value: theme.rayOpacity * 0.9 },
        uTime: { value: 0 },
        uCursor: { value: new THREE.Vector2(0.5, 0.5) },
        uReveal: { value: 0.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform vec3 uColor;
        uniform float uOpacity;
        uniform float uTime;
        uniform vec2 uCursor;
        uniform float uReveal;

        void main() {
          vec2 dir = normalize(vec2(-0.82, -0.57));
          vec2 p = vUv - vec2(1.02, 1.05);
          float perp = p.x * dir.y - p.y * dir.x;

          float b1 = sin(perp * 24.0 + uTime * 0.25) * 0.5 + 0.5;
          float b2 = sin(perp * 44.0 - uTime * 0.16 + 1.2) * 0.5 + 0.5;
          float b3 = sin(perp * 12.0 + uTime * 0.11 + 2.7) * 0.5 + 0.5;

          float beams = pow(b1, 2.0) * 0.42 + pow(b2, 2.8) * 0.28 + pow(b3, 1.6) * 0.45;
          float radialFade = smoothstep(1.85, 0.05, length(p));
          float cursorGlow = exp(-distance(vUv, uCursor) * 4.5) * 0.25;

          float alpha = (beams * radialFade + cursorGlow * radialFade) * uOpacity * uReveal;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
    });
    const bgRayMesh = new THREE.Mesh(bgRayGeo, bgRayMat);
    bgRayMesh.position.set(0.5, 0.2, -1.4);
    scene.add(bgRayMesh);

    // Subdivided plane for smooth 3D relief depth displacement & cursor interaction
    const aspect = 16 / 10;
    const planeHeight = 4.2;
    const planeWidth = planeHeight * aspect;
    const planeGeo = new THREE.PlaneGeometry(planeWidth, planeHeight, 96, 96);

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: {
        uTexA: { value: initialTex },
        uTexB: { value: initialTex },
        uMix: { value: 1.0 },
        uTime: { value: 0 },
        uDepthScale: { value: 0.34 },
        uBgDeep: { value: new THREE.Color(theme.bgDeep) },
        uRayColor: { value: new THREE.Color(theme.rayColor) },
        uCursor: { value: new THREE.Vector2(0.65, 0.5) },
        uHover: { value: 0.0 },
        uReveal: { value: 0.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        varying float vCursorDist;
        uniform sampler2D uTexA;
        uniform sampler2D uTexB;
        uniform float uMix;
        uniform float uTime;
        uniform float uDepthScale;
        uniform vec2 uCursor;
        uniform float uHover;

        void main() {
          vUv = uv;
          vec3 colA = texture2D(uTexA, uv).rgb;
          vec3 colB = texture2D(uTexB, uv).rgb;
          vec3 col = mix(colA, colB, uMix);
          float lum = dot(col, vec3(0.299, 0.587, 0.114));

          float mask = smoothstep(0.25, 0.55, uv.x);
          float dist = distance(uv, uCursor);
          vCursorDist = dist;

          // Subtle organic paper flex & ripple around the cursor
          float cursorWave = exp(-dist * 7.5) * sin(dist * 26.0 - uTime * 3.8) * 0.045 * uHover;
          float cursorLift = exp(-dist * 5.0) * 0.11 * uHover;

          vec3 displaced = position;
          displaced.z += (lum * uDepthScale + cursorLift + cursorWave) * mask;

          gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        varying float vCursorDist;
        uniform sampler2D uTexA;
        uniform sampler2D uTexB;
        uniform float uMix;
        uniform float uTime;
        uniform vec3 uBgDeep;
        uniform vec3 uRayColor;
        uniform float uHover;
        uniform float uReveal;

        void main() {
          // Slight crop to hide edge artifacts & clean bottom-right watermark corner
          vec2 uv = vUv * vec2(0.985, 0.985) + vec2(0.008, 0.012);
          vec4 texA = texture2D(uTexA, uv);
          vec4 texB = texture2D(uTexB, uv);
          vec4 col = mix(texA, texB, uMix);

          // Isolate the sculptural origami model & volumetric rays from the 3 reference images,
          // cleanly feathering out all baked-in left, top, and right UI elements from the JPEG
          float leftFade = smoothstep(0.24, 0.42, vUv.x);
          float rightFade = smoothstep(0.86, 0.74, vUv.x);
          float topFade = smoothstep(0.91, 0.80, vUv.y);
          float bottomFade = smoothstep(0.0, 0.05, vUv.y);

          // Also softly mask the bottom-right AI badge corner
          float badgeDist = length((vUv - vec2(0.945, 0.085)) * vec2(1.4, 1.0));
          float badgeMask = smoothstep(0.055, 0.14, badgeDist);

          // Dynamic cursor-following translucent paper highlight on folds
          float lum = dot(col.rgb, vec3(0.299, 0.587, 0.114));
          float cursorSheen = exp(-vCursorDist * 5.5) * (0.14 + lum * 0.28) * uHover;
          col.rgb += uRayColor * cursorSheen;

          // Subtle animated volumetric shimmer along the diagonal light rays
          float rayShimmer = sin((vUv.x + vUv.y) * 14.0 - uTime * 0.55) * 0.022;
          col.rgb += max(0.0, rayShimmer) * smoothstep(0.3, 0.9, vUv.x + vUv.y);

          float alpha = leftFade * rightFade * topFade * bottomFade * badgeMask * uReveal;
          gl_FragColor = vec4(col.rgb, alpha);
        }
      `,
    });

    const heroMesh = new THREE.Mesh(planeGeo, mat);
    scene.add(heroMesh);

    // Soft radial bokeh sprite texture for atmospheric particles
    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = 64;
    spriteCanvas.height = 64;
    const sCtx = spriteCanvas.getContext('2d')!;
    const sGrad = sCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
    sGrad.addColorStop(0, 'rgba(255,255,255,1)');
    sGrad.addColorStop(0.35, 'rgba(255,255,255,0.55)');
    sGrad.addColorStop(1, 'rgba(255,255,255,0)');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 64, 64);
    const particleTex = new THREE.CanvasTexture(spriteCanvas);

    // Foreground floating dust & light motes (320 particles)
    const dustCount = 320;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustSpeeds = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.35) * 8.5;
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 5.0;
      dustPositions[i * 3 + 2] = 0.15 + Math.random() * 1.6;
      dustSpeeds[i] = 0.6 + Math.random() * 0.9;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: new THREE.Color(theme.rayColor),
      map: particleTex,
      size: 0.055,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Deeper background bokeh / mist particles (180 particles)
    const farCount = 180;
    const farPositions = new Float32Array(farCount * 3);
    for (let i = 0; i < farCount; i++) {
      farPositions[i * 3] = (Math.random() - 0.35) * 10.5;
      farPositions[i * 3 + 1] = (Math.random() - 0.5) * 6.0;
      farPositions[i * 3 + 2] = -1.1 + Math.random() * 0.8;
    }
    const farGeo = new THREE.BufferGeometry();
    farGeo.setAttribute('position', new THREE.BufferAttribute(farPositions, 3));
    const farMat = new THREE.PointsMaterial({
      color: new THREE.Color(theme.rayColor),
      map: particleTex,
      size: 0.11,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const farPoints = new THREE.Points(farGeo, farMat);
    scene.add(farPoints);

    sceneRef.current = {
      mat,
      bgRayMat,
      dustMat,
      farMat,
      textures,
      currentTex: initialTex,
      transition: 1.0,
    };

    // Interactive drag-to-tilt, scroll-to-zoom, cursor UV tracking, and auto-return to original pose
    const pointer = {
      x: 0,
      y: 0,
      tx: 0,
      ty: 0,
      uvX: 0.65,
      uvY: 0.5,
      active: 0,
      lastMoveTime: 0,
    };
    const orbit = {
      isDragging: false,
      lastX: 0,
      lastY: 0,
      offsetX: 0,
      offsetY: 0,
      targetOffsetX: 0,
      targetOffsetY: 0,
      velX: 0,
      velY: 0,
      zoom: 5.2,
      targetZoom: 5.2,
      lastInteractTime: 0,
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      orbit.isDragging = true;
      orbit.lastX = e.clientX;
      orbit.lastY = e.clientY;
      orbit.velX = 0;
      orbit.velY = 0;
      orbit.lastInteractTime = performance.now();
      container.classList.add('is-dragging');
    };

    const onPointerMove = (e: PointerEvent) => {
      const nx = e.clientX / window.innerWidth;
      const ny = 1.0 - e.clientY / window.innerHeight;
      pointer.tx = (nx - 0.5) * 2;
      pointer.ty = ((1.0 - ny) - 0.5) * 2;
      pointer.uvX = nx;
      pointer.uvY = ny;
      pointer.active = 1.0;
      pointer.lastMoveTime = performance.now();

      if (orbit.isDragging) {
        orbit.lastInteractTime = performance.now();
        const dx = e.clientX - orbit.lastX;
        const dy = e.clientY - orbit.lastY;
        orbit.lastX = e.clientX;
        orbit.lastY = e.clientY;

        orbit.velY = dx * 0.004;
        orbit.velX = dy * 0.004;
        orbit.targetOffsetY = Math.max(
          -0.38,
          Math.min(0.38, orbit.targetOffsetY + orbit.velY)
        );
        orbit.targetOffsetX = Math.max(
          -0.28,
          Math.min(0.28, orbit.targetOffsetX + orbit.velX)
        );
      }
    };

    const onPointerUp = () => {
      if (!orbit.isDragging) return;
      orbit.isDragging = false;
      orbit.lastInteractTime = performance.now();
      container.classList.remove('is-dragging');
    };

    const onPointerLeave = () => {
      pointer.active = 0;
      pointer.tx = 0;
      pointer.ty = 0;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      orbit.lastInteractTime = performance.now();
      orbit.targetZoom = Math.max(
        3.6,
        Math.min(6.2, orbit.targetZoom + e.deltaY * 0.003)
      );
    };

    const onDoubleClick = () => {
      orbit.targetOffsetX = 0;
      orbit.targetOffsetY = 0;
      orbit.targetZoom = 5.2;
      orbit.velX = 0;
      orbit.velY = 0;
    };

    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    document.addEventListener('mouseleave', onPointerLeave);
    container.addEventListener('wheel', onWheel, { passive: false });
    container.addEventListener('dblclick', onDoubleClick);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsedTime = clock.getElapsedTime();

      mat.uniforms.uTime.value = elapsedTime;
      bgRayMat.uniforms.uTime.value = elapsedTime;

      // Slow, unhurried cinematic entrance reveal over ~5.2 seconds on website open
      const revealNorm = Math.min(1.0, elapsedTime / 5.2);
      const revealEased = 1.0 - Math.pow(1.0 - revealNorm, 3.0);
      mat.uniforms.uReveal.value = revealEased;
      bgRayMat.uniforms.uReveal.value = revealEased;
      dustMat.opacity = 0.45 * revealEased;
      farMat.opacity = 0.22 * revealEased;

      // Subtle opening camera drift settling into 5.2
      const introZoomOffset = (1.0 - revealEased) * 0.45;
      bgRayMat.uniforms.uCursor.value.lerp(
        new THREE.Vector2(pointer.uvX, pointer.uvY),
        0.08
      );
      mat.uniforms.uCursor.value.lerp(
        new THREE.Vector2(pointer.uvX, pointer.uvY),
        0.12
      );
      mat.uniforms.uHover.value +=
        (pointer.active - mat.uniforms.uHover.value) * 0.06;

      // Smooth theme cross-fade
      if (sceneRef.current && sceneRef.current.transition < 1.0) {
        sceneRef.current.transition = Math.min(
          1.0,
          sceneRef.current.transition + dt * 1.4
        );
        mat.uniforms.uMix.value = sceneRef.current.transition;
      }

      // Gentle dust drift & cursor swirl
      const posAttr = dustGeo.attributes.position as THREE.BufferAttribute;
      const cursorWorldX = pointer.x * 3.2;
      const cursorWorldY = -pointer.y * 2.2;
      for (let i = 0; i < dustCount; i++) {
        let y = posAttr.getY(i) + dt * 0.045 * dustSpeeds[i];
        let x = posAttr.getX(i) + Math.sin(elapsedTime * 0.45 + i) * dt * 0.018;
        const dx = x - cursorWorldX;
        const dy = y - cursorWorldY;
        const d2 = dx * dx + dy * dy;
        if (d2 < 0.9 && d2 > 0.001) {
          const push = (0.9 - d2) * dt * 0.38;
          x += (dx / Math.sqrt(d2)) * push;
          y += (dy / Math.sqrt(d2)) * push;
        }
        if (y > 2.5) y = -2.5;
        posAttr.setXY(i, x, y);
      }
      posAttr.needsUpdate = true;

      // Slower diagonal drift for far background bokeh motes
      const farAttr = farGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < farCount; i++) {
        let y = farAttr.getY(i) + dt * 0.02;
        let x = farAttr.getX(i) - dt * 0.012 + Math.cos(elapsedTime * 0.25 + i) * dt * 0.008;
        if (y > 3.0) y = -3.0;
        if (x < -5.2) x = 5.2;
        farAttr.setXY(i, x, y);
      }
      farAttr.needsUpdate = true;

      // Smooth pointer parallax & auto-return to original position when idle
      const now = performance.now();
      if (now - pointer.lastMoveTime > 1200) {
        pointer.active = 0;
        pointer.tx *= 0.94;
        pointer.ty *= 0.94;
      }

      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      if (!orbit.isDragging) {
        if (now - orbit.lastInteractTime > 700) {
          // Smoothly return tilt and zoom back to original resting position
          orbit.targetOffsetX += (0 - orbit.targetOffsetX) * 0.055;
          orbit.targetOffsetY += (0 - orbit.targetOffsetY) * 0.055;
          orbit.targetZoom += (5.2 - orbit.targetZoom) * 0.055;
          orbit.velX *= 0.85;
          orbit.velY *= 0.85;
        } else {
          orbit.targetOffsetY = Math.max(
            -0.38,
            Math.min(0.38, orbit.targetOffsetY + orbit.velY)
          );
          orbit.targetOffsetX = Math.max(
            -0.28,
            Math.min(0.28, orbit.targetOffsetX + orbit.velX)
          );
          orbit.velX *= 0.9;
          orbit.velY *= 0.9;
        }
      }
      orbit.offsetX += (orbit.targetOffsetX - orbit.offsetX) * 0.08;
      orbit.offsetY += (orbit.targetOffsetY - orbit.offsetY) * 0.08;
      orbit.zoom += (orbit.targetZoom - orbit.zoom) * 0.08;
      camera.position.z = orbit.zoom + introZoomOffset;

      heroMesh.rotation.x = pointer.y * 0.035 + orbit.offsetX;
      heroMesh.rotation.y = pointer.x * 0.045 + orbit.offsetY;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onPointerLeave);
      container.removeEventListener('wheel', onWheel);
      container.removeEventListener('dblclick', onDoubleClick);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      bgRayGeo.dispose();
      bgRayMat.dispose();
      planeGeo.dispose();
      mat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      farGeo.dispose();
      farMat.dispose();
      particleTex.dispose();
      Object.values(textures).forEach((t) => t?.dispose());
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Cross-fade to the matching theme's origami artwork
  useEffect(() => {
    const s = sceneRef.current;
    if (!s) return;
    const nextTex = s.textures[themeId];
    if (!nextTex) return;

    const theme = ORIGAMI_THEMES[themeId];
    s.mat.uniforms.uTexA.value = s.currentTex ?? nextTex;
    s.mat.uniforms.uTexB.value = nextTex;
    s.mat.uniforms.uMix.value = 0.0;
    s.mat.uniforms.uBgDeep.value.set(theme.bgDeep);
    s.mat.uniforms.uRayColor.value.set(theme.rayColor);
    s.bgRayMat.uniforms.uColor.value.set(theme.rayColor);
    s.bgRayMat.uniforms.uOpacity.value = theme.rayOpacity * 0.9;
    s.dustMat.color.set(theme.rayColor);
    s.farMat.color.set(theme.rayColor);
    s.currentTex = nextTex;
    s.transition = 0.0;
  }, [themeId]);

  return (
    <div
      ref={containerRef}
      className="origami-canvas-layer"
      aria-hidden="true"
    />
  );
};
