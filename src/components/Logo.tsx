import Link from "next/link";
import { BRAND } from "@/lib/brand";

export function Wordmark({ className }: { className?: string }) {
  return <span className={"wordmark brand-wordmark " + (className ?? "")}><span className="brand-name">{BRAND.name}</span><span className="brand-roman" aria-hidden="true">{BRAND.tagline}</span></span>;
}

export default function Logo({ href = "/" }: { href?: string }) {
  return <Link href={href} className="logo" aria-label={BRAND.homeLabel}><Wordmark/></Link>;
}
