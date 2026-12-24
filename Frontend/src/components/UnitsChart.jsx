import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { LineChart } from "lucide-react";
import { cappers, formatUnits } from "../lib/record";
import { accentOf } from "../lib/accents";

const DAY = 86_400_000;

/** A gap longer than this between recaps is drawn dashed instead of solid. */
const GAP_DAYS = 21;

const toTime = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).getTime();
};

const fmtDay = (t) =>
  new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

/** Value of a series at time t: the last recap on or before t, or null before the first. */
const valueAt = (points, t) => {
  let v = null;
  for (const p of points) {
    if (p.t > t) break;
    v = p.v;
  }
  return v;
};

/** Like valueAt, but null inside a break in recaps rather than a stale figure. */
const postedValueAt = (points, t) => {
  let last = null;
  for (const p of points) {
    if (p.t > t) break;
    last = p;
  }
  return last && t - last.t <= GAP_DAYS * DAY ? last.v : null;
};

/** Round axis ticks (1, 2, 2.5 or 5 times a power of ten) covering min..max. */
const niceTicks = (min, max, count = 4) => {
  const raw = (max - min || 1) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((s) => s * mag).find((s) => s >= raw);
  const ticks = [];
  for (let v = Math.floor(min / step) * step; v <= Math.ceil(max / step) * step + 1e-9; v += step) {
    ticks.push(Math.round(v * 100) / 100);
  }
  return ticks;
};

/** Splits a series into solid runs, breaking wherever recaps stopped for a while. */
const segment = (pts) => {
  const runs = [[pts[0]]];
  const gaps = [];
  for (let i = 1; i < pts.length; i++) {
    if (pts[i].t - pts[i - 1].t > GAP_DAYS * DAY) {
      gaps.push([pts[i - 1], pts[i]]);
      runs.push([]);
    }
    runs.at(-1).push(pts[i]);
  }
  return { runs, gaps };
};

const SERIES = cappers
  .map((c) => ({
    capper: c,
    color: accentOf(c).chart,
    points: c.history.map(([d, v]) => ({ t: toTime(d), v })),
  }));

const LAST_T = Math.max(...SERIES.map((s) => s.points.at(-1).t));
const LATEST_YEAR = new Date(LAST_T).getFullYear();

// The year starts from the Dec 31 total, so it has a line to draw from Jan 1
const RANGES = [
  { id: "all", label: "All time", start: -Infinity },
  { id: "year", label: String(LATEST_YEAR), start: new Date(LATEST_YEAR, 0, 0).getTime() },
  { id: "90d", label: "90 days", start: LAST_T - 90 * DAY },
];

/** Draws the lines in once, the first time the chart scrolls into view. */
const useSeenOnce = (ref) => {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setSeen(true),
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, seen]);
  return seen;
};

