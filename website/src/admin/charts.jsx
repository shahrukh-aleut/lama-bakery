import { useEffect, useId, useRef, useState } from "react";
import { rupees } from "../lib/format";
import { compactMoney, niceCeiling, smoothPath } from "./chartMath";

const AMBER = "#D8901C";
const GRID = "#EFE3D3";
const INK = "#7A5A44";

function useWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!ref.current) return undefined;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

/* One series over time, with hover / arrow-key read-out and a table for screen readers */
export function AreaChart({ data, formatDate, title }) {
  const [ref, width] = useWidth();
  const [active, setActive] = useState(null);
  const fill = useId();

  const height = 240;
  const pad = { top: 14, right: 14, bottom: 28, left: 52 };
  const inner = { w: Math.max(0, width - pad.left - pad.right), h: height - pad.top - pad.bottom };
  const max = niceCeiling(Math.max(...data.map((d) => d.value), 0));
  const x = (i) => pad.left + (data.length > 1 ? (i / (data.length - 1)) * inner.w : inner.w / 2);
  const y = (v) => pad.top + inner.h - (v / max) * inner.h;
  const points = data.map((d, i) => [x(i), y(d.value)]);
  const line = smoothPath(points);
  const labelCount = Math.min(data.length, width < 460 ? 4 : 6);
  const labels = [...new Set(Array.from({ length: labelCount }, (_, i) => Math.round((i * (data.length - 1)) / Math.max(1, labelCount - 1))))];
  const current = active == null || !data[active] ? null : data[active];

  const move = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - box.left - pad.left) / (inner.w || 1);
    setActive(Math.min(data.length - 1, Math.max(0, Math.round(ratio * (data.length - 1)))));
  };
  const key = (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : -1;
    setActive((i) => Math.min(data.length - 1, Math.max(0, (i ?? data.length - 1) + step)));
  };

  return (
    <div ref={ref} className="relative w-full">
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={title} tabIndex={0} onPointerMove={move} onPointerLeave={() => setActive(null)} onBlur={() => setActive(null)} onKeyDown={key} className="block touch-pan-y">
          <defs>
            <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={AMBER} stopOpacity="0.32" />
              <stop offset="100%" stopColor={AMBER} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {[0, 0.25, 0.5, 0.75, 1].map((f) => (
            <g key={f}>
              <line x1={pad.left} x2={width - pad.right} y1={y(max * f)} y2={y(max * f)} stroke={GRID} strokeWidth="1" />
              <text x={pad.left - 8} y={y(max * f) + 4} textAnchor="end" fontSize="11" fill={INK}>{compactMoney(max * f)}</text>
            </g>
          ))}
          {labels.map((i) => (
            <text key={i} x={x(i)} y={height - 8} fontSize="11" fill={INK} textAnchor={i === 0 ? "start" : i === data.length - 1 ? "end" : "middle"}>
              {formatDate(data[i].date)}
            </text>
          ))}
          {points.length > 1 && <path d={`${line} L ${x(data.length - 1)},${y(0)} L ${x(0)},${y(0)} Z`} fill={`url(#${fill})`} />}
          <path d={line} fill="none" stroke={AMBER} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          {data.length <= 31 && points.map(([px, py], i) => <circle key={data[i].date} cx={px} cy={py} r="4" fill="#fff" stroke={AMBER} strokeWidth="2" />)}
          {current && (
            <g pointerEvents="none">
              <line x1={x(active)} x2={x(active)} y1={pad.top} y2={pad.top + inner.h} stroke="#B98A52" strokeDasharray="3 3" />
              <circle cx={x(active)} cy={y(current.value)} r="6" fill={AMBER} stroke="#fff" strokeWidth="2" />
            </g>
          )}
        </svg>
      )}
      {current && (
        <div
          role="status"
          className="pointer-events-none absolute top-1 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#3E1A08] px-3 py-1.5 text-center text-xs text-white shadow-lg"
          style={{ left: Math.min(Math.max(x(active), 70), width - 70) }}
        >
          <span className="block opacity-80">{formatDate(current.date)}</span>
          <span className="block text-sm font-bold">{rupees(current.value)}</span>
        </div>
      )}
      <table className="sr-only">
        <caption>{title}</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.date}><th scope="row">{formatDate(d.date)}</th><td>{rupees(d.value)}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* A small trend line inside a stat card; the card's number carries the value */
export function Sparkline({ values, color = AMBER }) {
  const fill = useId();
  const w = 100;
  const h = 36;
  const max = Math.max(...values, 1);
  const points = values.map((v, i) => [values.length > 1 ? (i / (values.length - 1)) * w : w / 2, h - 3 - (v / max) * (h - 8)]);
  const line = smoothPath(points);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true" className="h-9 w-full">
      <defs>
        <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {points.length > 1 && <path d={`${line} L ${w},${h} L 0,${h} Z`} fill={`url(#${fill})`} />}
      <path d={line} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/* Share of a whole; every slice is also named with its percentage in the legend */
export function Donut({ slices }) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const radius = 70;
  const circle = 2 * Math.PI * radius;
  const gap = slices.length > 1 ? 2.5 : 0;
  let offset = 0;
  const parts = slices.map((s) => {
    const length = (s.value / total) * circle;
    const part = { ...s, percent: Math.round((s.value / total) * 100), length, offset };
    offset += length;
    return part;
  });
  const top = parts.reduce((a, b) => (b.value > a.value ? b : a), parts[0]);

  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <svg viewBox="0 0 180 180" className="h-44 w-44 shrink-0" role="img" aria-label={parts.map((p) => `${p.label} ${p.percent}%`).join(", ")}>
        <g transform="rotate(-90 90 90)">
          {parts.map((p) => (
            <circle key={p.label} cx="90" cy="90" r={radius} fill="none" stroke={p.color} strokeWidth="30" strokeDasharray={`${Math.max(0, p.length - gap)} ${circle}`} strokeDashoffset={-p.offset}>
              <title>{`${p.label}: ${p.percent}% (${rupees(p.value)})`}</title>
            </circle>
          ))}
        </g>
        <text x="90" y="90" textAnchor="middle" fontSize="28" fontWeight="700" fill="#3E1A08">{top.percent}%</text>
        <text x="90" y="110" textAnchor="middle" fontSize="12" fontWeight="600" fill="#3E1A08">{top.short || top.label}</text>
      </svg>
      <ul className="min-w-[160px] flex-1 space-y-3 text-sm">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center gap-2.5">
            <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: p.color }} />
            <span className="flex-1 text-[#3E1A08]">{p.label}</span>
            <strong className="text-[#3E1A08]">{p.percent}%</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
