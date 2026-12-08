import * as THREE from 'three';
import { createCreaseHinge, createPaperFacet, OrigamiRig, Vec2 } from '../creaseRig';

/**
 * Builds the iconic sculptural Origami Figure from the reference images
 * (wide-brimmed pointed origami hat, sculpted bodice, bent elbow at hip,
 * and sweeping layered origami skirt pleats) from articulated hinged facets.
 */
export function createSilhouetteRig(
  material: THREE.Material,
  creaseLineMat: THREE.LineBasicMaterial
): OrigamiRig {
  const R = 1.85;
  const root = new THREE.Group();
  const hinges = new Map<string, THREE.Group>();

  // --- TORSO / WAIST CORE (central spine) ---
  const waistCenter: Vec2 = { x: 0.08, y: -0.15 };
  const chestTop: Vec2 = { x: 0.02, y: 0.55 };
  const shoulderBack: Vec2 = { x: 0.34, y: 0.48 };
  const shoulderFront: Vec2 = { x: -0.18, y: 0.42 };
  const waistBack: Vec2 = { x: 0.24, y: -0.12 };
  const waistFront: Vec2 = { x: -0.06, y: -0.18 };

  // Core torso facet
  root.add(
    createPaperFacet(
      [waistFront, shoulderFront, chestTop, shoulderBack, waistBack, waistCenter],
      material,
      creaseLineMat,
      R,
      0
    )
  );

  // --- UPPER COLLAR / CHEST LAPEL ---
  const lapel = createCreaseHinge(root, hinges, 'lapel', chestTop, shoulderFront, 0.005);
  lapel.contentGroup.add(
    createPaperFacet(
      [chestTop, shoulderFront, { x: -0.32, y: 0.34 }, { x: -0.12, y: 0.62 }],
      material,
      creaseLineMat,
      R,
      0
    )
  );

  // --- NECK & HEAD ---
  const neckBaseL: Vec2 = { x: -0.05, y: 0.55 };
  const neckBaseR: Vec2 = { x: 0.16, y: 0.56 };
  const neck = createCreaseHinge(root, hinges, 'neck', neckBaseL, neckBaseR, 0.004);
  neck.contentGroup.add(
    createPaperFacet(
      [neckBaseL, { x: -0.12, y: 0.88 }, { x: 0.12, y: 0.92 }, neckBaseR],
      material,
      creaseLineMat,
      R,
      0
    )
  );

  // --- WIDE-BRIMMED POINTED ORIGAMI HAT (Signature Silhouette) ---
  const hatPivotL: Vec2 = { x: -0.14, y: 0.88 };
  const hatPivotR: Vec2 = { x: 0.16, y: 0.90 };
  const hat = createCreaseHinge(neck.contentGroup, hinges, 'hat', hatPivotL, hatPivotR, 0.01);

  // Sweeping wide brim (left front point to right back point)
  const brimFront: Vec2 = { x: -0.92, y: 0.96 };
  const brimBack: Vec2 = { x: 0.78, y: 0.78 };
  const brimMid: Vec2 = { x: 0.02, y: 1.06 };
  hat.contentGroup.add(
    createPaperFacet(
      [brimFront, brimMid, brimBack, hatPivotR, hatPivotL],
      material,
      creaseLineMat,
      R,
      0
    )
  );

  // Hat crown & pointed peak
  const crown = createCreaseHinge(hat.contentGroup, hinges, 'hatCrown', { x: -0.25, y: 1.02 }, { x: 0.25, y: 0.96 }, 0.008);
  crown.contentGroup.add(
    createPaperFacet(
      [{ x: -0.25, y: 1.02 }, { x: -0.06, y: 1.38 }, { x: 0.36, y: 1.44 }, { x: 0.25, y: 0.96 }],
      material,
      creaseLineMat,
      R,
      0
    )
  );

  // --- BENT ARM & SLEEVE (tucked at hip on right side) ---
  const armPivotA: Vec2 = { x: 0.22, y: 0.48 };
  const armPivotB: Vec2 = { x: 0.36, y: 0.36 };
  const upperArm = createCreaseHinge(root, hinges, 'upperArm', armPivotA, armPivotB, 0.008);
  const elbowA: Vec2 = { x: 0.72, y: 0.06 };
  const elbowB: Vec2 = { x: 0.86, y: 0.12 };
  upperArm.contentGroup.add(
    createPaperFacet(
      [armPivotA, armPivotB, elbowB, elbowA],
      material,
      creaseLineMat,
      R,
      0
    )
  );

  // Forearm folding back into waist
  const forearm = createCreaseHinge(upperArm.contentGroup, hinges, 'forearm', elbowA, elbowB, 0.006);
  forearm.contentGroup.add(
    createPaperFacet(
      [elbowA, elbowB, { x: 0.34, y: -0.24 }, { x: 0.22, y: -0.14 }],
      material,
      creaseLineMat,
      R,
      0
    )
  );

  // --- SWEEPING LAYERED ORIGAMI SKIRT / COAT PLEATS ---
  // Left sweeping upper sash
  const sash = createCreaseHinge(root, hinges, 'sash', waistFront, waistCenter, 0.012);
  sash.contentGroup.add(
    createPaperFacet(
      [waistFront, { x: -1.18, y: -0.68 }, { x: -1.04, y: -0.92 }, waistCenter],
      material,
      creaseLineMat,
      R,
      0
    )
  );

  // Main front-left flowing skirt pleat
  const skirtL = createCreaseHinge(root, hinges, 'skirtL', waistFront, waistCenter, 0.006);
  skirtL.contentGroup.add(
    createPaperFacet(
      [waistFront, { x: -1.45, y: -1.55 }, { x: -0.35, y: -1.62 }, waistCenter],
      material,
      creaseLineMat,
      R,
      0
    )
  );

  // Center overlapping angular pleat
  const skirtMid = createCreaseHinge(root, hinges, 'skirtMid', waistCenter, waistBack, 0.01);
  skirtMid.contentGroup.add(
    createPaperFacet(
      [waistCenter, { x: -0.58, y: -1.42 }, { x: 0.42, y: -1.65 }, waistBack],
      material,
      creaseLineMat,
      R,
      0
    )
  );

  // Back-right sweeping train pleat
  const skirtR = createCreaseHinge(root, hinges, 'skirtR', waistBack, { x: 0.32, y: -0.18 }, 0.004);
  skirtR.contentGroup.add(
    createPaperFacet(
      [waistBack, { x: 0.12, y: -1.55 }, { x: 0.96, y: -1.48 }, { x: 0.56, y: -0.58 }],
      material,
      creaseLineMat,
      R,
      0
    )
  );

  const stages = [
    // Stage 1: Unfolded Sculpted Sheet (flat planar alignment)
    {
      hinges: {
        lapel: 0,
        neck: 0,
        hat: 0,
        hatCrown: 0,
        upperArm: 0,
        forearm: 0,
        sash: 0,
        skirtL: 0,
        skirtMid: 0,
        skirtR: 0,
      },
      rootRotX: -0.25,
      rootRotY: 0.18,
      rootRotZ: 0.04,
      rootPosY: 0.05,
    },
    // Stage 2: Skirt & Sash Pleats Fold
    {
      hinges: {
        lapel: 0.15,
        neck: 0,
        hat: 0,
        hatCrown: 0,
        upperArm: 0,
        forearm: 0,
        sash: { angle: 0.38, delay: 0.05, duration: 0.78 },
        skirtL: { angle: -0.28, delay: 0.1, duration: 0.8 },
        skirtMid: { angle: 0.32, delay: 0.14, duration: 0.8 },
        skirtR: { angle: -0.24, delay: 0.18, duration: 0.8 },
      },
      rootRotX: -0.18,
      rootRotY: 0.22,
      rootRotZ: 0.02,
      rootPosY: 0.05,
    },
    // Stage 3: Sleeve & Elbow Tuck
    {
      hinges: {
        lapel: 0.25,
        neck: 0.08,
        hat: 0,
        hatCrown: 0,
        upperArm: { angle: 0.42, delay: 0.05, duration: 0.75 },
        forearm: { angle: 0.72, delay: 0.18, duration: 0.78 },
        sash: 0.44,
        skirtL: -0.32,
        skirtMid: 0.36,
        skirtR: -0.28,
      },
      rootRotX: -0.14,
      rootRotY: 0.28,
      rootRotZ: 0.0,
      rootPosY: 0.06,
    },
    // Stage 4: Collar & Hat Brim Tilt
    {
      hinges: {
        lapel: { angle: 0.55, delay: 0.05, duration: 0.72 },
        neck: { angle: 0.16, delay: 0.08, duration: 0.72 },
        hat: { angle: 0.48, delay: 0.12, duration: 0.8 },
        hatCrown: { angle: 0.35, delay: 0.22, duration: 0.75 },
        upperArm: 0.46,
        forearm: 0.78,
        sash: 0.48,
        skirtL: -0.34,
        skirtMid: 0.42,
        skirtR: -0.32,
      },
      rootRotX: -0.1,
      rootRotY: 0.34,
      rootRotZ: -0.02,
      rootPosY: 0.08,
    },
    // Stage 5: Deep Layered Skirt Creasing
    {
      hinges: {
        lapel: 0.62,
        neck: 0.18,
        hat: 0.58,
        hatCrown: 0.46,
        upperArm: 0.48,
        forearm: 0.84,
        sash: { angle: 0.64, delay: 0.06, duration: 0.78 },
        skirtL: { angle: -0.44, delay: 0.1, duration: 0.78 },
        skirtMid: { angle: 0.52, delay: 0.14, duration: 0.78 },
        skirtR: { angle: -0.38, delay: 0.18, duration: 0.78 },
      },
      rootRotX: -0.08,
      rootRotY: 0.38,
      rootRotZ: -0.03,
      rootPosY: 0.08,
    },
    // Stage 6: Poised Reference Origami Figure
    {
      hinges: {
        lapel: 0.68,
        neck: 0.2,
        hat: { angle: 0.66, delay: 0.05, duration: 0.8 },
        hatCrown: { angle: 0.52, delay: 0.15, duration: 0.78 },
        upperArm: 0.52,
        forearm: 0.88,
        sash: { angle: 0.72, delay: 0.08, duration: 0.8 },
        skirtL: -0.46,
        skirtMid: 0.56,
        skirtR: -0.42,
      },
      rootRotX: -0.06,
      rootRotY: 0.42,
      rootRotZ: -0.02,
      rootPosY: 0.1,
    },
  ];

  return {
    root,
    hinges,
    stages,
    ambientHinges: [
      { id: 'sash', amplitude: 0.035, speed: 1.0, phase: 0 },
      { id: 'skirtL', amplitude: 0.02, speed: 0.85, phase: 0.8 },
      { id: 'hat', amplitude: 0.012, speed: 0.7, phase: 1.6 },
    ],
  };
}
