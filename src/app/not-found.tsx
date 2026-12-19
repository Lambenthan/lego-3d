'use client';

import { useLanguage, localizedHref } from '@/lib/i18n';
import Link from "next/link";
import { Figure } from "@/components/art/Figure";
export default function NotFound(){
  const { t, locale } = useLanguage();
  return <main className="brick-error"><Figure pose="think" bubble="?" size={120}/><h1>{t("这一页还没有拼好")}</h1><p>{t("回到林间小屋，继续拼搭。")}</p><Link className="btn primary" href={localizedHref("/", locale)}>{t("返回小屋")}</Link></main>;}
