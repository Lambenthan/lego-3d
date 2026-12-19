"use client";

import { useLanguage } from '@/lib/i18n';
import { useEffect, useRef, useState } from "react";
import { motion, useIsPresent } from "motion/react";
import { guideStepTitle } from "@/lib/guide-copy";
import type { Plan } from "@/lib/types";
import Thumb from "../Thumb";
import { ICheck, IClose } from "../art/Icons";

const PAGE_SIZE = 24;

export default function Overview({ plan, current, doneUpTo, onPick, onClose }: { plan: Plan; current: number; doneUpTo: number; onPick: (i: number) => void; onClose: () => void }) {
  const { t } = useLanguage();
  const present = useIsPresent();
  const pages = Math.max(1, Math.ceil(plan.steps.length / PAGE_SIZE));
  const [page, setPage] = useState(() => Math.min(pages - 1, Math.floor(current / PAGE_SIZE)));
  const grid = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  useEffect(() => { grid.current?.scrollTo({ top: 0 }); }, [page]);
  const id = plan.spec.slug ?? plan.spec.name + plan.spec.variant;
  const start = page * PAGE_SIZE;
  const end = Math.min(start + PAGE_SIZE, plan.steps.length);
  return (
    <motion.div className="overlay-back" style={{ pointerEvents: present ? "auto" : "none" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div className="overview" role="dialog" aria-label={t("全部步骤")} aria-modal="true"
        initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}
        transition={{ type: "spring", stiffness: 340, damping: 34 }} onClick={(e) => e.stopPropagation()}>
        <div className="overview-head"><div><h2>{t("全部步骤")}</h2><p className="sub" role="status">{t("第 {0} 至 {1} 步，共 {2} 步", start + 1, end, plan.steps.length)}</p></div>
          <button type="button" className="btn round small" onClick={onClose} aria-label={t("关闭全部步骤")}><IClose /></button>
        </div>
        <div className="overview-navigation">
          <div className="overview-pages" role="group" aria-label={t("步骤目录分页")}>
            <button type="button" className="btn small" disabled={page === 0} onClick={() => setPage(p => p - 1)}>{t("上一页")}</button>
            <select aria-label={t("步骤目录页码")} value={page} onChange={e => setPage(Number(e.target.value))}>
              {Array.from({ length: pages }, (_, i) => <option key={i} value={i}>{t("第 {0} / {1} 页", i + 1, pages)}</option>)}
            </select>
            <button type="button" className="btn small" disabled={page === pages - 1} onClick={() => setPage(p => p + 1)}>{t("下一页")}</button>
          </div>
          <form className="overview-jump" onSubmit={e => {
            e.preventDefault();
            const value = Number(new FormData(e.currentTarget).get("step"));
            if (Number.isInteger(value) && value >= 1 && value <= plan.steps.length) onPick(value - 1);
          }}><label htmlFor="overview-step">{t("跳到")}</label><input id="overview-step" name="step" type="number" min={1} max={plan.steps.length} required defaultValue={current + 1} aria-label={t("跳到第几步")}/><button type="submit" className="btn small">{t("打开")}</button></form>
        </div>
        <div className="overview-grid" ref={grid}>
          {plan.steps.slice(start, end).map((s, local) => {
            const i = start + local;
            return <motion.button type="button" key={i} className={"page" + (i === current ? " current" : "") + (i < doneUpTo ? " done" : "")}
              onClick={() => onPick(i)} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(0.2, local * 0.015) }}>
              <span className="page-n">{i + 1}</span>
              {i < doneUpTo && <span className="page-done"><ICheck size={14} strokeWidth={3} /></span>}
              <Thumb id={id} plan={plan} mode={{ kind: "step", index: i }} w={260} h={190} className="page-thumb" lazy />
              <span className="page-title">{guideStepTitle(plan, s, t)}</span>
            </motion.button>;
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}
