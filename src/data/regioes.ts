import type { ContingencyEvent, RouteSegment } from "@/types/roteiro";
import { CLIENTS, CONTINGENCY_EVENTS, ROUTE_SEGMENTS } from "./serraDaEstrela";

// Preços, tempos, distâncias e desníveis são simulados; altitudes aproximadas.
// [título, descrição, altitude, km reta, km reais, desnível, horas, custo, acessível, banda]
type Seg = [string, string, number, number, number, number, number, number, 0 | 1, "vale" | "encosta" | "planalto"];
// [título, descrição, banda, alternativa segura, alternativa reforçada, manter o plano]
type Ev = [string, string, "vale" | "encosta" | "planalto", string, string, string];

const POS = [[24, 52], [40, 24], [66, 22], [78, 48], [58, 62], [46, 44]];

const segs = (id: string, list: Seg[]): RouteSegment[] =>
  list.map(([title, description, altitudeMeters, straightLineKm, actualDistanceKm, gainMeters, durationHours, baseCostEur, m, elevationBand], i) => ({
    id: `${id}-${i}`, title, description, altitudeMeters, straightLineKm, actualDistanceKm, gainMeters,
    durationHours, baseCostEur, isSimulatedPrice: true, mobilityFriendly: m === 1, elevationBand,
    mapX: POS[i][0], mapY: POS[i][1],
  }));

const events = (id: string, list: Ev[]): ContingencyEvent[] =>
  list.map(([title, description, affectedBand, a, b, c], i) => ({
    id: `${id}-ev${i}`, title, description, affectedBand,
    options: [
      { id: "segura", label: a, explanation: "Reduz o risco e mantém o conforto, abdicando de parte da experiência.", deltas: { time: 5, effort: 10, interest: -5 }, extraCostEur: 30, isSimulatedPrice: true, resolvesIncident: true },
      { id: "reforcada", label: b, explanation: "Preserva o interesse do programa, com mais custo e coordenação.", deltas: { time: -5, budget: -10, interest: 10 }, extraCostEur: 100, isSimulatedPrice: true, resolvesIncident: true },
      { id: "manter", label: c, explanation: "Ignora as condições do terreno e expõe o grupo a atrasos e riscos.", deltas: { time: -20, effort: -10, interest: -20 }, extraCostEur: 0, isSimulatedPrice: true, resolvesIncident: false },
    ],
  }));

const pack = (id: string, s: Seg[], e: Ev[]) => ({ segments: segs(id, s), events: events(id, e) });

