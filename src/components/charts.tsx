'use client';

/**
 * Dependency-free SVG charts. Each measures its container so geometry is drawn
 * at exact pixels (no stroke distortion), and supports light hover tooltips.
 */

import { useCallback, useLayoutEffect, useRef, useState } from 'react';

/* ---------------------------- measure hook ---------------------------- */
function useWidth<T extends HTMLElement>(fallback = 640): [React.RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(fallback);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    const update = () => setWidth(el.clientWidth || fallback);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fallback]);
  return [ref, width];
}

export interface SeriesPoint {
  label: string;
  value: number;
}

/* ============================== AreaChart ============================== */
export function AreaChart({
  data,
  color = '#10b981',
  height = 240,
  formatValue = (n) => String(n),
}: {
  data: SeriesPoint[];
  color?: string;
  height?: number;
  formatValue?: (n: number) => string;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  const padX = 14;
  const padTop = 16;
  const padBottom = 26;
  const innerW = Math.max(width - padX * 2, 10);
  const innerH = Math.max(height - padTop - padBottom, 10);

  const values = data.map((d) => d.value);
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;

  const x = (i: number) => padX + (data.length <= 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
  const y = (v: number) => padTop + innerH - ((v - min) / range) * innerH;

  const linePath = data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${x(i).toFixed(1)} ${y(d.value).toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${x(data.length - 1).toFixed(1)} ${padTop + innerH} L ${x(0).toFixed(1)} ${padTop + innerH} Z`;
  const gid = `area-${color.replace('#', '')}`;

  const onMove = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const i = Math.round(((px - padX) / innerW) * (data.length - 1));
      setHover(Math.min(Math.max(i, 0), data.length - 1));
    },
    [innerW, data.length],
  );

  return (
    <div ref={ref} className="relative w-full" style={{ height }}>
      <svg
        width={width}
        height={height}
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
        className="overflow-visible"
      >
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.22} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>

        {/* horizontal gridlines */}
        {[0, 0.5, 1].map((t) => {
          const gy = padTop + innerH * t;
          return <line key={t} x1={padX} y1={gy} x2={width - padX} y2={gy} stroke="#eef2f7" strokeWidth={1} />;
        })}

        <path d={areaPath} fill={`url(#${gid})`} />
        <path d={linePath} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />

        {/* x labels */}
        {data.map((d, i) => (
          <text key={i} x={x(i)} y={height - 8} textAnchor="middle" className="fill-slate-400" style={{ fontSize: 11 }}>
            {d.label}
          </text>
        ))}

        {/* hover guide + point */}
        {hover != null && (
          <>
            <line x1={x(hover)} y1={padTop} x2={x(hover)} y2={padTop + innerH} stroke={color} strokeWidth={1} strokeDasharray="3 3" opacity={0.5} />
            <circle cx={x(hover)} cy={y(data[hover].value)} r={4.5} fill="#fff" stroke={color} strokeWidth={2.5} />
          </>
        )}
      </svg>

      {hover != null && (
        <div
          className="pointer-events-none absolute -translate-x-1/2 rounded-lg bg-slate-900 px-2.5 py-1.5 text-center shadow-lg"
          style={{ left: x(hover), top: y(data[hover].value) - 52 }}
        >
          <div className="text-[10px] font-medium uppercase tracking-wide text-slate-400">{data[hover].label}</div>
          <div className="text-xs font-semibold text-white tabular-nums">{formatValue(data[hover].value)}</div>
        </div>
      )}
    </div>
  );
}

/* ============================== BarChart =============================== */
export function BarChart({
  data,
  color = '#6366f1',
  height = 240,
  formatValue = (n) => String(n),
}: {
  data: SeriesPoint[];
  color?: string;
  height?: number;
  formatValue?: (n: number) => string;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  const padX = 14;
  const padTop = 16;
  const padBottom = 26;
  const innerW = Math.max(width - padX * 2, 10);
  const innerH = Math.max(height - padTop - padBottom, 10);
  const max = Math.max(...data.map((d) => d.value), 1);

  const slot = innerW / data.length;
  const barW = Math.min(slot * 0.55, 38);

  return (
    <div ref={ref} className="relative w-full" style={{ height }}>
      <svg width={width} height={height} className="overflow-visible">
        {[0, 0.5, 1].map((t) => {
          const gy = padTop + innerH * t;
          return <line key={t} x1={padX} y1={gy} x2={width - padX} y2={gy} stroke="#eef2f7" strokeWidth={1} />;
        })}
        {data.map((d, i) => {
          const h = (d.value / max) * innerH;
          const bx = padX + slot * i + (slot - barW) / 2;
          const by = padTop + innerH - h;
          const active = hover === i;
          return (
            <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={padX + slot * i} y={padTop} width={slot} height={innerH} fill="transparent" />
              <rect x={bx} y={by} width={barW} height={h} rx={5} fill={color} opacity={active ? 1 : 0.82} />
              <text x={bx + barW / 2} y={height - 8} textAnchor="middle" className="fill-slate-400" style={{ fontSize: 11 }}>
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
      {hover != null && (
        <div
          className="pointer-events-none absolute -translate-x-1/2 rounded-lg bg-slate-900 px-2.5 py-1.5 text-center shadow-lg"
          style={{ left: padX + slot * hover + slot / 2, top: 4 }}
        >
          <div className="text-[10px] font-medium uppercase tracking-wide text-slate-400">{data[hover].label}</div>
          <div className="text-xs font-semibold text-white tabular-nums">{formatValue(data[hover].value)}</div>
        </div>
      )}
    </div>
  );
}

/* ============================== DonutChart ============================ */
export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

function polar(cx: number, cy: number, r: number, angle: number) {
  return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)] as const;
}

export function DonutChart({
  data,
  size = 180,
  thickness = 26,
  centerLabel,
  centerValue,
}: {
  data: DonutSlice[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  centerValue?: string;
}) {
  const total = data.reduce((acc, d) => acc + d.value, 0) || 1;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - thickness / 2;
  let angle = -Math.PI / 2;
  const gap = data.length > 1 ? 0.04 : 0;

  return (
    <div className="flex items-center gap-5">
      <svg width={size} height={size} className="shrink-0">
        {data.map((d, i) => {
          const frac = d.value / total;
          const start = angle + gap / 2;
          const end = angle + frac * 2 * Math.PI - gap / 2;
          angle += frac * 2 * Math.PI;
          const [x1, y1] = polar(cx, cy, r, start);
          const [x2, y2] = polar(cx, cy, r, end);
          const large = end - start > Math.PI ? 1 : 0;
          if (frac <= 0) return null;
          return (
            <path
              key={i}
              d={`M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`}
              fill="none"
              stroke={d.color}
              strokeWidth={thickness}
              strokeLinecap="round"
            />
          );
        })}
        {(centerValue || centerLabel) && (
          <>
            <text x={cx} y={cy - 2} textAnchor="middle" className="fill-slate-900 font-semibold" style={{ fontSize: 20 }}>
              {centerValue}
            </text>
            <text x={cx} y={cy + 16} textAnchor="middle" className="fill-slate-400" style={{ fontSize: 11 }}>
              {centerLabel}
            </text>
          </>
        )}
      </svg>
      <ul className="space-y-2">
        {data.map((d) => (
          <li key={d.label} className="flex items-center gap-2 text-sm">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
            <span className="text-slate-600">{d.label}</span>
            <span className="ml-auto font-medium text-slate-900 tabular-nums">
              {Math.round((d.value / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ============================== Sparkline ============================= */
export function Sparkline({ data, color = '#10b981', width = 96, height = 32 }: { data: number[]; color?: string; width?: number; height?: number }) {
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1 || 1)) * width;
    const y = height - ((v - min) / range) * height;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return (
    <svg width={width} height={height} className="overflow-visible">
      <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
