"use client";

// Branded date picker used in place of the browser's <input type="date">.
// scripts/port_design.py swaps every date input in the design files for this component, so the
// design files keep a plain date input while the site gets a calendar that matches the pages.
// It keeps the input's contract: value is "YYYY-MM-DD" (or "") and onChange receives an event-like
// object whose target.value holds the new value.

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Props = {
  id?: string;
  value?: string;
  onChange?: (e: { target: { value: string }; currentTarget: { value: string } }) => void;
  min?: string;
  max?: string;
  className?: string;
  style?: React.CSSProperties;
  placeholder?: string;
  /** Comma-separated weekdays the date can't fall on, e.g. "sun". */
  "data-closed"?: string;
  "aria-label"?: string;
};

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEK = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const WEEK_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const DAY_NAMES = ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"];
const POP_W = 316;
const SHEET_BELOW = 520; // viewport width under which the picker becomes a bottom sheet

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const parse = (s?: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
};
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const today = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };

const CSS = `
.kvdp-trig{display:flex;align-items:center;gap:10px;text-align:left;cursor:pointer;width:100%;box-sizing:border-box;transition:border-color .2s ease,box-shadow .2s ease}
.kvdp-trig:hover{border-color:#C22B54}
.kvdp-trig[aria-expanded="true"]{border-color:#C22B54;box-shadow:0 0 0 3px rgba(194,43,84,.14)}
.kvdp-trig:focus-visible{outline:2px solid #C22B54;outline-offset:1px}
.kvdp-trig .kvdp-v{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kvdp-trig .kvdp-ph{color:#6B5A60}
.kvdp-trig svg{flex:none;color:#C22B54}
.kvdp{position:fixed;z-index:1000;width:${POP_W}px;box-sizing:border-box;background:#FFFFFF;border:1px solid #EBD5DB;border-radius:20px;padding:16px;box-shadow:0 20px 48px rgba(94,16,41,.18),0 2px 8px rgba(30,27,29,.06);font-family:Poppins,system-ui,sans-serif;color:#1E1B1D;animation:kvdpIn .18s ease both}
.kvdp.is-up{transform-origin:bottom center}.kvdp{transform-origin:top center}
@keyframes kvdpIn{from{opacity:0;transform:translateY(-6px) scale(.97)}to{opacity:1;transform:none}}
.kvdp-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px}
.kvdp-title{font-size:15px;font-weight:800;text-transform:uppercase;letter-spacing:.03em}
.kvdp-title span{color:#C22B54}
.kvdp-nav{display:flex;gap:6px}
.kvdp-nb{width:34px;height:34px;border-radius:999px;border:1px solid #E3C9D0;background:#FFFFFF;color:#C22B54;display:inline-flex;align-items:center;justify-content:center;padding:0;cursor:pointer;transition:background .2s ease,border-color .2s ease}
.kvdp-nb:hover:not(:disabled){background:#FBEFF2;border-color:#C22B54}
.kvdp-nb:disabled{opacity:.35;cursor:default}
.kvdp-d:focus-visible{outline:2px solid #C22B54;outline-offset:-2px}
.kvdp-nb:focus-visible,.kvdp-chip:focus-visible,.kvdp-clear:focus-visible{outline:2px solid #C22B54;outline-offset:2px}
.kvdp-wk,.kvdp-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}
.kvdp-wk span{font-size:11px;font-weight:600;color:#6B5A60;text-align:center;letter-spacing:.06em;padding-bottom:6px}
.kvdp-grid{animation:kvdpMonth .22s ease both}
@keyframes kvdpMonth{from{opacity:0;transform:translateX(var(--kvdp-dx,0px))}to{opacity:1;transform:none}}
.kvdp-d{font:inherit;font-size:14px;font-weight:500;height:38px;border:none;border-radius:999px;background:transparent;color:#1E1B1D;cursor:pointer;padding:0;position:relative;transition:background .15s ease,color .15s ease}
.kvdp-d:hover:not(:disabled){background:#FBEFF2;color:#C22B54}
.kvdp-d.is-today{box-shadow:inset 0 0 0 1.5px #E3C9D0;font-weight:700}
.kvdp-d.is-today::after{content:"";position:absolute;left:50%;bottom:5px;width:4px;height:4px;margin-left:-2px;border-radius:999px;background:#C22B54}
.kvdp-d.is-on,.kvdp-d.is-on:hover{background:#C22B54;color:#FFFFFF;font-weight:700;box-shadow:0 4px 12px rgba(194,43,84,.35)}
.kvdp-d.is-on::after{background:#FFFFFF}
.kvdp-d:disabled{color:#D5C8CC;cursor:default}
.kvdp-d.is-closed:disabled{text-decoration:line-through;text-decoration-color:#E3C9D0}
.kvdp-ft{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-top:12px;padding-top:12px;border-top:1px solid #F1E3E7}
.kvdp-chip{font:inherit;font-size:12px;font-weight:500;height:30px;padding:0 12px;border-radius:999px;border:1px solid #E3C9D0;background:#FFFFFF;color:#1E1B1D;cursor:pointer;transition:border-color .2s ease,color .2s ease,background .2s ease}
.kvdp-chip:hover{border-color:#C22B54;color:#C22B54;background:#FBEFF2}
.kvdp-clear{font:inherit;font-size:12px;font-weight:600;margin-left:auto;background:none;border:none;color:#C22B54;text-decoration:underline;cursor:pointer;padding:4px 2px}
.kvdp-note{flex:1 1 100%;font-size:11px;color:#6B5A60;margin-top:2px}
.kvdp-bd{position:fixed;inset:0;z-index:999;background:rgba(30,27,29,.38);animation:kvdpFade .2s ease both}
@keyframes kvdpFade{from{opacity:0}to{opacity:1}}
.kvdp.is-sheet{left:0!important;right:0;top:auto!important;bottom:0;width:auto;border-radius:24px 24px 0 0;border-bottom:none;padding:10px 18px calc(18px + env(safe-area-inset-bottom));animation:kvdpUp .26s cubic-bezier(.2,.8,.2,1) both}
.kvdp.is-sheet::before{content:"";display:block;width:40px;height:4px;border-radius:999px;background:#E3C9D0;margin:0 auto 12px}
.kvdp.is-sheet .kvdp-d{height:44px;font-size:15px}
.kvdp.is-sheet .kvdp-chip{height:36px;font-size:13px}
@keyframes kvdpUp{from{transform:translateY(100%)}to{transform:none}}
@media (prefers-reduced-motion: reduce){.kvdp,.kvdp-grid,.kvdp-bd,.kvdp.is-sheet{animation:none}}
`;

