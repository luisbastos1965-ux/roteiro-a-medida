export type RegionId = "serra-da-estrela";

export type GamePhase =
  | "intro"
  | "planning"
  | "incident"
  | "justification"
  | "delivery";

export type ElevationBand = "vale" | "encosta" | "planalto";

export interface Indicators {
  time: number; // 0-100 (folga/adequação temporal)
  budget: number; // 0-100 (saúde face ao teto fictício)
  effort: number; // 0-100 (adequação física ao perfil)
  interest: number; // 0-100 (aderência do cliente)
}

export interface ClientProfile {
  id: string;
  name: string;
  partySize: number;
  days: number;
  restrictions: string[];
  budgetCapEur: number;
  isSimulatedPrice: true;
  maxGainMetersPerDay: number;
  summary: string;
}

export interface RouteSegment {
  id: string;
  title: string;
  description: string;
  altitudeMeters: number;
  straightLineKm: number;
  actualDistanceKm: number;
  gainMeters: number;
  durationHours: number;
  baseCostEur: number;
  isSimulatedPrice: true;
  mobilityFriendly: boolean;
  elevationBand: ElevationBand;
  /** Coordenadas esquemáticas (0-100) para o mapa hipsométrico SVG */
  mapX: number;
  mapY: number;
}

export interface ContingencyOption {
  id: string;
  label: string;
  explanation: string;
  deltas: Partial<Indicators>;
  extraCostEur: number;
  isSimulatedPrice: true;
  resolvesIncident: boolean;
}

export interface ContingencyEvent {
  id: string;
  title: string;
  description: string;
  affectedBand: ElevationBand;
  options: ContingencyOption[];
}

export interface JustificationSubmission {
  geographyNote: string;
  tourismNote: string;
}

export interface CauseEffectItem {
  cause: string;
  effect: string;
  indicator?: keyof Indicators;
}

export interface ItineraryProposal {
  clientId: string;
  region: RegionId;
  selectedSegmentIds: string[];
  incidentId: string;
  chosenContingencyId: string;
  justification: JustificationSubmission;
  estimatedTotalEur: number;
  isSimulatedPrice: true;
  indicators: Indicators;
  complianceWarnings: string[];
  causeEffectChain: CauseEffectItem[];
  pitchSeconds: 60;
}
