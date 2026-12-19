"use client";

import { useLanguage } from '@/lib/i18n';
import { quickView } from "@/lib/quick";
import { useEffect, useRef } from "react";
import type { Plan } from "@/lib/types";
import type { Stage, StageMode, StageOptions } from "@/engine/stage";

export interface StageHandle {
  replay(): void;
  resetView(): void;
  setSpeed(s: number): void;
  setPaused(p: boolean): void;
  zoom(factor: number): void;
}

export default function StageView({
  plan,
  mode,
  highlight,
  options,
  className,
  onReady,
  onIntroDone,
  onHover,
  onUserView,
  paused,
  speed,
  colored = false,
  onError,
}: {
  plan: Plan | null;
  mode: StageMode;
  highlight?: string[] | null;
  options?: Omit<StageOptions, "onIntroDone" | "onHover" | "onUserView">;
  className?: string;
  onReady?: (h: StageHandle) => void;
  onIntroDone?: () => void;
  onHover?: (ref: string | null) => void;
  onUserView?: (changed: boolean) => void;
  paused?: boolean;
  speed?: number;
  colored?: boolean;
  onError?: () => void;
}) {
  const { t } = useLanguage();
  const host = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const label = t("积木三维模型，可以拖动旋转，滚轮或双指缩放");
  const canvasLabel = useRef(label);
  useEffect(() => {
    canvasLabel.current = label;
    stage.current?.renderer.domElement.setAttribute("aria-label", label);
  }, [label]);
  const cbs = useRef({ onIntroDone, onHover, onUserView, onReady, onError });
  useEffect(() => {
    cbs.current = { onIntroDone, onHover, onUserView, onReady, onError };
  });
  const modeKey = JSON.stringify(mode);
  const latest = useRef({ plan, mode, highlight, colored, paused, speed });
  useEffect(() => {
    latest.current = { plan, mode, highlight, colored, paused, speed };
  });

  useEffect(() => {
    let alive = true;
    let s: Stage | null = null;
    const abort = new AbortController();
    import("@/engine/stage").then(async ({ Stage }) => {
      if (!alive || !host.current) return;
      s = new Stage(host.current, {
        ...options,
        onIntroDone: () => cbs.current.onIntroDone?.(),
        onHover: (r) => cbs.current.onHover?.(r),
        onUserView: (c) => cbs.current.onUserView?.(c),
      });
      s.setColored(latest.current.colored);
      s.renderer.domElement.setAttribute("role", "img");
      s.renderer.domElement.setAttribute("aria-label", canvasLabel.current);
      const { plan: p } = latest.current;
      if (p) {
        await s.setPlanAsync(p, abort.signal);
        if (!alive) return;
        const id = p.spec.slug;
        const view = id ? await quickView()?.release(id) : undefined;
        if (!alive) return;
        s.setMode(latest.current.mode);
        if (view) {
          s.adoptView(view);
          requestAnimationFrame(()=>requestAnimationFrame(()=>{
            if (alive) {
              quickView()?.close(id);
              performance.mark("brickly-guide-ready");
            }
          }));
        }
      }
      stage.current = s;
      s.setColored(latest.current.colored);
      s.setHighlight(latest.current.highlight ?? null);
      s.setPaused(!!latest.current.paused);
      s.setSpeed(latest.current.speed ?? 1);
      cbs.current.onReady?.({
        replay: () => s?.replay(),
        resetView: () => s?.resetView(),
        setSpeed: (v) => s?.setSpeed(v),
        setPaused: (v) => s?.setPaused(v),
        zoom: (v) => s?.zoom(v),
      });
    }).catch((error) => { if (alive) { console.error(error); onError?.(); } });
    return () => {
      alive = false;
      abort.abort();
      s?.dispose();
      stage.current = null;
    };
    // options are read once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const s = stage.current;
    if (!s || !plan) return;
    if (s.plan === plan) return;
    const abort = new AbortController();
    s.setPlanAsync(plan, abort.signal).then(() => {
      if (!abort.signal.aborted) s.setMode(latest.current.mode);
    }).catch(error => { if (!abort.signal.aborted) { console.error(error); cbs.current.onError?.(); } });
    return () => abort.abort();
  }, [plan]);

  useEffect(() => {
    const s = stage.current;
    if (!s || !s.plan) return;
    s.setMode(latest.current.mode);
  }, [modeKey]);

  useEffect(() => {
    stage.current?.setHighlight(highlight ?? null);
  }, [highlight]);

  useEffect(() => {
    stage.current?.setPaused(!!paused);
  }, [paused]);
  useEffect(() => {
    stage.current?.setSpeed(speed ?? 1);
  }, [speed]);

  useEffect(() => { stage.current?.setColored(colored); }, [colored]);

  return <div ref={host} className={"stage " + (className ?? "")} />;
}
