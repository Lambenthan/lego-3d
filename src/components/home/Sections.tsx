'use client';

// Adapted from Bygga's ProductCard. MIT, see LICENSE.
import Link from 'next/link';
import { installed } from '@/lib/ldraw/bundle';
import { IArrowRight } from '../art/Icons';
import { modelHref, previewPath, type Model } from '@/lib/model-catalog';
import { PRODUCT_THEMES } from '@/lib/product-catalog';

export function ProductCard({ model }: { model: Model }) {
  const theme = model.category === 'nature' ? '自然植物' : PRODUCT_THEMES.find(item => item.id === model.category)?.label;
  return <Link href={modelHref(model.id)} prefetch={false} className="pcard product-card" aria-label={`查看 ${model.name} ${model.id.split('-')[0]} ${installed(model.id)?'拼搭指南':'需完整模型库'}`}>
    <span className="product-card-top"><span>{theme}</span><span>{model.year} 年</span></span>
    <span className="pcard-art">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="pcard-thumb" src={previewPath(model.id)} alt={`${model.name}的完整彩色模型预览`} width={1080} height={780} loading="lazy" decoding="async"/>
    </span>
    <span className="product-card-body"><span className="product-number">LEGO {model.id.split('-')[0]}</span><span className="product-name">{model.name}</span><span className="product-specs"><span><strong>{model.parts.toLocaleString('zh-CN')}</strong> {model.steps>0?"教程零件":"模型零件"}</span><span>{model.steps>0?<><strong>{model.steps}</strong> 步</>:"成品预览"}</span></span><span className="product-action"><span>{!installed(model.id)?"需完整模型库":model.steps>0?"查看拼搭指南":"查看成品模型"}</span><IArrowRight className="od-icon"/></span></span>
  </Link>;
}
