import * as THREE from 'three';
import { createCreaseHinge, createPaperFacet, OrigamiRig, Vec2 } from '../creaseRig';

/**
 * Builds an articulated 6-stage Origami Butterfly (Cho / Papilio) from a single
 * mathematically exact square sheet.
 */
export function createButterflyRig(
  material: THREE.Material,
  creaseLineMat: THREE.LineBasicMaterial
): OrigamiRig {
  const R = 1.6;
  const root = new THREE.Group();
  const hinges = new Map<string, THREE.Group>();

  const O: Vec2 = { x: 0, y: 0 };
  const N: Vec2 = { x: 0, y: R };
  const S: Vec2 = { x: 0, y: -R };
  const W: Vec2 = { x: -R, y: 0 };
  const E: Vec2 = { x: R, y: 0 };
  const NW: Vec2 = { x: -R, y: R };
  const NE: Vec2 = { x: R, y: R };
  const SW: Vec2 = { x: -R, y: -R };
  const SE: Vec2 = { x: R, y: -R };

  // Forewing pleat split points on top edge
  const FW_L: Vec2 = { x: -0.62 * R, y: R };
  const FW_R: Vec2 = { x: 0.62 * R, y: R };

  // --- TOP HALF (Left & Right Wing Assemblies along central spine O -> N) ---
  const wingL = createCreaseHinge(root, hinges, 'wingL', O, N, 0.002);
  wingL.contentGroup.add(createPaperFacet([O, FW_L, N], material, creaseLineMat, R, 0));

  const forewingL = createCreaseHinge(wingL.contentGroup, hinges, 'forewingL', O, FW_L, 0.004);
  forewingL.contentGroup.add(createPaperFacet([O, NW, FW_L], material, creaseLineMat, R, 0));

  const hindL = createCreaseHinge(forewingL.contentGroup, hinges, 'hindL', NW, O, 0.004);
  hindL.contentGroup.add(createPaperFacet([O, W, NW], material, creaseLineMat, R, 0));

  const wingR = createCreaseHinge(root, hinges, 'wingR', N, O, 0.002);
  wingR.contentGroup.add(createPaperFacet([O, N, FW_R], material, creaseLineMat, R, 0));

  const forewingR = createCreaseHinge(wingR.contentGroup, hinges, 'forewingR', FW_R, O, 0.004);
  forewingR.contentGroup.add(createPaperFacet([O, FW_R, NE], material, creaseLineMat, R, 0));

  const hindR = createCreaseHinge(forewingR.contentGroup, hinges, 'hindR', O, NE, 0.004);
  hindR.contentGroup.add(createPaperFacet([O, NE, E], material, creaseLineMat, R, 0));

  // --- BOTTOM HALF (folds up in Stage 2 along W -> E) ---
  const bottomHalf = createCreaseHinge(root, hinges, 'bottomHalf', W, E, 0.008);

  const bWingL = createCreaseHinge(bottomHalf.contentGroup, hinges, 'bWingL', S, O, 0.002);
  bWingL.contentGroup.add(createPaperFacet([O, SW, S], material, creaseLineMat, R, 0));

  const bFoldL = createCreaseHinge(bWingL.contentGroup, hinges, 'bFoldL', O, SW, 0.004);
  bFoldL.contentGroup.add(createPaperFacet([O, W, SW], material, creaseLineMat, R, 0));

  const bWingR = createCreaseHinge(bottomHalf.contentGroup, hinges, 'bWingR', O, S, 0.002);
  bWingR.contentGroup.add(createPaperFacet([O, S, SE], material, creaseLineMat, R, 0));

  const bFoldR = createCreaseHinge(bWingR.contentGroup, hinges, 'bFoldR', SE, O, 0.004);
  bFoldR.contentGroup.add(createPaperFacet([O, SE, E], material, creaseLineMat, R, 0));

  const stages = [
    // Stage 1: Unfolded Amber Washi Square
    {
      hinges: {
        bottomHalf: 0,
        wingL: 0, forewingL: 0, hindL: 0,
        wingR: 0, forewingR: 0, hindR: 0,
        bWingL: 0, bFoldL: 0, bWingR: 0, bFoldR: 0,
      },
      rootRotX: -0.35,
      rootRotY: 0.28,
      rootRotZ: 0.06,
      rootPosY: 0.0,
    },
    // Stage 2: Center Valley Fold -> Rectangle
    {
      hinges: {
        bottomHalf: { angle: Math.PI * 0.96, delay: 0.04, duration: 0.85 },
        wingL: 0, forewingL: 0, hindL: 0,
        wingR: 0, forewingR: 0, hindR: 0,
        bWingL: 0, bFoldL: 0, bWingR: 0, bFoldR: 0,
      },
      rootRotX: -0.26,
      rootRotY: 0.34,
      rootRotZ: 0.04,
      rootPosY: -0.18,
    },
    // Stage 3: Waterbomb Triangle Collapse
    {
      hinges: {
        bottomHalf: Math.PI * 0.95,
        wingL: 0.12,
        forewingL: { angle: 0.35, delay: 0.05, duration: 0.7 },
        hindL: { angle: 2.75, delay: 0.1, duration: 0.78 },
        wingR: 0.12,
        forewingR: { angle: 0.35, delay: 0.08, duration: 0.7 },
        hindR: { angle: 2.75, delay: 0.14, duration: 0.78 },
        bWingL: 0.12,
        bFoldL: { angle: 2.75, delay: 0.12, duration: 0.78 },
        bWingR: 0.12,
        bFoldR: { angle: 2.75, delay: 0.16, duration: 0.78 },
      },
      rootRotX: -0.32,
      rootRotY: 0.42,
      rootRotZ: 0.0,
      rootPosY: -0.15,
    },
    // Stage 4: Forewing Pleat Folds
    {
      hinges: {
        bottomHalf: Math.PI * 0.95,
        wingL: 0.25,
        forewingL: { angle: 2.45, delay: 0.05, duration: 0.78 },
        hindL: { angle: 0.45, delay: 0.18, duration: 0.72 },
        wingR: 0.25,
        forewingR: { angle: 2.45, delay: 0.1, duration: 0.78 },
        hindR: { angle: 0.45, delay: 0.22, duration: 0.72 },
        bWingL: 0.25,
        bFoldL: 2.8,
        bWingR: 0.25,
        bFoldR: 2.8,
      },
      rootRotX: -0.45,
      rootRotY: 0.48,
      rootRotZ: -0.05,
      rootPosY: -0.12,
    },
    // Stage 5: Abdomen Spine Fold & Lift
    {
      hinges: {
        bottomHalf: Math.PI * 0.94,
        wingL: { angle: 0.88, delay: 0.05, duration: 0.76 },
        forewingL: 2.35,
        hindL: 0.55,
        wingR: { angle: 0.88, delay: 0.08, duration: 0.76 },
        forewingR: 2.35,
        hindR: 0.55,
        bWingL: { angle: 0.88, delay: 0.05, duration: 0.76 },
        bFoldL: 2.82,
        bWingR: { angle: 0.88, delay: 0.08, duration: 0.76 },
        bFoldR: 2.82,
      },
      rootRotX: -0.62,
      rootRotY: 0.58,
      rootRotZ: -0.12,
      rootPosY: -0.14,
    },
    // Stage 6: Full Wing Spread & Curl (Papilio Flight)
    {
      hinges: {
        bottomHalf: Math.PI * 0.94,
        wingL: { angle: 0.58, delay: 0.04, duration: 0.82 },
        forewingL: { angle: 2.05, delay: 0.12, duration: 0.8 },
        hindL: { angle: 0.28, delay: 0.2, duration: 0.76 },
        wingR: { angle: 0.58, delay: 0.06, duration: 0.82 },
        forewingR: { angle: 2.05, delay: 0.14, duration: 0.8 },
        hindR: { angle: 0.28, delay: 0.22, duration: 0.76 },
        bWingL: { angle: 0.48, delay: 0.04, duration: 0.82 },
        bFoldL: 2.75,
        bWingR: { angle: 0.48, delay: 0.06, duration: 0.82 },
        bFoldR: 2.75,
      },
      rootRotX: -0.58,
      rootRotY: 0.64,
      rootRotZ: -0.18,
      rootPosY: -0.15,
    },
  ];

  return {
    root,
    hinges,
    stages,
    ambientHinges: [
      { id: 'wingL', amplitude: 0.045, speed: 1.3, phase: 0 },
      { id: 'wingR', amplitude: 0.045, speed: 1.3, phase: 0 },
      { id: 'hindL', amplitude: 0.025, speed: 1.3, phase: 0.4 },
      { id: 'hindR', amplitude: 0.025, speed: 1.3, phase: 0.4 },
    ],
  };
}
