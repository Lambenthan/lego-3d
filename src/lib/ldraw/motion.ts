import { Box3, Euler, Matrix4, Vector3 } from "three";
import type { PartItem, PartState, PartType, Plan } from "../types";

export function motionBounds(item: PartItem, type: PartType, state: PartState) {
  const matrix = new Matrix4().makeRotationFromEuler(new Euler(...state.rot));
  matrix.multiply(item.affine ? new Matrix4().fromArray(item.affine) : new Matrix4().makeScale(...(item.scale ?? [1,1,1])));
  matrix.setPosition(...state.pos);
  const box = new Box3();
  for (const x of [-1,1]) for (const y of [-1,1]) for (const z of [-1,1]) box.expandByPoint(new Vector3(x*type.size[0]/2,y*type.size[1]/2,z*type.size[2]/2).applyMatrix4(matrix));
  return box;
}


/** New imports start with positioning cues. Only the offline connector/sweep planner grants translation. */
export function planBrickMotion(plan: Plan) {
  if (!plan.spec.provenance) return plan;
  for (const item of plan.items) if (item.kind === "part") for (const state of item.states) {
    if (state.motion === "linear" && ["cyl-sweep-v1","connection-sweep-v2"].includes(state.motionProof?.policy??"") && !state.spin) continue;
    state.from = [0,0,0]; state.motion = "reveal"; state.motionProof = undefined;
    state.motionReason = "对齐连接位置"; state.delay = 0; state.spin = 0;
  }
  return plan;
}
