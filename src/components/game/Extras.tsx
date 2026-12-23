"use client";

import { useState } from "react";
import { Printer } from "lucide-react";
import { SHAPES } from "./PortugalInteractiveMap";
import { position, routeKm } from "@/data/geo";
import type { RouteSegment } from "@/types/roteiro";

export const REGION_CODES: Record<string, string> = {
  minho: "MIN", douro: "DOU", "serra-da-estrela": "EST", "centro-litoral": "CEN", alentejo: "ALE", algarve: "ALG",
};

export const missionCode = (region: string, client: number, pax: number, days: number) =>
  `${REGION_CODES[region]}-${client + 1}-${pax}-${days}`;

export function parseMission(code: string) {
  const [r, c, p, d] = code.trim().toUpperCase().split("-");
  const regionId = Object.keys(REGION_CODES).find((k) => REGION_CODES[k] === r);
  const client = Number(c) - 1, pax = Number(p), days = Number(d);
  if (!regionId || !Number.isInteger(client) || client < 0 || client > 11 || ![2, 4, 6].includes(pax) || ![1, 2, 3].includes(days)) return null;
  return { regionId, client, pax: pax as 2 | 4 | 6, days };
}

export function MissionCode({ code, onLoad }: { code: string; onLoad: (m: NonNullable<ReturnType<typeof parseMission>>) => void }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);
  const load = () => {
    const m = parseMission(value);
    setError(!m);
    if (m) { onLoad(m); setValue(""); }
  };
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border border-[#C8C1B1] bg-[#FAF8F3] p-4 text-xs">
      <p>Código desta missão: <strong className="font-mono text-base">{code}</strong></p>
      <div className="flex gap-2">
        <input value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => e.key === "Enter" && load()}
          aria-label="Código de missão" placeholder="DOU-5-4-2" className="w-32 border border-[#C8C1B1] bg-white px-2 py-2 font-mono uppercase" />
        <button type="button" onClick={load} className="border border-[#1C2321] px-3 py-2 font-bold">Carregar</button>
      </div>
      {error && <p role="alert" className="w-full text-[#9E3B2B]">Código inválido. Exemplo: DOU-5-4-2.</p>}
    </div>
  );
}

interface Props {
  code: string;
  regionId: string;
  regionName: string;
  clientName: string;
  pax: number;
  total: number;
  cap: number;
  byDay: RouteSegment[][];
  transport: string;
  planB: string;
  solved: boolean;
  needsAccess: boolean;
  ruleBroken: boolean;
  notes: [string, string][];
}

function reaction(p: Props) {
  const all = p.byDay.flat();
  const lines: string[] = [];
  const tired = p.byDay.findIndex((l) => l.reduce((t, s) => t + s.durationHours, 0) > 7);
  const long = p.byDay.findIndex((l) => routeKm(l) > 120);
  if (p.needsAccess && all.some((s) => !s.mobilityFriendly)) lines.push("Houve um local onde parte do grupo não conseguiu chegar.");
  if (tired >= 0) lines.push(`Ao fim do dia ${tired + 1} já só queríamos voltar ao alojamento.`);
  if (long >= 0) lines.push(`No dia ${long + 1} passámos demasiado tempo na estrada.`);
  if (p.byDay.some((l) => l.length === 0)) lines.push("Ficámos um dia sem programa.");
  if (p.total > p.cap) lines.push(`A conta ficou ${p.total - p.cap} € acima do combinado.`);
  lines.push(p.solved ? "Quando surgiu o imprevisto, o plano alternativo resultou." : "O imprevisto apanhou-nos desprevenidos.");
  if (p.ruleBroken) lines.push("Ninguém nos avisou das condições típicas da região.");
  if (lines.length === 1 && p.solved) lines.unshift("O ritmo e o preço corresponderam ao que pedimos.");
  return lines.slice(0, 3).join(" ");
}

