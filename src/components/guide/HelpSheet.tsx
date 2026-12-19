"use client";
import { useLanguage } from '@/lib/i18n';
import { motion, useIsPresent } from "motion/react";
import { IClose } from "../art/Icons";

export default function HelpSheet({onClose}:{onClose:()=>void}) {
  const { t } = useLanguage();
  const present=useIsPresent();
  return <motion.div className="overlay-back brick-help" style={{pointerEvents:present?'auto':'none'}} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={onClose}>
    <motion.div className="overview" role="dialog" aria-modal="true" aria-label={t("使用指南")} initial={{y:30,opacity:0}} animate={{y:0,opacity:1}} exit={{y:20,opacity:0}} transition={{type:'spring',stiffness:340,damping:34}} onClick={e=>e.stopPropagation()}>
      <div className="overview-head"><div><h2>{t("转个角度，就明白了。")}</h2><p className="sub">{t("拖动、缩放，跟着步骤慢慢拼。")}</p></div><button className="btn round small" onClick={onClose} aria-label={t("关闭使用指南")}><IClose/></button></div>
      <div className="overview-grid"><div className="brick-help-text">
        <h3>{t("像拿在手里一样看")}</h3><p>{t("鼠标拖动或单指滑动可以旋转，滚轮或双指可以缩放。模型下方的工具栏可以缩放、恢复默认视角。")}</p>
        <h3>{t("一次只关注这几块")}</h3><p>{t("彩色模式下，本步新增零件保留颜色，已经拼好的部分淡化；线稿模式下，新零件带黄色提示。零件清单、字母标签和缩略图相互对应，悬停可以突出显示。")}</p>
        <h3>{t("按自己的节奏拼")}</h3><p>{t("← / → 切换步骤，空格进入下一步，R 重播本步，O 打开全部步骤。动画可以暂停或慢速播放；「看成品」可以随时对照完整模型。")}</p>
        <h3>{t("下次接着拼")}</h3><p>{t("当前浏览器会自动保存拼搭进度、缺件标记和显示偏好。下次打开模型，就能继续拼搭。")}</p>
      </div></div>
    </motion.div>
  </motion.div>;
}
