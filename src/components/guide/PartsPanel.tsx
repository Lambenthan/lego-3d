"use client";

import { guidePartName, guidePartSize } from "@/lib/guide-copy";
import { useLanguage } from '@/lib/i18n';
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Plan } from "@/lib/types";
import { HwArt, canActualSize } from "../art/Hardware";
import { IAlert, IArrowLeft, IArrowRight, IClose, IRuler, ISearch } from "../art/Icons";
import Thumb from "../Thumb";
import { haptic } from "./hooks";
import { getPref, setPref } from "@/lib/store";
import { matchesPartSearch } from "@/lib/part-search";

const smallPartsViewport = () => window.matchMedia('(max-width: 800px)').matches;
const serverPartsViewport = () => false;
function subscribePartsViewport(change: () => void) {
  const media = window.matchMedia('(max-width: 800px)');
  media.addEventListener('change', change);
  return () => media.removeEventListener('change', change);
}

/**
 * Parts are an exception check too: tap only what is missing.
 * Confirmation enters the guide directly, without a per-part sound cascade.
 */
export default function PartsPanel({
  plan,
  missing,
  onToggle,
  onNext,
  onBack,
  onHover,
  onMissingHelp,
  onVisiblePartsChange,
  previewOnly=false,
}: {
  previewOnly?:boolean;
  plan: Plan;
  missing: Set<string>;
  onToggle: (id: string) => void;
  onNext: () => void;
  onBack: () => void;
  onHover: (ids: string[] | null) => void;
  onMissingHelp: () => void;
  onVisiblePartsChange?: (ids: string[]) => void;
}) {
  const { t } = useLanguage();
  const panels = useMemo(() => plan.parts.filter((p) => !p.extra), [plan]);
  const hw = useMemo(() => plan.hardware.filter((h) => !h.notIncluded), [plan]);
  const extra = plan.hardware.filter((h) => h.notIncluded);
  const ids = [...panels.map((p) => p.id), ...hw.map((h) => h.id)];
  const [query, setQuery] = useState("");
  const [pageIndex, setPageIndex] = useState(0);
  const smallViewport = useSyncExternalStore(subscribePartsViewport, smallPartsViewport, serverPartsViewport);
  const pageSize = smallViewport ? 6 : 12;
  const searchId = useId();
  const searchInput = useRef<HTMLInputElement>(null);
  const filteredPanels = useMemo(() => panels.filter(p => matchesPartSearch(p, query, guidePartName(p, t), guidePartSize(p, t))), [panels, query, t]);
  const filteredHw = useMemo(() => hw.filter((h) => matchesPartSearch(h, query)), [hw, query]);
  const resultCount = filteredPanels.length + filteredHw.length;
  const pageCount = Math.max(1, Math.ceil(resultCount / pageSize));
  const page = Math.min(pageIndex, pageCount - 1);
  const start = page * pageSize;
  const visiblePanels = useMemo(() => filteredPanels.slice(start, start + pageSize), [filteredPanels, start, pageSize]);
  const visibleHw = useMemo(() => filteredHw.slice(Math.max(0, start - filteredPanels.length), Math.max(0, start + pageSize - filteredPanels.length)), [filteredHw, filteredPanels.length, start, pageSize]);
  const visibleIds = useMemo(() => [...visiblePanels, ...visibleHw].map(p => p.id), [visiblePanels, visibleHw]);
  useEffect(() => { onVisiblePartsChange?.(visibleIds); }, [onVisiblePartsChange, visibleIds]);
  const changePage = (index: number) => {
    onHover(null);
    setPageIndex(Math.max(0, Math.min(pageCount - 1, index)));
  };
  const searching = query.trim().length > 0;
  const updateQuery = (value: string) => {
    onHover(null);
    setQuery(value);
    setPageIndex(0);
  };
  const clearSearch = () => {
    updateQuery("");
    searchInput.current?.focus();
  };
  const [actual, setActual] = useState(false);
  const [ppm, setPpm] = useState(() => getPref("ppm", 96 / 25.4));
  const [calib, setCalib] = useState(false);
  const [going, setGoing] = useState(false);
  const confirming = useRef(false);
  const nMissing = ids.filter((i) => missing.has(i)).length;

  const confirm = () => {
    if (confirming.current) return;
    confirming.current = true;
    setGoing(true);
    onHover(null);
    onNext();
  };

  const row = (id: string, name: string, i: number, content: React.ReactNode, qty: number) => {
    const miss = missing.has(id);
    return (
      <motion.button
        key={id}
        type="button"
        className={"prow" + (miss ? " miss" : "")}
        onClick={() => {
          if (going) return;
          haptic();
          onToggle(id);
        }}
        onMouseEnter={() => onHover([id])}
        onMouseLeave={() => onHover(null)}
        onFocus={() => onHover([id])}
        onBlur={() => onHover(null)}
        aria-pressed={miss}
        aria-label={t("{0}：{1}，需要 {2} 件", miss ? t("已标记缺少，再次点击取消") : t("标记缺少"), name, qty)}
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: Math.min(0.5, 0.03 * i), duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        {content}
        <span className="pqty">{qty}&times;</span>
        <span className="pstate">
          <AnimatePresence mode="popLayout" initial={false}>
            {miss ? (
              <motion.span key="m" className="pmiss" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }}>{t("缺少")} </motion.span>
            ) : (
              <motion.span key="n" className="pdot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            )}
          </AnimatePresence>
        </span>
      </motion.button>
    );
  };

  return (
    <div className="pane">
      <div className="pane-scroll">
        <header className="pane-head">
          <p className="eyebrow">{t("准备积木")}</p>
          <h2>{t("先把积木备齐")}</h2>
          <p className="sub">{t("图中与清单按页对应，每种展示一块，数量见标注。点一下，可以标记缺少的零件。")}</p>
        </header>

        <div className="parts-search">
          <label htmlFor={searchId}>{t("搜索零件")}</label>
          <div className="parts-search-field">
            <ISearch size={20} />
            <input
              ref={searchInput}
              id={searchId}
              type="search"
              value={query}
              placeholder={t("输入零件编号或名称")}
              autoComplete="off"
              spellCheck={false}
              aria-describedby={`${searchId}-hint ${searchId}-status`}
              aria-controls={`${searchId}-results`}
              onChange={(e) => updateQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape" && query) {
                  e.preventDefault();
                  clearSearch();
                }
              }}
            />
            {query && <button type="button" className="parts-search-clear" onClick={clearSearch} aria-label={t("清空零件搜索")}><IClose size={20} /></button>}
          </div>
          <p id={`${searchId}-hint`} className="parts-search-hint">{t("支持零件编号、清单序号和现有名称，多个关键词用空格分隔。")}</p>
          <p id={`${searchId}-status`} className="parts-search-status" role="status" aria-live="polite" aria-atomic="true">
            {searching ? t("找到 {0} 种，共 {1} 种零件", resultCount, ids.length) : t("全部 {0} 种零件", ids.length)}{resultCount > 0 && t("，本页 {0} 至 {1} 种", start + 1, Math.min(start + pageSize, resultCount))}
          </p>
        </div>

        {pageCount > 1 && <nav className="parts-pages" aria-label={t("零件分页")}>
          <button type="button" className="icon-btn" aria-label={t("上一页零件")} disabled={page === 0 || going} onClick={() => changePage(page - 1)}><IArrowLeft size={18}/></button>
          <select aria-label={t("零件页码")} value={page} disabled={going} onChange={e => changePage(Number(e.target.value))}>
            {Array.from({length: pageCount}, (_, i) => <option key={i} value={i}>{t("第 {0} / {1} 页", i + 1, pageCount)}</option>)}
          </select>
          <button type="button" className="icon-btn" aria-label={t("下一页零件")} disabled={page === pageCount - 1 || going} onClick={() => changePage(page + 1)}><IArrowRight size={18}/></button>
        </nav>}

        <div id={`${searchId}-results`} aria-busy={going}>
        {resultCount === 0 && (
          <div className="parts-search-empty">
            <b>{t("没有找到匹配的零件")}</b>
            <p>{t("请缩短关键词，或核对编号和当前清单中的名称。")}</p>
            <button type="button" className="btn" onClick={clearSearch}>{t("清空搜索，查看全部")}</button>
          </div>
        )}

        {visiblePanels.length > 0 && <>
        <h3 className="section-title">
          {searching ? t("匹配积木") : t("积木")} <span className="count-pill">{t("{0} 件", filteredPanels.reduce((s, p) => s + p.qty, 0))}</span>
        </h3>
        <div className="plist">
          {visiblePanels.map((p, i) =>
            row(
              p.id,
              `${guidePartName(p, t)}, ${p.ldraw ? t("零件编号 {0}", p.ldraw.file.replace(/\.dat$/i, "")) : t("清单编号 {0}", p.label)}`,
              i,
              <>
                <Thumb id={plan.spec.name + plan.spec.variant} plan={plan} mode={{ kind: "part", ref: p.id }} w={120} h={84} className="pthumb" lazy />
                <span className="letter sm">{p.label}</span>
                <span className="ptext">
                  <b>{guidePartName(p, t)}</b>
                  <span>{p.ldraw ? t("零件编号 {0} · 颜色 {1}", p.ldraw.file.replace(/\.dat$/i, ""), p.ldraw.color) : t("清单编号 {0} · {1}", p.label, guidePartSize(p, t) ?? dims(p.size))}</span>
                </span>
              </>,
              p.qty,
            ),
          )}
        </div>
        </>}

        {visibleHw.length > 0 && <>
        <h3 className="section-title">{t("配件")} <span className="count-pill">{t("{0} 件", filteredHw.reduce((s, h) => s + h.qty, 0))}</span>
          <button className={"toggle" + (actual ? " on" : "")} onClick={() => setActual(!actual)} aria-pressed={actual}>
            <IRuler size={15} /> {t("Actual size")} </button>
        </h3>
        {actual && (
          <p className="note">{t("Lay a piece on the screen to compare.")}{" "}
            <button className="btn link inline" onClick={() => setCalib(true)}>{t("Calibrate")} </button>
          </p>
        )}
        <div className={"plist" + (actual ? " actual" : "")}>
          {visibleHw.map((h, i) =>
            row(
              h.id,
              t("{0}，编号 {1}", h.name, h.id),
              filteredPanels.length + i,
              <>
                <span className="part-art">{actual && canActualSize(h.kind) ? <HwArt kind={h.kind} len={h.len} dia={h.dia} pxPerMm={ppm} /> : <HwArt kind={h.kind} len={h.len} dia={h.dia} fit={56} />}</span>
                <span className="ptext">
                  <b>{h.name}</b>
                  <span>{h.spec || " "}</span>
                </span>
              </>,
              h.qty,
            ),
          )}
        </div>

        </>}
        </div>

        {extra.length > 0 && (
          <div className="notbox">
            <IAlert size={18} />
            <div>
              <b>{t("Not in the box")}</b>
              <span>{t("Wall screws and plugs for fixing it to the wall. Pick ones that suit your wall.")}</span>
            </div>
          </div>
        )}

        <AnimatePresence>
          {nMissing > 0 && (
            <motion.div className="missbox" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}>
              <b>
                {t("缺少 {0} 种零件", nMissing)}
              </b>
              <span>{previewOnly?t("可旋转查看成品，并在清单中核对零件。"):t("请按标记备齐需要的积木，再继续拼搭。")}</span>
              <button className="btn link inline" onClick={onMissingHelp}>{t("查看拼装说明")} </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="pane-foot">
        <button className="btn round" onClick={onBack} aria-label={t("返回模型介绍")}>
          <IArrowLeft />
        </button>
        <button className={"btn primary big" + (going ? " going" : "")} disabled={going} onClick={confirm}>
          <span>{going ? t("准备好了") : previewOnly ? t("返回成品预览") : nMissing ? t("继续查看步骤") : t("全部备齐，开始拼搭")}</span>
          <IArrowRight />
        </button>
      </div>

      <AnimatePresence>
        {calib && (
          <Calibrate
            ppm={ppm}
            onClose={(v) => {
              if (v) {
                setPpm(v);
                setPref("ppm", v);
              }
              setCalib(false);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function dims(s: [number, number, number]) {
  const v = [...s].sort((a, b) => b - a).map((x) => Math.round(x / 10));
  return v[2] < 1 ? `${v[0]} × ${v[1]} cm` : `${v[0]} × ${v[1]} × ${Math.max(1, v[2])} cm`;
}

function Calibrate({ ppm, onClose }: { ppm: number; onClose: (v?: number) => void }) {
  const { t } = useLanguage();
  const [v, setV] = useState(ppm);
  const w = 85.6 * v, h = 53.98 * v;
  return (
    <motion.div className="modal-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => onClose()}>
      <motion.div className="modal" initial={{ y: 30, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: 20, opacity: 0 }} onClick={(e) => e.stopPropagation()} role="dialog" aria-label={t("Calibrate actual size")}>
        <button className="btn round small close" onClick={() => onClose()} aria-label="Close">
          <IClose />
        </button>
        <h3>Match a bank card</h3>
        <p className="sub">Hold any card against the screen and slide until the outline matches its edges.</p>
        <div className="calib-stage">
          <div className="calib-card" style={{ width: w, height: h }}>
            <span />
          </div>
        </div>
        <input type="range" min={2.4} max={7.5} step={0.01} value={v} onChange={(e) => setV(Number(e.target.value))} aria-label="Card size" />
        <button className="btn primary" onClick={() => onClose(v)}>
          Looks right
        </button>
      </motion.div>
    </motion.div>
  );
}