export const REGION_DATA: Record<string, { segments: RouteSegment[]; events: ContingencyEvent[] }> = {
  "serra-da-estrela": { segments: ROUTE_SEGMENTS, events: CONTINGENCY_EVENTS },
  minho: pack("minho", [
    ["Guimarães histórica", "Centro histórico compacto em relevo suave.", 190, 20, 25, 80, 3, 90, 1, "vale"],
    ["Ponte de Lima", "Vila ribeirinha plana junto ao Lima.", 20, 30, 37, 30, 2, 70, 1, "vale"],
    ["Bom Jesus de Braga", "Santuário em encosta, com elevador.", 400, 7, 9, 260, 2, 85, 1, "encosta"],
    ["Soajo e espigueiros", "Aldeia de granito acima do vale.", 300, 18, 32, 340, 2.5, 95, 1, "encosta"],
    ["Castro Laboreiro", "Planalto granítico com trilhos irregulares.", 950, 22, 45, 620, 3.5, 130, 0, "planalto"],
    ["Miradouro da Pedra Bela", "Vista sobre o Gerês por estrada sinuosa.", 800, 12, 24, 430, 1.5, 80, 1, "planalto"],
  ], [
    ["Chuva persistente", "Os caudais sobem e o piso granítico fica escorregadio.", "vale", "Passar para visitas interiores", "Contratar guia e transporte porta a porta", "Manter o passeio ribeirinho"],
    ["Derrocada na estrada de montanha", "Um troço de encosta está cortado.", "encosta", "Ficar pelo vale", "Fazer o desvio com transfer local", "Fazer todo o desvio à pressa"],
    ["Nevoeiro no Gerês", "Não há visibilidade nos pontos altos.", "planalto", "Descer às aldeias abrigadas", "Visita interpretativa com guia do parque", "Seguir para o miradouro"],
  ]),
  douro: pack("douro", [
    ["Pinhão e cais", "Fundo de vale com socalcos e rio.", 80, 18, 27, 40, 2.5, 100, 1, "vale"],
    ["Museu do Douro, Régua", "Visita interior junto ao rio.", 70, 5, 6, 20, 2, 75, 1, "vale"],
    ["São Leonardo de Galafura", "Miradouro elevado sobre o vale encaixado.", 640, 8, 19, 560, 1.5, 85, 1, "planalto"],
    ["Quinta em socalcos", "Caminhada entre vinhas com escadas e declive.", 300, 6, 12, 280, 3, 140, 0, "encosta"],
    ["Lamego", "Santuário e centro histórico em encosta.", 500, 10, 14, 420, 2.5, 90, 1, "encosta"],
    ["Miranda do Douro", "Arribas do Douro internacional, longe dos socalcos.", 680, 110, 160, 700, 4, 160, 1, "planalto"],
  ], [
    ["Onda de calor", "Mais de 38 °C no fundo do vale.", "vale", "Visitas interiores nas horas quentes", "Cruzeiro com sombra e água", "Manter a caminhada ao meio-dia"],
    ["Vindimas condicionam a estrada", "Tratores e cortes atrasam as ligações de encosta.", "encosta", "Encurtar o circuito", "Integrar uma experiência de vindima", "Cumprir o horário original"],
    ["Vento forte nos miradouros", "Rajadas tornam os pontos altos desconfortáveis.", "planalto", "Trocar por aldeia abrigada", "Transfer para uma quinta com vista", "Permanecer no miradouro"],
  ]),
  "centro-litoral": pack("centro", [
    ["Mosteiro da Batalha", "Património em terreno plano.", 80, 25, 30, 20, 2, 80, 1, "vale"],
    ["Óbidos", "Vila muralhada com calçada irregular.", 80, 35, 45, 90, 2.5, 85, 1, "encosta"],
    ["Nazaré e Sítio", "Praia e miradouro ligados por ascensor.", 110, 20, 26, 110, 3, 90, 1, "vale"],
    ["Grutas de Mira de Aire", "Relevo cársico com muitos degraus.", 300, 18, 28, 220, 2, 95, 0, "encosta"],
    ["Serra dos Candeeiros", "Campos de lapiás e trilho calcário.", 500, 14, 25, 380, 3.5, 100, 0, "planalto"],
    ["Cabo Carvoeiro, Peniche", "Arribas e tômbolo expostos à nortada.", 20, 40, 52, 40, 2, 70, 1, "vale"],
  ], [
    ["Agitação marítima", "Ondulação forte e aviso na costa.", "vale", "Trocar a costa por património interior", "Observar o mar de um ponto seguro com guia", "Descer à praia"],
    ["Chuva no maciço calcário", "Rocha molhada e galerias condicionadas.", "encosta", "Visitar um museu próximo", "Reservar visita guiada alternativa", "Manter a descida às grutas"],
    ["Alerta de incêndio", "Acesso condicionado na serra.", "planalto", "Cancelar o trilho e ir para o litoral", "Atividade interpretativa fora da área de risco", "Entrar no trilho"],
  ]),
  alentejo: pack("alentejo", [
    ["Évora", "Cidade património em colina suave.", 300, 30, 35, 80, 3.5, 100, 1, "encosta"],
    ["Pedreiras de Estremoz", "Rota do mármore e vila.", 450, 40, 47, 150, 2.5, 90, 1, "encosta"],
    ["Marvão", "Vila fortificada sobre um relevo residual.", 860, 80, 110, 520, 3, 120, 0, "planalto"],
    ["Monsaraz", "Aldeia em cumeada com vista para o Alqueva.", 340, 45, 55, 160, 2.5, 85, 0, "planalto"],
    ["Barragem do Alqueva", "Passeio de barco na albufeira.", 150, 25, 34, 40, 2.5, 130, 1, "vale"],
    ["Porto Covo", "Costa de arriba baixa com praias.", 20, 100, 125, 30, 3, 95, 1, "vale"],
  ], [
    ["Calor extremo", "Temperaturas acima de 40 °C na peneplanície.", "encosta", "Programa de manhã e fim de tarde", "Guia local e pausa em alojamento climatizado", "Visitar a pé ao meio-dia"],
    ["Poeiras e má visibilidade", "As vistas largas desaparecem.", "planalto", "Visita cultural na vila", "Prova gastronómica com produtor", "Manter o foco nas panorâmicas"],
    ["Vento na água e na costa", "Os passeios de barco são cancelados.", "vale", "Percurso interpretativo em terra", "Experiência de astroturismo à noite", "Aguardar pelo barco"],
  ]),
  algarve: pack("algarve", [
    ["Silves", "Castelo e centro histórico junto ao Arade.", 50, 15, 19, 70, 2.5, 80, 1, "vale"],
    ["Ria Formosa", "Sistema lagunar e passeio de barco.", 2, 60, 75, 5, 3, 110, 1, "vale"],
    ["Sagres e São Vicente", "Arribas altas expostas ao vento.", 50, 55, 70, 60, 2.5, 95, 1, "vale"],
    ["Alte, no Barrocal", "Aldeia calcária com fontes.", 200, 30, 38, 180, 2, 70, 1, "encosta"],
    ["Caldas de Monchique", "Termas em vale da serra.", 200, 22, 28, 200, 2.5, 120, 1, "encosta"],
    ["Trilho da Fóia", "Ponto alto da serra de Monchique.", 902, 25, 38, 650, 3.5, 100, 0, "planalto"],
  ], [
    ["Levante no mar", "Os barcos não saem.", "vale", "Passeio interior pelo centro histórico", "Atividade guiada em zona abrigada", "Esperar no cais"],
    ["Risco de incêndio na serra", "Acessos de Monchique condicionados.", "encosta", "Trocar a serra pelo litoral abrigado", "Visita a produtores fora da zona de risco", "Subir à serra"],
    ["Nevoeiro na Fóia", "A vista para o litoral desaparece.", "planalto", "Descer ao Barrocal", "Oficina de artesanato com guia", "Fazer o trilho na mesma"],
  ]),
};

