import { asset } from '@/lib/asset';
import {Texture,SRGBColorSpace} from 'three';
const MAX_BYTES=64*1024*1024,MAX_ENTRIES=128;
const images=new Map<string,{image:HTMLImageElement;bytes:number}>();
const textures=new Map<string,{texture:Texture;users:number;bytes:number}>();
let imageBytes=0;
function trim(){let bytes=0;for(const row of textures.values())if(!row.users)bytes+=row.bytes;for(const [key,row] of textures){if(bytes<=MAX_BYTES&&textures.size<=MAX_ENTRIES)break;if(row.users)continue;row.texture.dispose();textures.delete(key);bytes-=row.bytes;}}
async function decodeTexture(url:string){
 if(!/^\/ldraw\/textures\/[a-f0-9]{64}\.png$/.test(url))throw Error('Invalid texture asset');
 if(images.has(url)){const hit=images.get(url)!;images.delete(url);images.set(url,hit);return;}
 const image=new Image();image.src=asset(url);await image.decode();const bytes=image.width*image.height*4;
 if(!image.width||!image.height||bytes>MAX_BYTES)throw Error('Texture exceeds image budget');
 images.set(url,{image,bytes});imageBytes+=bytes;
 while(imageBytes>MAX_BYTES||images.size>MAX_ENTRIES){const first=images.keys().next().value!;imageBytes-=images.get(first)!.bytes;images.delete(first);}
}
const inflight=new Map<string,Promise<void>>();
export function preloadTexture(url:string){const pending=inflight.get(url);if(pending)return pending;const request=decodeTexture(url).finally(()=>inflight.delete(url));inflight.set(url,request);return request;}
export function acquireTexture(url:string){
 let row=textures.get(url);
 if(!row){const image=images.get(url);if(!image)throw Error('Texture was not decoded before Stage');const texture=new Texture(image.image);texture.colorSpace=SRGBColorSpace;texture.needsUpdate=true;row={texture,users:0,bytes:image.bytes};textures.set(url,row);}
 row.users++;textures.delete(url);textures.set(url,row);return row.texture;
}
export function releaseTexture(url:string){const row=textures.get(url);if(row)row.users=Math.max(0,row.users-1);trim();}
export function textureResourceStats(){return {decodedEntries:images.size,decodedBytes:imageBytes,maxBytes:MAX_BYTES,activeTextures:[...textures.values()].filter(row=>row.users>0).length};}
