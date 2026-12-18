'use client';
import {useRouter} from 'next/navigation';
import raw from '@/data/omr-model-options.json' with {type:'json'};
import {ALL_MODEL_VARIANTS,modelHref} from '@/lib/model-catalog';
interface Option {id:string;entryId:string;setNumber:string;label:string;state:string}
export default function ModelVariants({modelId,setNumber}:{modelId:string;setNumber:string}) {
  const router=useRouter();
  const options=(raw as Option[]).filter(m=>m.setNumber===setNumber);
  if(options.length<2)return null;
  return <div className="guide-context"><label className="catalog-sort" style={{maxWidth:"100%",display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}} htmlFor="set-model-variant"><span>套装变体 / 模型</span><select style={{maxWidth:"100%",minWidth:0,minHeight:40,padding:"8px 12px",border:"1px solid var(--line)",borderRadius:8,background:"var(--paper)",color:"var(--ink)",font:"inherit"}} id="set-model-variant" value={modelId} onChange={e=>router.push(modelHref(e.target.value))}>
    {options.map(option=>{const available=ALL_MODEL_VARIANTS.some(m=>m.id===option.id);return <option key={option.id} value={option.id} disabled={!available}>{option.entryId} · {option.label}{available?'':' (暂不可用)'}</option>;})}
  </select></label></div>;
}
