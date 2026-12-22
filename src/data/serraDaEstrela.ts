import type {
  ClientProfile,
  ContingencyEvent,
  RouteSegment,
} from "@/types/roteiro";

export const CLIENTS: (ClientProfile & { code: string })[] = [
  {
    id: "casal-senior",
    code: "REQ-01",
    name: "Casal Sénior — Mobilidade Reduzida",
    partySize: 2,
    days: 2,
    restrictions: [
      "Sem trilhos íngremes",
      "Apenas acessos automóveis ou miradouros curtos",
      "Pausas frequentes",
    ],
    budgetCapEur: 480,
    isSimulatedPrice: true,
    maxGainMetersPerDay: 250,
    summary:
      "Dois adultos (70–74 anos) que privilegiam paisagem acessível, património serrano e conforto térmico sem esforço físico elevado.",
  },
  {
    id: "grupo-caminhada",
    code: "REQ-02",
    name: "Grupo de Caminhada — Trilho Exigente",
    partySize: 6,
    days: 2,
    restrictions: [
      "Procuram desnível e vistas de vale glaciar",
      "Sem exposição perigosa em gelo ou neve",
      "Ritmo ativo durante o dia",
    ],
    budgetCapEur: 720,
    isSimulatedPrice: true,
    maxGainMetersPerDay: 900,
    summary:
      "Seis caminhantes habituados a montanha. Querem sentir a altimetria real da Serra da Estrela, mas valorizam segurança em condições adversas.",
  },
  {
    id: "familia-3-dias",
    code: "REQ-03",
    name: "Família — 3 Dias",
    partySize: 4,
    days: 3,
    restrictions: [
      "Deslocações curtas entre paragens",
      "Paragens lúdicas e culturais para crianças",
      "Orçamento controlado",
    ],
    budgetCapEur: 850,
    isSimulatedPrice: true,
    maxGainMetersPerDay: 450,
    summary:
      "Dois adultos e duas crianças (8 e 11 anos). Precisam de equilíbrio entre viagem, descoberta, gastronomia e tempo livre.",
  },
  {
    id: "fotografia-paisagem",
    code: "REQ-04",
    name: "Dupla de Fotografia — Luz e Relevo",
    partySize: 2,
    days: 2,
    restrictions: [
      "Janela de luz em vales e encostas abertas",
      "Flexibilidade perante nebulosidade",
      "Pouco tempo perdido em filas ou museus longos",
    ],
    budgetCapEur: 520,
    isSimulatedPrice: true,
    maxGainMetersPerDay: 650,
    summary:
      "Dois fotógrafos em busca de contrastes glaciares, granito e aldeias históricas com margem para reagir ao tempo.",
  },
  {
    id: "turma-geologia",
    code: "REQ-05",
    name: "Grupo Académico — Geomorfologia",
    partySize: 6,
    days: 3,
    restrictions: [
      "Leitura direta de vales em U, circos e morainas",
      "Equilíbrio entre cotas altas e vales",
      "Orçamento institucional contido",
    ],
    budgetCapEur: 900,
    isSimulatedPrice: true,
    maxGainMetersPerDay: 700,
    summary:
      "Estudantes do ensino superior/profissional focados na evolução quaternária da serra e nos riscos de vertente.",
  },
  {
    id: "escapadinha-gastronomica",
    code: "REQ-06",
    name: "Casal — Património e Mesa Serrana",
    partySize: 2,
    days: 2,
    restrictions: [
      "Deslocações suaves sem caminhadas longas",
      "Forte componente cultural e gastronómica",
      "Conforto em dias de chuva ou nevoeiro",
    ],
    budgetCapEur: 560,
    isSimulatedPrice: true,
    maxGainMetersPerDay: 220,
    summary:
      "Casal que valoriza aldeias históricas, museus e paragens curtas com margem para refeições calmas.",
  },
  {
    id: "ebike-exploracao",
    code: "REQ-07",
    name: "Cicloturistas — E-Bike de Montanha",
    partySize: 4,
    days: 2,
    restrictions: [
      "Evitar escadarias pedonais fechadas",
      "Atenção a piso molhado e vento de planalto",
      "Ritmo contínuo com paragens técnicas",
    ],
    budgetCapEur: 680,
    isSimulatedPrice: true,
    maxGainMetersPerDay: 800,
    summary:
      "Quatro ciclistas com assistência elétrica que querem cobrir eixos amplos sem esgotar a autonomia em subidas extremas.",
  },
  {
    id: "familia-multigeracional",
    code: "REQ-08",
    name: "Família Multigeracional — 3 Dias",
    partySize: 6,
    days: 3,
    restrictions: [
      "Compatível com avós e crianças em simultâneo",
      "Sem trilhos de acesso exigente",
      "Transferes diretos e tempos de descanso",
    ],
    budgetCapEur: 1050,
    isSimulatedPrice: true,
    maxGainMetersPerDay: 260,
    summary:
      "Três gerações a viajar juntas: exige acessos simples, pontos de interesse variados e gestão prudente do cansaço.",
  },
  {
    id: "viajantes-cao",
    code: "REQ-09",
    name: "Casal com Cão — Natureza Segura",
    partySize: 2,
    days: 2,
    restrictions: [
      "Evitar zonas com gelo vivo ou encostas expostas",
      "Água e sombra/abrigo em cada etapa",
      "Percursos ao ar livre com transições curtas",
    ],
    budgetCapEur: 510,
    isSimulatedPrice: true,
    maxGainMetersPerDay: 500,
    summary:
      "Viajantes acompanhados por cão de porte médio, focados em vales e aldeias acolhedoras sem risco de queda.",
  },
  {
    id: "fim-semana-ativo",
    code: "REQ-10",
    name: "Amigos — Fim de Semana Ativo",
    partySize: 4,
    days: 2,
    restrictions: [
      "Combinação de miradouros e trilho moderado",
      "Plano B rápido se o planalto fechar",
      "Boa relação entre custo e variedade",
    ],
    budgetCapEur: 610,
    isSimulatedPrice: true,
    maxGainMetersPerDay: 620,
    summary:
      "Quatro amigos com dois dias úteis de estadia que querem intensidade paisagística sem ultrapassar o orçamento.",
  },
  {
    id: "roteiro-invernal-prudente",
    code: "REQ-11",
    name: "Visitantes — Inverno Prudente",
    partySize: 3,
    days: 2,
    restrictions: [
      "Prioridade absoluta à segurança rodoviária",
      "Evitar dependência de cota máxima",
      "Alternativas culturais sempre preparadas",
    ],
    budgetCapEur: 540,
    isSimulatedPrice: true,
    maxGainMetersPerDay: 350,
    summary:
      "Três viajantes que conhecem a imprevisibilidade da serra e preferem um plano robusto a um itinerário rígido.",
  },
  {
    id: "estadia-lenta-3d",
    code: "REQ-12",
    name: "Viajante a Solo — 3 Dias Sem Pressa",
    partySize: 1,
    days: 3,
    restrictions: [
      "Ritmo pausado com tempo de escrita e leitura",
      "Evitar trajetos longos repetidos no mesmo dia",
      "Orçamento individual moderado",
    ],
    budgetCapEur: 460,
    isSimulatedPrice: true,
    maxGainMetersPerDay: 520,
    summary:
      "Estadia individual de três dias centrada na contemplação, na escala humana das aldeias e na coerência geográfica.",
  },
];

