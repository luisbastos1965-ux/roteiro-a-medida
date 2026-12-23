import { routeKm } from "./geo";
import type { RouteSegment } from "@/types/roteiro";

export interface Transport {
  label: string;
  perDayEur: number; // simulado
  maxStopsPerDay: number;
  note: string;
}

export const GROUP_RULES: Record<number, { challenge: string; transports: Transport[] }> = {
  2: {
    challenge: "Orçamento apertado, sem economia de escala",
    transports: [
      { label: "Carro próprio", perDayEur: 45, maxStopsPerDay: 3, note: "Barato, mas quem conduz cansa-se." },
      { label: "Transfer privado", perDayEur: 110, maxStopsPerDay: 4, note: "Confortável e caro para duas pessoas." },
    ],
  },
  4: {
    challenge: "Lotação no limite de uma viatura ligeira",
    transports: [
      { label: "Uma viatura ligeira", perDayEur: 55, maxStopsPerDay: 2, note: "Bagagem apertada e paragens mais lentas." },
      { label: "Carrinha de 9 lugares", perDayEur: 105, maxStopsPerDay: 3, note: "Mais espaço, mais custo." },
    ],
  },
  6: {
    challenge: "Grupo que exige reservas e logística própria",
    transports: [
      { label: "Carrinha de 9 lugares", perDayEur: 120, maxStopsPerDay: 3, note: "O grupo viaja junto." },
      { label: "Duas viaturas", perDayEur: 90, maxStopsPerDay: 2, note: "Mais barato, mas difícil de coordenar." },
    ],
  },
};

interface RegionRule {
  text: string;
  broken: (s: RouteSegment[], days: number) => boolean;
}

const count = (s: RouteSegment[], band: string) => s.filter((x) => x.elevationBand === band).length;

export const REGION_RULES: Record<string, RegionRule> = {
  "serra-da-estrela": { text: "Tempo instável: incluir uma paragem de vale como refúgio", broken: (s) => count(s, "vale") === 0 },
  minho: { text: "Estradas sinuosas: no máximo 1 paragem de planalto por cada 2 dias", broken: (s, d) => count(s, "planalto") > Math.ceil(d / 2) },
  douro: { text: "Calor no fundo do vale: no máximo 1 paragem de vale por dia", broken: (s, d) => count(s, "vale") > d },
  "centro-litoral": { text: "Nortada no litoral: incluir uma paragem abrigada no interior", broken: (s) => count(s, "vale") === s.length },
  alentejo: { text: "Grandes distâncias: no máximo 120 km por dia", broken: (s, d) => routeKm(s) > 120 * d },
  algarve: { text: "Além da praia: incluir uma paragem do Barrocal ou da serra", broken: (s) => count(s, "vale") === s.length },
};

export function getChallengeWarnings(
  regionId: string, pax: number, days: number, segments: RouteSegment[], transport: Transport, byDay: RouteSegment[][]
): string[] {
  if (segments.length === 0) return [];
  const out: string[] = [];
  const rule = REGION_RULES[regionId];
  if (rule?.broken(segments, days)) out.push(`Regra da região não cumprida. ${rule.text}.`);
  byDay.forEach((list, i) => {
    if (list.length === 0) out.push(`Dia ${i + 1} sem paragens.`);
    if (list.length > transport.maxStopsPerDay)
      out.push(`Dia ${i + 1}: ${transport.label.toLowerCase()} permite até ${transport.maxStopsPerDay} paragens.`);
    const hours = list.reduce((t, x) => t + x.durationHours, 0);
    if (hours > 7) out.push(`Dia ${i + 1}: ${hours} h de visitas é cansativo (máximo aconselhado: 7 h).`);
  });
  if (pax === 6 && segments.some((s) => !s.mobilityFriendly))
    out.push("Grupo de 6: a paragem de acesso exigente tem lotação limitada e obriga a dois turnos.");
  if (transport.label === "Duas viaturas" && count(segments, "planalto") > 0)
    out.push("Duas viaturas em estrada de montanha: definir ponto de encontro e contacto entre condutores.");
  return out;
}

// Custos inevitáveis: alojamento e o transporte mais barato. Entram no orçamento do cliente.
export const fixedBudget = (pax: number, days: number) =>
  (days - 1) * pax * 35 + Math.min(...(GROUP_RULES[pax] ?? GROUP_RULES[2]).transports.map((t) => t.perDayEur)) * days;