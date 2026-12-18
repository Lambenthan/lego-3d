'use client';

// A local QA route, deliberately absent from product navigation.
import {useEffect,useRef,useState} from 'react';
import {Stage} from '@/engine/stage';
import {loadLDrawPlan,geometryCacheStats} from '@/lib/ldraw/load-plan';
import {geometryResourceStats} from '@/engine/drawable';

async function pixels(url:string) {
  const image=new Image();image.src=url;await image.decode();
  const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
  const ctx=canvas.getContext('2d')!;ctx.drawImage(image,0,0);
  const {data}=ctx.getImageData(0,0,canvas.width,canvas.height);
  let foreground=0;
  for(let i=0;i<data.length;i+=4)if(data[i+3]>0&&Math.min(data[i],data[i+1],data[i+2])<220)foreground++;
  if(foreground<16)throw Error('Empty rendered image');
  return {width:image.width,height:image.height,foreground};
}
export default function ModelAudit() {
  const host=useRef<HTMLDivElement>(null);
  const [status,setStatus]=useState('Preparing local model QA');
  useEffect(()=>{
    const stage=new Stage(host.current!,{labels:false,interactive:false,loop:false,offscreen:true,callout:false});
    const run=async(id:string)=>{
      setStatus(id);
      const started=performance.now();
      const plan=await loadLDrawPlan(id);
      for(const part of plan.parts){if(!part.meshes?.length)throw Error('Runtime loader did not hydrate real geometry: '+part.id);}
      for(const part of plan.parts)for(const mesh of part.meshes??[]){
        if(!mesh.positions.length||mesh.positions.length%9||!mesh.positions.every(Number.isFinite)||!mesh.normals.every(Number.isFinite))throw Error('Invalid runtime mesh '+part.id);
      }
      stage.setPlan(plan);stage.renderer.setClearColor(0xffffff,1);stage.renderer.setPixelRatio(1.5);
      const images:Record<string,string>={};
      const stats:Record<string,Awaited<ReturnType<typeof pixels>>>={};
      for(const colored of [true,false]){
        stage.setColored(colored);
        stage.setMode({kind:'assembled',turntable:false,dims:false,view:{az:.7,el:.45}},{instant:true});
        const key=colored?'color':'line';
        images[key]=stage.snapshot(720,520);stats[key]=await pixels(images[key]);
      }
      stage.setColored(true);stage.renderer.setPixelRatio(1);
      const samples=new Set([0,Math.floor((plan.steps.length-1)/2),plan.steps.length-1]);
      const sourceCounts=new Array(plan.steps.length).fill(0);
      for(const item of plan.items){
        if(item.kind!=='part')continue;
        for(const state of item.states){
          if(!Number.isInteger(state.step)||state.step<0||state.step>=plan.steps.length||![...state.pos,...state.rot,...(state.from??[0,0,0])].every(Number.isFinite))throw Error('Invalid state at '+id);
          sourceCounts[state.step]++;
        }
      }
      const steps=[];
      for(let index=0;index<plan.steps.length;index++){
        if(!sourceCounts[index])throw Error('Unreachable empty source step '+index);
        const detail:{index:number;source:typeof plan.steps[number]['sourceStep'];visible?:number}={index,source:plan.steps[index].sourceStep};
        steps.push(detail);
        if(samples.has(index)){
          stage.setMode({kind:'step',index},{instant:true});stage.tick(0);
          const visible=stage.parts.filter(p=>p.node.visible);detail.visible=visible.length;
          if(!visible.length)throw Error('No visible parts at '+id+' step '+index);
          if(visible.some(p=>!p.node.position.toArray().every(Number.isFinite)||!p.node.quaternion.toArray().every(Number.isFinite)))throw Error('Nonfinite node transform');
          const key='step-'+String(index+1).padStart(3,'0');
          images[key]=stage.snapshot(540,390);stats[key]=await pixels(images[key]);
        }
      }
      if(stage.renderer.getContext().isContextLost())throw Error('WebGL context lost');
      const triangles=plan.parts.reduce((n,p)=>n+p.meshes!.reduce((a,m)=>a+m.positions.length/9,0)*p.qty,0);
      const result={id,parts:plan.items.length,types:plan.parts.length,steps,stats,geometryHydrated:true,allStepStatesValidated:true,renderedStepIndices:[...samples],triangles,geometryAssets:new Set(plan.parts.map(p=>p.meshAsset).filter(Boolean)).size,previewOnly:plan.spec.provenance?.guideMode==='preview-only',cache:geometryCacheStats(),rendererCache:geometryResourceStats(),elapsedMs:Math.round(performance.now()-started),images};
      setStatus(id+' passed');return result;
    };
    Object.assign(window,{bricklyAudit:run});
    return()=>{Object.assign(window,{bricklyAudit:undefined});stage.dispose();};
  },[]);
  return <main style={{padding:20}}><p role="status">{status}</p><div ref={host} style={{width:720,height:520}}/></main>;
}
