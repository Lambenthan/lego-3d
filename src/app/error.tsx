"use client";
import Link from "next/link";
import { Figure } from "@/components/art/Figure";
export default function Error({reset}:{error:Error;reset:()=>void}){return <main className="brick-error"><Figure pose="think" bubble="!" size={120}/><h1>有一块积木没放好</h1><p>画面暂时出错了，请重试。</p><button className="btn primary" onClick={reset}>重新载入</button><Link href="/" className="btn ghost">返回小屋</Link></main>;}
