"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Stage } from "@/engine/stage";
import type { Plan } from "@/lib/types";
import { loadLDrawPlan } from "@/lib/ldraw/load-plan";

/** Same source, camera, viewport and pixel ratio for the requested rendering comparison. */
export default function LineReview() {
  const [images, setImages] = useState<{before:string;after:string} | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    loadLDrawPlan("4838-1").then((plan: Plan) => {
      const render = (lineQuality: "legacy" | "refined") => {
        const host = document.createElement("div");
        Object.assign(host.style, {position:"fixed",left:"-12000px",width:"900px",height:"660px"});
        document.body.appendChild(host);
        const stage = new Stage(host, {lineQuality, labels:false, interactive:false, loop:false});
        try {
          stage.renderer.setPixelRatio(2);
          stage.renderer.setClearColor(0xffffff, 1);
          stage.setPlan(plan);
          stage.setColored(false);
          stage.setMode({kind:"assembled",turntable:false,dims:false,view:{az:.7,el:.45}}, {instant:true});
          return stage.snapshot(900,660);
        } finally { stage.dispose(); host.remove(); }
      };
      const before = render("legacy"), after = render("refined");
      if (active) setImages({before,after});
    }).catch(e => active && setError(String(e)));
    return () => { active = false; };
  }, []);
  return <main style={{maxWidth:1320,margin:"0 auto",padding:"36px 24px",fontFamily:"Arial, sans-serif",color:"#343b42"}}>
    <Link href="/?model=4838-1">← 返回拼装指导</Link>
    <h1 style={{fontSize:26,marginTop:30}}>线稿渲染对比</h1>
    <p>4838-1 运输车与小汽车。相同模型、相机与 1800 × 1320 像素，直接从交互舞台渲染。</p>
    {error && <p role="alert">{error}</p>}
    {!images && !error && <p>正在生成对比图…</p>}
    {images && <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(min(100%, 420px), 1fr))",gap:24}}>
      {(["before","after"] as const).map(key => <figure key={key} style={{margin:0}}>
        <h2 style={{fontSize:18}}>{key === "before" ? "修改前" : "修改后"}</h2>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img id={key} src={images[key]} alt={key === "before" ? "原线稿，重描边与灰影" : "精细线稿，克制的结构线与干净背景"} style={{width:"100%",background:"white",border:"1px solid #e7ebee"}} />
        <figcaption><a download={`lego-3d-line-${key}.png`} href={images[key]}>下载{key === "before" ? "修改前" : "修改后"} PNG</a></figcaption>
      </figure>)}
    </div>}
  </main>;
}
