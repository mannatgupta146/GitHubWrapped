import * as THREE from "three";

/**
 * Creates a subdivided 48x24 deformable page geometry anchored along its left edge (x = 0).
 */
export function createDeformablePageGeometry(
  width: number,
  height: number
): { geometry: THREE.PlaneGeometry; basePositions: Float32Array } {
  const geometry = new THREE.PlaneGeometry(width, height, 48, 24);
  // Shift so spine edge is at x = 0, extending to x = +width
  geometry.translate(width / 2, 0, 0);
  // Lay flat on XZ plane (facing +Y)
  geometry.rotateX(-Math.PI / 2);
  const posAttr = geometry.attributes.position as THREE.BufferAttribute;
  const basePositions = new Float32Array(posAttr.array.length);
  basePositions.set(posAttr.array as Float32Array);
  return { geometry, basePositions };
}

/**
 * Applies a deterministic cylindrical page-turn curl from progress 0 (flat right) to 1 (flat left).
 */
export function applyPageCurl(
  geometry: THREE.PlaneGeometry,
  basePositions: Float32Array,
  progress: number,
  pageWidth: number
): void {
  const p = Math.max(0, Math.min(1, progress));
  const posAttr = geometry.attributes.position as THREE.BufferAttribute;
  const arr = posAttr.array as Float32Array;
  const angle = p * Math.PI;
  const curlBell = Math.sin(p * Math.PI);

  for (let i = 0; i < arr.length; i += 3) {
    const bx = basePositions[i];
    const by = basePositions[i + 1];
    const bz = basePositions[i + 2];

    const u = bx / pageWidth; // 0 at spine, 1 at outer edge
    // Outer edge curls slightly ahead/behind for natural paper arc
    const localAngle = angle + curlBell * 0.35 * Math.sin(u * Math.PI);
    const r = bx;
    const nx = Math.cos(localAngle) * r;
    const ny = by + Math.sin(localAngle) * r + curlBell * 0.14 * Math.sin(u * Math.PI);
    const nz = bz;

    arr[i] = nx;
    arr[i + 1] = ny;
    arr[i + 2] = nz;
  }

  posAttr.needsUpdate = true;
  geometry.computeVertexNormals();
}
