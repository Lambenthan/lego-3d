'use client';

// Adapted from Bygga's ProductCard. MIT, see LICENSE.
import { useLanguage, localizedHref } from '@/lib/i18n';
import Link from 'next/link';
import { installed } from '@/lib/ldraw/bundle';
import { IArrowRight } from '../art/Icons';
import { modelHref, modelName, previewPath, type Model } from '@/lib/model-catalog';
import { PRODUCT_THEMES } from '@/lib/product-catalog';

export function ProductCard({ model }: { model: Model }) {
  const { t, locale } = useLanguage();
  const theme = PRODUCT_THEMES.find(item => item.id === model.category);
  const name = t(modelName(model.id, model.name));
  return <Link href={localizedHref(modelHref(model.id), locale)} prefetch={false} className="pcard product-card" aria-label={t("查看 {0} {1} {2}", name, model.id.split('-')[0], installed(model.id)?t("拼搭指南"):t("需完整模型库"))}>
    <span className="product-card-top"><span>{theme && t(theme.label)}</span><span>{model.year} {t("年")}</span></span>
    <span className="pcard-art">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="pcard-thumb" src={previewPath(model.id)} alt={t("{0}的完整彩色模型预览", name)} width={1080} height={780} loading="lazy" decoding="async"/>
    </span>
    <span className="product-card-body"><span className="product-number">LEGO {model.id.split('-')[0]}</span><span className="product-name">{name}</span><span className="product-specs"><span><strong>{model.parts.toLocaleString(locale)}</strong> {model.steps>0?t("教程零件"):t("模型零件")}</span><span>{model.steps>0?<><strong>{model.steps}</strong> {t("步")}</>:t("成品预览")}</span></span><span className="product-action"><span>{!installed(model.id)?t("需完整模型库"):model.steps>0?t("查看拼搭指南"):t("查看成品模型")}</span><IArrowRight className="od-icon"/></span></span>
  </Link>;
}
