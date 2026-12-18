import {Matrix4,Vector3} from 'three';
import {normalizeName,referenceName} from './document';
export interface PlanarMapping {image:string;inverse:Matrix4;origin:Vector3;u:Vector3;v:Vector3;color:string}
/** LDraw TEXMAP spec, PLANAR, inherited file scopes, NEXT, FALLBACK and BFC. */
export function flattenTexturedDat(file:string,color:string,files:Map<string,string>,material:(color:string)=>{hex:string;opacity:number}) {
 const lines=['0 Flattened licensed textured part','0 !LDRAW_ORG Part','0 BFC CERTIFY CCW'];
 const mappings=new Map<string,PlanarMapping>(),codes=new Map<string,string>();
 function mappedColor(mapping:PlanarMapping,col:string){
  const key=JSON.stringify([mapping.image,mapping.inverse.elements,mapping.origin.toArray(),mapping.u.toArray(),mapping.v.toArray(),col]);
  let code=codes.get(key);if(code)return code;code=String(1000000000+codes.size);codes.set(key,code);mappings.set(code,{...mapping,color:col});
  const mat=material(col);lines.push(`0 !COLOUR Texture_${code} CODE ${code} VALUE #${mat.hex} EDGE #333333${mat.opacity<1?' ALPHA '+Math.round(mat.opacity*255):''}`);return code;
 }
 function visit(name:string,m:Matrix4,inherit:string,inverted:boolean,chain:string[],inherited?:PlanarMapping){
  if(chain.includes(name)||chain.length>32)throw Error('Cyclic textured dependency: '+name);
  const text=files.get(name);if(!text)throw Error('Missing textured dependency: '+name);
  let ccw=true,certified=false,cull=true,invertNext=false;
  const scopes:{mapping:PlanarMapping;fallback:boolean;next:boolean}[]=[];
  for(const raw of text.split(/\r?\n/)){
   let line=raw.trim();const directive=line.match(/^0 !TEXMAP\s+(.*)/);
   if(directive){
    const t=directive[1].match(/"(?:\\.|[^"\\])*"|\S+/g)??[];
    if(t[0]==='START'||t[0]==='NEXT'){
     if(t[1]!=='PLANAR'||t.length!==12)throw Error('Unsupported TEXMAP method or gloss map: '+line);
     const values=t.slice(2,11).map(Number);if(!values.every(Number.isFinite))throw Error('Invalid PLANAR coordinates');
     const origin=new Vector3(...values.slice(0,3) as [number,number,number]);const u=new Vector3(...values.slice(3,6) as [number,number,number]).sub(origin),v=new Vector3(...values.slice(6,9) as [number,number,number]).sub(origin);
     if(u.lengthSq()<1e-10||v.lengthSq()<1e-10||Math.abs(u.clone().normalize().dot(v.clone().normalize()))>1e-4)throw Error('Degenerate or nonorthogonal PLANAR axes');
     scopes.push({mapping:{image:normalizeName(t[11].replace(/^"|"$/g,'')),inverse:m.clone().invert(),origin,u,v,color:inherit},fallback:false,next:t[0]==='NEXT'});
    }else if(t[0]==='FALLBACK'){if(!scopes.length)throw Error('TEXMAP FALLBACK without START');scopes.at(-1)!.fallback=true;}
    else if(t[0]==='END'){if(scopes.length)scopes.pop();}
    else throw Error('Unsupported TEXMAP directive: '+line);
    continue;
   }
   if(/^0 (?:STEP|ROTSTEP)(?:\s|$)/.test(line)){scopes.length=0;continue;}
   if(scopes.some(scope=>scope.fallback))continue;
   const commented=/^0 !:/.test(line);if(commented){if(!scopes.length&&!inherited)throw Error('Mapped geometry without texture');line=line.replace(/^0 !:\s*/,'');}
   const t=line.split(/\s+/),type=Number(t[0]);
   if(type===0&&t[1]==='BFC'){
    if(t.includes('CERTIFY'))certified=true;if(t.includes('NOCERTIFY'))certified=false;
    if(t.includes('CCW'))ccw=true;if(t.includes('CW'))ccw=false;
    if(t.includes('NOCLIP'))cull=false;if(t.includes('CLIP'))cull=true;
    if(t.includes('INVERTNEXT'))invertNext=true;continue;
   }
   const mapping=scopes.at(-1)?.mapping??inherited;
   if(type===1){const v=t.slice(2,14).map(Number),[x,y,z,a,b,c,d,e,f,g,h,i]=v;const child=new Matrix4().set(a,b,c,x,d,e,f,y,g,h,i,z,0,0,0,1);visit(referenceName(line),m.clone().multiply(child),t[1]==='16'?inherit:t[1],inverted!==invertNext,[...chain,name],mapping);invertNext=false;}
   if([2,3,4,5].includes(type)){
    const values=t.slice(2).map(Number);if(!values.every(Number.isFinite))throw Error('Nonfinite mapped face');const pts=[];
    for(let i=0;i<values.length;i+=3)pts.push(new Vector3(...values.slice(i,i+3) as [number,number,number]).applyMatrix4(m).toArray());
    let col=t[1]==='16'?inherit:t[1];
    if(type===3||type===4){if(mapping)col=mappedColor(mapping,col);const reverse=(!ccw)!==inverted!==(m.determinant()<0);if(reverse)pts.reverse();lines.push(`${type} ${col} ${pts.flat().join(' ')}`);if(!certified||!cull)lines.push(`${type} ${col} ${pts.toReversed().flat().join(' ')}`);}
    else lines.push(`${type} ${col} ${pts.flat().join(' ')}`);
   }
   if([1,2,3,4,5].includes(type)&&scopes.at(-1)?.next)scopes.pop();
  }
 }
 visit(normalizeName(file),new Matrix4(),color,false,[]);return {packed:lines.join('\n'),mappings};
}
export function planarUv(point:Vector3,mapping:PlanarMapping):[number,number]{const delta=point.clone().applyMatrix4(mapping.inverse).sub(mapping.origin);return [delta.dot(mapping.u)/mapping.u.lengthSq(),1-delta.dot(mapping.v)/mapping.v.lengthSq()];}