export function pickRandomClients(
  count = 3,
  excludeIds: string[] = []
): (ClientProfile & { code: string })[] {
  const pool = CLIENTS.filter((c) => !excludeIds.includes(c.id));
  const source = pool.length >= count ? pool : [...CLIENTS];
  const copy = [...source];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

export const ROUTE_SEGMENTS: RouteSegment[] = [
  {
    id: "manteigas-vale-glaciar",
    title: "Manteigas e Vale Glaciar do Zêzere",
    description:
      "Fundo de vale em U com miradouro acessível junto à estrada e opção de percurso pedestre no interior do vale.",
    altitudeMeters: 850,
    straightLineKm: 6,
    actualDistanceKm: 13,
    gainMeters: 220,
    durationHours: 2.5,
    baseCostEur: 95,
    isSimulatedPrice: true,
    mobilityFriendly: true,
    elevationBand: "vale",
    mapX: 64,
    mapY: 56,
  },
  {
    id: "covao-ametade",
    title: "Covão d'Ametade",
    description:
      "Antigo fundo de lago glaciar rodeado por vidoeiros. Zona plana junto ao rio, mas com acessos sinuosos de encosta.",
    altitudeMeters: 1420,
    straightLineKm: 4,
    actualDistanceKm: 11,
    gainMeters: 310,
    durationHours: 2.0,
    baseCostEur: 110,
    isSimulatedPrice: true,
    mobilityFriendly: true,
    elevationBand: "encosta",
    mapX: 55,
    mapY: 48,
  },
  {
    id: "torre-planalto",
    title: "Planalto Central e Torre",
    description:
      "Ponto mais alto de Portugal Continental (1993 m). Muito exposto ao vento, nevoeiro e acumulação de neve.",
    altitudeMeters: 1993,
    straightLineKm: 5,
    actualDistanceKm: 16,
    gainMeters: 580,
    durationHours: 2.5,
    baseCostEur: 130,
    isSimulatedPrice: true,
    mobilityFriendly: true,
    elevationBand: "planalto",
    mapX: 48,
    mapY: 36,
  },
  {
    id: "rota-cantaros",
    title: "Trilho dos Cântaros (Gordo e Magro)",
    description:
      "Percurso de montanha com declive acentuado em encosta granítica e vistas panorâmicas sobre o circo glaciar.",
    altitudeMeters: 1850,
    straightLineKm: 3.5,
    actualDistanceKm: 9.5,
    gainMeters: 620,
    durationHours: 4.0,
    baseCostEur: 160,
    isSimulatedPrice: true,
    mobilityFriendly: false,
    elevationBand: "planalto",
    mapX: 51,
    mapY: 42,
  },
  {
    id: "museu-pao-seia",
    title: "Seia e Museu do Pão",
    description:
      "Paragem interior de encosta ocidental, excelente para famílias, dias de nevoeiro ou pausas confortáveis.",
    altitudeMeters: 550,
    straightLineKm: 8,
    actualDistanceKm: 14,
    gainMeters: 90,
    durationHours: 2.0,
    baseCostEur: 85,
    isSimulatedPrice: true,
    mobilityFriendly: true,
    elevationBand: "vale",
    mapX: 28,
    mapY: 44,
  },
  {
    id: "lagoa-comprida",
    title: "Lagoa Comprida",
    description:
      "Albufeira glaciar em cota elevada, com paredão e paisagem granítica de planalto.",
    altitudeMeters: 1600,
    straightLineKm: 6,
    actualDistanceKm: 15,
    gainMeters: 380,
    durationHours: 2.0,
    baseCostEur: 105,
    isSimulatedPrice: true,
    mobilityFriendly: true,
    elevationBand: "planalto",
    mapX: 39,
    mapY: 40,
  },
  {
    id: "pocao-inferno",
    title: "Poço do Inferno (acesso pedestre)",
    description:
      "Cascata encaixada num vale estreito. Acesso final por escadaria/trilho curto com desnível e piso húmido.",
    altitudeMeters: 1080,
    straightLineKm: 3,
    actualDistanceKm: 8,
    gainMeters: 280,
    durationHours: 1.5,
    baseCostEur: 75,
    isSimulatedPrice: true,
    mobilityFriendly: false,
    elevationBand: "encosta",
    mapX: 60,
    mapY: 60,
  },
  {
    id: "aldeia-linhares",
    title: "Linhares da Beira (Aldeia Histórica)",
    description:
      "Encosta noroeste com castelo, ruas de granito e baixa altitude. Boa alternativa quando o planalto está fechado.",
    altitudeMeters: 820,
    straightLineKm: 9,
    actualDistanceKm: 17,
    gainMeters: 140,
    durationHours: 2.5,
    baseCostEur: 90,
    isSimulatedPrice: true,
    mobilityFriendly: true,
    elevationBand: "vale",
    mapX: 43,
    mapY: 22,
  },
];

export const CONTINGENCY_EVENTS: ContingencyEvent[] = [
  {
    id: "neve-torre",
    title: "Neve e gelo acima dos 1600 m",
    description:
      "Uma frente fria fechou o acesso rodoviário à Torre e tornou os trilhos do planalto escorregadios.",
    affectedBand: "planalto",
    options: [
      {
        id: "desviar-vale",
        label: "Reencaminhar para aldeias e vales abaixo dos 900 m",
        explanation:
          "Garante segurança e conforto, reduzindo a exposição térmica do planalto.",
        deltas: { time: 5, effort: 10, interest: -5 },
        extraCostEur: 35,
        isSimulatedPrice: true,
        resolvesIncident: true,
      },
      {
        id: "transfer-4x4",
        label: "Contratar transfer equipado até cota intermédia",
        explanation:
          "Mantém parte da experiência de montanha, mas encarece o orçamento e exige coordenação extra.",
        deltas: { time: -5, budget: -15, interest: 10 },
        extraCostEur: 120,
        isSimulatedPrice: true,
        resolvesIncident: true,
      },
      {
        id: "manter-plano",
        label: "Tentar manter o horário e aguardar reabertura",
        explanation:
          "Subestima o risco meteorológico de altitude e desperdiça tempo útil do grupo.",
        deltas: { time: -25, effort: -10, interest: -20 },
        extraCostEur: 0,
        isSimulatedPrice: true,
        resolvesIncident: false,
      },
    ],
  },
  {
    id: "nevoeiro-planalto",
    title: "Nevoeiro orográfico denso no planalto",
    description:
      "Visibilidade inferior a 30 metros nos miradouros de altitude; o valor paisagístico fica comprometido.",
    affectedBand: "planalto",
    options: [
      {
        id: "trocar-patrimonio",
        label: "Substituir miradouros por visita interior e gastronomia local",
        explanation:
          "Transforma a perda visual numa experiência cultural e sensorial adaptada ao clima.",
        deltas: { time: 5, interest: 5, effort: 5 },
        extraCostEur: 40,
        isSimulatedPrice: true,
        resolvesIncident: true,
      },
      {
        id: "descer-encosta",
        label: "Descer para encosta abrigada e fazer paragens curtas",
        explanation:
          "Aproveita a diferença de altitude e humidade para recuperar visibilidade.",
        deltas: { time: -5, interest: 0, effort: 0 },
        extraCostEur: 20,
        isSimulatedPrice: true,
        resolvesIncident: true,
      },
      {
        id: "ficar-miradouro",
        label: "Manter o roteiro nos miradouros mesmo sem visibilidade",
        explanation:
          "Causa frustração no cliente por ignorar o efeito do relevo na nebulosidade.",
        deltas: { interest: -25, time: -10 },
        extraCostEur: 0,
        isSimulatedPrice: true,
        resolvesIncident: false,
      },
    ],
  },
  {
    id: "estrada-cortada",
    title: "Interdição temporária de troço rodoviário",
    description:
      "Obras de estabilização de talude obrigam a um desvio de 22 km na ligação entre encosta e vale.",
    affectedBand: "encosta",
    options: [
      {
        id: "reordenar-paragens",
        label: "Reordenar a sequência de paragens pelo eixo livre",
        explanation:
          "Minimiza o tempo perdido e mostra domínio real da rede viária vs. linha reta.",
        deltas: { time: -5, interest: 5 },
        extraCostEur: 15,
        isSimulatedPrice: true,
        resolvesIncident: true,
      },
      {
        id: "reduzir-paragem",
        label: "Remover a paragem mais afastada para manter o ritmo",
        explanation:
          "Preserva a folga horária e evita cansaço excessivo no final do dia.",
        deltas: { time: 10, effort: 5, interest: -10 },
        extraCostEur: 0,
        isSimulatedPrice: true,
        resolvesIncident: true,
      },
      {
        id: "forcar-desvio",
        label: "Cumprir tudo à pressa aceitando o desvio completo",
        explanation:
          "Acumula atrasos em cascata e aumenta o desgaste físico e emocional.",
        deltas: { time: -25, effort: -15, interest: -10 },
        extraCostEur: 45,
        isSimulatedPrice: true,
        resolvesIncident: false,
      },
    ],
  },
];
