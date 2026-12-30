export type AdjustmentType = "fixed" | "percent";

export type ChildPricingMode = "extra_only" | "per_child";

export interface RoutePriceAdjustment {
  routeId: string;
  adjustmentType: AdjustmentType;
  amount: number; // Pode ser positivo (acréscimo) ou negativo (desconto)
  note?: string;
}

export interface SeasonPriceRule {
  id: string;
  name: string;
  enabled: boolean;
  startDate: string; // Formato MM-DD (ex: "12-01")
  endDate: string;   // Formato MM-DD (ex: "03-31")
  adjustmentType: AdjustmentType;
  adjustmentValue: number; // Positivo = aumento sobre o valor base; negativo = redução sobre o valor base
}

export interface PricingConfig {
  onlinePaymentEnabled?: boolean;  // Controla se valores e checkout online (InfinitePay) aparecem no site
  basePrice: number;               // Valor base para a quantidade mínima de pessoas (ex: casal)
  minGuests: number;               // Quantidade mínima incluída no valor base (ex: 2)
  extraAdultPrice: number;         // Valor por adulto adicional além do mínimo
  childPrice: number;              // Valor por criança
  childPricingMode: ChildPricingMode; // "extra_only" = conta no mínimo; "per_child" = toda criança paga childPrice
  sunsetSurcharge: number;         // Acréscimo para passeio com pôr do sol (09:00h às 17:30h)
  depositPercent: number;          // Percentual cobrado online como sinal (ex: 50)
  routeAdjustments: RoutePriceAdjustment[];
  seasons: SeasonPriceRule[];
}

export const DEFAULT_PRICING_CONFIG: PricingConfig = {
  onlinePaymentEnabled: false,
  basePrice: 1800,
  minGuests: 2,
  extraAdultPrice: 250,
  childPrice: 120,
  childPricingMode: "extra_only",
  sunsetSurcharge: 350,
  depositPercent: 50,
  routeAdjustments: [
    {
      routeId: "roteiro-1",
      adjustmentType: "fixed",
      amount: 0,
      note: "Valor padrão do roteiro"
    },
    {
      routeId: "roteiro-2",
      adjustmentType: "fixed",
      amount: 150,
      note: "Deslocamento adicional até Ilha das Vacas"
    },
    {
      routeId: "roteiro-3",
      adjustmentType: "fixed",
      amount: 400,
      note: "Maior distância (Ponta de Nossa Senhora de Guadalupe / Piscinas Naturais)"
    },
    {
      routeId: "roteiro-4",
      adjustmentType: "fixed",
      amount: 0,
      note: "Definido conforme maré do dia"
    }
  ],
  seasons: [
    {
      id: "season-verao",
      name: "Alta Estação / Verão",
      enabled: true,
      startDate: "12-01",
      endDate: "03-31",
      adjustmentType: "percent",
      adjustmentValue: 20
    },
    {
      id: "season-baixa",
      name: "Baixa Estação",
      enabled: true,
      startDate: "05-01",
      endDate: "08-31",
      adjustmentType: "percent",
      adjustmentValue: -10
    }
  ]
};

export interface PriceCalculationInput {
  date: Date | string; // Date ou "YYYY-MM-DD"
  adults: number;
  children: number;
  includeSunset: boolean;
  routeId: string;
}

export interface PriceBreakdown {
  basePrice: number;
  minGuests: number;
  matchedSeason: SeasonPriceRule | null;
  seasonAdjustment: number;
  adjustedBasePrice: number;
  routeAdjustmentRule: RoutePriceAdjustment | null;
  routeAdjustment: number;
  extraAdultsCount: number;
  extraAdultsTotal: number;
  billableChildrenCount: number;
  childrenTotal: number;
  sunsetTotal: number;
  totalAmount: number;
  depositPercent: number;
  depositAmount: number;
  remainingAmount: number;
}

/**
 * Converte Date ou "YYYY-MM-DD" para string "MM-DD" usando calendário local (sem deslocamento de fuso).
 */
function toMonthDay(dateInput: Date | string): string {
  if (typeof dateInput === "string") {
    const match = dateInput.match(/^\d{4}-(\d{2})-(\d{2})/);
    if (match) return `${match[1]}-${match[2]}`;
    const parsed = new Date(dateInput);
    if (!Number.isNaN(parsed.getTime())) {
      const m = String(parsed.getMonth() + 1).padStart(2, "0");
      const d = String(parsed.getDate()).padStart(2, "0");
      return `${m}-${d}`;
    }
    return "01-01";
  }
  const m = String(dateInput.getMonth() + 1).padStart(2, "0");
  const d = String(dateInput.getDate()).padStart(2, "0");
  return `${m}-${d}`;
}

/**
 * Verifica se "MM-DD" está dentro do intervalo [startDate, endDate].
 * Suporta intervalos que atravessam a virada do ano (ex: "12-01" até "03-31").
 */
export function isDateInSeason(
  dateInput: Date | string,
  season: Pick<SeasonPriceRule, "startDate" | "endDate" | "enabled">
): boolean {
  if (!season.enabled) return false;
  const start = season.startDate;
  const end = season.endDate;
  if (!/^\d{2}-\d{2}$/.test(start) || !/^\d{2}-\d{2}$/.test(end)) return false;

  const target = toMonthDay(dateInput);
  if (start <= end) {
    return target >= start && target <= end;
  }
  // Faixa que cruza o ano (ex: dez a mar)
  return target >= start || target <= end;
}

