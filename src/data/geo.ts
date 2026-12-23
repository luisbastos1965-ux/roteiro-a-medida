import type { RouteSegment } from "@/types/roteiro";

// [longitude latitude] aproximadas
const GEO: Record<string, string> = {
  minho: "-8.29 41.44,-8.58 41.77,-8.38 41.55,-8.26 41.87,-8.16 42.03,-8.14 41.72",
  douro: "-7.55 41.19,-7.79 41.16,-7.69 41.17,-7.58 41.21,-7.81 41.10,-6.27 41.49",
  centro: "-8.83 39.66,-9.16 39.36,-9.07 39.60,-8.71 39.54,-8.88 39.48,-9.40 39.36",
  alentejo: "-7.91 38.57,-7.59 38.84,-7.38 39.39,-7.38 38.44,-7.50 38.20,-8.79 37.85",
  algarve: "-8.44 37.19,-7.90 37.00,-8.95 37.02,-8.18 37.24,-8.55 37.28,-8.60 37.32",
};
const SERRA: Record<string, string> = {
  "manteigas-vale-glaciar": "-7.54 40.40", "covao-ametade": "-7.585 40.33", "torre-planalto": "-7.613 40.322",
  "rota-cantaros": "-7.60 40.335", "museu-pao-seia": "-7.70 40.42", "lagoa-comprida": "-7.645 40.36",
  "pocao-inferno": "-7.52 40.37", "aldeia-linhares": "-7.46 40.54",
};

export const RIVERS: [string, string][] = [
  ["Minho", "-8.87 41.87,-8.65 42.03,-8.48 42.05,-8.2 42.13"],
  ["Lima", "-8.83 41.69,-8.58 41.77,-8.42 41.81,-8.15 41.86"],
  ["Cávado", "-8.79 41.53,-8.62 41.55,-8.4 41.62,-8.15 41.67,-7.9 41.74"],
  ["Douro", "-8.67 41.14,-8.3 41.07,-7.79 41.16,-7.55 41.19,-7.1 41.02,-6.8 41.05,-6.4 41.35,-6.2 41.57"],
  ["Mondego", "-8.87 40.14,-8.43 40.21,-8.1 40.35,-7.75 40.5,-7.4 40.55"],
  ["Tejo", "-9.2 38.7,-8.95 39.0,-8.68 39.23,-8.2 39.47,-7.55 39.66"],
  ["Guadiana", "-7.4 37.19,-7.66 37.64,-7.5 38.0,-7.5 38.2,-7.3 38.45,-7.0 38.85"],
  ["Arade", "-8.53 37.11,-8.44 37.19,-8.3 37.25"],
];

export const PEAKS: [string, number, string][] = [
  ["Peneda", 1416, "-8.23 41.97"], ["Gerês", 1546, "-7.93 41.79"], ["Montesinho", 1486, "-6.8 41.95"],
  ["Marão", 1415, "-7.88 41.25"], ["Torre", 1993, "-7.61 40.32"], ["Serra de Aire", 679, "-8.66 39.53"],
  ["São Mamede", 1027, "-7.38 39.31"],
];

export function toXY(lonLat: string) {
  const [lon, lat] = lonLat.split(" ").map(Number);
  return { x: (lon + 9.75) * 38.526, y: (42.35 - lat) * 50 };
}

export function position(s: RouteSegment) {
  const cut = s.id.lastIndexOf("-");
  return toXY(SERRA[s.id] ?? GEO[s.id.slice(0, cut)]?.split(",")[Number(s.id.slice(cut + 1))] ?? "-8 40");
}

// Distância por estrada estimada: linha reta x 1,35 (simulação).
export function legKm(a: RouteSegment, b: RouteSegment) {
  const p = position(a), q = position(b);
  return Math.round(Math.hypot(p.x - q.x, p.y - q.y) * 2.22 * 1.35);
}

export const routeKm = (s: RouteSegment[]) => s.slice(1).reduce((t, x, i) => t + legKm(s[i], x), 0);
