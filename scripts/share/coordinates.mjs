// Encode only exact multiples of the importer's 0.0001 grid. Any other
// precision stays in the original JSON. No rounding of source coordinates.
import { gzipSync, gunzipSync } from 'node:zlib';
import { existsSync, readFileSync, writeFileSync, mkdirSync, renameSync } from 'node:fs';

export function compressGeometry(input) {
  const data=JSON.parse(gunzipSync(input));
  const dict=new Map(),vec=[],blocks=[];
  const info=JSON.stringify(data,(k,val)=>{
    if(!Array.isArray(val)||typeof val[0]!=='number'||val.length%3||val.length<=3)return val;
    const slice=new Uint32Array(val.length/3);
    for(let i=0;i<val.length;i+=3){
      const x=Math.round(val[i]*10000),y=Math.round(val[i+1]*10000),z=Math.round(val[i+2]*10000);
      if(x/10000!==val[i]||y/10000!==val[i+1]||z/10000!==val[i+2]||Math.max(Math.abs(x),Math.abs(y),Math.abs(z))>1e9)return val;
      // Numeric hash with exact collision checks, avoiding strings per vertex.
      let key=Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791);
      let code=dict.get(key);
      while(code!==undefined && (vec[3*code]!==x||vec[3*code+1]!==y||vec[3*code+2]!==z))code=dict.get(++key);
      if(code===undefined){code=dict.size;dict.set(key,code);vec.push(x,y,z);}
      slice[i/3]=code;
    }
    blocks.push(slice);
    return {triples:slice.length};
  });
  const header=Buffer.from(info);
  const bytes=Buffer.allocUnsafe(12+header.length+5*(vec.length+blocks.reduce((s,b)=>s+b.length,0)));
  bytes.write('B3D1');bytes.writeUInt32LE(header.length,4);bytes.writeUInt32LE(dict.size,8);
  header.copy(bytes,12);
  let pos=12+header.length;
  function delta(d){
    let x=((d<<1)^(d>>31))>>>0;
    while(x>=128){bytes[pos++]=(x&127)|128;x>>>=7;}
    bytes[pos++]=x;
  }
  for(let i=0;i<vec.length;i++)delta(vec[i]-(vec[i-3]??0));
  for(const b of blocks){let prev=0;for(const x of b){delta(x-prev);prev=x;}}
  const encoded=gzipSync(bytes.subarray(0,pos),{level:6});
  return encoded.length<input.length ? encoded : input;
}

const dir='release/coordinates-v1/';
export function packedGeometry(hash) {
  const path=dir+hash;
  if(existsSync(path))return readFileSync(path);
  mkdirSync(dir,{recursive:true});
  const input=readFileSync('public/ldraw/geometry/'+hash+'.json.gz');
  const data=compressGeometry(input);
  writeFileSync(path+'.tmp',data);
  renameSync(path+'.tmp',path);
  return data;
}
