"use client";

import { useState } from "react";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { SHAPES, SPAIN } from "./PortugalInteractiveMap";
import type { RouteSegment } from "@/types/roteiro";
import { PEAKS, RIVERS, legKm, position, routeKm, toXY } from "@/data/geo";
import type { Transport } from "@/data/regras";

const BAND = { vale: "#4E7A5D", encosta: "#B4652A", planalto: "#8C4A38" } as const;
const DAY = ["#1E5631", "#B4652A", "#2F5D7C"];
const letter = (i: number) => String.fromCharCode(65 + i);

function layout(segments: RouteSegment[]) {
  const pts = segments.map(position);
  // paragens muito afastadas não contam para o zoom: ficam encostadas à margem
  const median = (v: number[]) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)];
  const mx = median(pts.map((p) => p.x)), my = median(pts.map((p) => p.y));
  const dist = pts.map((p) => Math.hypot(p.x - mx, p.y - my));
  const far = dist.map((d) => d > Math.max(12, 3 * median(dist)));
  const near = pts.filter((_, i) => !far[i]);
  const xs = near.map((p) => p.x), ys = near.map((p) => p.y);
  const w = Math.max(14, (Math.max(...xs) - Math.min(...xs)) * 1.5, (Math.max(...ys) - Math.min(...ys)) * 2);
  const h = w * 0.66, u = w / 100;
  const x0 = (Math.min(...xs) + Math.max(...xs) - w) / 2;
  const y0 = (Math.min(...ys) + Math.max(...ys) - h) / 2;
  pts.forEach((p, i) => {
    if (!far[i]) return;
    p.x = Math.min(x0 + w - 5 * u, Math.max(x0 + 5 * u, p.x));
    p.y = Math.min(y0 + h - 7 * u, Math.max(y0 + 5 * u, p.y));
  });
  // afasta marcadores sobrepostos
  for (let n = 0; n < 40; n++)
    pts.forEach((a, i) => pts.slice(i + 1).forEach((b) => {
      const dx = b.x - a.x || 0.01, dy = b.y - a.y || 0.01, d = Math.hypot(dx, dy);
      if (d >= 9 * u) return;
      const k = (9 * u - d) / d / 2;
      a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k;
    }));
  return { pts, far, x0, y0, w, h, u };
}

interface Props {
  regionId: string;
  regionName: string;
  rule: string;
  clientName: string;
  segments: RouteSegment[];
  byDay: RouteSegment[][];
  currentDay: number;
  onDay: (day: number) => void;
  onToggle: (id: string) => void;
  transports: Transport[];
  transport: Transport;
  onTransport: (index: number) => void;
  stats: [string, string][];
  warnings: string[];
  onSubmit: () => void;
  onSwap: (a: string, b: string) => void;
  restrictions: string[];
  checks: [string, boolean][];
  costs: { transport: number; lodging: number; visits: number; cap: number };
}

