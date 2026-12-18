export type QuickGeometry = {xyz: Float32Array; rgb: Uint8Array};
type QuickView = {
  dragging():boolean;
  open(id:string|null):void;
  close(id?:string):void;
  geometry(id:string):QuickGeometry|undefined;
  take(id:string,signal?:AbortSignal):Promise<Response|undefined>;
  release(id:string):Promise<{az:number;el:number;zoom:number}|undefined>;
};
declare global { interface Window { brickQuick?: QuickView } }

export function quickView(){
  return typeof window==='undefined' ? undefined : window.brickQuick;
}
