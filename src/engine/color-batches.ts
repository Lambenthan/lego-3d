import * as THREE from "three";

/** Keep mirrors and shear on the original rendering path. */
export function supportsInstances(matrix: THREE.Matrix4) {
  const e = matrix.elements;
  if (!e.every(Number.isFinite) || matrix.determinant() <= 1e-8) return false;
  const x = e[0] ** 2 + e[1] ** 2 + e[2] ** 2;
  const y = e[4] ** 2 + e[5] ** 2 + e[6] ** 2;
  const z = e[8] ** 2 + e[9] ** 2 + e[10] ** 2;
  const dot = (a: number, b: number) => e[a] * e[b] + e[a + 1] * e[b + 1] + e[a + 2] * e[b + 2];
  return Math.min(x, y, z) > 1e-8 && Math.abs(dot(0, 4)) < 1e-5 * Math.sqrt(x * y) &&
    Math.abs(dot(0, 8)) < 1e-5 * Math.sqrt(x * z) && Math.abs(dot(4, 8)) < 1e-5 * Math.sqrt(y * z);
}

/** Geometry, materials and pickable source objects stay owned by the original drawables. */
export class ColorBatches {
  private batches = new Map<string, THREE.InstancedMesh>();
  private matrices = new WeakMap<THREE.Mesh, THREE.Matrix4>();
  private hidden: THREE.Mesh[] = [];
  private inverse = new THREE.Matrix4();
  private instanceCount = 0;
  constructor(private parent: THREE.Group) {}

  disable() {
    for (const mesh of this.hidden) mesh.visible = true;
    this.hidden = [];
    for (const batch of this.batches.values()) batch.visible = false;
    this.instanceCount = 0;
  }

  sync(sources: THREE.Mesh[]) {
    this.disable();
    this.inverse.copy(this.parent.matrixWorld).invert();
    const groups = new Map<string, THREE.Mesh[]>();
    for (const mesh of sources) {
      const material = mesh.material;
      if (!(material instanceof THREE.MeshStandardMaterial) || material.opacity < 1 || !material.depthWrite) continue;
      let matrix = this.matrices.get(mesh);
      if (!matrix) { matrix = new THREE.Matrix4(); this.matrices.set(mesh, matrix); }
      matrix.multiplyMatrices(this.inverse, mesh.matrixWorld);
      if (!supportsInstances(matrix)) continue;
      const c = material.color;
      const key = [mesh.geometry.uuid, c.r, c.g, c.b, material.map?.uuid ?? "", material.side,
        material.roughness, material.metalness, mesh.castShadow, mesh.receiveShadow, mesh.renderOrder].join(":");
      const group = groups.get(key);
      if (group) group.push(mesh); else groups.set(key, [mesh]);
    }
    const used = new Set<string>();
    for (const [key, group] of groups) {
      if (group.length < 3) continue;
      used.add(key);
      const first = group[0];
      let batch = this.batches.get(key);
      if (batch && batch.instanceMatrix.count < group.length) {
        batch.removeFromParent(); batch.dispose(); this.batches.delete(key); batch = undefined;
      }
      if (!batch) {
        batch = new THREE.InstancedMesh(first.geometry, first.material, 2 ** Math.ceil(Math.log2(group.length)));
        batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        batch.matrixAutoUpdate = false;
        // Keep exact instance matrices without rebuilding aggregate bounds on every animation frame.
        batch.frustumCulled = false;
        this.batches.set(key, batch); this.parent.add(batch);
      }
      batch.material = first.material;
      batch.count = group.length;
      batch.castShadow = first.castShadow;
      batch.receiveShadow = first.receiveShadow;
      batch.renderOrder = first.renderOrder;
      batch.visible = true;
      group.forEach((mesh, index) => {
        batch!.setMatrixAt(index, this.matrices.get(mesh)!);
        mesh.visible = false; this.hidden.push(mesh);
      });
      batch.instanceMatrix.needsUpdate = true;
      this.instanceCount += group.length;
    }
    for (const [key, batch] of this.batches) {
      if (used.has(key)) continue;
      batch.removeFromParent(); batch.dispose(); this.batches.delete(key);
    }
  }

  stats() { return { batches: [...this.batches.values()].filter(b => b.visible).length, instances: this.instanceCount }; }

  dispose() {
    this.disable();
    for (const batch of this.batches.values()) { batch.removeFromParent(); batch.dispose(); }
    this.batches.clear(); this.matrices = new WeakMap();
  }
}
