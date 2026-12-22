"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ChevronRight,
  Clock,
  Coins,
  Compass,
  Copy,
  Dices,
  Mountain,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Square,
  Users,
} from "lucide-react";
import {
  PAX_OPTIONS,
  PortugalInteractiveMap,
  type PaxOption,
} from "./PortugalInteractiveMap";
import { REGION_CLIENTS as CLIENTS, REGION_DATA } from "@/data/regioes";
import {
  GROUP_RULES,
  REGION_RULES,
  getChallengeWarnings,
} from "@/data/regras";
import {
  buildProposal,
  calculateBaseIndicators,
  getComplianceWarnings,
} from "@/lib/roteiroEngine";
import type { GamePhase, Indicators, RouteSegment } from "@/types/roteiro";

const INDICATOR_META: {
  key: keyof Indicators;
  label: string;
  icon: typeof Clock;
}[] = [
  { key: "time", label: "Tempo", icon: Clock },
  { key: "budget", label: "Orçamento", icon: Coins },
  { key: "effort", label: "Esforço", icon: Mountain },
  { key: "interest", label: "Interesse", icon: Sparkles },
];

interface PortugalRegionItem {
  id: string;
  name: string;
  tagline: string;
  coords: string;
  active: boolean;
  clientOffset: number;
}

const PORTUGAL_REGIONS: PortugalRegionItem[] = [
  {
    id: "minho",
    name: "Minho",
    tagline: "Vales encaixados, Peneda-Gerês e património minhoto",
    coords: "41°42'N 08°25'W",
    active: true,
    clientOffset: 1,
  },
  {
    id: "douro",
    name: "Douro",
    tagline: "Socalcos vitícolas, encostas fluviais e miradouros",
    coords: "41°09'N 07°47'W",
    active: true,
    clientOffset: 4,
  },
  {
    id: "serra-da-estrela",
    name: "Serra da Estrela",
    tagline: "Maciço glaciar, hipsometria até 1993 m e neve",
    coords: "40°19'N 07°36'W",
    active: true,
    clientOffset: 0,
  },
  {
    id: "centro-litoral",
    name: "Centro & Litoral",
    tagline: "Pinhal, lagoas, calcários e frente atlântica",
    coords: "39°45'N 08°48'W",
    active: true,
    clientOffset: 2,
  },
  {
    id: "alentejo",
    name: "Alentejo",
    tagline: "Planície, montado, barragens e costa sudoeste",
    coords: "38°34'N 07°54'W",
    active: true,
    clientOffset: 7,
  },
  {
    id: "algarve",
    name: "Algarve",
    tagline: "Barrocal, serra meridional e arribas calcárias",
    coords: "37°06'N 07°56'W",
    active: true,
    clientOffset: 9,
  },
];

function TopoBackdrop() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 700"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none fixed inset-0 h-full w-full opacity-35"
    >
      <g fill="none" stroke="#B7AEA0" strokeWidth="1">
        <path d="M-40 560 C 210 470, 390 610, 680 460 S 1060 320, 1260 390" />
        <path d="M-40 480 C 240 370, 440 520, 720 350 S 1080 210, 1260 290" />
        <path d="M-40 390 C 260 280, 480 410, 760 250 S 1090 130, 1260 190" />
        <circle cx="980" cy="140" r="84" strokeDasharray="3 6" />
        <path d="M980 48 V232 M888 140 H1072" strokeOpacity="0.55" />
      </g>
    </svg>
  );
}

