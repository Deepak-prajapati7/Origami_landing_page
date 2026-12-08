import * as THREE from 'three';
import { createCreaseHinge, createPaperFacet, OrigamiRig, Vec2 } from '../creaseRig';

/**
 * Builds an articulated 6-stage Origami Crane (Orizuru) from a single
 * mathematically exact square sheet in diamond orientation.
 */
export function createCraneRig(
  material: THREE.Material,
  creaseLineMat: THREE.LineBasicMaterial
): OrigamiRig {
  const R = 1.75;
  const root = new THREE.Group();
  const hinges = new Map<string, THREE.Group>();

  // Key vertices of the diamond square: T(0,R), R(R,0), B(0,-R), L(-R,0), O(0,0)
  const O: Vec2 = { x: 0, y: 0 };
  const T: Vec2 = { x: 0, y: R };
  const Rpt: Vec2 = { x: R, y: 0 };
  const B: Vec2 = { x: 0, y: -R };
  const L: Vec2 = { x: -R, y: 0 };

  // Upper quadrant split points for wings
  const KL: Vec2 = { x: -0.38 * R, y: 0.62 * R }; // lies on L->T (-0.38 + 0.62 = 0.24? Wait: L->T is y - x = R! So (-0.38R, 0.62R): 0.62 - (-0.38) = 1.00! Exact!)
  const KR: Vec2 = { x: 0.38 * R, y: 0.62 * R };  // lies on T->R (0.38 + 0.62 = 1.00! Exact!)

  // Lower quadrant split points (lie strictly on L->B: x + y = -R, and B->R: x - y = R)
  const PL: Vec2 = { x: -0.44 * R, y: -0.56 * R };
  const PL2: Vec2 = { x: -0.14 * R, y: -0.86 * R };
  const PR2: Vec2 = { x: 0.14 * R, y: -0.86 * R };
  const PR: Vec2 = { x: 0.44 * R, y: -0.56 * R };

  // Neck head-tip crease points
  const H1: Vec2 = { x: -0.27 * R, y: -0.52 * R };
  const H2: Vec2 = { x: -0.09 * R, y: -0.55 * R };

  // --- UPPER HALF (Wings & Back) ---
  // Left Wing Inner (hinged along central spine O -> T)
  const wingLInner = createCreaseHinge(root, hinges, 'wingLInner', O, T, 0.002);
  wingLInner.contentGroup.add(createPaperFacet([O, KL, T], material, creaseLineMat, R, 0));

  // Left Wing Outer (hinged along O -> KL)
  const wingLOuter = createCreaseHinge(wingLInner.contentGroup, hinges, 'wingLOuter', O, KL, 0.004);
  wingLOuter.contentGroup.add(createPaperFacet([O, L, KL], material, creaseLineMat, R, 0));

  // Right Wing Inner (hinged along T -> O so positive rotation folds symmetrically)
  const wingRInner = createCreaseHinge(root, hinges, 'wingRInner', T, O, 0.002);
  wingRInner.contentGroup.add(createPaperFacet([O, T, KR], material, creaseLineMat, R, 0));

  // Right Wing Outer (hinged along KR -> O)
  const wingROuter = createCreaseHinge(wingRInner.contentGroup, hinges, 'wingROuter', KR, O, 0.004);
  wingROuter.contentGroup.add(createPaperFacet([O, KR, Rpt], material, creaseLineMat, R, 0));

  // --- LOWER HALF (Diagonal Fold -> Base -> Neck, Tail, Keel) ---
  const bottomHalf = createCreaseHinge(root, hinges, 'bottomHalf', L, Rpt, 0.008);

  // Central lower keel
  bottomHalf.contentGroup.add(createPaperFacet([O, PL2, B], material, creaseLineMat, R, 0));
  bottomHalf.contentGroup.add(createPaperFacet([O, B, PR2], material, creaseLineMat, R, 0));

  // Left lower squash flap
  const lowerFlapL = createCreaseHinge(bottomHalf.contentGroup, hinges, 'lowerFlapL', O, PL, 0.005);
  lowerFlapL.contentGroup.add(createPaperFacet([O, L, PL], material, creaseLineMat, R, 0));

  // Right lower squash flap
  const lowerFlapR = createCreaseHinge(bottomHalf.contentGroup, hinges, 'lowerFlapR', PR, O, 0.005);
  lowerFlapR.contentGroup.add(createPaperFacet([O, PR, Rpt], material, creaseLineMat, R, 0));

  // Neck (hinged along O -> PL2 so it rises into the crane's neck)
  const neck = createCreaseHinge(bottomHalf.contentGroup, hinges, 'neck', O, PL2, 0.012);
  neck.contentGroup.add(createPaperFacet([O, PL, H1, H2], material, creaseLineMat, R, 0));
  neck.contentGroup.add(createPaperFacet([O, H2, PL2], material, creaseLineMat, R, 0));

  // Head / Beak (hinged along H1 -> H2 at the tip of the neck)
  const head = createCreaseHinge(neck.contentGroup, hinges, 'head', H1, H2, 0.004);
  head.contentGroup.add(createPaperFacet([H1, PL, PL2, H2], material, creaseLineMat, R, 0));

  // Tail (hinged along PR2 -> O so it rises symmetrically as the crane's tail)
  const tail = createCreaseHinge(bottomHalf.contentGroup, hinges, 'tail', PR2, O, 0.012);
  tail.contentGroup.add(createPaperFacet([O, PR2, PR], material, creaseLineMat, R, 0));

  const stages = [
    // Stage 1: Unfolded Washi Square
    {
      hinges: {
        bottomHalf: 0,
        wingLInner: 0,
        wingLOuter: 0,
        wingRInner: 0,
        wingROuter: 0,
        lowerFlapL: 0,
        lowerFlapR: 0,
        neck: 0,
        head: 0,
        tail: 0,
      },
      rootRotX: -0.32,
      rootRotY: 0.28,
      rootRotZ: 0.08,
      rootPosY: 0.0,
    },
    // Stage 2: Diagonal Valley Fold (Triangle)
    {
      hinges: {
        bottomHalf: { angle: Math.PI * 0.96, delay: 0.05, duration: 0.85 },
        wingLInner: 0,
        wingLOuter: 0,
        wingRInner: 0,
        wingROuter: 0,
        lowerFlapL: 0,
        lowerFlapR: 0,
        neck: 0,
        head: 0,
        tail: 0,
      },
      rootRotX: -0.22,
      rootRotY: 0.36,
      rootRotZ: 0.04,
      rootPosY: -0.15,
    },
    // Stage 3: Preliminary Square Base
    {
      hinges: {
        bottomHalf: Math.PI * 0.95,
        wingLInner: { angle: 0.35, delay: 0.05, duration: 0.7 },
        wingLOuter: { angle: 2.65, delay: 0.1, duration: 0.8 },
        wingRInner: { angle: 0.35, delay: 0.05, duration: 0.7 },
        wingROuter: { angle: 2.65, delay: 0.15, duration: 0.8 },
        lowerFlapL: { angle: 2.75, delay: 0.12, duration: 0.75 },
        lowerFlapR: { angle: 2.75, delay: 0.18, duration: 0.75 },
        neck: 0,
        head: 0,
        tail: 0,
      },
      rootRotX: -0.28,
      rootRotY: 0.45,
      rootRotZ: 0.0,
      rootPosY: -0.1,
    },
    // Stage 4: Bird Base (Petal Fold)
    {
      hinges: {
        bottomHalf: Math.PI * 0.94,
        wingLInner: { angle: 0.95, delay: 0.05, duration: 0.75 },
        wingLOuter: { angle: 2.85, delay: 0.12, duration: 0.75 },
        wingRInner: { angle: 0.95, delay: 0.08, duration: 0.75 },
        wingROuter: { angle: 2.85, delay: 0.15, duration: 0.75 },
        lowerFlapL: { angle: 2.9, delay: 0.1, duration: 0.7 },
        lowerFlapR: { angle: 2.9, delay: 0.1, duration: 0.7 },
        neck: { angle: 0.45, delay: 0.25, duration: 0.65 },
        head: 0,
        tail: { angle: 0.45, delay: 0.25, duration: 0.65 },
      },
      rootRotX: -0.18,
      rootRotY: 0.55,
      rootRotZ: -0.05,
      rootPosY: -0.08,
    },
    // Stage 5: Neck & Tail Reverse Folds
    {
      hinges: {
        bottomHalf: Math.PI * 0.93,
        wingLInner: { angle: 1.05, delay: 0.0, duration: 0.6 },
        wingLOuter: { angle: 1.45, delay: 0.15, duration: 0.7 },
        wingRInner: { angle: 1.05, delay: 0.0, duration: 0.6 },
        wingROuter: { angle: 1.45, delay: 0.15, duration: 0.7 },
        lowerFlapL: 2.9,
        lowerFlapR: 2.9,
        neck: { angle: 2.25, delay: 0.1, duration: 0.8 },
        head: { angle: 0.2, delay: 0.35, duration: 0.5 },
        tail: { angle: 2.15, delay: 0.18, duration: 0.8 },
      },
      rootRotX: -0.14,
      rootRotY: 0.68,
      rootRotZ: -0.06,
      rootPosY: -0.18,
    },
    // Stage 6: Head Fold & Full Wing Spread (Orizuru)
    {
      hinges: {
        bottomHalf: Math.PI * 0.93,
        wingLInner: { angle: 1.18, delay: 0.05, duration: 0.75 },
        wingLOuter: { angle: -0.42, delay: 0.18, duration: 0.75 },
        wingRInner: { angle: 1.18, delay: 0.08, duration: 0.75 },
        wingROuter: { angle: -0.42, delay: 0.22, duration: 0.75 },
        lowerFlapL: 2.85,
        lowerFlapR: 2.85,
        neck: 2.32,
        head: { angle: 1.95, delay: 0.1, duration: 0.78 },
        tail: 2.18,
      },
      rootRotX: -0.16,
      rootRotY: 0.74,
      rootRotZ: -0.04,
      rootPosY: -0.18,
    },
  ];

  return {
    root,
    hinges,
    stages,
    ambientHinges: [
      { id: 'wingLOuter', amplitude: 0.035, speed: 1.15, phase: 0 },
      { id: 'wingROuter', amplitude: 0.035, speed: 1.15, phase: 0.3 },
      { id: 'head', amplitude: 0.015, speed: 0.9, phase: 1.2 },
    ],
  };
}
