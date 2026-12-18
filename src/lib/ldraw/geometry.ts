import { Matrix4, Vector3 } from 'three';
import { normalizeName, referenceName } from './document';
/** Resolve a bounded DAT graph into actual faces, retaining BFC winding and all edge records. */
export function flattenDat(file:string,color:string,files:Map<string,string>) {
 const lines=['0 Flattened licensed LDraw part','0 !LDRAW_ORG Part','0 BFC CERTIFY CCW'];
 function visit(name:string,m:Matrix4,inherit:string,inverted:boolean,chain:string[]){
  if(chain.includes(name)||chain.length>32)throw Error('Cyclic DAT dependency: '+name);
  const text=files.get(name);if(!text)throw Error('Missing DAT dependency: '+name);
  let ccw=true,certified=false,cull=true,invertNext=false;
  for(const line of text.split(/\r?\n/)){
   const t=line.trim().split(/\s+/),type=Number(t[0]);
   if(type===0&&t[1]==='BFC'){
    if(t.includes('CERTIFY'))certified=true;if(t.includes('NOCERTIFY'))certified=false;
    if(t.includes('CCW'))ccw=true;if(t.includes('CW'))ccw=false;
    if(t.includes('NOCLIP'))cull=false;if(t.includes('CLIP'))cull=true;
    if(t.includes('INVERTNEXT'))invertNext=true;continue;
   }
   if(type===1){const v=t.slice(2,14).map(Number),[x,y,z,a,b,c,d,e,f,g,h,i]=v;const child=new Matrix4().set(a,b,c,x,d,e,f,y,g,h,i,z,0,0,0,1);visit(referenceName(line),m.clone().multiply(child),t[1]==='16'?inherit:t[1],inverted!==invertNext,[...chain,name]);invertNext=false;}
   if([2,3,4,5].includes(type)){
    const coordinates=t.slice(2).map(Number);const pts=[];
    for(let i=0;i<coordinates.length;i+=3)pts.push(new Vector3(...coordinates.slice(i,i+3) as [number,number,number]).applyMatrix4(m).toArray());
    const col=t[1]==='16'?inherit:t[1];
    if(type===3||type===4){const reverse=(!ccw)!==inverted!==(m.determinant()<0);if(reverse)pts.reverse();lines.push(`${type} ${col} ${pts.flat().join(' ')}`);if(!certified||!cull)lines.push(`${type} ${col} ${pts.toReversed().flat().join(' ')}`);}
    else lines.push(`${type} ${col} ${pts.flat().join(' ')}`);
   }
  }
 }
 visit(normalizeName(file),new Matrix4(),color,false,[]);return lines.join('\n');
}
