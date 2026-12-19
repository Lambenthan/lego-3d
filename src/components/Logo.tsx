'use client';

import { localizedHref, useLanguage } from '@/lib/i18n';
import Link from "next/link";
import { BRAND } from "@/lib/brand";

export function Wordmark({ className }: { className?: string }) {
  const { t } = useLanguage();
  return <span className={"wordmark brand-wordmark " + (className ?? "")}><span className="brand-name">{t(BRAND.name)}</span><span className="brand-roman" aria-hidden="true">{t(BRAND.tagline)}</span></span>;
}

export default function Logo({ href = "/" }: { href?: string }) {
  const { locale, t } = useLanguage();
  return <Link href={localizedHref(href, locale)} className="logo" aria-label={t(BRAND.homeLabel)}><Wordmark/></Link>;
}
