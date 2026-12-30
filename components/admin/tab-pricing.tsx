"use client";

import { useMemo, useState } from "react";
import { BOOKING_ROUTES, type BookingRouteOption } from "@/data/booking";
import {
  DEFAULT_PRICING_CONFIG,
  calculateTourPrice,
  formatBRL,
  normalizePricingConfig,
  type AdjustmentType,
  type ChildPricingMode,
  type PricingConfig,
  type RoutePriceAdjustment,
  type SeasonPriceRule
} from "@/lib/pricing";
import { PlusIcon, TrashIcon } from "@/components/ui/icons";

interface TabPricingProps {
  pricing?: PricingConfig;
  bookingRoutes?: BookingRouteOption[];
  onChange: (pricing: PricingConfig) => void;
}

const MONTH_OPTIONS = [
  { value: "01", label: "Janeiro" },
  { value: "02", label: "Fevereiro" },
  { value: "03", label: "Março" },
  { value: "04", label: "Abril" },
  { value: "05", label: "Maio" },
  { value: "06", label: "Junho" },
  { value: "07", label: "Julho" },
  { value: "08", label: "Agosto" },
  { value: "09", label: "Setembro" },
  { value: "10", label: "Outubro" },
  { value: "11", label: "Novembro" },
  { value: "12", label: "Dezembro" }
];

function parseMonthDay(value: string): { month: string; day: string } {
  const match = value?.match(/^(\d{2})-(\d{2})$/);
  if (match) return { month: match[1], day: match[2] };
  return { month: "01", day: "01" };
}

function buildMonthDay(month: string, day: string): string {
  const safeMonth = String(Math.min(12, Math.max(1, Number(month) || 1))).padStart(2, "0");
  const safeDay = String(Math.min(31, Math.max(1, Number(day) || 1))).padStart(2, "0");
  return `${safeMonth}-${safeDay}`;
}

