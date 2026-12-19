"use client";

import { useLanguage } from '@/lib/i18n';
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Plan, WarnId } from "@/lib/types";
import { stepContents, tipFor } from "@/lib/plan/contents";
import { HwArt } from "../art/Hardware";
import { ToolArt, TOOL_INFO } from "../art/Tools";
import { IArrowLeft, IArrowRight, ICheck, IBox, IClose, IMic, ISparkle, WarnIcon, WARN_TEXT } from "../art/Icons";
import { TwoPeople } from "../art/Figure";
import Thumb from "../Thumb";
import { CABIN_TIPS } from "@/lib/brickPlan";
import { getPref, setPref } from "@/lib/store";
import { guideStepDetail, guideAssemblyNote, guideStepTitle, guidePartName } from "@/lib/guide-copy";

export function minutesLeft(plan: Plan, index: number) {
  return plan.steps.slice(index).reduce((s, x) => s + x.minutes, 0);
}

export default function StepPanel({
  plan,
  index,
  dir,
  onNext,
  onBack,
  onHover,
  onInspectStep,
  offer,
}: {
  plan: Plan;
  index: number;
  dir: number;
  onNext: () => void;
  onBack: () => void;
  onHover: (ids: string[] | null) => void;
  onInspectStep?: (index:number) => void;
  /** Invite to turn voice on, while it is off. */
  offer?: { again: boolean; listen: boolean; onStart: () => void; onDismiss: () => void } | null;
}) {
  const { t, locale } = useLanguage();
  const s = plan.steps[index];
  const separate = !!s.assembly?.depth;
  const detail = separate && s.kind !== "join" ? t("先单独拼好这一组，完成后再装回主体。") : guideStepDetail(s, t);
  const previousStep = plan.steps[index - 1];
  const continuingBottom = previousStep?.scene === s.scene && !!previousStep.assembly?.installFrom;
  const assemblyNote = guideAssemblyNote(t, locale, s.assemblyNote, !!s.assembly?.installFrom, continuingBottom);
  const audit=s.assemblyAudit;
  const review=audit?.actions.filter(a=>a.status==='review')??[];
  const childReviews=[...new Set(audit?.actions.flatMap(a=>a.childReviewSteps??[])??[])];
  const c = stepContents(plan, index);
  const partName = (ref: string) => {
    const part = plan.parts.find(candidate => candidate.id === ref);
    return part ? guidePartName(part, t) : t("零件");
  };
  const last = index === plan.steps.length - 1;
  const tip = plan.spec.slug === "little-cabin" ? CABIN_TIPS[index] : tipFor(plan, index);
  const isBig = (w: WarnId) => w === "two" || w === "tip" || w === "wall";
  const big = s.warnings.filter((w) => isBig(w) && !(w === "wall" && s.warnings.includes("tip")));
  const small = s.warnings.filter((w) => !isBig(w));
  const next = plan.steps[index + 1];
  const twoAhead = s.people === 1 ? plan.steps.slice(index + 1, index + 3).findIndex((x) => x.people === 2) : -1;
  const id = plan.spec.name + plan.spec.variant;
  const hasNeeds = c.parts.length + c.hardware.length + s.tools.length > 0;

  return (
    <div className="pane step-pane">
      <div className="pane-scroll">
        {offer && (
          <div className="voice-offer">
            <div className="voice-offer-text">
              <b>
                {offer.again ? (
                  "Turn voice back on?"
                ) : (
                  <>
                    Hands full?<span className="vo-more"> Turn on voice</span>
                  </>
                )}
              </b>
              <span>{offer.listen ? t("Each step is read out loud. Say “next” 切换步骤 on.") : t("Each step is read out loud. Tap done 切换步骤 on.")}</span>
            </div>
            <button className="btn voice-offer-go" onClick={offer.onStart}>
              <IMic size={17} />
              Turn on
            </button>
            <button className="voice-offer-x" onClick={offer.onDismiss} aria-label="Not now">
              <IClose size={16} />
            </button>
          </div>
        )}
        <motion.div key={index} initial={{ opacity: 0, x: 22 * dir }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
          <header className="pane-head">
            <div className="step-meta">
              <span className="eyebrow">
                {t("第 {0} 步 / 共 {1} 步", index + 1, plan.steps.length)}
              </span>
              <span className="time-pill" title={t("本步新增零件")}>
                <IBox size={16} /> {s.kind === "join" ? t("组合子装配") : t("{0} 块积木", c.parts.reduce((sum,p)=>sum+p.count,0))}
              </span>
            </div>
            {separate && <p className="assembly-context">{t("单独拼搭 · 组件第 {0} / {1} 步", s.assembly!.index, s.assembly!.total)}</p>}
            <h2 className="step-title">{separate && s.kind !== "join" ? t("拼好子组件") : guideStepTitle(plan, s, t)}</h2>
            {detail && <p className="sub">{detail}</p>}
            {assemblyNote && <p className="sub" role="note">{assemblyNote}</p>}
          </header>

          {audit && audit.actions.length>0 && <details className="assembly-check" key={`check-${index}`}>
            <summary>{review.length ? t("安装位置 · {0} 项待校正", review.length) : audit.actions.some(a=>a.status==='verified') ? t("装配路径") : t("摆放基件")}{childReviews.length>0 && t(" · 关联 {0} 步待校正", childReviews.length)}</summary>
            <ul>{audit.actions.map(action=><li key={action.id}>
              <b>{action.kind==='group'?t("子组件 ({0} 块)", action.items.length):(()=>{const item=plan.items.find(i=>i.key===action.items[0]);return item?.kind==='part'?partName(item.ref):t("零件");})()}</b>
              <span>{action.status==='setup'?t("先摆好这一组，作为后续安装的基件。"):action.status==='verified'?t("连接轴与装入路径检查通过。"):assemblyReason(t, action.reason)}</span>
              {action.receivers.length>0 && <small>{t("连接到 {0} 个已定位零件", action.receivers.length)}</small>}
            </li>)}</ul>
            {childReviews.length>0&&<div className="assembly-review-links">{childReviews.slice(0,12).map(n=><button className="btn" key={n} onClick={()=>onInspectStep?.(n)}>{t("检查第 {0} 步", n + 1)}</button>)}{childReviews.length>12&&<span>{t("其余 {0} 步记录在组件检查中。", childReviews.length - 12)}</span>}</div>}
          </details>}

          {s.repeat && s.repeat > 1 && (
            <div className="callout repeat">
              <span className="repeat-badge">{s.repeat}&times;</span>
              <span>
                Do this for all {s.repeat} {plan.spec.archetype === "drawers" ? "drawers" : "of them"}. Counts below are for one.
              </span>
            </div>
          )}

          {big.map((w) => (
            <div key={w} className={"callout warn " + w}>
              {w === "two" ? <TwoPeople size={36} /> : <WarnIcon id={w} size={36} />}
              <div>
                <b>{w === "two" ? "Grab a second person" : w === "tip" ? "This stops it tipping over" : "You'll need to drill"}</b>
                <span>{w === "two" ? "It's heavy or awkward for one." : w === "tip" ? "Kids climb. Always fix it to the wall." : "The screws and plugs for your wall aren't in the box."}</span>
              </div>
            </div>
          ))}

          {hasNeeds && (
            <>
              <h3 className="section-title">{t("本步需要")}</h3>
              <ul className="needs">
                {c.parts.map(({ type, count }) => (
                  <li key={type.id} tabIndex={0} onFocus={() => onHover([type.id])} onBlur={() => onHover(null)} onMouseEnter={() => onHover([type.id])} onMouseLeave={() => onHover(null)}>
                    <Thumb id={id} plan={plan} mode={{ kind: "part", ref: type.id }} w={96} h={68} className="need-thumb" />
                    <span className="letter sm">{type.label}</span>
                    <span className="need-name">{guidePartName(type, t)}</span>
                    <span className="need-qty">{count}&times;</span>
                  </li>
                ))}
                {c.hardware.map(({ type, count }) => (
                  <li key={type.id} tabIndex={0} onFocus={() => onHover([type.id])} onBlur={() => onHover(null)} onMouseEnter={() => onHover([type.id])} onMouseLeave={() => onHover(null)}>
                    <span className="need-art">
                      <HwArt kind={type.kind} len={type.len} dia={type.dia} fit={40} />
                    </span>
                    <span className="need-name">
                      {type.notIncluded ? (type.kind === "plug" ? "Wall plug" : "Wall screw") : type.name}
                      {type.spec && <small>{type.spec}</small>}
                    </span>
                    <span className="need-qty">{count}&times;</span>
                  </li>
                ))}
                {s.tools.map((t) => (
                  <li key={t} className="tool">
                    <span className="need-art">
                      <ToolArt id={t} size={40} />
                    </span>
                    <span className="need-name">{TOOL_INFO[t].name}</span>
                  </li>
                ))}
              </ul>
            </>
          )}

          {small.length > 0 && (
            <div className="warn-row">
              {small.map((w) => (
                <span key={w} className="warn-chip">
                  <WarnIcon id={w} size={24} />
                  {WARN_TEXT[w]}
                </span>
              ))}
            </div>
          )}

          {tip && (
            <div className="callout tip">
              <ISparkle size={18} />
              <span>{t(tip)}</span>
            </div>
          )}

          {twoAhead >= 0 && (
            <p className="heads-up">
              <TwoPeople size={22} /> Heads up: step {index + 2 + twoAhead} needs a second pair of hands.
            </p>
          )}

          {next ? (
            <button className="upnext" onClick={onNext}>
              <span className="upnext-label">{t("接下来")}</span>
              <span className="upnext-body">
                <Thumb id={id} plan={plan} mode={{ kind: "step", index: index + 1 }} w={150} h={110} className="upnext-thumb" />
                <span className="upnext-text">
                  <b>{index + 2}</b>
                  <span>{guideStepTitle(plan, next, t)}</span>
                </span>
                <IArrowRight size={18} />
              </span>
            </button>
          ) : (
            <div className="upnext final">
              <span className="upnext-label">{t("最后一步")}</span>
              <span className="upnext-body">
                <span className="upnext-text">
                  <span>{t("完成这一步，模型就拼好了。")}</span>
                </span>
              </span>
            </div>
          )}
        </motion.div>
      </div>
      <div className="pane-foot">
        <KeysTip />
        <button className="btn round" onClick={onBack} aria-label={t("上一步")} title={t("上一步（左方向键）")}>
          <IArrowLeft />
        </button>
        <button className="btn primary big done-btn" onClick={onNext} title={t("下一步（右方向键或空格）")}>
          <span className="done-ico">
            <ICheck size={18} strokeWidth={2.8} />
          </span>
          <span className="done-label">{review.length ? (last ? t("查看成品") : t("查看下一步")) : last ? t("拼好了，完成") : t("拼好了，下一步")}</span>
          <IArrowRight />
        </button>
      </div>
    </div>
  );
}

/**
 * The keyboard shortcuts, once: a tip over the Done button on a first visit
 * with a keyboard and mouse. Closing it, or using the keys, puts it away for good.
 */
function KeysTip() {
  const { t } = useLanguage();
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (getPref("keysTip", false) || !matchMedia("(hover: hover) and (pointer: fine) and (min-width: 901px)").matches) return;
    const t = setTimeout(() => setShow(true), 1200);
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || !(e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key.toLowerCase() === "r")) return;
      const t = e.target as HTMLElement;
      if (t?.tagName === "INPUT" || t?.tagName === "TEXTAREA") return;
      setPref("keysTip", true);
      setShow(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="keys-tip" role="note" initial={{ opacity: 0, y: 8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 4 }} transition={{ type: "spring", stiffness: 460, damping: 32 }}>
          <span>
            <kbd aria-label="Left arrow">&larr;</kbd>
            <kbd aria-label={t("Right arrow")}>&rarr;</kbd> {t("切换步骤")} </span>
          <span>
            <kbd>R</kbd> {t("重播动画")} </span>
          <button
            className="keys-tip-x"
            onClick={() => {
              setPref("keysTip", true);
              setShow(false);
            }}
            aria-label={t("隐藏快捷键提示")}
          >
            <IClose size={14} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function assemblyReason(t: import("@/lib/i18n").Translate, reason?:string){
  const reasons:Record<string,string>={
    'missing-connector-data':t("连接数据待补充，当前显示安装位置。"),
    'no-mating-axis':t("连接面待核对，当前显示安装位置。"),
    'no-compatible-entry':t("装入方向待校正，当前显示安装位置。"),
    'swept-surface-blocked':t("直线路径受到已有结构阻挡，需要调整装配顺序或路径。"),
    'receiver-cavity-blocked':t("连接孔内有遮挡，需要核对接收零件。"),
    'source-pose-change':t("组件姿态变化需要单独编排。"),
    'mixed-connection':t("多连接面需要单独编排装入路径。"),
    'geometry-budget':t("复杂零件需要进一步检查。"),
    'sweep-budget':t("复杂路径需要进一步检查。"),
  };
  return reasons[reason??'']??t("装入路径待校正，当前显示安装位置。");
}
