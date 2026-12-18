import { Color } from "three";
import { faceMaterial, lineMaterial } from "./materials";

export const DRAWING_INK = new Color("#424c56");
export const DRAWING_OLD = new Color("#adb7c0");

/** Source hard edges only. Do not expose the triangulated surface as wireframe. */
export function uniqueEdges(positions: number[], precision = 10000) {
  const seen = new Set<string>(), result: number[] = [];
  const key = (offset: number) => positions.slice(offset, offset + 3).map(n => Math.round(n * precision)).join(",");
  for (let i = 0; i + 5 < positions.length; i += 6) {
    const a = key(i), b = key(i + 3);
    if (a === b) continue;
    const id = a < b ? a + "/" + b : b + "/" + a;
    if (!seen.has(id)) { seen.add(id); result.push(...positions.slice(i, i + 6)); }
  }
  return result;
}

export function drawingFace(color: Color) {
  const material = faceMaterial(color);
  material.fragmentShader = material.fragmentShader.replace(
    "float shade = d > 0.72 ? 1.0 : (d > 0.18 ? 0.968 : (d > -0.2 ? 0.938 : 0.915));",
    "float shade = 0.978 + 0.022 * smoothstep(-0.8, 0.9, d);",
  );
  return material;
}

export function drawingLine() {
  const material = lineMaterial(0.7);
  material.alphaToCoverage = true;
  return material;
}