export function normalizePricingConfig(
  raw?: Partial<PricingConfig> | null
): PricingConfig {
  if (!raw) return DEFAULT_PRICING_CONFIG;
  return {
    onlinePaymentEnabled:
      typeof raw.onlinePaymentEnabled === "boolean"
        ? raw.onlinePaymentEnabled
        : false,
    basePrice:
      typeof raw.basePrice === "number" && Number.isFinite(raw.basePrice) && raw.basePrice >= 0
        ? raw.basePrice
        : DEFAULT_PRICING_CONFIG.basePrice,
    minGuests:
      typeof raw.minGuests === "number" && Number.isFinite(raw.minGuests) && raw.minGuests >= 1
        ? Math.floor(raw.minGuests)
        : DEFAULT_PRICING_CONFIG.minGuests,
    extraAdultPrice:
      typeof raw.extraAdultPrice === "number" && Number.isFinite(raw.extraAdultPrice) && raw.extraAdultPrice >= 0
        ? raw.extraAdultPrice
        : DEFAULT_PRICING_CONFIG.extraAdultPrice,
    childPrice:
      typeof raw.childPrice === "number" && Number.isFinite(raw.childPrice) && raw.childPrice >= 0
        ? raw.childPrice
        : DEFAULT_PRICING_CONFIG.childPrice,
    childPricingMode:
      raw.childPricingMode === "per_child" || raw.childPricingMode === "extra_only"
        ? raw.childPricingMode
        : DEFAULT_PRICING_CONFIG.childPricingMode,
    sunsetSurcharge:
      typeof raw.sunsetSurcharge === "number" && Number.isFinite(raw.sunsetSurcharge) && raw.sunsetSurcharge >= 0
        ? raw.sunsetSurcharge
        : DEFAULT_PRICING_CONFIG.sunsetSurcharge,
    depositPercent:
      typeof raw.depositPercent === "number" && Number.isFinite(raw.depositPercent)
        ? Math.min(100, Math.max(10, Math.round(raw.depositPercent)))
        : DEFAULT_PRICING_CONFIG.depositPercent,
    routeAdjustments: Array.isArray(raw.routeAdjustments)
      ? raw.routeAdjustments
      : DEFAULT_PRICING_CONFIG.routeAdjustments,
    seasons: Array.isArray(raw.seasons)
      ? raw.seasons
      : DEFAULT_PRICING_CONFIG.seasons
  };
}

export function calculateTourPrice(
  rawConfig: Partial<PricingConfig> | null | undefined,
  input: PriceCalculationInput
): PriceBreakdown {
  const config = normalizePricingConfig(rawConfig);
  const adults = Math.max(1, Math.floor(Number(input.adults) || 1));
  const children = Math.max(0, Math.floor(Number(input.children) || 0));
  const minGuests = config.minGuests;

  // 1. Variação sazonal aplicada sobre o valor base
  const matchedSeason =
    config.seasons.find((s) => isDateInSeason(input.date, s)) || null;

  let seasonAdjustment = 0;
  if (matchedSeason) {
    if (matchedSeason.adjustmentType === "percent") {
      seasonAdjustment = Math.round(
        config.basePrice * (matchedSeason.adjustmentValue / 100)
      );
    } else {
      seasonAdjustment = Math.round(matchedSeason.adjustmentValue);
    }
  }
  const adjustedBasePrice = Math.max(0, config.basePrice + seasonAdjustment);

  // 2. Ajuste por roteiro (ex: distância maior para Ponta de Nossa Senhora)
  const routeAdjustmentRule =
    config.routeAdjustments.find((r) => r.routeId === input.routeId) || null;

  let routeAdjustment = 0;
  if (routeAdjustmentRule) {
    if (routeAdjustmentRule.adjustmentType === "percent") {
      routeAdjustment = Math.round(
        adjustedBasePrice * (routeAdjustmentRule.amount / 100)
      );
    } else {
      routeAdjustment = Math.round(routeAdjustmentRule.amount);
    }
  }

  // 3. Passageiros adicionais (adultos extras e crianças)
  const extraAdultsCount = Math.max(0, adults - minGuests);
  const remainingMinSlots = Math.max(0, minGuests - adults);
  const billableChildrenCount =
    config.childPricingMode === "per_child"
      ? children
      : Math.max(0, children - remainingMinSlots);

  const extraAdultsTotal = extraAdultsCount * config.extraAdultPrice;
  const childrenTotal = billableChildrenCount * config.childPrice;

  // 4. Duração / Pôr do Sol
  const sunsetTotal = input.includeSunset ? config.sunsetSurcharge : 0;

  // 5. Total e sinal
  const totalAmount = Math.max(
    1,
    Math.round(
      adjustedBasePrice +
        routeAdjustment +
        extraAdultsTotal +
        childrenTotal +
        sunsetTotal
    )
  );
  const depositPercent = config.depositPercent;
  const depositAmount = Math.max(
    1,
    Math.round(totalAmount * (depositPercent / 100))
  );
  const remainingAmount = Math.max(0, totalAmount - depositAmount);

  return {
    basePrice: config.basePrice,
    minGuests,
    matchedSeason,
    seasonAdjustment,
    adjustedBasePrice,
    routeAdjustmentRule,
    routeAdjustment,
    extraAdultsCount,
    extraAdultsTotal,
    billableChildrenCount,
    childrenTotal,
    sunsetTotal,
    totalAmount,
    depositPercent,
    depositAmount,
    remainingAmount
  };
}

export function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0
  });
}