function RouteMap({ regionId, byDay }: { regionId: string; byDay: RouteSegment[][] }) {
  const pts = byDay.flat().map(position);
  if (!pts.length) return null;
  const xs = pts.map((q) => q.x), ys = pts.map((q) => q.y);
  const w = Math.max(20, (Math.max(...xs) - Math.min(...xs)) * 1.4, (Math.max(...ys) - Math.min(...ys)) * 2);
  const h = w * 0.6;
  const x0 = (Math.min(...xs) + Math.max(...xs) - w) / 2, y0 = (Math.min(...ys) + Math.max(...ys) - h) / 2;
  return (
    <svg viewBox={`${x0} ${y0} ${w} ${h}`} className="w-full border border-[#C8C1B1]" aria-label="Mapa do percurso">
      <path d={SHAPES[regionId].d} fill="#DCE3DA" stroke="#6D7971" vectorEffect="non-scaling-stroke" />
      <polyline points={pts.map((q) => `${q.x},${q.y}`).join(" ")} fill="none" stroke="#1E5631" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      {pts.map((q, i) => (
        <g key={i}>
          <circle cx={q.x} cy={q.y} r={w / 45} fill="#1E5631" />
          <text x={q.x} y={q.y + w / 120} textAnchor="middle" fontSize={w / 40} fill="#fff">{i + 1}</text>
        </g>
      ))}
    </svg>
  );
}

const CRITERIA = ["Clareza", "Adequação ao cliente", "Argumento geográfico"];

export function DeliveryExtras(p: Props) {
  const [scores, setScores] = useState<Record<string, number>>({});
  let n = 0;
  return (
    <div className="my-6 space-y-6">
      <style>{`@media print { body * { visibility: hidden } #proposta, #proposta * { visibility: visible } #proposta { position: absolute; left: 0; top: 0; width: 100% } }`}</style>

      <blockquote className="border-l-4 border-[#B4652A] bg-[#F4F1E8] p-4">
        <p className="font-serif text-lg">«{reaction(p)}»</p>
        <footer className="mt-1 text-xs text-[#5E645F]">{p.clientName}, depois da viagem</footer>
      </blockquote>

      <fieldset className="border border-[#C8C1B1] p-4">
        <legend className="px-1 font-serif font-semibold">Avaliação dos colegas</legend>
        {CRITERIA.map((c) => (
          <div key={c} className="flex items-center justify-between gap-3 py-1 text-xs">
            <span>{c}</span>
            <span className="flex gap-1">
              {[1, 2, 3, 4].map((v) => (
                <button key={v} type="button" aria-label={`${c}: ${v}`} aria-pressed={scores[c] === v} onClick={() => setScores((s) => ({ ...s, [c]: v }))}
                  className={`h-8 w-8 border font-bold ${scores[c] === v ? "border-[#1E5631] bg-[#1E5631] text-white" : "border-[#C8C1B1]"}`}>{v}</button>
              ))}
            </span>
          </div>
        ))}
      </fieldset>

      <article id="proposta" className="space-y-4 border border-[#C8C1B1] bg-white p-5 text-sm text-[#1C2321]">
        <header className="flex flex-wrap items-end justify-between gap-2 border-b border-[#1C2321] pb-2">
          <div>
            <h3 className="font-serif text-2xl font-semibold">{p.regionName}: {p.byDay.length} {p.byDay.length === 1 ? "dia" : "dias"}</h3>
            <p className="text-xs">Proposta para {p.clientName} · {p.pax} pessoas · {p.code}</p>
          </div>
          <p className="font-serif text-2xl font-semibold">{Math.round(p.total / p.pax)} € <span className="text-xs">por pessoa</span></p>
        </header>
        <RouteMap regionId={p.regionId} byDay={p.byDay} />
        {p.byDay.map((list, d) => (
          <section key={d}>
            <h4 className="font-serif font-semibold">Dia {d + 1}</h4>
            <ul>{list.map((s) => { n += 1; return <li key={s.id}>{n}. {s.title}: {s.description}</li>; })}</ul>
          </section>
        ))}
        <p>Transporte: {p.transport}. Plano B: {p.planB}.</p>
        {p.notes.map(([title, text]) => (
          <p key={title}><strong>{title}:</strong> {text}</p>
        ))}
        {Object.keys(scores).length > 0 && <p><strong>Colegas (1 a 4):</strong> {Object.entries(scores).map(([c, v]) => `${c} ${v}`).join(" · ")}</p>}
        <p className="text-[11px] text-[#5E645F]">Simulação pedagógica: preços e distâncias não são reais.</p>
      </article>

      <button type="button" onClick={() => window.print()} className="inline-flex w-full items-center justify-center gap-2 bg-[#1C2321] px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-white">
        <Printer className="h-4 w-4" /> Imprimir ou guardar em PDF
      </button>
    </div>
  );
}
