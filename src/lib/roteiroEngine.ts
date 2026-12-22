import type {
  CauseEffectItem,
  ClientProfile,
  ContingencyEvent,
  ContingencyOption,
  Indicators,
  ItineraryProposal,
  JustificationSubmission,
  RouteSegment,
} from "@/types/roteiro";

const clamp = (value: number, min = 0, max = 100) =>
  Math.max(min, Math.min(max, Math.round(value)));

export function getComplianceWarnings(
  client: ClientProfile,
  segments: RouteSegment[],
  estimatedTotalEur: number
): string[] {
  const warnings: string[] = [];

  if (segments.length === 0) {
    warnings.push("O roteiro não tem segmentos selecionados.");
    return warnings;
  }

  const inaccessible = segments.filter((s) => !s.mobilityFriendly);
  if (client.id === "casal-senior" && inaccessible.length > 0) {
    warnings.push(
      `Restrição crítica: ${inaccessible.map((s) => s.title).join(", ")} não é compatível com mobilidade reduzida.`
    );
  }

  const gainPerDay =
    segments.reduce((sum, s) => sum + s.gainMeters, 0) / client.days;
  if (gainPerDay > client.maxGainMetersPerDay) {
    warnings.push(
      `Desnível médio diário (${Math.round(gainPerDay)} m/dia) acima do limite recomendado (${client.maxGainMetersPerDay} m/dia).`
    );
  }

  if (estimatedTotalEur > client.budgetCapEur) {
    warnings.push(
      `Orçamento simulado (${estimatedTotalEur} €) acima do teto do cliente (${client.budgetCapEur} €).`
    );
  }

  const straightTotal = segments.reduce((sum, s) => sum + s.straightLineKm, 0);
  const realTotal = segments.reduce((sum, s) => sum + s.actualDistanceKm, 0);
  if (realTotal >= straightTotal * 2) {
    warnings.push(
      `Atenção ao relevo: distância real (${realTotal.toFixed(1)} km) é mais do dobro da linha reta (${straightTotal.toFixed(1)} km).`
    );
  }

  return warnings;
}

export function calculateBaseIndicators(
  client: ClientProfile,
  segments: RouteSegment[]
): {
  indicators: Indicators;
  subtotalEur: number;
  totalHours: number;
  straightKm: number;
  realKm: number;
  totalGain: number;
} {
  const subtotalEur = segments.reduce((sum, s) => sum + s.baseCostEur, 0);
  const totalHours = segments.reduce((sum, s) => sum + s.durationHours, 0);
  const straightKm = segments.reduce((sum, s) => sum + s.straightLineKm, 0);
  const realKm = segments.reduce((sum, s) => sum + s.actualDistanceKm, 0);
  const totalGain = segments.reduce((sum, s) => sum + s.gainMeters, 0);

  const availableHours = client.days * 7;
  const hourRatio = availableHours > 0 ? totalHours / availableHours : 1;
  const time = clamp(
    hourRatio <= 1 ? 88 - (1 - hourRatio) * 10 : 88 - (hourRatio - 1) * 75
  );

  const budgetRatio =
    client.budgetCapEur > 0 ? subtotalEur / client.budgetCapEur : 1;
  const budget = clamp(
    budgetRatio <= 1 ? 92 - (1 - budgetRatio) * 12 : 92 - (budgetRatio - 1) * 90
  );

  const maxTotalGain = client.maxGainMetersPerDay * client.days;
  const gainRatio = maxTotalGain > 0 ? totalGain / maxTotalGain : 1;
  const inaccessibleCount = segments.filter((s) => !s.mobilityFriendly).length;
  const effort = clamp(
    86 -
      Math.max(0, gainRatio - 0.85) * 65 -
      (client.id === "casal-senior" ? inaccessibleCount * 30 : 0)
  );

  let interest = 70;
  if (client.id === "casal-senior") {
    interest += segments.filter((s) => s.mobilityFriendly).length * 5;
    interest -= inaccessibleCount * 20;
  } else if (client.id === "grupo-caminhada") {
    interest += segments.filter((s) => s.elevationBand === "planalto").length * 8;
    interest -= segments.filter((s) => s.elevationBand === "vale").length * 4;
  } else {
    interest += segments.filter((s) => s.id === "museu-pao-seia").length * 12;
    interest += segments.filter((s) => s.id === "manteigas-vale-glaciar").length * 8;
  }

  return {
    indicators: {
      time,
      budget,
      effort: clamp(effort),
      interest: clamp(interest),
    },
    subtotalEur,
    totalHours,
    straightKm,
    realKm,
    totalGain,
  };
}

export function buildProposal(params: {
  client: ClientProfile;
  segments: RouteSegment[];
  incident: ContingencyEvent;
  option: ContingencyOption;
  justification: JustificationSubmission;
}): ItineraryProposal {
  const { client, segments, incident, option, justification } = params;
  const base = calculateBaseIndicators(client, segments);
  const estimatedTotalEur = base.subtotalEur + option.extraCostEur;

  const indicators: Indicators = {
    time: clamp(base.indicators.time + (option.deltas.time ?? 0)),
    budget: clamp(
      base.indicators.budget +
        (option.deltas.budget ?? 0) -
        (estimatedTotalEur > client.budgetCapEur ? 15 : 0)
    ),
    effort: clamp(base.indicators.effort + (option.deltas.effort ?? 0)),
    interest: clamp(base.indicators.interest + (option.deltas.interest ?? 0)),
  };

  const complianceWarnings = getComplianceWarnings(
    client,
    segments,
    estimatedTotalEur
  );

  const causeEffectChain: CauseEffectItem[] = [
    {
      cause: `Relevo e sinuosidade (${base.straightKm.toFixed(1)} km em linha reta vs. ${base.realKm.toFixed(1)} km reais)`,
      effect: `Tempo acumulado de ${base.totalHours.toFixed(1)} h e desnível de ${base.totalGain} m.`,
      indicator: "time",
    },
    {
      cause: `Imprevisto: ${incident.title} -> Plano B: ${option.label}`,
      effect: option.resolvesIncident
        ? `${option.explanation} (custo extra simulado: ${option.extraCostEur} €).`
        : `${option.explanation} Risco operacional mantido.`,
      indicator: "interest",
    },
    {
      cause:
        estimatedTotalEur > client.budgetCapEur
          ? `Soma simulada (${estimatedTotalEur} €) acima do teto (${client.budgetCapEur} €)`
          : `Soma simulada (${estimatedTotalEur} €) dentro do teto (${client.budgetCapEur} €)`,
      effect:
        estimatedTotalEur > client.budgetCapEur
          ? "Exige renegociação ou corte de serviços antes de fechar."
          : "Margem financeira preservada na proposta.",
      indicator: "budget",
    },
  ];

  return {
    clientId: client.id,
    region: "serra-da-estrela",
    selectedSegmentIds: segments.map((s) => s.id),
    incidentId: incident.id,
    chosenContingencyId: option.id,
    justification,
    estimatedTotalEur,
    isSimulatedPrice: true,
    indicators,
    complianceWarnings,
    causeEffectChain,
    pitchSeconds: 60,
  };
}