// Textos válidos para 2, 4 ou 6 pessoas e para qualquer região.
const PROFILES: [string, string][] = [
  ["Seniores — Mobilidade Reduzida", "Viajantes seniores que querem paisagem e património sem esforço físico elevado."],
  ["Caminhantes — Percurso Exigente", "Caminhantes experientes que procuram desnível, sem abdicar da segurança."],
  ["Família", "Adultos e crianças que precisam de equilíbrio entre viagem, descoberta e tempo livre."],
  ["Fotografia — Luz e Relevo", "Fotógrafos à procura de contrastes de relevo, com margem para reagir ao tempo."],
  ["Grupo Académico — Geomorfologia", "Estudantes que querem ler as formas de relevo e os riscos no terreno."],
  ["Património e Gastronomia", "Visitantes que valorizam cultura e refeições calmas, sem longas caminhadas."],
  ["Cicloturistas — E-Bike", "Ciclistas com assistência elétrica que evitam escadarias e gerem a autonomia."],
  ["Família Multigeracional", "Avós, pais e crianças que exigem acessos simples e tempos de descanso."],
  ["Viajantes com Cão", "Viajantes com cão, atentos a água, sombra e percursos sem risco de queda."],
  ["Amigos — Fim de Semana Ativo", "Amigos que querem variedade e trilho moderado dentro do orçamento."],
  ["Visitantes — Época Instável", "Visitantes que preferem um plano robusto, com alternativas perante mau tempo."],
  ["Viagem Sem Pressa", "Viajantes que querem ritmo pausado e poucos trajetos repetidos."],
];
const RULES: Record<number, string[]> = {
  1: ["Caminhadas exigentes e vistas amplas", "Sem exposição a condições perigosas", "Ritmo ativo"],
  4: ["Leitura das formas de relevo no terreno", "Contraste entre cotas altas e baixas", "Orçamento contido"],
  10: ["Privilegiar a segurança rodoviária", "Não depender do ponto mais alto", "Alternativas culturais preparadas"],
};

export const REGION_CLIENTS = CLIENTS.map((c, i) => ({
  ...c,
  name: PROFILES[i][0],
  summary: PROFILES[i][1],
  restrictions: RULES[i] ?? c.restrictions,
}));