import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import type { Vec3 } from "../types";
import type { ModelFile } from "./importer";
import type { AssemblyFlow, AssemblyFlowRow } from "./assembly-flow";

/** Match the importer's traversal, giving every reference instance its own work scene. */
export function buildAssemblyFlow(files: ReadonlyMap<string, ModelFile>, sourceSha256?: string): AssemblyFlow {
  const steps: AssemblyFlowRow[] = [];
  let instance = 0;
  const conversion = new Matrix4().makeRotationX(Math.PI);
  function visit(name: string, scene: string, depth: number, chain: string[], parent: Matrix4) {
    if (chain.includes(name) || chain.length > 24) throw Error(`循环或过深子模型：${name}`);
    const file = files.get(name);
    if (!file) throw Error(`缺少子模型：${name}`);
    if (file.groups.length === 1 && file.groups[0].length === 1 && files.has(file.groups[0][0].file)) {
      visit(file.groups[0][0].file, scene, depth, [...chain, name], parent.clone().multiply(new Matrix4().fromArray(file.groups[0][0].matrix)));
      return;
    }
    const orientation = new Quaternion();
    conversion.clone().multiply(parent).multiply(conversion).decompose(new Vector3(), orientation, new Vector3());
    const angles = new Euler().setFromQuaternion(orientation.normalize().invert());
    const rotation: Vec3 = [angles.x, angles.y, angles.z];
    file.groups.forEach((group, index) => {
      const joins: string[] = [];
      for (const ref of group) if (files.has(ref.file)) {
        const child = `assembly-${++instance}`;
        visit(ref.file, child, depth + 1, [...chain, name], parent.clone().multiply(new Matrix4().fromArray(ref.matrix)));
        joins.push(child);
      }
      steps.push({ scene, file: file.name, index: index + 1, total: file.groups.length, depth, joins, rotation: depth ? rotation : undefined });
    });
  }
  visit(files.keys().next().value!, "main", 0, [], new Matrix4());
  return { version: 1, sourceSha256, steps };
}