function useStyles() {
  useEffect(() => {
    if (document.getElementById("kvdp-css")) return;
    const el = document.createElement("style");
    el.id = "kvdp-css";
    el.textContent = CSS;
    document.head.appendChild(el);
  }, []);
}

const Chevron = ({ dir }: { dir: "l" | "r" }) => (
  <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
    <path d={dir === "l" ? "M10 3L5 8l5 5" : "M6 3l5 5-5 5"} stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function KvDate(props: Props) {
  useStyles();
  const { id, value = "", onChange, className, style, placeholder = "Select a date" } = props;
  const closed = (props["data-closed"] || "").toLowerCase().split(",").map((s) => DAY_KEYS.indexOf(s.trim())).filter((i) => i >= 0);
  const minD = parse(props.min) || today(); // nothing on this site can be booked or delivered in the past
  const maxD = parse(props.max);
  const sel = parse(value);

  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => { const b = sel || minD; return { y: b.getFullYear(), m: b.getMonth() }; });
  // Focused day kept as "YYYY-MM-DD" so re-focusing the same day doesn't change state.
  const [focusKey, setFocusKey] = useState("");
  const focus = parse(focusKey);
  const setFocus = (d: Date | null) => setFocusKey(d ? iso(d) : "");
  const [dx, setDx] = useState(0);
  const [pos, setPos] = useState<{ top: number; left: number; up: boolean; sheet: boolean }>({ top: 0, left: 0, up: false, sheet: false });
  const trigRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const isOff = useCallback((d: Date) => d < minD || (!!maxD && d > maxD) || closed.includes(d.getDay()),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [props.min, props.max, props["data-closed"]]);
  const firstOpen = (from: Date) => { let d = from; for (let i = 0; i < 14 && isOff(d); i++) d = addDays(d, 1); return isOff(d) ? null : d; };

  const place = useCallback(() => {
    const t = trigRef.current;
    if (!t) return;
    const r = t.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight;
    if (vw < SHEET_BELOW) { setPos({ top: 0, left: 0, up: false, sheet: true }); return; }
    const h = popRef.current ? popRef.current.offsetHeight : 400;
    const up = vh - r.bottom < h + 16 && r.top > vh - r.bottom;
    const left = Math.max(8, Math.min(r.left, vw - POP_W - 8));
    setPos({ top: up ? r.top - h - 8 : r.bottom + 8, left, up, sheet: false });
  }, []);

  const show = () => {
    const start = sel || firstOpen(minD) || minD;
    setView({ y: start.getFullYear(), m: start.getMonth() });
    setFocus(start);
    setDx(0);
    setOpen(true);
  };
  const hide = (refocus = true) => { setOpen(false); if (refocus) trigRef.current?.focus(); };
  const pick = (d: Date | null) => {
    const v = d ? iso(d) : "";
    onChange?.({ target: { value: v }, currentTarget: { value: v } });
    hide();
  };

  useLayoutEffect(() => { if (open) place(); }, [open, view, place]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const n = e.target as Node;
      if (popRef.current?.contains(n) || trigRef.current?.contains(n)) return;
      hide(false);
    };
    const onMove = () => place();
    document.addEventListener("pointerdown", onDown, true);
    window.addEventListener("resize", onMove);
    window.addEventListener("scroll", onMove, true);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("resize", onMove);
      window.removeEventListener("scroll", onMove, true);
    };
  }, [open, place]);
  // Keep keyboard focus on the focused day as it moves.
  useEffect(() => {
    if (!open || !focus) return;
    const b = gridRef.current?.querySelector<HTMLButtonElement>(`[data-d="${iso(focus)}"]`);
    b?.focus({ preventScroll: true });
  }, [open, focusKey, view]);

  const shift = (n: number) => {
    setDx(n > 0 ? 14 : -14);
    setView((v) => { const d = new Date(v.y, v.m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
    setFocus(null);
  };
  const moveFocus = (d: Date) => {
    if (d.getMonth() !== view.m || d.getFullYear() !== view.y) { setDx(d > new Date(view.y, view.m, 1) ? 14 : -14); setView({ y: d.getFullYear(), m: d.getMonth() }); }
    setFocus(d);
  };
  const onGridKey = (e: React.KeyboardEvent) => {
    const f = focus || sel || minD;
    const k = e.key;
    const map: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (k in map) { e.preventDefault(); moveFocus(addDays(f, map[k])); }
    else if (k === "PageUp" || k === "PageDown") { e.preventDefault(); moveFocus(new Date(f.getFullYear(), f.getMonth() + (k === "PageUp" ? -1 : 1), f.getDate())); }
    else if (k === "Home") { e.preventDefault(); moveFocus(addDays(f, -f.getDay())); }
    else if (k === "End") { e.preventDefault(); moveFocus(addDays(f, 6 - f.getDay())); }
  };

  const first = new Date(view.y, view.m, 1);
  const days = new Date(view.y, view.m + 1, 0).getDate();
  const cells: (Date | null)[] = [];
  for (let i = 0; i < first.getDay(); i++) cells.push(null);
  for (let d = 1; d <= days; d++) cells.push(new Date(view.y, view.m, d));
  const canPrev = new Date(view.y, view.m, 0) >= new Date(minD.getFullYear(), minD.getMonth(), 1);
  const canNext = !maxD || new Date(view.y, view.m + 1, 1) <= maxD;
  const t0 = today();
  // The day that holds the grid's single tab stop.
  const tabDay = (() => {
    const inView = (d: Date | null) => d && d.getMonth() === view.m && d.getFullYear() === view.y && !isOff(d);
    if (inView(focus)) return iso(focus!);
    if (inView(sel)) return iso(sel!);
    const c = cells.find((d) => d && !isOff(d));
    return c ? iso(c) : "";
  })();

  const quick: [string, Date | null][] = [
    ["Tomorrow", firstOpen(addDays(t0, 1))],
    ["In a week", firstOpen(addDays(t0, 7))],
    ["In a month", firstOpen(new Date(t0.getFullYear(), t0.getMonth() + 1, t0.getDate()))],
  ];
  const seen = new Set<string>();
  const chips = quick.filter(([, d]) => d && !(maxD && d > maxD) && !seen.has(iso(d)) && seen.add(iso(d)));

  const label = sel ? WEEK_SHORT[sel.getDay()] + ", " + sel.getDate() + " " + MONTHS[sel.getMonth()].slice(0, 3) + " " + sel.getFullYear() : "";

  const pop = open ? (
    <>
      {pos.sheet ? <div className="kvdp-bd" onClick={() => hide()} /> : null}
      <div
        ref={popRef}
        className={"kvdp" + (pos.up ? " is-up" : "") + (pos.sheet ? " is-sheet" : "")}
        style={pos.sheet ? undefined : { top: pos.top, left: pos.left }}
        role="dialog"
        aria-modal={pos.sheet ? true : undefined}
        aria-label="Choose a date"
        onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); hide(); } }}
      >
        <div className="kvdp-hd">
          <span className="kvdp-title" aria-live="polite">{MONTHS[view.m]} <span>{view.y}</span></span>
          <span className="kvdp-nav">
            <button type="button" className="kvdp-nb" onClick={() => shift(-1)} disabled={!canPrev} aria-label="Previous month"><Chevron dir="l" /></button>
            <button type="button" className="kvdp-nb" onClick={() => shift(1)} disabled={!canNext} aria-label="Next month"><Chevron dir="r" /></button>
          </span>
        </div>
        <div className="kvdp-wk" aria-hidden="true">{WEEK.map((w) => <span key={w}>{w}</span>)}</div>
        <div
          ref={gridRef}
          key={view.y + "-" + view.m}
          className="kvdp-grid"
          role="grid"
          style={{ ["--kvdp-dx" as string]: dx + "px" } as React.CSSProperties}
          onKeyDown={onGridKey}
        >
          {cells.map((d, i) => {
            if (!d) return <span key={"b" + i} />;
            const k = iso(d);
            const off = isOff(d);
            const on = !!sel && k === iso(sel);
            const cls = "kvdp-d" + (on ? " is-on" : "") + (k === iso(t0) ? " is-today" : "") + (off && closed.includes(d.getDay()) && d >= minD ? " is-closed" : "");
            return (
              <button
                key={k}
                type="button"
                data-d={k}
                className={cls}
                disabled={off}
                tabIndex={k === tabDay ? 0 : -1}
                aria-pressed={on}
                aria-label={d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + (off && closed.includes(d.getDay()) ? ", closed" : "")}
                onClick={() => pick(d)}
                onFocus={() => setFocus(d)}
              >
                {d.getDate()}
              </button>
            );
          })}
        </div>
        <div className="kvdp-ft">
          {chips.map(([l, d]) => (
            <button key={l} type="button" className="kvdp-chip" onClick={() => pick(d)}>{l}</button>
          ))}
          {value ? <button type="button" className="kvdp-clear" onClick={() => pick(null)}>Clear</button> : null}
          {closed.length ? <span className="kvdp-note">Closed on {closed.map((c) => DAY_NAMES[c]).join(" and ")}.</span> : null}
        </div>
      </div>
    </>
  ) : null;

  return (
    <>
      <button
        ref={trigRef}
        id={id}
        type="button"
        className={"kvdp-trig" + (className ? " " + className : "")}
        style={{ ...style, display: "flex" }}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={props["aria-label"]}
        onClick={() => (open ? hide() : show())}
        onKeyDown={(e) => { if (e.key === "ArrowDown" && !open) { e.preventDefault(); show(); } }}
      >
        <span className={"kvdp-v" + (label ? "" : " kvdp-ph")}>{label || placeholder}</span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" />
        </svg>
      </button>
      {pop ? createPortal(pop, document.body) : null}
    </>
  );
}