const UnitsChart = () => {
  const wrapRef = useRef(null);
  const [width, setWidth] = useState(720);
  const [rangeId, setRangeId] = useState("all");
  const [hoverT, setHoverT] = useState(null);
  const drawn = useSeenOnce(wrapRef);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    // Measure straight away so the first paint is already the right width
    setWidth(el.clientWidth);
    const ro = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const compact = width < 560;
  const H = compact ? 260 : 340;
  const M = { top: 18, right: compact ? 84 : 128, bottom: 30, left: compact ? 48 : 52 };
  const innerW = Math.max(width - M.left - M.right, 10);
  const innerH = H - M.top - M.bottom;

  const chart = useMemo(() => {
    const { start } = RANGES.find((r) => r.id === rangeId);
    const ranged = Number.isFinite(start);

    // In a ranged view each line starts at the left edge with the value it
    // carried into the range, so the chart shows the change across it.
    const series = SERIES.map((s) => {
      const inside = s.points.filter((p) => p.t >= start);
      const carried = ranged ? valueAt(s.points, start) : null;
      const pts =
        carried != null && (inside[0]?.t ?? Infinity) > start
          ? [{ t: start, v: carried }, ...inside]
          : inside;
      return { ...s, pts };
    }).filter((s) => s.pts.length > 1);

    const all = series.flatMap((s) => s.pts);
    const tMin = Math.min(...all.map((p) => p.t));
    // A little headroom either side of the data, always including zero, with
    // only the round ticks that fall inside it
    const lo = Math.min(0, ...all.map((p) => p.v));
    const hi = Math.max(0, ...all.map((p) => p.v));
    const pad = (hi - lo) * 0.06;
    const yMin = lo < 0 ? lo - pad : 0;
    const yMax = hi + pad;
    const ticks = niceTicks(yMin, yMax).filter((v) => v >= yMin && v <= yMax);

    const x = (t) => M.left + ((t - tMin) / (LAST_T - tMin || 1)) * innerW;
    const y = (v) => M.top + (1 - (v - yMin) / (yMax - yMin || 1)) * innerH;

    // Month ticks, thinned so labels never collide
    const months = [];
    const d = new Date(tMin);
    d.setDate(1);
    d.setMonth(d.getMonth() + 1);
    while (d.getTime() <= LAST_T) {
      months.push(d.getTime());
      d.setMonth(d.getMonth() + 1);
    }
    const every = Math.max(1, Math.ceil(months.length / Math.max(2, Math.floor(innerW / 78))));
    const xTicks = months.filter((_, i) => i % every === 0);

    // End labels, nudged apart when two lines finish close together
    const ends = series
      .map((s) => ({ id: s.capper.id, y: y(s.pts.at(-1).v) }))
      .sort((a, b) => a.y - b.y);
    for (let i = 1; i < ends.length; i++) {
      if (ends[i].y - ends[i - 1].y < 34) ends[i].y = ends[i - 1].y + 34;
    }
    const endY = Object.fromEntries(ends.map((e) => [e.id, e.y]));

    const times = [...new Set(all.map((p) => p.t))].sort((a, b) => a - b);

    return { series, ticks, xTicks, x, y, tMin, endY, times };
    // M, innerW and innerH all follow from width
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rangeId, width]);

  const { series, ticks, xTicks, x, y, tMin, endY, times } = chart;

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const t = tMin + ((e.clientX - rect.left - M.left) / innerW) * (LAST_T - tMin);
    // Snap to the nearest day with a result
    let best = times[0];
    for (const tt of times) if (Math.abs(tt - t) < Math.abs(best - t)) best = tt;
    setHoverT(best);
  };

  const hover =
    hoverT == null
      ? null
      : series
          .map((s) => ({ s, v: postedValueAt(s.pts, hoverT) }))
          .filter((h) => h.v != null);
  const hoverX = hoverT == null ? 0 : x(hoverT);
  const tipLeft = Math.min(Math.max(hoverX, 90), width - 90);

  // Month-end values for the screen reader table
  const table = useMemo(() => {
    const rows = new Map();
    SERIES.forEach((s) =>
      s.points.forEach((p) => {
        const key = new Date(p.t).toLocaleDateString("en-US", { month: "long", year: "numeric" });
        rows.set(key, { ...(rows.get(key) ?? {}), [s.capper.id]: p.v });
      }),
    );
    return [...rows.entries()];
  }, []);

  if (SERIES.length === 0) return null;

  return (
    <div className="card relative overflow-hidden p-5 sm:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <h3 className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-brand-200 uppercase">
            <LineChart size={15} aria-hidden="true" />
            Units over time
          </h3>
          <ul aria-label="Legend" className="flex items-center gap-4">
            {SERIES.map((s) => (
              <li key={s.capper.id} className="flex items-center gap-2 text-sm font-semibold text-ink-muted">
                <span aria-hidden="true" className="h-0.5 w-4 rounded-full" style={{ background: s.color }} />
                {s.capper.name}
              </li>
            ))}
          </ul>
        </div>

        <div
          role="group"
          aria-label="Time range"
          className="inline-flex self-start rounded-xl bg-white/[0.04] p-1 ring-1 ring-line sm:self-auto"
        >
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              aria-pressed={rangeId === r.id}
              onClick={() => setRangeId(r.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                rangeId === r.id
                  ? "bg-brand-500/20 text-ink ring-1 ring-brand-400/30"
                  : "text-ink-subtle hover:text-ink"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div ref={wrapRef} className={`relative mt-6 ${drawn ? "chart-drawn" : ""}`}>
        <svg
          width={width}
          height={H}
          viewBox={`0 0 ${width} ${H}`}
          role="img"
          aria-label={`Running all-time units for ${SERIES.map((s) => s.capper.name).join(" and ")}, by day.`}
          className="block touch-pan-y select-none"
          onPointerMove={onMove}
          onPointerDown={onMove}
          onPointerLeave={() => setHoverT(null)}
        >
          <defs>
            {series.map((s) => (
              <linearGradient key={s.capper.id} id={`fill-${s.capper.id}`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity="0.22" />
                <stop offset="100%" stopColor={s.color} stopOpacity="0" />
              </linearGradient>
            ))}
          </defs>

          {/* Grid and y axis */}
          {ticks.map((v) => (
            <g key={v}>
              <line
                x1={M.left}
                x2={M.left + innerW}
                y1={y(v)}
                y2={y(v)}
                stroke="currentColor"
                className={v === 0 ? "text-white/25" : "text-white/[0.07]"}
                strokeDasharray={v === 0 ? undefined : "2 4"}
              />
              <text
                x={M.left - 10}
                y={y(v)}
                dy="0.32em"
                textAnchor="end"
                className="fill-ink-subtle text-[11px] tabular-nums"
              >
                {v > 0 ? `+${v}` : v < 0 ? `−${Math.abs(v)}` : "0"}u
              </text>
            </g>
          ))}

          {/* x axis */}
          {xTicks.map((t) => {
            const date = new Date(t);
            const label =
              date.getMonth() === 0
                ? `Jan '${String(date.getFullYear()).slice(2)}`
                : date.toLocaleDateString("en-US", { month: "short" });
            return (
              <text
                key={t}
                x={x(t)}
                y={H - 8}
                textAnchor="middle"
                className="fill-ink-subtle text-[11px]"
              >
                {label}
              </text>
            );
          })}

          {/* Series */}
          {series.map((s) => {
            const { runs, gaps } = segment(s.pts);
            const line = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`).join("");
            // The y axis always includes zero, so areas fill down to it
            const base = y(0).toFixed(1);

            return (
              <g key={s.capper.id}>
                {runs.map((run, i) =>
                  run.length > 1 ? (
                    <path
                      key={`a${i}`}
                      d={`${line(run)}L${x(run.at(-1).t).toFixed(1)},${base}L${x(run[0].t).toFixed(1)},${base}Z`}
                      fill={`url(#fill-${s.capper.id})`}
                      className="chart-area"
                    />
                  ) : null,
                )}
                {gaps.map(([a, b], i) => (
                  <path
                    key={`g${i}`}
                    d={line([a, b])}
                    fill="none"
                    stroke={s.color}
                    strokeWidth="1.5"
                    strokeDasharray="3 5"
                    opacity="0.55"
                    className="chart-area"
                  />
                ))}
                {runs.map((run, i) => (
                  <path
                    key={`l${i}`}
                    d={line(run)}
                    pathLength="1"
                    fill="none"
                    stroke={s.color}
                    strokeWidth="2"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    className="chart-line"
                  />
                ))}

                {/* End marker and direct label. The ring keeps pulsing: this is
                    where the next result lands. */}
                <circle
                  cx={x(s.pts.at(-1).t)}
                  cy={y(s.pts.at(-1).v)}
                  r="4.5"
                  fill={s.color}
                  className="chart-pulse"
                />
                <circle
                  cx={x(s.pts.at(-1).t)}
                  cy={y(s.pts.at(-1).v)}
                  r="4.5"
                  fill={s.color}
                  stroke="var(--color-surface-2)"
                  strokeWidth="2"
                />
                <g transform={`translate(${x(s.pts.at(-1).t) + 12},${endY[s.capper.id]})`}>
                  {!compact && (
                    <text dy="-0.35em" className="fill-ink-muted text-[11px] font-semibold">
                      {s.capper.name}
                    </text>
                  )}
                  <text
                    dy={compact ? "0.35em" : "1em"}
                    className="fill-ink font-display text-[13px] font-bold tabular-nums"
                  >
                    {formatUnits(s.pts.at(-1).v)}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Hover crosshair */}
          {hover && (
            <g pointerEvents="none">
              <line
                x1={hoverX}
                x2={hoverX}
                y1={M.top}
                y2={M.top + innerH}
                stroke="currentColor"
                className="text-white/30"
              />
              {hover.map(({ s, v }) => (
                <circle
                  key={s.capper.id}
                  cx={hoverX}
                  cy={y(v)}
                  r="5"
                  fill={s.color}
                  stroke="var(--color-surface-2)"
                  strokeWidth="2"
                />
              ))}
            </g>
          )}
        </svg>

        {hover && hover.length > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 z-10 w-44 -translate-x-1/2 rounded-xl border border-line-strong bg-surface-3/95 p-3 shadow-lift backdrop-blur"
            style={{ left: tipLeft }}
          >
            <p className="text-[11px] font-semibold text-ink-subtle">{fmtDay(hoverT)}</p>
            <ul className="mt-2 flex flex-col gap-1.5">
              {hover.map(({ s, v }) => (
                <li key={s.capper.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 text-ink-muted">
                    <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                    {s.capper.name}
                  </span>
                  <span className="font-display font-bold text-ink tabular-nums">{formatUnits(v)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <p className="mt-3 text-xs text-ink-subtle">
        Each point is a day with results. Some of Gamba's early points cover a
        week. Dashed stretches are breaks with nothing logged.
      </p>

      <table className="sr-only">
        <caption>All-time units at the end of each month</caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            {SERIES.map((s) => (
              <th key={s.capper.id} scope="col">
                {s.capper.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.map(([month, values]) => (
            <tr key={month}>
              <th scope="row">{month}</th>
              {SERIES.map((s) => (
                <td key={s.capper.id}>{s.capper.id in values ? formatUnits(values[s.capper.id]) : "No recap"}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default UnitsChart;
