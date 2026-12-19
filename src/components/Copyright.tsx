'use client';

import { useLanguage } from '@/lib/i18n';
import { asset } from '@/lib/asset';
export default function Copyright() {
  const { t } = useLanguage();
  return <details className="copyright-details">
    <summary>{t("关于与版权")}</summary>
    <div>
      <p>{t("LBricks是独立的积木拼搭项目。LEGO® 是 LEGO 集团的商标。LEGO 集团未赞助、授权或背书本项目。")}</p>
      <p>{t("项目代码基于 Bygga，原作者 Hassan & Youssef，使用 MIT 许可。")} <a href={asset('/LICENSE.txt')} target="_blank" rel="noreferrer">{t("完整代码许可")}</a> · <a href={asset('/NOTICE.txt')} target="_blank" rel="noreferrer">{t("版权声明")}</a></p>
      <p>{t("社区模型及几何的作者、CC 许可和已知缺口见各模型介绍及")} <a href={asset('/ldraw/ATTRIBUTION.html')} target="_blank" rel="noreferrer">{t("模型与零件署名")}</a>{t("。原创小屋为演示模型。")}</p>
    </div>
  </details>;
}
