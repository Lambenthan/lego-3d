import legacyIdentities from '../../data/assembly-legacy-identities';
import type { Plan, Vec3 } from "../types";

export interface AssemblyFlowRow {
  scene: string;
  file: string;
  index: number;
  total: number;
  depth: number;
  joins: string[];
  rotation?: Vec3;
  installFrom?: Vec3;
  audit?: Plan["steps"][number]["assemblyAudit"];
}
export interface AssemblyFlow {
  version: 1;
  sourceSha256?: string;
  steps: AssemblyFlowRow[];
  motion?: {
    policy?: "cyl-sweep-v1"|"connection-sweep-v2";
    states: {motionProof?:import("../types").PartState["motionProof"];spin?:number;item:string;step:number;from:[number,number,number];motion:"linear"|"reveal";motionReason?:string;delay:number}[];
    notes: {step:number;note?:string}[];
  };
}

/** Frozen legacy source identity, independently checked against original compressed binaries. */
export function assemblySourceHash(plan:Plan){return plan.spec.provenance?.sourceSha256??(legacyIdentities as Record<string,{sourceSha256:string}>)[plan.spec.slug??'']?.sourceSha256;}

/** Validate the exact source-step sequence before changing display membership. Never change poses or inventory. */
export function applyAssemblyFlow(plan: Plan, flow: AssemblyFlow) {
  if (flow.version !== 1 || flow.steps.length !== plan.steps.length) throw Error("子组件步骤数据不匹配。");
  const hash = assemblySourceHash(plan);
  if (hash && flow.sourceSha256 && hash !== flow.sourceSha256) throw Error("子组件源版本不匹配。");
  plan.steps.forEach((step, i) => {
    const row = flow.steps[i];
    if (row.installFrom && (row.installFrom.length !== 3 || !row.installFrom.every(Number.isFinite) || Math.abs(Math.hypot(...row.installFrom)-1) > .001)) throw Error("装配视角数据不匹配。");
    if (row.rotation && (row.rotation.length !== 3 || !row.rotation.every(Number.isFinite))) throw Error("子组件朝向数据不匹配。");
    if (step.n !== i || step.sourceStep?.file !== row.file || step.sourceStep.index !== row.index) throw Error(`子组件源步骤不匹配：${i + 1}`);
  });
  for (const item of plan.items) if (item.kind === "part") for (const state of item.states) {
    if (!flow.steps[state.step]) throw Error("子组件零件步骤不存在。");
  }
  const targets = new Map(plan.items.flatMap(item => item.kind === "part" ? item.states.map(state => [`${item.key}/${state.step}`, state] as const) : []));
  for (const hint of flow.motion?.states ?? []) {
    if (!targets.has(`${hint.item}/${hint.step}`) || hint.from.length !== 3 || !hint.from.every(Number.isFinite) ||
      !["linear", "reveal"].includes(hint.motion) || !Number.isFinite(hint.delay) || hint.delay < 0 ||
      (hint.motion === "linear" && (!hint.motionProof || hint.motionProof.policy !== flow.motion?.policy || !hint.motionProof.mates.length || !Number.isInteger(hint.motionProof.checks) || hint.motionProof.checks < 0))) throw Error("子组件动画数据不匹配。");
  }
  const validDeclarations=(ids:string[]|undefined)=>ids===undefined||Array.isArray(ids)&&ids.length>0&&ids.every(id=>typeof id==='string'&&/^[a-f0-9]{64}:[a-f0-9]{64}$/.test(id)&&!!hash&&id.startsWith(hash+':')&&id.startsWith(flow.sourceSha256+':'))&&new Set(ids).size===ids.length;
  for(const hint of flow.motion?.states??[])if(!validDeclarations(hint.motionProof?.declarations))throw Error("本地连接源证明不匹配。");
  const hints=new Map(flow.motion?.states.map(h=>[`${h.item}/${h.step}`,h])??[]);
  const keys=new Set(plan.items.map(item=>item.key)),counts=new Map<number,number>();
  for(const item of plan.items)if(item.kind==='part')for(const state of item.states)counts.set(state.step,(counts.get(state.step)??0)+1);
  for(const [index,row] of flow.steps.entries())if(row.audit){
    if(row.audit.version!==1||!Array.isArray(row.audit.actions))throw Error("装配检查版本不匹配。");
    const accounted=new Set<string>();
    for(const action of row.audit.actions){
      if(!["setup","verified","review"].includes(action.status)||!action.items.length||!Number.isFinite(action.delay)||action.delay<0||!Number.isInteger(action.checks)||action.checks<0)throw Error("装配检查记录不匹配。");
      for(const key of action.items){if(accounted.has(key)||!targets.has(`${key}/${index}`))throw Error("装配检查零件不匹配。");accounted.add(key);}
      if(!validDeclarations(action.declarations)||action.declarations&&action.status!=='verified')throw Error("本地连接动作证明不匹配。");
      if(action.receivers.some(key=>!keys.has(key)))throw Error("装配连接对象不存在。");
      if(action.status==='verified'&&(!action.receivers.length||!action.from||action.from.length!==3||!action.from.every(Number.isFinite)))throw Error("装配路径记录不完整。");
      if(action.status==='review'&&!action.reason)throw Error("装配待校正原因缺失。");
      for(const key of action.items){
        const state=hints.get(`${key}/${index}`)??targets.get(`${key}/${index}`)!;
        if(Math.abs(state.delay-action.delay)>.00001)throw Error("装配时序记录不一致。");
        if(action.status==='verified'){
          if(JSON.stringify(state.motionProof?.declarations??[])!==JSON.stringify(action.declarations??[]))throw Error("本地连接动作与动画证明不一致。");
          if(state.motion!=='linear'||state.motionProof?.policy!=='connection-sweep-v2'||state.from?.some((n,i)=>Math.abs(n-action.from![i])>.00001)||action.kind==='group'&&state.motionProof.group!==action.id)throw Error("装配路径证明不一致。");
        }else if(state.motion!=='reveal'||state.motionProof||state.from?.some(n=>n!==0))throw Error("待校正路径不能播放装入动画。");
      }
    }
    // A proof cannot use a not-yet-seated or unresolved action as a same-STEP receiver.
    const owners=new Map(row.audit.actions.flatMap(action=>action.items.map(key=>[key,action] as const)));
    for(const action of row.audit.actions)if(action.status==='verified')for(const key of action.receivers){
      if(!targets.has(`${key}/${index}`))continue;
      const anchor=owners.get(key);
      if(!anchor||anchor===action||anchor.status==='review'||action.delay<anchor.delay+.95+.0799)throw Error("装配接收对象尚未就位。");
    }
    const count=counts.get(index)??0;
    if(accounted.size!==count)throw Error("装配检查记录缺少零件。");
  }
  for (const hint of flow.motion?.notes ?? []) if (!Number.isInteger(hint.step) || !plan.steps[hint.step]) throw Error("子组件动画步骤不匹配。");
  plan.steps.forEach((step, i) => {
    const row = flow.steps[i];
    step.scene = row.scene;
    step.assemblyAudit = row.audit;
    step.assembly = { depth: row.depth, index: row.index, total: row.total, joins: row.joins.length, rotation: row.rotation, installFrom: row.installFrom };
  });
  for (const item of plan.items) if (item.kind === "part") for (const state of item.states) state.scene = flow.steps[state.step].scene;
  for (const hint of flow.motion?.states ?? []) {
    const state = targets.get(`${hint.item}/${hint.step}`)!;
    state.from = hint.from; state.motion = hint.motion; state.motionReason = hint.motionReason; state.delay = hint.delay; state.motionProof = hint.motionProof; state.spin = hint.spin;
  }
  for (const hint of flow.motion?.notes ?? []) plan.steps[hint.step].assemblyNote = hint.note;
  return plan;
}
