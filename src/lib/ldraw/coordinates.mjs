// Shared by the browser and the pack verifier. The verifier reconstructs
// JS numbers exactly. The renderer can use its native Float32 GPU buffers.
export function decodeCoordinates(bytes,gpu=false){
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const size=view.getUint32(4,true),count=view.getUint32(8,true);
  let offset=12+size;
  if(view.getUint32(0)!==0x42334431 || offset>bytes.length || count>4000000 || count*3>bytes.length-offset)throw Error('Invalid coordinate header');
  function next(){
    let value=0;
    for(let shift=0;shift<=28 && offset<bytes.length;shift+=7){
      const byte=bytes[offset++];
      value|=(byte&127)<<shift;
      if(byte<128)return (value>>>1)^-(value&1);
    }
    throw Error('Invalid coordinate delta');
  }
  const coords=new Int32Array(count*3);
  for(let i=0;i<coords.length;i++)coords[i]=(i>=3?coords[i-3]:0)+next();
  let remaining=24000000;
  const data=JSON.parse(new TextDecoder().decode(bytes.subarray(12,12+size)),(key,obj)=>{
    if(!obj || typeof obj!=='object' || !Object.hasOwn(obj,'triples'))return obj;
    const n=obj.triples;
    if(!Number.isSafeInteger(n)||n<0||n>bytes.length-offset||(remaining-=n*3)<0)throw Error('Invalid coordinate count');
    const out=gpu && key!=='edges'?new Float32Array(n*3):new Array(n*3);
    let index=0;
    for(let i=0;i<n;i++){
      index+=next();
      if(index<0||index>=count)throw Error('Invalid coordinate index');
      out[3*i]=coords[3*index]/10000;
      out[3*i+1]=coords[3*index+1]/10000;
      out[3*i+2]=coords[3*index+2]/10000;
    }
    return out;
  });
  if(offset!==bytes.length)throw Error('Unexpected coordinate bytes');
  return data;
}
