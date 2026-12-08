import * as THREE from 'three';
import { createCreaseHinge, createPaperFacet, OrigamiRig, Vec2 } from '../creaseRig';

/**
 * Builds an articulated 6-stage Origami Sacred Lotus (Renge) from a single
 * mathematically exact square sheet using triple-blintz + multi-tier petal bloom.
 */
export function createLotusRig(
  material: THREE.Material,
  creaseLineMat: THREE.LineBasicMaterial
): OrigamiRig {
  const R = 1.5;
  const root = new THREE.Group();
  const hinges = new Map<string, THREE.Group>();

  // Outer square corners
  const NE: Vec2 = { x: R, y: R };
  const NW: Vec2 = { x: -R, y: R };
  const SW: Vec2 = { x: -R, y: -R };
  const SE: Vec2 = { x: R, y: -R };

  // Edge midpoints (First Blintz diamond)
  const E: Vec2 = { x: R, y: 0 };
  const N: Vec2 = { x: 0, y: R };
  const W: Vec2 = { x: -R, y: 0 };
  const S: Vec2 = { x: 0, y: -R };

  // Second Blintz inner square
  const M_NE: Vec2 = { x: 0.5 * R, y: 0.5 * R };
  const M_NW: Vec2 = { x: -0.5 * R, y: 0.5 * R };
  const M_SW: Vec2 = { x: -0.5 * R, y: -0.5 * R };
  const M_SE: Vec2 = { x: 0.5 * R, y: -0.5 * R };

  // Innermost Crown diamond
  const I_E: Vec2 = { x: 0.5 * R, y: 0 };
  const I_N: Vec2 = { x: 0, y: 0.5 * R };
  const I_W: Vec2 = { x: -0.5 * R, y: 0 };
  const I_S: Vec2 = { x: 0, y: -0.5 * R };

  // Center core diamond
  root.add(createPaperFacet([I_E, I_N, I_W, I_S], material, creaseLineMat, R, 0));

  // 4 Inner Crown Petals
  const innerDefs: [string, Vec2, Vec2, Vec2][] = [
    ['inner0', I_E, I_N, M_NE],
    ['inner1', I_N, I_W, M_NW],
    ['inner2', I_W, I_S, M_SW],
    ['inner3', I_S, I_E, M_SE],
  ];
  innerDefs.forEach(([id, p1, p2, tip]) => {
    const h = createCreaseHinge(root, hinges, id, p1, p2, 0.004);
    h.contentGroup.add(createPaperFacet([p1, tip, p2], material, creaseLineMat, R, 0));
  });

  // 4 Middle Petals
  const midDefs: [string, Vec2, Vec2, Vec2][] = [
    ['mid0', M_SE, M_NE, E],
    ['mid1', M_NE, M_NW, N],
    ['mid2', M_NW, M_SW, W],
    ['mid3', M_SW, M_SE, S],
  ];
  midDefs.forEach(([id, p1, p2, tip]) => {
    const h = createCreaseHinge(root, hinges, id, p1, p2, 0.008);
    h.contentGroup.add(createPaperFacet([p1, tip, p2], material, creaseLineMat, R, 0));
  });

  // 4 Outer Corner Petals
  const outerDefs: [string, Vec2, Vec2, Vec2][] = [
    ['outer0', E, N, NE],
    ['outer1', N, W, NW],
    ['outer2', W, S, SW],
    ['outer3', S, E, SE],
  ];
  outerDefs.forEach(([id, p1, p2, tip]) => {
    const h = createCreaseHinge(root, hinges, id, p1, p2, 0.012);
    h.contentGroup.add(createPaperFacet([p1, tip, p2], material, creaseLineMat, R, 0));
  });

  const stages = [
    // Stage 1: Unfolded Jade Washi Square
    {
      hinges: {
        outer0: 0, outer1: 0, outer2: 0, outer3: 0,
        mid0: 0, mid1: 0, mid2: 0, mid3: 0,
        inner0: 0, inner1: 0, inner2: 0, inner3: 0,
      },
      rootRotX: -0.45,
      rootRotY: 0.22,
      rootRotZ: 0.15,
      rootPosY: -0.05,
    },
    // Stage 2: First Blintz Fold (4 corners fold inward to center)
    {
      hinges: {
        outer0: { angle: Math.PI * 0.96, delay: 0.0, duration: 0.72 },
        outer1: { angle: Math.PI * 0.96, delay: 0.08, duration: 0.72 },
        outer2: { angle: Math.PI * 0.96, delay: 0.16, duration: 0.72 },
        outer3: { angle: Math.PI * 0.96, delay: 0.24, duration: 0.72 },
        mid0: 0, mid1: 0, mid2: 0, mid3: 0,
        inner0: 0, inner1: 0, inner2: 0, inner3: 0,
      },
      rootRotX: -0.48,
      rootRotY: 0.28,
      rootRotZ: 0.35,
      rootPosY: -0.05,
    },
    // Stage 3: Second Blintz Fold (middle flaps fold inward)
    {
      hinges: {
        outer0: Math.PI * 0.95, outer1: Math.PI * 0.95,
        outer2: Math.PI * 0.95, outer3: Math.PI * 0.95,
        mid0: { angle: Math.PI * 0.93, delay: 0.0, duration: 0.72 },
        mid1: { angle: Math.PI * 0.93, delay: 0.08, duration: 0.72 },
        mid2: { angle: Math.PI * 0.93, delay: 0.16, duration: 0.72 },
        mid3: { angle: Math.PI * 0.93, delay: 0.24, duration: 0.72 },
        inner0: 0, inner1: 0, inner2: 0, inner3: 0,
      },
      rootRotX: -0.52,
      rootRotY: 0.32,
      rootRotZ: 0.52,
      rootPosY: -0.08,
    },
    // Stage 4: Base Inversion & Inner Crown Tuck
    {
      hinges: {
        outer0: Math.PI * 0.95, outer1: Math.PI * 0.95,
        outer2: Math.PI * 0.95, outer3: Math.PI * 0.95,
        mid0: Math.PI * 0.93, mid1: Math.PI * 0.93,
        mid2: Math.PI * 0.93, mid3: Math.PI * 0.93,
        inner0: { angle: Math.PI * 0.88, delay: 0.04, duration: 0.72 },
        inner1: { angle: Math.PI * 0.88, delay: 0.1, duration: 0.72 },
        inner2: { angle: Math.PI * 0.88, delay: 0.16, duration: 0.72 },
        inner3: { angle: Math.PI * 0.88, delay: 0.22, duration: 0.72 },
      },
      rootRotX: -0.85,
      rootRotY: 0.25,
      rootRotZ: 0.78,
      rootPosY: -0.15,
    },
    // Stage 5: Outer & Middle Petals Unfurl
    {
      hinges: {
        outer0: { angle: 1.95, delay: 0.0, duration: 0.8 },
        outer1: { angle: 1.95, delay: 0.06, duration: 0.8 },
        outer2: { angle: 1.95, delay: 0.12, duration: 0.8 },
        outer3: { angle: 1.95, delay: 0.18, duration: 0.8 },
        mid0: { angle: 1.32, delay: 0.15, duration: 0.8 },
        mid1: { angle: 1.32, delay: 0.2, duration: 0.8 },
        mid2: { angle: 1.32, delay: 0.25, duration: 0.8 },
        mid3: { angle: 1.32, delay: 0.3, duration: 0.8 },
        inner0: 2.45, inner1: 2.45, inner2: 2.45, inner3: 2.45,
      },
      rootRotX: -0.92,
      rootRotY: 0.2,
      rootRotZ: 0.95,
      rootPosY: -0.2,
    },
    // Stage 6: Full Lotus Bloom
    {
      hinges: {
        outer0: { angle: 1.62, delay: 0.0, duration: 0.82 },
        outer1: { angle: 1.62, delay: 0.05, duration: 0.82 },
        outer2: { angle: 1.62, delay: 0.1, duration: 0.82 },
        outer3: { angle: 1.62, delay: 0.15, duration: 0.82 },
        mid0: { angle: 1.08, delay: 0.12, duration: 0.8 },
        mid1: { angle: 1.08, delay: 0.16, duration: 0.8 },
        mid2: { angle: 1.08, delay: 0.2, duration: 0.8 },
        mid3: { angle: 1.08, delay: 0.24, duration: 0.8 },
        inner0: { angle: 0.82, delay: 0.22, duration: 0.78 },
        inner1: { angle: 0.82, delay: 0.25, duration: 0.78 },
        inner2: { angle: 0.82, delay: 0.28, duration: 0.78 },
        inner3: { angle: 0.82, delay: 0.31, duration: 0.78 },
      },
      rootRotX: -0.96,
      rootRotY: 0.18,
      rootRotZ: 1.15,
      rootPosY: -0.22,
    },
  ];

  return {
    root,
    hinges,
    stages,
    ambientHinges: [
      { id: 'outer0', amplitude: 0.025, speed: 0.9, phase: 0 },
      { id: 'outer1', amplitude: 0.025, speed: 0.9, phase: 1.5 },
      { id: 'outer2', amplitude: 0.025, speed: 0.9, phase: 3.0 },
      { id: 'outer3', amplitude: 0.025, speed: 0.9, phase: 4.5 },
    ],
  };
}
