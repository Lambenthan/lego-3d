'use client';

import { useLanguage, localizedHref } from '@/lib/i18n';
import Link from 'next/link';
import { installed } from '@/lib/ldraw/bundle';
import { BRAND } from '@/lib/brand';
import {useState} from 'react';
import { motion, useIsPresent } from 'motion/react';
import { MODELS, ALL_MODEL_VARIANTS, modelHref, modelName, previewPath } from '@/lib/model-catalog';
import { IArrowRight, IClose } from '../art/Icons';
export { MODELS } from '@/lib/model-catalog';

export default function ModelPicker({ id, onClose }: { id: string; onClose: () => void }) {
  const { t, locale } = useLanguage();
  const present = useIsPresent();
  const [query,setQuery]=useState(''),[limit,setLimit]=useState(24);
  const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const filtered=MODELS.filter(model=>words.every(word=>(model.id+' '+model.name+' '+model.keywords).toLowerCase().includes(word)));
  const selectedGroup=ALL_MODEL_VARIANTS.find(m=>m.id===id)?.groupNumber;
  return <motion.div className="overlay-back brick-help" style={{ pointerEvents: present ? 'auto' : 'none' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}><motion.div className="overview model-picker" role="dialog" aria-modal="true" aria-label={t("切换拼搭模型")} initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 16, opacity: 0 }} onClick={event => event.stopPropagation()}><div className="overview-head"><div><h2>{t("换一套，接着探索。")}</h2><p className="sub">{t("{0} 套 LEGO 模型与原创作品，进度分别保存。", MODELS.filter(model => model.source).length)}</p><label className="search-box" style={{height:40,marginTop:12,maxWidth:420}}><input aria-label={t("搜索可切换模型")} type="search" placeholder={t("名称或套装编号")} value={query} onChange={event=>{setQuery(event.target.value);setLimit(24);}}/></label></div><button type="button" className="btn round small" onClick={onClose} aria-label={t("关闭模型选择")}><IClose className="od-icon"/></button></div><div className="overview-grid model-options">
    {filtered.slice(0,limit).map(model => <article key={model.id} className={'model-option' + (id === model.id || model.id.split('-')[0]===selectedGroup ? ' selected' : '')}><Link href={localizedHref(modelHref(model.id), locale)} className="model-open" prefetch={false} aria-current={id === model.id ? 'page' : undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="picker-preview" src={previewPath(model.id)} width={1080} height={780} alt={t("{0}的完整模型预览", t(modelName(model.id, model.name)))} loading="lazy" decoding="async"/><span className="model-year">{model.source ? t("LEGO {0} · {1} 年", model.id.split('-')[0], model.year) : t("{0} 原创", t(BRAND.name))}</span><b>{t(modelName(model.id, model.name))}</b><span>{t("{0} 个教程零件", model.parts.toLocaleString(locale))} · {model.steps > 0 ? t("{0} 步", model.steps) : t("成品预览")}</span><span className="picker-action">{id === model.id ? t("当前模型") : !installed(model.id) ? t("需完整模型库") : model.steps>0 ? t("查看拼搭指南") : t("查看成品模型")}<IArrowRight className="od-icon"/></span></Link></article>)}
    {!filtered.length&&<p role="status">{t("没有匹配的模型，请更换搜索词。")}</p>}
    {limit<filtered.length&&<div style={{gridColumn:"1/-1"}}><button type="button" className="btn" onClick={()=>setLimit(count=>count+24)}>{t("再显示 24 款 ({0} / {1})", Math.min(limit, filtered.length), filtered.length)}</button></div>}
  </div></motion.div></motion.div>;
}