export function TabPricing({ pricing, bookingRoutes, onChange }: TabPricingProps) {
  const config = normalizePricingConfig(pricing || DEFAULT_PRICING_CONFIG);
  const routes = bookingRoutes?.length ? bookingRoutes : BOOKING_ROUTES;

  // Estados do simulador de preço em tempo real
  const [simDate, setSimDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split("T")[0];
  });
  const [simRouteId, setSimRouteId] = useState(routes[0]?.id || "roteiro-1");
  const [simAdults, setSimAdults] = useState(2);
  const [simChildren, setSimChildren] = useState(0);
  const [simSunset, setSimSunset] = useState(false);

  const simResult = useMemo(
    () =>
      calculateTourPrice(config, {
        date: simDate,
        adults: simAdults,
        children: simChildren,
        includeSunset: simSunset,
        routeId: simRouteId
      }),
    [config, simDate, simAdults, simChildren, simSunset, simRouteId]
  );

  const updateField = <K extends keyof PricingConfig>(key: K, value: PricingConfig[K]) => {
    onChange({
      ...config,
      [key]: value
    });
  };

  const getRouteAdjustment = (routeId: string): RoutePriceAdjustment => {
    return (
      config.routeAdjustments.find((r) => r.routeId === routeId) || {
        routeId,
        adjustmentType: "fixed",
        amount: 0,
        note: ""
      }
    );
  };

  const handleUpdateRouteAdjustment = (
    routeId: string,
    partial: Partial<RoutePriceAdjustment>
  ) => {
    const existingIndex = config.routeAdjustments.findIndex((r) => r.routeId === routeId);
    const nextList = [...config.routeAdjustments];

    if (existingIndex >= 0) {
      nextList[existingIndex] = {
        ...nextList[existingIndex],
        ...partial
      };
    } else {
      nextList.push({
        routeId,
        adjustmentType: "fixed",
        amount: 0,
        ...partial
      });
    }

    updateField("routeAdjustments", nextList);
  };

  const handleAddSeason = () => {
    const newSeason: SeasonPriceRule = {
      id: `season-${Date.now()}`,
      name: "Nova Temporada",
      enabled: true,
      startDate: "01-01",
      endDate: "01-31",
      adjustmentType: "percent",
      adjustmentValue: 10
    };
    updateField("seasons", [...config.seasons, newSeason]);
  };

  const handleUpdateSeason = (id: string, partial: Partial<SeasonPriceRule>) => {
    const nextList = config.seasons.map((s) => (s.id === id ? { ...s, ...partial } : s));
    updateField("seasons", nextList);
  };

  const handleDeleteSeason = (id: string) => {
    if (confirm("Remover esta regra de temporada?")) {
      updateField(
        "seasons",
        config.seasons.filter((s) => s.id !== id)
      );
    }
  };

  return (
    <div className="space-y-8">
      {/* Cabeçalho da Seção */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-sea">
            Agendamento & Checkout InfinitePay
          </p>
          <h1 className="text-2xl font-extrabold text-brand-deep mt-1">
            Preços & Tarifas Dinâmicas
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Configure o valor base para o grupo mínimo, valores por adulto adicional e criança,
            acréscimo do pôr do sol, diferenças por roteiro e ajustes sazonais de alta e baixa estação.
            O cálculo é aplicado automaticamente no site e validado no servidor antes da cobrança.
          </p>
        </div>
      </div>

      {/* Controle Global: Ativar/Desativar Pagamentos Online e Exibição de Valores */}
      <div
        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border transition-all ${
          config.onlinePaymentEnabled
            ? "border-emerald-200 bg-emerald-50/70"
            : "border-amber-200 bg-amber-50/70"
        }`}
      >
        <div className="space-y-1">
          <p className="text-sm font-bold text-slate-900">
            Pagamentos Online e Exibição de Valores no Site:{" "}
            <strong
              className={
                config.onlinePaymentEnabled ? "text-emerald-700" : "text-amber-800"
              }
            >
              {config.onlinePaymentEnabled ? "ATIVADO" : "DESATIVADO"}
            </strong>
          </p>
          <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
            {config.onlinePaymentEnabled
              ? "Os valores calculados, PIX e Cartão de Crédito (InfinitePay) estão visíveis e ativos na página de agendamento e no modal de planejamento."
              : "Nenhum valor ou método de pagamento online é exibido no site. Apenas a opção \"Reserva Assistida com a Equipe no WhatsApp\" fica disponível. Todas as tarifas abaixo permanecem salvas."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => updateField("onlinePaymentEnabled", !config.onlinePaymentEnabled)}
          className={`inline-flex items-center justify-center rounded-full px-5 py-2.5 text-xs font-bold transition cursor-pointer shrink-0 ${
            config.onlinePaymentEnabled
              ? "bg-white border border-slate-300 text-slate-800 hover:bg-slate-100"
              : "bg-brand-deep text-white hover:bg-brand-tide"
          }`}
        >
          {config.onlinePaymentEnabled ? "Desativar no site" : "Ativar no site"}
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px] items-start">
        {/* Coluna Principal: Formulários de Configuração */}
        <div className="space-y-8">
          {/* 1. Valor Base e Passageiros */}
          <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-brand-deep">
                1. Valor Base e Passageiros
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Valor inicial referente ao aluguel da embarcação para a quantidade mínima de pessoas (ex.: casal).
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700">
                  Valor Base (R$)
                </span>
                <input
                  type="number"
                  min={0}
                  step={10}
                  value={config.basePrice}
                  onChange={(e) => updateField("basePrice", Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-brand-sea focus:outline-none focus:ring-2 focus:ring-brand-sea/20"
                />
                <span className="text-[11px] text-slate-500 block">
                  Antes dos ajustes de época e roteiro
                </span>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700">
                  Mínimo de Pessoas Incluso
                </span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={config.minGuests}
                  onChange={(e) =>
                    updateField("minGuests", Math.max(1, Math.floor(Number(e.target.value) || 1)))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-brand-sea focus:outline-none focus:ring-2 focus:ring-brand-sea/20"
                />
                <span className="text-[11px] text-slate-500 block">
                  Ex.: 2 para casal
                </span>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700">
                  Sinal Online (%)
                </span>
                <input
                  type="number"
                  min={10}
                  max={100}
                  step={5}
                  value={config.depositPercent}
                  onChange={(e) =>
                    updateField(
                      "depositPercent",
                      Math.min(100, Math.max(10, Math.round(Number(e.target.value) || 50)))
                    )
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-brand-sea focus:outline-none focus:ring-2 focus:ring-brand-sea/20"
                />
                <span className="text-[11px] text-slate-500 block">
                  Cobrado via InfinitePay
                </span>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700">
                  Adulto Adicional (R$)
                </span>
                <input
                  type="number"
                  min={0}
                  step={10}
                  value={config.extraAdultPrice}
                  onChange={(e) =>
                    updateField("extraAdultPrice", Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-brand-sea focus:outline-none focus:ring-2 focus:ring-brand-sea/20"
                />
                <span className="text-[11px] text-slate-500 block">
                  Por adulto acima do mínimo
                </span>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700">
                  Valor por Criança (R$)
                </span>
                <input
                  type="number"
                  min={0}
                  step={10}
                  value={config.childPrice}
                  onChange={(e) =>
                    updateField("childPrice", Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-brand-sea focus:outline-none focus:ring-2 focus:ring-brand-sea/20"
                />
                <span className="text-[11px] text-slate-500 block">
                  Tarifa diferenciada infantil
                </span>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700">
                  Regra para Crianças
                </span>
                <select
                  value={config.childPricingMode}
                  onChange={(e) =>
                    updateField("childPricingMode", e.target.value as ChildPricingMode)
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-brand-sea focus:outline-none focus:ring-2 focus:ring-brand-sea/20"
                >
                  <option value="extra_only">Somente acima do mínimo</option>
                  <option value="per_child">Cobrar toda criança</option>
                </select>
                <span className="text-[11px] text-slate-500 block">
                  {config.childPricingMode === "extra_only"
                    ? "Criança ocupa vaga inclusa no valor base"
                    : "Cada criança soma ao valor do grupo"}
                </span>
              </label>
            </div>
          </section>

          {/* 2. Duração / Pôr do Sol */}
          <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
            <div>
              <h2 className="text-lg font-bold text-brand-deep">
                2. Tempo de Passeio
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                O passeio padrão (09:00h às 16:00h) não possui acréscimo. Defina o valor extra para estender até o pôr do sol (09:00h às 17:30h).
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 items-center">
              <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-sm">
                <p className="font-semibold text-slate-800">Padrão (09:00h às 16:00h)</p>
                <p className="text-xs text-slate-500 mt-0.5">7 horas de passeio — sem acréscimo (R$ 0)</p>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700">
                  Acréscimo Pôr do Sol (09:00h às 17:30h) — R$
                </span>
                <input
                  type="number"
                  min={0}
                  step={10}
                  value={config.sunsetSurcharge}
                  onChange={(e) =>
                    updateField("sunsetSurcharge", Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-brand-sea focus:outline-none focus:ring-2 focus:ring-brand-sea/20"
                />
              </label>
            </div>
          </section>

          {/* 3. Ajustes por Roteiro */}
          <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
            <div>
              <h2 className="text-lg font-bold text-brand-deep">
                3. Valor Adicional por Roteiro
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Defina acréscimos (ou descontos) específicos por roteiro — por exemplo, maior valor para Ponta de Nossa Senhora por conta da distância.
              </p>
            </div>

            <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
              {routes.map((route) => {
                const rule = getRouteAdjustment(route.id);
                return (
                  <div
                    key={route.id}
                    className="p-4 bg-white flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {route.name}
                      </p>
                      <input
                        type="text"
                        placeholder="Observação opcional (ex: maior distância até Guadalupe)"
                        value={rule.note || ""}
                        onChange={(e) =>
                          handleUpdateRouteAdjustment(route.id, { note: e.target.value })
                        }
                        className="w-full text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:border-brand-sea focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={rule.adjustmentType}
                        onChange={(e) =>
                          handleUpdateRouteAdjustment(route.id, {
                            adjustmentType: e.target.value as AdjustmentType
                          })
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 focus:border-brand-sea focus:outline-none"
                      >
                        <option value="fixed">R$ Fixo</option>
                        <option value="percent">% sobre base</option>
                      </select>

                      <input
                        type="number"
                        step={rule.adjustmentType === "percent" ? 1 : 10}
                        value={rule.amount}
                        onChange={(e) =>
                          handleUpdateRouteAdjustment(route.id, {
                            amount: Number(e.target.value) || 0
                          })
                        }
                        className="w-28 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-900 text-right focus:border-brand-sea focus:outline-none"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 4. Variação por Época / Sazonalidade */}
          <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-brand-deep">
                  4. Variação por Época (Alta e Baixa Estação)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Aumento (valor positivo) ou redução (valor negativo) aplicado diretamente em cima do valor base.
                  Intervalos que cruzam o ano (ex.: Dezembro a Março) são aceitos normalmente.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddSeason}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-brand-deep hover:bg-brand-tide text-white px-4 py-2 text-xs font-bold transition cursor-pointer shrink-0"
              >
                <PlusIcon className="w-3.5 h-3.5" />
                <span>Nova Temporada</span>
              </button>
            </div>

            {config.seasons.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                Nenhuma temporada cadastrada. O valor base será utilizado o ano inteiro.
              </div>
            ) : (
              <div className="space-y-3">
                {config.seasons.map((season) => {
                  const start = parseMonthDay(season.startDate);
                  const end = parseMonthDay(season.endDate);

                  return (
                    <div
                      key={season.id}
                      className={`rounded-xl border p-4 space-y-3 transition ${
                        season.enabled
                          ? "border-slate-200 bg-white"
                          : "border-slate-200 bg-slate-50 opacity-75"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <input
                          type="text"
                          value={season.name}
                          onChange={(e) =>
                            handleUpdateSeason(season.id, { name: e.target.value })
                          }
                          className="flex-1 min-w-[180px] rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-bold text-slate-900 focus:border-brand-sea focus:outline-none"
                        />

                        <div className="flex items-center gap-3">
                          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={season.enabled}
                              onChange={(e) =>
                                handleUpdateSeason(season.id, { enabled: e.target.checked })
                              }
                              className="h-4 w-4 accent-brand-sea"
                            />
                            <span>Ativa</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => handleDeleteSeason(season.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                            aria-label="Remover temporada"
                          >
                            <TrashIcon className="w-3.5 h-3.5" />
                            <span>Remover</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="space-y-1">
                          <span className="text-[11px] font-semibold uppercase text-slate-500 block">
                            Início (Dia / Mês)
                          </span>
                          <div className="flex gap-1.5">
                            <input
                              type="number"
                              min={1}
                              max={31}
                              value={Number(start.day)}
                              onChange={(e) =>
                                handleUpdateSeason(season.id, {
                                  startDate: buildMonthDay(start.month, e.target.value)
                                })
                              }
                              className="w-16 rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-semibold text-slate-900"
                            />
                            <select
                              value={start.month}
                              onChange={(e) =>
                                handleUpdateSeason(season.id, {
                                  startDate: buildMonthDay(e.target.value, start.day)
                                })
                              }
                              className="flex-1 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold text-slate-900"
                            >
                              {MONTH_OPTIONS.map((m) => (
                                <option key={m.value} value={m.value}>
                                  {m.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[11px] font-semibold uppercase text-slate-500 block">
                            Fim (Dia / Mês)
                          </span>
                          <div className="flex gap-1.5">
                            <input
                              type="number"
                              min={1}
                              max={31}
                              value={Number(end.day)}
                              onChange={(e) =>
                                handleUpdateSeason(season.id, {
                                  endDate: buildMonthDay(end.month, e.target.value)
                                })
                              }
                              className="w-16 rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-semibold text-slate-900"
                            />
                            <select
                              value={end.month}
                              onChange={(e) =>
                                handleUpdateSeason(season.id, {
                                  endDate: buildMonthDay(e.target.value, end.day)
                                })
                              }
                              className="flex-1 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold text-slate-900"
                            >
                              {MONTH_OPTIONS.map((m) => (
                                <option key={m.value} value={m.value}>
                                  {m.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[11px] font-semibold uppercase text-slate-500 block">
                            Tipo de Ajuste
                          </span>
                          <select
                            value={season.adjustmentType}
                            onChange={(e) =>
                              handleUpdateSeason(season.id, {
                                adjustmentType: e.target.value as AdjustmentType
                              })
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900"
                          >
                            <option value="percent">% sobre valor base</option>
                            <option value="fixed">R$ fixo</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[11px] font-semibold uppercase text-slate-500 block">
                            Valor (+ aumenta / - reduz)
                          </span>
                          <input
                            type="number"
                            step={season.adjustmentType === "percent" ? 1 : 10}
                            value={season.adjustmentValue}
                            onChange={(e) =>
                              handleUpdateSeason(season.id, {
                                adjustmentValue: Number(e.target.value) || 0
                              })
                            }
                            className={`w-full rounded-lg border px-3 py-1.5 text-sm font-bold text-right focus:outline-none ${
                              season.adjustmentValue > 0
                                ? "border-amber-300 bg-amber-50 text-amber-900"
                                : season.adjustmentValue < 0
                                ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                                : "border-slate-300 text-slate-900"
                            }`}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Coluna Lateral: Simulador em Tempo Real */}
        <aside className="lg:sticky lg:top-24 rounded-2xl bg-brand-deep text-white p-6 space-y-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-300">
              Simulador em Tempo Real
            </p>
            <h3 className="text-lg font-extrabold mt-1">
              Prévia do Orçamento
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Teste uma combinação para conferir o cálculo antes de salvar.
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <label className="block space-y-1">
              <span className="text-slate-300 font-semibold">Data do passeio</span>
              <input
                type="date"
                value={simDate}
                onChange={(e) => setSimDate(e.target.value)}
                className="w-full rounded-lg bg-white/10 border border-white/20 px-3 py-2 text-white text-xs focus:outline-none focus:border-cyan-300"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-slate-300 font-semibold">Roteiro</span>
              <select
                value={simRouteId}
                onChange={(e) => setSimRouteId(e.target.value)}
                className="w-full rounded-lg bg-slate-900 border border-white/20 px-3 py-2 text-white text-xs focus:outline-none focus:border-cyan-300"
              >
                {routes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-slate-300 font-semibold">Adultos</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={simAdults}
                  onChange={(e) => setSimAdults(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded-lg bg-white/10 border border-white/20 px-3 py-2 text-white text-xs focus:outline-none focus:border-cyan-300"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-slate-300 font-semibold">Crianças</span>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={simChildren}
                  onChange={(e) => setSimChildren(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg bg-white/10 border border-white/20 px-3 py-2 text-white text-xs focus:outline-none focus:border-cyan-300"
                />
              </label>
            </div>

            <label className="flex items-center gap-2 pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={simSunset}
                onChange={(e) => setSimSunset(e.target.checked)}
                className="h-4 w-4 accent-cyan-400"
              />
              <span className="text-slate-200 font-medium">
                Incluir pôr do sol (09:00h às 17:30h)
              </span>
            </label>
          </div>

          <div className="border-t border-white/15 pt-4 space-y-2 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Valor base</span>
              <span>{formatBRL(simResult.adjustedBasePrice + simResult.routeAdjustment)}</span>
            </div>

            {simResult.extraAdultsCount > 0 && (
              <div className="flex justify-between text-slate-300">
                <span>{simResult.extraAdultsCount} adulto(s) adicional(is)</span>
                <span>+{formatBRL(simResult.extraAdultsTotal)}</span>
              </div>
            )}

            {simResult.billableChildrenCount > 0 && (
              <div className="flex justify-between text-slate-300">
                <span>{simResult.billableChildrenCount} criança(s)</span>
                <span>+{formatBRL(simResult.childrenTotal)}</span>
              </div>
            )}

            {simResult.sunsetTotal > 0 && (
              <div className="flex justify-between text-amber-200">
                <span>Extensão pôr do sol</span>
                <span>+{formatBRL(simResult.sunsetTotal)}</span>
              </div>
            )}

            <div className="border-t border-white/20 pt-3 mt-2 flex justify-between items-baseline">
              <span className="font-bold text-sm text-white">Total do passeio</span>
              <span className="font-extrabold text-xl text-cyan-300">
                {formatBRL(simResult.totalAmount)}
              </span>
            </div>

            <div className="flex justify-between text-[11px] text-slate-300">
              <span>Sinal online ({simResult.depositPercent}%)</span>
              <strong className="text-white">{formatBRL(simResult.depositAmount)}</strong>
            </div>
            <div className="flex justify-between text-[11px] text-slate-300">
              <span>Saldo no embarque</span>
              <span>{formatBRL(simResult.remainingAmount)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