export function PlanningBoard(p: Props) {
  const [note, setNote] = useState({ id: "", n: 0 });
  const noted = p.segments.find((s) => s.id === note.id);
  const toggle = (id: string) => {
    setNote((v) => ({ id, n: v.n + 1 }));
    p.onToggle(id);
  };
  const { pts, far, x0, y0, w, h, u } = layout(p.segments);
  const route = p.byDay.flat();
  const at = (s: RouteSegment) => pts[p.segments.findIndex((x) => x.id === s.id)];
  const dayIndex = (id: string) => p.byDay.findIndex((l) => l.some((s) => s.id === id));
  const km = w * 2.22 > 120 ? 50 : w * 2.22 > 50 ? 20 : 5;
  const top = Math.max(600, ...route.map((s) => s.altitudeMeters * 1.25));
  const px = (i: number) => 50 + (route.length < 2 ? 270 : (i * 540) / (route.length - 1));
  const py = (m: number) => 150 - (m / top) * 135;
  const total = p.costs.transport + p.costs.lodging + p.costs.visits;
  const bar = ([["Transporte", p.costs.transport, "#2F5D7C"], ["Alojamento", p.costs.lodging, "#8C4A38"], ["Visitas", p.costs.visits, "#1E5631"]] as const);
  const box = "border border-[#C8C1B1] bg-[#FAF8F3]";

  return (
    <section className="space-y-4 sm:space-y-8">
      <div className="border-b border-[#C8C1B1] pb-4">
        <h1 className="font-serif text-2xl font-semibold sm:text-4xl">{p.regionName}</h1>
        <p className="mt-1 text-sm text-[#464E49]">Roteiro para {p.clientName}. {p.rule}.</p>
      </div>

      <div className={box}>
        <div className="p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-serif text-lg font-semibold">Pedido do cliente</h2>
            <p className="text-sm text-[#5E645F]">
              <span className={`font-serif text-2xl font-semibold tabular-nums ${total > p.costs.cap ? "text-[#9E3B2B]" : "text-[#1C2321]"}`}>{total} €</span> de {p.costs.cap} €
            </p>
          </div>
          <div className="mt-3 flex h-3 overflow-hidden bg-[#E4DFD3]">
            {bar.map(([name, value, color]) => (
              <span key={name} className="transition-all" style={{ width: `${(value / Math.max(total, p.costs.cap)) * 100}%`, background: color }} />
            ))}
          </div>
          <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-xs text-[#4B534E]">
            {bar.map(([name, value, color]) => (
              <div key={name} className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5" style={{ background: color }} />
                <dt>{name}</dt>
                <dd className="font-bold tabular-nums">{value} €</dd>
              </div>
            ))}
          </dl>
        </div>
        <ul className="grid grid-cols-2 gap-px border-t border-[#C8C1B1] bg-[#C8C1B1] lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
          {p.checks.map(([label, ok]) => {
            const state = route.length === 0 ? "wait" : ok ? "ok" : "no";
            return (
              <li key={label} className={`flex items-center gap-2 px-2.5 py-2 text-[11px] last:odd:col-span-2 sm:gap-3 sm:px-4 sm:py-3 sm:text-xs lg:last:odd:col-span-1 ${state === "ok" ? "bg-[#EBF2EC]" : state === "no" ? "bg-[#FBECE8]" : "bg-[#F4F1E8]"}`}>
                <span aria-hidden="true" className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 font-bold ${state === "ok" ? "border-[#1E5631] bg-[#1E5631] text-[#FAF8F3]" : state === "no" ? "border-[#9E3B2B] text-[#9E3B2B]" : "border-[#B7AEA0]"}`}>
                  {state === "ok" ? "✓" : state === "no" ? "✕" : ""}
                </span>
                <span className="font-semibold">{label}</span>
                <span className="sr-only">{state === "ok" ? "cumprido" : state === "no" ? "por cumprir" : "por avaliar"}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-8 lg:grid-cols-12">
        <div className="min-w-0 space-y-4 lg:col-span-7">
          <div className={`${box} p-4`}>
            <div className="relative">
            <svg viewBox={`${x0} ${y0} ${w} ${h}`} className="w-full border border-[#C8C1B1] bg-[#E8ECE4]" role="group" aria-label={`Mapa de paragens: ${p.regionName}`}>
              <path d={SPAIN} fill="#EFECE4" stroke="#B7AEA0" vectorEffect="non-scaling-stroke" />
              {Object.entries(SHAPES).map(([id, s]) => (
                <path key={id} d={s.d} fill={id === p.regionId ? "#D3DFD0" : "#E4E6DD"} stroke="#6D7971" vectorEffect="non-scaling-stroke" />
              ))}
              {RIVERS.map(([name, line]) => {
                const r = line.split(",").map(toXY);
                const mid = r[Math.floor(r.length / 2)];
                return (
                  <g key={name} className="pointer-events-none">
                    <polyline points={r.map((q) => `${q.x},${q.y}`).join(" ")} fill="none" stroke="#5B8DB0" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                    <text x={mid.x} y={mid.y - u} fontSize={2.3 * u} fontStyle="italic" fill="#2F5D7C">{name}</text>
                  </g>
                );
              })}
              {PEAKS.map(([name, m, at_]) => {
                const q = toXY(at_);
                if (pts.some((o) => Math.hypot(o.x - q.x, o.y - q.y) < 10 * u)) return null;
                return (
                  <g key={name} className="pointer-events-none">
                    <path d={`M${q.x - 1.8 * u} ${q.y + u}l${1.8 * u} ${-3 * u}l${1.8 * u} ${3 * u}z`} fill="#8C4A38" />
                    <text x={q.x} y={q.y + 3.6 * u} textAnchor="middle" fontSize={2.1 * u} fill="#6B3629">{name} {m} m</text>
                  </g>
                );
              })}
              {p.byDay.map((list, d) => (
                <polyline key={d} points={list.map((s) => `${at(s).x},${at(s).y}`).join(" ")} fill="none" stroke={DAY[d]} strokeWidth="3" strokeDasharray="7 5" vectorEffect="non-scaling-stroke" />
              ))}
              {p.segments.map((s, i) => {
                const d = dayIndex(s.id);
                return (
                  <g key={s.id} role="button" tabIndex={0} aria-pressed={d >= 0} aria-label={s.title} className="cursor-pointer outline-none [&:focus-visible>circle]:stroke-[#1C2321]"
                    onClick={() => toggle(s.id)}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(s.id); } }}>
                    <title>{`${s.title} · ${s.altitudeMeters} m`}</title>
                    <circle cx={pts[i].x} cy={pts[i].y} r={2.9 * u} fill={d >= 0 ? DAY[d] : "#FAF8F3"} stroke={d >= 0 ? "#FAF8F3" : BAND[s.elevationBand]} strokeWidth={0.7 * u} />
                    <text x={pts[i].x} y={pts[i].y + u} textAnchor="middle" fontSize={3 * u} fontWeight="700" fill={d >= 0 ? "#FAF8F3" : "#1C2321"}>{letter(i)}</text>
                    {far[i] && (
                      <text x={pts[i].x} y={pts[i].y + 5.6 * u} textAnchor={far[i] ? (pts[i].x > x0 + w / 2 ? "end" : "start") : "middle"} fontSize={2.3 * u} fontWeight="600" fill="#1C2321" stroke="#FAF8F3" strokeWidth={0.7 * u} paintOrder="stroke">{s.title.split(",")[0]}{far[i] && " (fora do mapa)"}</text>
                    )}
                  </g>
                );
              })}
              <g className="pointer-events-none">
                <line
                  x1={x0 + 4 * u}
                  y1={y0 + h - 4 * u}
                  x2={x0 + 4 * u + Math.min(28 * u, km / 2.22)}
                  y2={y0 + h - 4 * u}
                  stroke="#1C2321"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
                <text
                  x={x0 + 4 * u}
                  y={y0 + h - 6.5 * u}
                  fontSize={2.6 * u}
                  fill="#1C2321"
                >
                  {km} km
                </text>
              </g>
            </svg>
              <style>{`@keyframes note-fade { 0%, 75% { opacity: 1 } 100% { opacity: 0 } }`}</style>
              <p role="status" className="pointer-events-none absolute left-2 top-2 max-w-[80%]">
                {noted && (
                  <span key={note.n} className="block animate-[note-fade_2.8s_ease-out_forwards] border border-[#1C2321] bg-[#FAF8F3] px-3 py-1.5 text-xs font-bold shadow-sm">
                    {letter(p.segments.indexOf(noted))} · {noted.title} · {noted.altitudeMeters} m
                  </span>
                )}
              </p>
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#4B534E]">
              {Object.entries(BAND).map(([name, color]) => (
                <span key={name} className="inline-flex items-center gap-1.5 capitalize">
                  <span className="h-3 w-3 rounded-full border-2" style={{ borderColor: color }} />{name}
                </span>
              ))}
            </div>
          </div>

          <div className={`${box} p-4`}>
            <h2 className="font-serif text-lg font-semibold">Perfil do percurso</h2>
            {route.length < 2 ? (
              <p className="py-2 text-center text-sm text-[#5E645F]">Escolhe pelo menos duas paragens para comparar altitudes.</p>
            ) : (
              <div className="overflow-x-auto"><svg viewBox="0 0 620 180" className="mt-2 w-full min-w-[480px]" aria-label="Perfil altimétrico">
                {[0, 0.5, 1].map((f) => (
                  <g key={f}>
                    <path d={`M40 ${py(top * f)}H610`} stroke="#D6D0C2" strokeDasharray="3 4" />
                    <text x="0" y={py(top * f) + 3} fontSize="10" fill="#5E645F">{Math.round(top * f)} m</text>
                  </g>
                ))}
                <polygon points={`${px(0)},150 ${route.map((s, i) => `${px(i)},${py(s.altitudeMeters)}`).join(" ")} ${px(route.length - 1)},150`} fill="#1E563122" />
                <polyline points={route.map((s, i) => `${px(i)},${py(s.altitudeMeters)}`).join(" ")} fill="none" stroke="#1E5631" strokeWidth="2" />
                {route.map((s, i) => (
                  <g key={s.id}>
                    <circle cx={px(i)} cy={py(s.altitudeMeters)} r="5" fill={DAY[dayIndex(s.id)]} />
                    <text x={px(i)} y={py(s.altitudeMeters) - 10} textAnchor="middle" fontSize="11" fontWeight="700">{s.altitudeMeters} m</text>
                    <text x={px(i)} y="170" textAnchor="middle" fontSize="11">{letter(p.segments.findIndex((x) => x.id === s.id))} · Dia {dayIndex(s.id) + 1}</text>
                  </g>
                ))}
              </svg></div>
            )}
          </div>

          <dl className={`${box} grid grid-cols-2 sm:grid-cols-4`}>
            {p.stats.map(([label, value]) => (
              <div key={label} className="p-3">
                <dt className="text-xs text-[#5E645F]">{label}</dt>
                <dd className="font-serif text-xl font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className={`${box} min-w-0 self-start lg:col-span-5`}>
          <div className="space-y-5 p-3 sm:space-y-6 sm:p-5">
            <div className="grid grid-cols-2 gap-2" role="group" aria-label="Transporte">
              {p.transports.map((t, i) => (
                <button key={t.label} type="button" aria-pressed={p.transport === t} onClick={() => p.onTransport(i)}
                  className={`border p-2.5 text-left text-xs ${p.transport === t ? "border-[#1E5631] bg-[#EBF2EC]" : "border-[#C8C1B1]"}`}>
                  <span className="block font-bold">{t.label}</span>{t.perDayEur} €/dia · {t.maxStopsPerDay} paragens
                </button>
              ))}
            </div>
            <div className="flex gap-2" role="group" aria-label="Dia a planear">
              {p.byDay.map((list, d) => {
                const hours = list.reduce((t, s) => t + s.durationHours, 0);
                return (
                  <button key={d} type="button" aria-pressed={p.currentDay === d + 1} onClick={() => p.onDay(d + 1)}
                    className={`flex-1 border-2 p-2 text-left ${p.currentDay === d + 1 ? "bg-[#FAF8F3]" : "border-transparent bg-[#EFECE4]"}`}
                    style={p.currentDay === d + 1 ? { borderColor: DAY[d] } : undefined}>
                    <span className="block font-serif text-sm font-semibold">Dia {d + 1}</span>
                    <span className="text-[11px] text-[#5E645F]">{list.length} paragens<br />{hours} h · {routeKm(list)} km</span>
                    <span className="mt-1 block h-1 bg-[#D6D0C2]">
                      <span className="block h-full transition-all" style={{ width: `${Math.min(100, (hours / 7) * 100)}%`, background: hours > 7 ? "#9E3B2B" : DAY[d] }} />
                    </span>
                  </button>
                );
              })}
            </div>
            <ul className="divide-y divide-[#E4DFD3] border-y border-[#E4DFD3]">
              {p.segments.map((s, i) => {
                const d = dayIndex(s.id);
                return (
                  <li key={s.id}>
                    <button type="button" aria-pressed={d >= 0} onClick={() => toggle(s.id)} className="flex w-full items-center gap-3 py-2.5 text-left hover:bg-[#F4F1E8]">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold"
                        style={d >= 0 ? { background: DAY[d], borderColor: DAY[d], color: "#FAF8F3" } : { borderColor: BAND[s.elevationBand] }}>
                        {letter(i)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold">{s.title}</span>
                        <span className="block text-xs text-[#5E645F]">{s.altitudeMeters} m · {s.durationHours} h{!s.mobilityFriendly && " · acesso exigente"}</span>
                      </span>
                      <span className="shrink-0 text-sm font-bold tabular-nums">{s.baseCostEur} €</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {route.length > 0 && (
              <div>
                <h2 className="font-serif text-base font-semibold">Ordem das visitas</h2>
                {p.byDay.map((list, d) => (
                  <ol key={d} className="mt-2 border-l-4 pl-3" style={{ borderColor: DAY[d] }}>
                    {list.map((s, i) => (
                      <li key={s.id} className="py-1 text-xs">
                        {i > 0 && <span className="block text-[11px] text-[#5E645F]">↓ cerca de {legKm(list[i - 1], s)} km</span>}
                        <span className="flex items-center justify-between gap-2">
                          <span className="font-semibold">{s.title}</span>
                          <span className="flex shrink-0 gap-1">
                            <button type="button" aria-label={`Antecipar ${s.title}`} disabled={i === 0} onClick={() => p.onSwap(s.id, list[i - 1].id)} className="h-7 w-7 border border-[#C8C1B1] disabled:opacity-30">↑</button>
                            <button type="button" aria-label={`Adiar ${s.title}`} disabled={i === list.length - 1} onClick={() => p.onSwap(s.id, list[i + 1].id)} className="h-7 w-7 border border-[#C8C1B1] disabled:opacity-30">↓</button>
                          </span>
                        </span>
                      </li>
                    ))}
                  </ol>
                ))}
              </div>
            )}
            {route.length > 0 && p.warnings.map((w) => (
              <p key={w} className="flex gap-2 text-xs text-[#8B4B1B]"><AlertTriangle className="h-4 w-4 shrink-0" />{w}</p>
            ))}
          </div>
          <div className="border-t-2 border-dashed border-[#B7AEA0] bg-[#F4F1E8] p-5">
            <button type="button" disabled={route.length === 0} onClick={p.onSubmit}
              className="inline-flex w-full items-center justify-between bg-[#1E5631] px-5 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#FAF8F3] hover:bg-[#1C2321] disabled:opacity-40">
              Submeter roteiro<ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 z-20 -mx-4 flex items-center justify-between gap-3 border-t border-[#1C2321] bg-[#FAF8F3] px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden">
        <p className="text-[11px] text-[#5E645F]">
          <span className={`block font-serif text-lg font-semibold tabular-nums ${total > p.costs.cap ? "text-[#9E3B2B]" : "text-[#1C2321]"}`}>{total} € / {p.costs.cap} €</span>
          {p.checks.filter(([, ok]) => ok && route.length > 0).length} de {p.checks.length} condições
        </p>
        <button type="button" disabled={route.length === 0} onClick={p.onSubmit}
          className="bg-[#1E5631] px-5 py-3 font-mono text-xs font-bold uppercase text-[#FAF8F3] disabled:opacity-40">
          Submeter
        </button>
      </div>
    </section>
  );
}
