import type { PartItem, PartPiece, PartType, Plan, Vec3 } from "./types";
import { COLORS, PARTS, STEPS, groupedParts, partLabel } from "@/data/cabin-data";

const STUD = 8;
const groups = groupedParts(PARTS);
const typeKey = (p: typeof PARTS[number]) => [p.color, Math.min(p.w,p.d), Math.max(p.w,p.d), p.h, p.kind === "window" ? "window" : ""].join(":");
const ids = new Map(groups.map((p,i) => [typeKey(p), `brick-${i}`]));

/** Adapt the original cabin directly to Bygga's native Plan/PartType/PartItem model. */
export function createBrickPlan(): Plan {
  const parts: PartType[] = groups.map((p,i) => {
    const pieces: PartPiece[] = [{ shape: "box", size: [p.w*STUD-.3,p.h*STUD-.18,p.d*STUD-.3], pos: [0,-.72,0] }];
    for(let x=0;x<p.w;x++) for(let z=0;z<p.d;z++) pieces.push({ shape:"cyl", size:[4.8,1.44,4.8], pos:[(x-(p.w-1)/2)*STUD,p.h*STUD/2-.12,(z-(p.d-1)/2)*STUD] });
    return { id:`brick-${i}`, label:String.fromCharCode(65+i), name:`${COLORS[p.color as keyof typeof COLORS].name} · ${partLabel(p)}`, size:[p.w*STUD,p.h*STUD+1.44,p.d*STUD], shape:"box", material:"board", qty:p.count, pieces, color:COLORS[p.color as keyof typeof COLORS].hex, sizeCaption:`${Math.min(p.w,p.d)} × ${Math.max(p.w,p.d)} 凸点` };
  });
  const ordinal = new Map<number,number>();
  const items: PartItem[] = PARTS.map(p=>{
    const n=ordinal.get(p.step)??0; ordinal.set(p.step,n+1);
    const pos:Vec3=[(p.x+p.w/2)*STUD,(p.y+p.h/2)*STUD+.72,(p.z+p.d/2)*STUD];
    return { key:`cabin-${p.id}`, kind:"part", ref:ids.get(typeKey(p))!, final:{pos,rot:[0,0,0]}, states:[{step:p.step,scene:"main",pos,rot:[0,0,0],from:[0,32,0],delay:n*.13}], holes:[], ...(p.kind === "door-top" ? {decoration:"door-knob" as const} : {}) };
  });
  return {
    spec:{name:"林间小屋",variant:"原创积木模型 · 47 块 · 12 步",category:"积木拼装指导",archetype:"custom",size:{w:8,h:7.62,d:8},minutes:10,people:1,difficulty:1,brand:"Brickly",modelKind:"brick",source:"catalog",slug:"little-cabin",tips:{general:"这是原创演示模型。先看清方向，再把积木轻轻按平。"},watchOut:["采用演示底板与规则化砖块，尚未进行实体试拼。"]},
    parts,items,hardware:[],tools:[],
    steps:STEPS.map((s,i)=>({n:i,title:s.title,detail:s.text,tools:[],people:1,scene:"main",pose:"+y",warnings:[],kind:"general",minutes:i<10?1:0})),
  };
}
export const CABIN_TIPS = STEPS.map(s=>s.tip);
export const CABIN_PLAN = createBrickPlan();
