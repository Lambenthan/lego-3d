export function unpack(bytes) {
  const v=new DataView(bytes),raw=new Uint8Array(bytes);
  if(v.getUint32(0)!==0x51334431) throw Error('Invalid quick view');
  const batches=[];
  let i=4,count=0;
  function short(){i+=2;return v.getUint16(i-2,true);}
  while(i<bytes.byteLength){
    const n=short(),length=short();
    const color=raw.subarray(i,i+3);
    i+=3;
    const start=i; i+=3*n;
    const faces=i; i+=length*(n>255?2:1);
    const copies=short(),matrices=i;
    i+=48*copies;
    count+=length*copies;
    if(!n||length%3||count>3000000||i>bytes.byteLength) throw Error('Invalid quick mesh');
    batches.push({n,length,color,start,faces,copies,matrices});
  }
  const xyz=new Float32Array(count*3),rgb=new Uint8Array(count*3);
  let offset=0;
  const m=new Float32Array(12);
  for(const {n,length,color,start,faces,copies,matrices} of batches){
    const indices=new Uint32Array(length);
    for(let j=0;j<length;j++){
      const k=n>255?v.getUint16(faces+j*2,true):raw[faces+j];
      if(k>=n) throw Error('Invalid face');
      indices[j]=start+3*k;
    }
    const [r,g,b]=color;
    for(let c=0;c<copies;c++){
      for(let k=0;k<12;k++) m[k]=v.getFloat32(matrices+48*c+4*k,true);
      for(let j=0;j<length;j++){
        const p=indices[j],x=raw[p],y=raw[p+1],z=raw[p+2];
        rgb[offset]=r;xyz[offset++]=m[0]*x+m[3]*y+m[6]*z+m[9];
        rgb[offset]=g;xyz[offset++]=m[1]*x+m[4]*y+m[7]*z+m[10];
        rgb[offset]=b;xyz[offset++]=m[2]*x+m[5]*y+m[8]*z+m[11];
      }
    }
  }
  return {xyz,rgb};
}

