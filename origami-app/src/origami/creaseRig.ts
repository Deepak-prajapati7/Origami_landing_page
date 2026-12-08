import * as THREE from 'three';

export interface Vec2 {
  x: number;
  y: number;
}

export interface HingeTarget {
  angle: number;
  /** Normalized start time within stage transition [0..0.6] */
  delay?: number;
  /** Normalized duration within stage transition [0.3..1.0] */
  duration?: number;
}

export interface StagePose {
  /** Map of hingeId -> target angle in radians (or HingeTarget) */
  hinges: Record<string, number | HingeTarget>;
  /** Root sculptural presentation rotation & position */
  rootRotX?: number;
  rootRotY?: number;
  rootRotZ?: number;
  rootPosX?: number;
  rootPosY?: number;
  rootPosZ?: number;
}

export interface OrigamiRig {
  root: THREE.Group;
  hinges: Map<string, THREE.Group>;
  stages: StagePose[];
  /** Optional subtle ambient breathing target hinges */
  ambientHinges?: { id: string; amplitude: number; speed: number; phase: number }[];
}

/**
 * Creates a flat polygon mesh in sheet XY coordinates with continuous UVs
 * mapped from [-sheetHalfSize, +sheetHalfSize] -> [0, 1], plus crisp crease edge lines.
 */
export function createPaperFacet(
  points: Vec2[],
  material: THREE.Material,
  creaseLineMat: THREE.LineBasicMaterial,
  sheetHalfSize = 1.6,
  zOffset = 0
): THREE.Group {
  const group = new THREE.Group();
  const shape = new THREE.Shape();
  points.forEach((pt, idx) => {
    if (idx === 0) shape.moveTo(pt.x, pt.y);
    else shape.lineTo(pt.x, pt.y);
  });
  shape.closePath();

  const geom = new THREE.ShapeGeometry(shape);
  const pos = geom.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvs[i * 2] = (x + sheetHalfSize) / (sheetHalfSize * 2);
    uvs[i * 2 + 1] = (y + sheetHalfSize) / (sheetHalfSize * 2);
  }
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.computeVertexNormals();

  const mesh = new THREE.Mesh(geom, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.position.z = zOffset;
  group.add(mesh);

  // Subtle scored crease edges on both sides of the sheet
  const linePts: THREE.Vector3[] = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    linePts.push(new THREE.Vector3(a.x, a.y, zOffset + 0.002));
    linePts.push(new THREE.Vector3(b.x, b.y, zOffset + 0.002));
  }
  const lineGeom = new THREE.BufferGeometry().setFromPoints(linePts);
  const lines = new THREE.LineSegments(lineGeom, creaseLineMat);
  group.add(lines);

  return group;
}

/**
 * Creates a mathematically exact 3D crease hinge along the line p1 -> p2 in sheet XY space.
 * Rotating `foldGroup.rotation.x` rotates all children strictly around the physical crease line p1-p2.
 * Returns { foldGroup, contentGroup } where child facets/sub-hinges are added to `contentGroup`
 * using their original flat sheet XY coordinates!
 */
export function createCreaseHinge(
  parent: THREE.Object3D,
  hingesMap: Map<string, THREE.Group>,
  id: string,
  p1: Vec2,
  p2: Vec2,
  zOffset = 0
): { foldGroup: THREE.Group; contentGroup: THREE.Group } {
  const alpha = Math.atan2(p2.y - p1.y, p2.x - p1.x);

  const alignGroup = new THREE.Group();
  alignGroup.position.set(p1.x, p1.y, zOffset);
  alignGroup.rotation.z = alpha;
  parent.add(alignGroup);

  const foldGroup = new THREE.Group();
  foldGroup.name = id;
  alignGroup.add(foldGroup);
  hingesMap.set(id, foldGroup);

  const unalignGroup = new THREE.Group();
  unalignGroup.rotation.z = -alpha;
  foldGroup.add(unalignGroup);

  const contentGroup = new THREE.Group();
  contentGroup.position.set(-p1.x, -p1.y, 0);
  unalignGroup.add(contentGroup);

  return { foldGroup, contentGroup };
}

/** Smooth quintic ease-in-out */
export function easeInOutQuint(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2;
}

/** Subtle paper-stiffness overshoot and settle at the end of a fold */
export function paperFoldCurve(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  const base = easeInOutQuint(x);
  // Subtle damped settle in the last 25% of the fold
  if (x > 0.72) {
    const u = (x - 0.72) / 0.28;
    const settle = Math.sin(u * Math.PI * 1.5) * Math.exp(-u * 3.2) * 0.025;
    return base + settle;
  }
  return base;
}

export function getTargetAngle(pose: StagePose, id: string): HingeTarget {
  const val = pose.hinges[id];
  if (val === undefined) return { angle: 0, delay: 0, duration: 1 };
  if (typeof val === 'number') return { angle: val, delay: 0, duration: 1 };
  return {
    angle: val.angle,
    delay: val.delay ?? 0,
    duration: val.duration ?? 1,
  };
}
