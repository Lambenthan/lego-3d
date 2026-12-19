"use client";
import { useLanguage, localizedHref } from '@/lib/i18n';
import Link from "next/link";
import { Figure } from "@/components/art/Figure";
export default function Error({reset}:{error:Error;reset:()=>void}){
  const { t, locale } = useLanguage();
  return <main className="brick-error"><Figure pose="think" bubble="!" size={120}/><h1>{t("有一块积木没放好")}</h1><p>{t("画面暂时出错了，请重试。")}</p><button className="btn primary" onClick={reset}>{t("重新载入")}</button><Link href={localizedHref("/", locale)} className="btn ghost">{t("返回小屋")}</Link></main>;}
