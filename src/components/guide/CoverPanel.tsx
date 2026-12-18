'use client';

import type { Plan } from '@/lib/types';
import { BRAND } from '@/lib/brand';
import type { Progress } from '@/lib/store';
import { totals } from '@/lib/plan/contents';
import { IArrowRight, IGrid } from '../art/Icons';

export default function CoverPanel({ plan, via, resume, onStart, onResume, onReview }: {
  plan: Plan;
  via: 'catalog' | 'ai' | 'guess' | 'scan';
  resume: Progress | null;
  onStart: () => void;
  onResume: () => void;
  onReview: () => void;
}) {
  const source = plan.spec.provenance;
  const count = totals(plan).panels;
  const previewOnly=source?.guideMode==='preview-only';
  const resumable = !previewOnly && resume && (resume.phase !== 'cover' || resume.step > 0) && resume.phase !== 'done';
  return <div className="pane cover" data-via={via}><div className="pane-scroll">
    <header className="pane-head"><p className="eyebrow">{source ? 'LEGO 套装 · 拼搭指南' : `${BRAND.name} 原创 · 拼搭指南`}</p><h1 className="product-name">{plan.spec.name}</h1><p className="product-variant">转动模型，看清零件，让每一步都有方向。</p></header>
    <dl className="stats product-guide-stats"><div><dt>套装编号</dt><dd>{source ? plan.spec.slug?.split('-')[0] : '原创设计'}</dd></div><div><dt>{source ? '发行年份' : '模型类型'}</dt><dd>{source?.year ?? '原创积木'}</dd></div><div><dt>{previewOnly?"模型零件数":"教程零件数"}</dt><dd>{count.toLocaleString('zh-CN')}<span> 块</span></dd></div><div><dt>{previewOnly?"查看方式":"拼搭步骤"}</dt><dd>{previewOnly?"成品预览":<>{plan.steps.length}<span> 步</span></>}</dd></div></dl>
    <section className="guide-preparation"><h2 className="section-title">开始之前</h2><p>准备一张平整的桌面，对照零件清单核对种类和数量。跟着步骤慢慢拼，随时可以旋转模型或重播。</p></section>
    {!previewOnly&&<button type="button" className="guide-review-button" onClick={onReview}><IGrid className="od-icon"/><span>先看看全部 {plan.steps.length} 个步骤</span><IArrowRight className="od-icon"/></button>}
  </div><div className="pane-foot"><button type="button" className="btn primary big" onClick={resumable ? onResume : onStart}><span>{resumable ? resume.phase === 'steps' ? `继续第 ${resume.step + 1} 步` : '继续拼搭' : previewOnly?'查看零件清单':'准备零件，开始拼搭'}</span><IArrowRight className="od-icon"/></button>{resumable && <div className="foot-row center"><button type="button" className="btn link" onClick={onStart}>从头开始</button></div>}</div></div>;
}

export function fmtMin(minutes: number) {
  if (minutes < 60) return `${minutes} 分钟`;
  const hours = Math.floor(minutes / 60), rest = minutes % 60;
  return rest ? `${hours} 小时 ${rest} 分钟` : `${hours} 小时`;
}