function ElevationProfile({ segments }: { segments: RouteSegment[] }) {
  if (segments.length === 0) {
    return (
      <div className="flex h-28 items-center justify-center border border-dashed border-[#B7AEA0] bg-[#F7F5EF] px-4 text-center font-mono text-xs text-[#5E645F]">
        Seleciona pelo menos 1 segmento para traçar o perfil altimétrico.
      </div>
    );
  }

  const maxAlt = 2100;
  const width = 400;
  const height = 96;
  const step = segments.length > 1 ? width / (segments.length - 1) : width;

  const points = segments
    .map((s, i) => {
      const x = segments.length === 1 ? width / 2 : i * step;
      const y = height - (s.altitudeMeters / maxAlt) * (height - 16) - 8;
      return `${x},${y}`;
    })
    .join(" ");

  const areaPoints =
    segments.length === 1
      ? `${width / 2 - 30},${height} ${width / 2},${
          height - (segments[0].altitudeMeters / maxAlt) * (height - 16) - 8
        } ${width / 2 + 30},${height}`
      : `0,${height} ${points} ${width},${height}`;

  return (
    <div className="border border-[#C8C1B1] bg-[#FAF8F3] p-4">
      <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-[#5E645F]">
        <span>Corte altimétrico</span>
        <span>Escala 0–2100 m</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-24 w-full overflow-visible"
        aria-label="Perfil altimétrico do roteiro selecionado"
      >
        <line
          x1="0"
          y1="24"
          x2={width}
          y2="24"
          stroke="#D6D0C2"
          strokeDasharray="3 3"
        />
        <line
          x1="0"
          y1="56"
          x2={width}
          y2="56"
          stroke="#D6D0C2"
          strokeDasharray="3 3"
        />
        <polygon points={areaPoints} fill="rgba(30, 86, 49, 0.14)" />
        {segments.length > 1 && (
          <polyline
            points={points}
            fill="none"
            stroke="#1E5631"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {segments.map((s, i) => {
          const x = segments.length === 1 ? width / 2 : i * step;
          const y = height - (s.altitudeMeters / maxAlt) * (height - 16) - 8;
          return (
            <g key={s.id}>
              <circle cx={x} cy={y} r="4.5" fill="#1C2321" />
              <text
                x={x}
                y={Math.max(10, y - 9)}
                textAnchor="middle"
                className="fill-[#1C2321] font-mono text-[10px] font-bold"
              >
                {s.altitudeMeters}m
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function HypsometricMap({
  regionName,
  segments,
  selectedIds,
  onToggle,
}: {
  regionName: string;
  segments: RouteSegment[];
  selectedIds: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <div className="relative overflow-hidden border border-[#C8C1B1] bg-[#E5E8DF] p-3.5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#3A433D]">
        <span>Carta hipsométrica · {regionName}</span>
        <div className="flex items-center gap-3 normal-case tracking-normal">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 bg-[#B8D0BE] ring-1 ring-[#4E7A5D]" />
            Vale
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 bg-[#DFC79C] ring-1 ring-[#9A7437]" />
            Encosta
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 bg-[#CFA494] ring-1 ring-[#8C4A38]" />
            Planalto
          </span>
        </div>
      </div>

      <svg
        viewBox="0 0 100 80"
        className="h-56 w-full border border-[#B7AEA0] bg-[#D5DFD5] sm:h-64"
        aria-label="Mapa esquemático com faixas altimétricas da região"
      >
        <ellipse cx="48" cy="42" rx="42" ry="30" fill="#B8D0BE" />
        <ellipse cx="48" cy="42" rx="28" ry="20" fill="#DFC79C" />
        <ellipse cx="48" cy="40" rx="15" ry="11" fill="#CFA494" />

        {segments.map((s) => {
          const order = selectedIds.indexOf(s.id);
          const active = order >= 0;
          return (
            <g
              key={s.id}
              className="cursor-pointer"
              onClick={() => onToggle(s.id)}
            >
              <circle
                cx={s.mapX}
                cy={s.mapY}
                r={active ? 4.4 : 3}
                fill={active ? "#1E5631" : "#1C2321"}
                stroke="#FAF8F3"
                strokeWidth="1.2"
              />
              {active && (
                <text
                  x={s.mapX}
                  y={s.mapY + 1.4}
                  textAnchor="middle"
                  className="pointer-events-none fill-white font-mono text-[3.8px] font-bold"
                >
                  {order + 1}
                </text>
              )}
              <text
                x={s.mapX}
                y={s.mapY - 4.8}
                textAnchor="middle"
                className="pointer-events-none fill-[#1C2321] font-mono text-[3px] font-bold"
              >
                {s.title.split(" ")[0]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function RoteiroStage() {
  const [phase, setPhase] = useState<GamePhase>("intro");
  const [selectedRegionId, setSelectedRegionId] =
    useState<string>("serra-da-estrela");
  const [clientIndex, setClientIndex] = useState<number>(0);
  const [paxFilter, setPaxFilter] = useState<PaxOption>(2);
  const [activePax, setActivePax] = useState<number>(2);
  const [spinning, setSpinning] = useState(false);
  const [rouletteLabel, setRouletteLabel] = useState<string>("");

  const [tearing, setTearing] = useState(false);
  const [dayFilter, setDayFilter] = useState(2);
  const [activeDays, setActiveDays] = useState(2);
  const [currentDay, setCurrentDay] = useState(1);
  const [dayOf, setDayOf] = useState<Record<string, number>>({});
  const [transportIndex, setTransportIndex] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [incidentId, setIncidentId] = useState<string>(
    REGION_DATA["serra-da-estrela"].events[0].id
  );
  const [chosenOptionId, setChosenOptionId] = useState<string>("");
  const [geographyNote, setGeographyNote] = useState("");
  const [tourismNote, setTourismNote] = useState("");
  const [copied, setCopied] = useState(false);

  const [secondsLeft, setSecondsLeft] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    if (secondsLeft <= 0) {
      setTimerRunning(false);
      return;
    }
    const id = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [timerRunning, secondsLeft]);

  const selectedRegion =
    PORTUGAL_REGIONS.find((r) => r.id === selectedRegionId) ??
    PORTUGAL_REGIONS[2];

  const { segments: regionSegments, events: regionEvents } =
    REGION_DATA[selectedRegion.id];

  const rawClient = CLIENTS[clientIndex] ?? CLIENTS[0];
  const previewPax = paxFilter;

  const paxScale = useMemo(() => {
    const basePax = Math.max(1, rawClient.partySize);
    return Math.max(0.75, Math.min(2.2, activePax / basePax));
  }, [activePax, rawClient.partySize]);

  const previewScale = Math.max(
    0.75,
    Math.min(2.2, previewPax / Math.max(1, rawClient.partySize))
  );
  const previewCap =
    Math.round((rawClient.budgetCapEur * previewScale * dayFilter) / rawClient.days / 10) * 10;

  const client = useMemo(
    () => ({
      ...rawClient,
      partySize: activePax,
      days: activeDays,
      budgetCapEur: Math.round((rawClient.budgetCapEur * paxScale * activeDays) / rawClient.days / 10) * 10,
    }),
    [rawClient, activePax, paxScale, activeDays]
  );

  const transports = (GROUP_RULES[activePax] ?? GROUP_RULES[2]).transports;
  const transport = transports[transportIndex] ?? transports[0];
  const transportCost = transport.perDayEur * client.days;
  // O motor avalia as paragens contra o orçamento que sobra depois do transporte.
  const lodgingCost = (client.days - 1) * activePax * 35; // simulado
  const fixedCost = transportCost + lodgingCost;
  const engineClient = useMemo(
    () => ({ ...client, budgetCapEur: client.budgetCapEur - fixedCost }),
    [client, fixedCost]
  );

  const scaledSegments = useMemo(
    () =>
      regionSegments.map((s) => ({
        ...s,
        baseCostEur: Math.round(s.baseCostEur * paxScale),
      })),
    [regionSegments, paxScale]
  );

  const orderedIds = useMemo(
    () => [...selectedIds].sort((a, b) => dayOf[a] - dayOf[b]),
    [selectedIds, dayOf]
  );

  const selectedSegments = useMemo(
    () =>
      orderedIds
        .map((id) => scaledSegments.find((s) => s.id === id))
        .filter((s): s is RouteSegment => Boolean(s)),
    [orderedIds, scaledSegments]
  );

  const base = useMemo(
    () => calculateBaseIndicators(engineClient, selectedSegments),
    [engineClient, selectedSegments]
  );

  const byDay = Array.from({ length: client.days }, (_, i) =>
    selectedSegments.filter((x) => dayOf[x.id] === i + 1)
  );
  const challengeWarnings = getChallengeWarnings(
    selectedRegion.id, activePax, client.days, selectedSegments, transport, byDay
  );
  const baseWarnings = [
    ...getComplianceWarnings(engineClient, selectedSegments, base.subtotalEur),
    ...challengeWarnings,
  ];

  const incident = useMemo(
    () =>
      regionEvents.find((e) => e.id === incidentId) ?? regionEvents[0],
    [regionEvents, incidentId]
  );

  const chosenOption = useMemo(() => {
    const found = incident.options.find((o) => o.id === chosenOptionId);
    return found && { ...found, extraCostEur: Math.round(found.extraCostEur * paxScale) };
  }, [incident, chosenOptionId, paxScale]);

  const engineProposal = useMemo(() => {
    if (!chosenOption) return null;
    return buildProposal({
      client: engineClient,
      segments: selectedSegments,
      incident,
      option: chosenOption,
      justification: { geographyNote, tourismNote },
    });
  }, [
    engineClient,
    selectedSegments,
    incident,
    chosenOption,
    geographyNote,
    tourismNote,
  ]);

  const proposal = engineProposal && {
    ...engineProposal,
    estimatedTotalEur: engineProposal.estimatedTotalEur + fixedCost,
    complianceWarnings: [...engineProposal.complianceWarnings, ...challengeWarnings],
    causeEffectChain: [
      ...engineProposal.causeEffectChain,
      {
        cause: `Grupo de ${activePax} pax com ${transport.label.toLowerCase()}`,
        effect: `${transportCost} € de transporte. ${transport.note}`,
      },
      {
        cause: `Roteiro de ${client.days} dia(s)`,
        effect: lodgingCost ? `${lodgingCost} € de alojamento.` : "Sem custo de alojamento.",
      },
    ],
  };

  const handleSelectRegion = (reg: PortugalRegionItem) => {
    setSelectedRegionId(reg.id);
    setClientIndex(reg.clientOffset % CLIENTS.length);
  };

  const toggleSegment = (id: string) => {
    if (!selectedIds.includes(id)) setDayOf((prev) => ({ ...prev, [id]: currentDay }));
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const acceptCurrentOrder = (forcedPax?: number) => {
    if (!selectedRegion.active) return;
    setActivePax(forcedPax ?? previewPax);
    setTransportIndex(0);
    setActiveDays(dayFilter);
    setCurrentDay(1);
    setDayOf({});
    setSelectedIds([]);
    setChosenOptionId("");
    setGeographyNote("");
    setTourismNote("");
    setSecondsLeft(60);
    setTimerRunning(false);
    const randomIncident =
      regionEvents[
        Math.floor(Math.random() * regionEvents.length)
      ];
    setIncidentId(randomIncident.id);
    setPhase("planning");
  };

  const tearAndAccept = () => {
    if (tearing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      acceptCurrentOrder();
      return;
    }
    setTearing(true);
    window.setTimeout(() => {
      setTearing(false);
      acceptCurrentOrder();
      window.scrollTo({ top: 0 });
    }, 1500);
  };

  const spinRoulette = () => {
    if (spinning) return;
    setSpinning(true);
    let ticks = 0;
    const totalTicks = 12;
    const interval = window.setInterval(() => {
      ticks += 1;
      const sampleRegion =
        PORTUGAL_REGIONS[Math.floor(Math.random() * PORTUGAL_REGIONS.length)];
      const sampleClientIdx = Math.floor(Math.random() * CLIENTS.length);
      const samplePax =
        PAX_OPTIONS[Math.floor(Math.random() * PAX_OPTIONS.length)];

      setSelectedRegionId(sampleRegion.id);
      setClientIndex(sampleClientIdx);
      setPaxFilter(samplePax);
      setRouletteLabel(
        `${sampleRegion.name} · ${CLIENTS[sampleClientIdx].code} · ${samplePax} pax`
      );

      if (ticks >= totalTicks) {
        window.clearInterval(interval);
        setSpinning(false);
        setActivePax(samplePax);
        const sampleDays = 1 + Math.floor(Math.random() * 3);
        setDayFilter(sampleDays);
        setActiveDays(sampleDays);
      }
    }, 90);
  };

  const resetAll = () => {
    setTimerRunning(false);
    setSecondsLeft(60);
    setSelectedIds([]);
    setChosenOptionId("");
    setGeographyNote("");
    setTourismNote("");
    setCopied(false);
    setPhase("intro");
  };

  const copySummary = async () => {
    if (!proposal) return;
    const text = [
      `PROPOSTA DE ROTEIRO · ${selectedRegion.name.toUpperCase()}`,
      `Cliente: ${client.name} (${client.partySize} pax)`,
      `Orçamento estimado: ${proposal.estimatedTotalEur} € / orçamento ${client.budgetCapEur} €`,
      ...byDay.map((list, i) => `Dia ${i + 1}: ${list.map((s) => s.title).join(" -> ") || "-"}`),
      `Alojamento: ${lodgingCost} €`,
      `Transporte: ${transport.label} (${transportCost} €)`,
      `Imprevisto: ${incident.title}`,
      `Plano B: ${chosenOption?.label ?? "-"}`,
      "",
      `Justificação geográfica: ${geographyNote}`,
      `Justificação turística: ${tourismNote}`,
      "",
      "Cadeia causa -> efeito:",
      ...proposal.causeEffectChain.map((c) => `- ${c.cause} => ${c.effect}`),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const barIndicators =
    phase === "delivery" && proposal ? proposal.indicators : base.indicators;

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-clip bg-[#EFECE4] text-[#1C2321]">
      <TopoBackdrop />

      {phase !== "intro" && (
        <header className="z-20 sm:sticky sm:top-0 border-b border-[#C8C1B1] bg-[#FAF8F3]/95 backdrop-blur-sm">
          <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5">
              <div className="flex items-center gap-2.5 font-mono text-xs text-[#1C2321]">
                <span className="border border-[#1C2321] bg-[#1C2321] px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] text-[#FAF8F3]">
                  {rawClient.code}
                </span>
                <span className="font-semibold">
                  {client.name} · {client.partySize} pax
                </span>
              </div>
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1.5 border border-[#B7AEA0] bg-[#EFECE4] px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#1C2321] transition hover:border-[#1C2321]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Novo pedido
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {INDICATOR_META.map(({ key, label, icon: Icon }) => {
                const value = barIndicators[key];
                const low = value < 50;
                return (
                  <div
                    key={key}
                    className={`border px-3 py-2 ${
                      low
                        ? "border-[#9E3B2B] bg-[#FBECE8]"
                        : "border-[#D6D0C2] bg-[#EFECE4]/70"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 font-mono text-[10px] uppercase tracking-wider">
                      <span className="inline-flex items-center gap-1 text-[#4B534E]">
                        <Icon className="h-3.5 w-3.5" />
                        {label}
                      </span>
                      <span className="font-bold tabular-nums text-[#1C2321]">
                        {value}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1 overflow-hidden bg-[#D6D0C2]">
                      <div
                        className={`h-full transition-all duration-300 ${
                          low ? "bg-[#9E3B2B]" : "bg-[#1E5631]"
                        }`}
                        style={{ width: `${value}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </header>
      )}

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {phase === "intro" && (
          <section className="mx-auto max-w-6xl space-y-6">
            <div className="border-b border-[#C8C1B1] pb-5">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#5C6F7B]">
                <Compass className="h-3.5 w-3.5 text-[#1E5631]" />
                Agência de Receção Turística · {selectedRegion.coords}
              </div>

              <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-[#1C2321] sm:text-5xl">
                Roteiro à Medida
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#464E49]">
                Seleciona a região no mapa, ajusta a escala de grupo e aceita a
                requisição ativa para montar o percurso.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="flex min-w-0 flex-col gap-4 lg:col-span-7">
                <PortugalInteractiveMap
                  regions={PORTUGAL_REGIONS}
                  selectedId={selectedRegionId}
                  paxFilter={paxFilter}
                  dayFilter={dayFilter}
                  onDaysChange={setDayFilter}
                  onSelect={handleSelectRegion}
                  onPaxChange={setPaxFilter}
                />

                <div className="flex flex-col gap-3 border border-[#C8C1B1] bg-[#FAF8F3] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#5E645F]">
                      Sorteio de missão
                    </p>
                    <p className="mt-1 font-mono text-xs text-[#4B534E]">
                      {spinning
                        ? rouletteLabel
                        : "Seleciona região, requisição e escala num giro."}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={spinning}
                    onClick={spinRoulette}
                    className="inline-flex shrink-0 items-center justify-center gap-2 border border-[#1C2321] bg-[#1C2321] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#FAF8F3] transition hover:border-[#1E5631] hover:bg-[#1E5631] disabled:opacity-60"
                  >
                    <Dices
                      className={`h-4 w-4 ${spinning ? "animate-spin" : ""}`}
                    />
                    {spinning ? "A sortear..." : "Sortear missão"}
                  </button>
                </div>
              </div>

              <div className="min-w-0 lg:col-span-5">
                <article className="flex h-full flex-col">
                  <style>{`
                    @keyframes tear-trail { from { width: 0 } to { width: 100% } }
                    @keyframes tear-stub {
                      0% { transform: none; opacity: 1 }
                      60% { transform: translateY(5px) rotate(-3deg); opacity: 1 }
                      100% { transform: translateY(90px) rotate(-10deg); opacity: 0 }
                    }
                  `}</style>
                  <div className="flex-1 border border-b-0 border-[#C8C1B1] bg-[#FAF8F3] p-5">
                    <div className="flex items-center justify-between border-b border-dashed border-[#C8C1B1] pb-3 font-mono text-[11px] text-[#5E645F]">
                      <span className="font-bold text-[#1C2321]">
                        {rawClient.code} · {selectedRegion.name}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-[#1E5631]" />
                        {previewPax} pax · {dayFilter}d
                      </span>
                    </div>
                    <h2 className="mt-4 font-serif text-2xl font-semibold leading-snug text-[#1C2321]">
                      {rawClient.name}
                    </h2>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#4B534E] sm:text-sm">
                      {rawClient.summary}
                    </p>

                    <div className="mt-3 space-y-2 border-t border-[#E4DFD3] pt-3 text-xs text-[#2B332E]">
                      {(
                        [
                          ["Cliente", rawClient.restrictions],
                          ["Região", [REGION_RULES[selectedRegion.id].text]],
                          ["Grupo e duração", [
                            `${previewPax} pax: ${GROUP_RULES[previewPax].challenge}`,
                            dayFilter === 1 ? "1 dia: escolher o essencial" : `${dayFilter} dias: ${dayFilter - 1} noite(s) de alojamento`,
                          ]],
                        ] as [string, string[]][]
                      ).map(([title, items]) => (
                        <div key={title}>
                          <h3 className="mb-1 font-serif text-sm font-semibold">{title}</h3>
                          <ul className="space-y-1">
                            {items.map((r) => (
                              <li key={r} className="flex items-start gap-2">
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#B4652A]" />
                                <span>{r}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setClientIndex((i) => (i + 1) % CLIENTS.length)}
                      className="group mt-4 inline-flex w-full items-center justify-center gap-2 border border-dashed border-[#1E5631] px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#1E5631] transition hover:border-solid hover:bg-[#EBF2EC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B4652A] active:translate-y-px"
                    >
                      <RefreshCw aria-hidden="true" className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-180" />
                      Outro pedido
                    </button>
                  </div>

                  {tearing && (
                    <div aria-hidden="true" className="relative z-20 h-0">
                      <span className="absolute left-0 top-[-1px] h-1 animate-[tear-trail_0.9s_linear_forwards] bg-[#EFECE4]" />
                    </div>
                  )}
                  <div
                    className={`relative origin-top-right border border-t-2 border-[#C8C1B1] border-t-[#B7AEA0] bg-[#F4F1E8] p-5 [border-top-style:dashed] ${
                      tearing ? "animate-[tear-stub_1.5s_ease-in_forwards]" : ""
                    }`}
                  >
                    <span aria-hidden="true" className="absolute -left-2 -top-2 h-4 w-4 rounded-full border border-[#C8C1B1] bg-[#EFECE4]" />
                    <span aria-hidden="true" className="absolute -right-2 -top-2 h-4 w-4 rounded-full border border-[#C8C1B1] bg-[#EFECE4]" />
                    <div className="mb-3 flex items-baseline justify-between font-mono text-xs">
                      <span className="uppercase tracking-wider text-[#5E645F]">
                        Orçamento
                      </span>
                      <span className="text-base font-bold text-[#1C2321]">
                        {previewCap} €
                      </span>
                    </div>

                    {selectedRegion.active ? (
                      <button
                        type="button"
                        onClick={tearAndAccept}
                        disabled={tearing}
                        className="inline-flex w-full items-center justify-between border border-[#1E5631] bg-[#1E5631] px-4 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#FAF8F3] transition hover:border-[#1C2321] hover:bg-[#1C2321]"
                      >
                        <span>Aceitar pedido</span>
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedRegionId("serra-da-estrela");
                          setClientIndex(0);
                        }}
                        className="inline-flex w-full items-center justify-between border border-[#B4652A] bg-[#FAF8F3] px-4 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#8B4B1B] transition hover:bg-[#B4652A]/10"
                      >
                        <span>Região em breve · Abrir Serra da Estrela</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </article>
              </div>
            </div>
          </section>
        )}

        {phase === "planning" && (
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="min-w-0 space-y-4 lg:col-span-7">
              <HypsometricMap
                regionName={selectedRegion.name}
                segments={scaledSegments}
                selectedIds={orderedIds}
                onToggle={toggleSegment}
              />
              <ElevationProfile segments={selectedSegments} />

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="border border-[#C8C1B1] bg-[#FAF8F3] p-3 text-center">
                  <p className="font-mono text-[10px] uppercase text-[#5E645F]">
                    Linha reta
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-bold tabular-nums">
                    {base.straightKm.toFixed(1)} km
                  </p>
                </div>
                <div className="border border-[#C8C1B1] bg-[#FAF8F3] p-3 text-center">
                  <p className="font-mono text-[10px] uppercase text-[#5E645F]">
                    Distância real
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#1E5631]">
                    {base.realKm.toFixed(1)} km
                  </p>
                </div>
                <div className="border border-[#C8C1B1] bg-[#FAF8F3] p-3 text-center">
                  <p className="font-mono text-[10px] uppercase text-[#5E645F]">
                    Desnível
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-bold tabular-nums">
                    {base.totalGain} m
                  </p>
                </div>
                <div className="border border-[#C8C1B1] bg-[#FAF8F3] p-3 text-center">
                  <p className="font-mono text-[10px] uppercase text-[#5E645F]">
                    Subtotal
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-bold tabular-nums">
                    {base.subtotalEur + fixedCost} €
                  </p>
                </div>
              </div>
            </div>

            <div className="min-w-0 space-y-4 lg:col-span-5">
              <div className="border border-[#C8C1B1] bg-[#FAF8F3] p-4 sm:p-5">
                <h2 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#1C2321]">
                  Segmentos do itinerário
                </h2>
                <p className="mt-2 text-xs text-[#4B534E]">
                  {REGION_RULES[selectedRegion.id].text}.
                </p>
                <div className="mt-3 grid grid-cols-2 gap-1.5" role="group" aria-label="Transporte">
                  {transports.map((t, i) => (
                    <button
                      key={t.label}
                      type="button"
                      aria-pressed={transport === t}
                      onClick={() => setTransportIndex(i)}
                      className={`border p-2 text-left font-mono text-[11px] ${
                        transport === t
                          ? "border-[#1E5631] bg-[#EBF2EC]"
                          : "border-[#C8C1B1] hover:border-[#1C2321]"
                      }`}
                    >
                      <span className="block font-bold">{t.label}</span>
                      {t.perDayEur} €/dia · até {t.maxStopsPerDay} paragens/dia
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex gap-1.5" role="group" aria-label="Dia a planear">
                  {byDay.map((list, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-pressed={currentDay === i + 1}
                      onClick={() => setCurrentDay(i + 1)}
                      className={`flex-1 border py-2 font-mono text-[11px] font-bold ${
                        currentDay === i + 1
                          ? "border-[#1C2321] bg-[#1C2321] text-[#FAF8F3]"
                          : "border-[#C8C1B1]"
                      }`}
                    >
                      Dia {i + 1} ({list.length})
                    </button>
                  ))}
                </div>
                <div className="mt-3 space-y-2">
                  {scaledSegments.map((s) => {
                    const active = selectedIds.includes(s.id);
                    const idx = orderedIds.indexOf(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => toggleSegment(s.id)}
                        className={`flex w-full items-start gap-3 border p-3 text-left transition ${
                          active
                            ? "border-[#1E5631] bg-[#EBF2EC]"
                            : "border-[#D6D0C2] bg-[#FAF8F3] hover:border-[#1C2321]"
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center font-mono text-[11px] font-bold ${
                            active
                              ? "bg-[#1E5631] text-[#FAF8F3]"
                              : "border border-[#C8C1B1] text-[#5E645F]"
                          }`}
                        >
                          {active ? (
                            idx + 1
                          ) : (
                            <Check className="h-3.5 w-3.5 opacity-0" />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[#1C2321]">
                            {s.title}
                            {active && ` · Dia ${dayOf[s.id]}`}
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] text-[#5E645F]">
                            {s.altitudeMeters} m · {s.straightLineKm} /{" "}
                            {s.actualDistanceKm} km · {s.durationHours} h ·{" "}
                            {s.baseCostEur} €
                          </p>
                          {!s.mobilityFriendly && (
                            <p className="mt-1 font-mono text-[10px] font-bold text-[#9E3B2B]">
                              Acesso exigente (mobilidade reduzida)
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {baseWarnings.length > 0 && (
                  <div className="mt-4 space-y-1.5 border border-[#B4652A]/50 bg-[#B4652A]/10 p-3 text-xs text-[#6B3A13]">
                    {baseWarnings.map((w) => (
                      <p key={w} className="flex items-start gap-1.5">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{w}</span>
                      </p>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  disabled={selectedIds.length === 0}
                  onClick={() => setPhase("incident")}
                  className="mt-4 inline-flex w-full items-center justify-between border border-[#1E5631] bg-[#1E5631] px-5 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#FAF8F3] transition hover:border-[#1C2321] hover:bg-[#1C2321] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>Submeter roteiro</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>
        )}

        {phase === "incident" && (
          <section className="mx-auto max-w-2xl space-y-5">
            <div className="border border-[#B4652A] bg-[#FAF8F3] p-6 sm:p-8">
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#8B4B1B]">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                Imprevisto operacional
              </div>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-[#1C2321]">
                {incident.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4B534E]">
                {incident.description}
              </p>

              <div className="mt-5 space-y-2.5">
                {incident.options.map((opt) => {
                  const active = chosenOptionId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setChosenOptionId(opt.id)}
                      className={`w-full border p-4 text-left transition ${
                        active
                          ? "border-[#1E5631] bg-[#EBF2EC]"
                          : "border-[#C8C1B1] bg-[#FAF8F3] hover:border-[#1C2321]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#1C2321]">
                          {opt.label}
                        </span>
                        <span className="shrink-0 font-mono text-xs text-[#5E645F]">
                          +{Math.round(opt.extraCostEur * paxScale)} €
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#4B534E]">
                        {opt.explanation}
                      </p>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={!chosenOptionId}
                onClick={() => setPhase("justification")}
                className="mt-6 inline-flex w-full items-center justify-between border border-[#1E5631] bg-[#1E5631] px-5 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#FAF8F3] transition hover:border-[#1C2321] hover:bg-[#1C2321] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>Aplicar plano B</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        )}

        {phase === "justification" && (
          <section className="mx-auto max-w-2xl space-y-5">
            <div className="border border-[#C8C1B1] bg-[#FAF8F3] p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-[#1C2321]">
                Justificação profissional
              </h2>
              <p className="mt-2 text-sm text-[#4B534E]">
                Peso dominante na avaliação: articula o relevo/condições com a
                adequação ao cliente.
              </p>

              <div className="mt-5 space-y-4">
                <label className="block">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#1E5631]">
                    Justificação geográfica
                  </span>
                  <textarea
                    rows={4}
                    value={geographyNote}
                    onChange={(e) => setGeographyNote(e.target.value)}
                    placeholder="Altitude, declive, vertente, exposição a neve/nevoeiro e linha reta vs. percurso real..."
                    className="mt-1.5 w-full border border-[#B7AEA0] bg-[#FAF8F3] p-3 text-sm text-[#1C2321] focus:border-[#1E5631] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#1E5631]">
                    Justificação turística
                  </span>
                  <textarea
                    rows={4}
                    value={tourismNote}
                    onChange={(e) => setTourismNote(e.target.value)}
                    placeholder="Adequação ao perfil, ritmo, segurança, conforto e relação preço/experiência..."
                    className="mt-1.5 w-full border border-[#B7AEA0] bg-[#FAF8F3] p-3 text-sm text-[#1C2321] focus:border-[#1E5631] focus:outline-none"
                  />
                </label>
              </div>

              <button
                type="button"
                disabled={
                  geographyNote.trim().length < 15 ||
                  tourismNote.trim().length < 15
                }
                onClick={() => setPhase("delivery")}
                className="mt-6 inline-flex w-full items-center justify-between border border-[#1C2321] bg-[#1C2321] px-5 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#FAF8F3] transition hover:border-[#1E5631] hover:bg-[#1E5631] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>Validar entrega</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        )}

        {phase === "delivery" && proposal && (
          <section className="mx-auto max-w-3xl space-y-5">
            <div className="border border-[#C8C1B1] bg-[#FAF8F3] p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-dashed border-[#C8C1B1] pb-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#1E5631]">
                    Entrega de agência · {client.name} ({client.partySize} pax)
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-semibold text-[#1C2321]">
                    Proposta e Relatório Causa → Efeito
                  </h2>
                </div>
                <div className="border border-[#C8C1B1] bg-[#EFECE4] px-4 py-2 text-right font-mono">
                  <p className="text-[10px] uppercase text-[#5E645F]">
                    Orçamento
                  </p>
                  <p className="text-base font-bold tabular-nums text-[#1C2321]">
                    {proposal.estimatedTotalEur} €{" "}
                    <span className="text-xs font-normal text-[#5E645F]">
                      / {client.budgetCapEur} €
                    </span>
                  </p>
                </div>
              </div>

              {proposal.complianceWarnings.length > 0 && (
                <div className="mt-4 space-y-1.5 border border-[#9E3B2B]/50 bg-[#FBECE8] p-4 text-xs text-[#7D2C1F]">
                  <p className="font-mono font-bold uppercase tracking-wider">
                    Não conformidades detetadas
                  </p>
                  {proposal.complianceWarnings.map((w) => (
                    <p key={w}>• {w}</p>
                  ))}
                </div>
              )}

              <div className="mt-5 space-y-2.5">
                <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#5E645F]">
                  Cadeia causa → efeito
                </h3>
                {proposal.causeEffectChain.map((item, i) => (
                  <div
                    key={i}
                    className="border border-[#D6D0C2] bg-[#FAF8F3] p-3.5 text-xs"
                  >
                    <p className="font-bold text-[#1C2321]">{item.cause}</p>
                    <p className="mt-1 text-[#4B534E]">→ {item.effect}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 border border-[#C8C1B1] bg-[#EFECE4] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#1C2321]">
                      Apresentação oral · 60 segundos
                    </p>
                    <p className="text-xs text-[#5E645F]">
                      Resume cliente, percurso, imprevisto e justificação.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="min-w-14 text-center font-mono text-2xl font-bold tabular-nums text-[#1C2321]">
                      {secondsLeft}s
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (secondsLeft === 0) setSecondsLeft(60);
                        setTimerRunning((r) => !r);
                      }}
                      className="inline-flex items-center gap-1.5 border border-[#1E5631] bg-[#1E5631] px-3.5 py-2 font-mono text-xs font-bold text-[#FAF8F3] transition hover:bg-[#1C2321]"
                    >
                      {timerRunning ? (
                        <>
                          <Square className="h-3.5 w-3.5" /> Parar
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" /> Iniciar
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={copySummary}
                  className="inline-flex items-center gap-2 border border-[#1C2321] bg-[#FAF8F3] px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[#1C2321] transition hover:bg-[#EFECE4]"
                >
                  <Copy className="h-4 w-4" />
                  {copied ? "Resumo copiado" : "Copiar proposta"}
                </button>
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex items-center gap-2 border border-[#1C2321] bg-[#1C2321] px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[#FAF8F3] transition hover:border-[#1E5631] hover:bg-[#1E5631]"
                >
                  <RotateCcw className="h-4 w-4" />
                  Novo pedido
                </button>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}