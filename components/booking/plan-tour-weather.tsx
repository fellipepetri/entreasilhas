"use client";

import { useEffect, useMemo, useState } from "react";
import {
  calculateTidesForDate,
  getBTSClimatology,
  getComprehensiveMarineReport,
  type ComprehensiveMarineReport
} from "@/lib/marine-weather";
import {
  ClockIcon,
  CompassIcon,
  SunIcon,
  WavesIcon,
  WindIcon
} from "@/components/ui/icons";

interface PlanTourWeatherProps {
  selectedDate: Date;
  includeSunset?: boolean;
  className?: string;
}

export function PlanTourWeather({
  selectedDate,
  includeSunset = false,
  className
}: PlanTourWeatherProps) {
  const baseReport = useMemo<ComprehensiveMarineReport>(() => {
    const tides = calculateTidesForDate(selectedDate);
    const clim = getBTSClimatology(selectedDate);
    return {
      dateISO: tides.dateISO,
      formattedDate: tides.formattedDate,
      weather: clim.weather,
      wind: clim.wind,
      tides
    };
  }, [selectedDate]);

  const [liveReport, setLiveReport] = useState<ComprehensiveMarineReport | null>(null);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"todos" | "mares" | "vento">("todos");

  useEffect(() => {
    let isCancelled = false;

    getComprehensiveMarineReport(selectedDate)
      .then((res) => {
        if (!isCancelled) {
          setLiveReport(res);
        }
      })
      .catch(() => {
        // Mantém relatório astronômico base
      });

    return () => {
      isCancelled = true;
    };
  }, [selectedDate]);

  const report =
    liveReport && liveReport.dateISO === baseReport.dateISO ? liveReport : baseReport;

  const { weather, wind, tides } = report;
  const isSizigia = tides.moon.isSizigia;

  return (
    <section
      id="weather"
      aria-label="Informações meteorológicas, vento e tábua de marés da Baía de Todos-os-Santos"
      className={[
        "weather-section rounded-2xl border border-slate-200 bg-slate-50/90 p-4 text-slate-900 transition-all",
        className
      ].filter(Boolean).join(" ")}
    >
      {/* Visão Resumida */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-brand-deep text-cyan-300 flex items-center justify-center shrink-0">
            <WavesIcon className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-extrabold text-brand-deep capitalize">
                {tides.formattedDate}
              </span>
              <span className="text-[11px] font-semibold text-emerald-700">
                • Condições favoráveis
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5 flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-slate-800">{weather.condition}, {weather.tempMax}°C</span>
              <span className="text-slate-300">•</span>
              <span>Vento: {wind.speedKnots} nós ({wind.nauticalRating})</span>
              <span className="text-slate-300">•</span>
              <span>Maré: {isSizigia ? "Sizígia" : "Quadratura"}</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-brand-deep transition cursor-pointer self-start sm:self-center shrink-0"
        >
          <span>{isExpanded ? "Ocultar detalhes" : "Ver tábua de marés"}</span>
          <span className="text-[10px]">{isExpanded ? "▲" : "▼"}</span>
        </button>
      </div>

      {/* Painel Expansível */}
      {isExpanded && (
        <div className="mt-4 pt-3.5 border-t border-slate-200 space-y-4 animate-fadeIn">
          {/* Abas de Foco */}
          <div className="flex items-center gap-1 p-1 bg-white rounded-xl border border-slate-200 text-xs font-bold text-slate-600">
            <button
              type="button"
              onClick={() => setActiveTab("todos")}
              className={[
                "flex-1 py-1.5 px-2.5 rounded-lg text-center transition cursor-pointer text-[11px]",
                activeTab === "todos"
                  ? "bg-brand-deep text-white"
                  : "hover:bg-slate-100 hover:text-slate-900"
              ].join(" ")}
            >
              Visão Completa
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("mares")}
              className={[
                "flex-1 py-1.5 px-2.5 rounded-lg text-center transition cursor-pointer text-[11px]",
                activeTab === "mares"
                  ? "bg-brand-deep text-white"
                  : "hover:bg-slate-100 hover:text-slate-900"
              ].join(" ")}
            >
              Tábua de Marés
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("vento")}
              className={[
                "flex-1 py-1.5 px-2.5 rounded-lg text-center transition cursor-pointer text-[11px]",
                activeTab === "vento"
                  ? "bg-brand-deep text-white"
                  : "hover:bg-slate-100 hover:text-slate-900"
              ].join(" ")}
            >
              Tempo & Vento
            </button>
          </div>

          <div className="space-y-4">
            {/* Clima + Vento em bloco único dividido */}
            {(activeTab === "todos" || activeTab === "vento") && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-white border border-slate-200 p-3.5">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    <SunIcon className="w-3.5 h-3.5 text-brand-sea" />
                    <span>Previsão do Tempo</span>
                  </div>
                  <p className="font-bold text-sm text-slate-900">
                    {weather.condition}
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-extrabold text-brand-deep">
                      {weather.tempMax}°C
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      Mín {weather.tempMin}°C
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 pt-1">
                    Chuva: <strong>{weather.rainProbability}%</strong> • UV:{" "}
                    <strong className="text-slate-900">{weather.uvIndex} ({weather.uvLevel})</strong>
                  </p>
                </div>

                <div className="space-y-1.5 sm:border-l sm:border-slate-100 sm:pl-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      <WindIcon className="w-3.5 h-3.5 text-brand-sea" />
                      <span>Vento & Navegação</span>
                    </span>
                    <span className="text-[11px] font-bold text-emerald-700">
                      {wind.nauticalRating}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-lg font-extrabold text-brand-deep">
                      {wind.speedKnots} nós
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      ({wind.speedKmh} km/h)
                    </span>
                  </div>
                  <p className="text-[11px] font-semibold text-slate-700 flex items-center gap-1">
                    <CompassIcon className="w-3.5 h-3.5 text-brand-sea shrink-0" />
                    <span>{wind.directionCardinal} • {wind.directionDescription}</span>
                  </p>
                  <p className="text-[11px] text-slate-600 pt-1 truncate" title={wind.bayCondition}>
                    {wind.bayCondition}
                  </p>
                </div>
              </div>
            )}

            {/* Tábua de Marés */}
            {(activeTab === "todos" || activeTab === "mares") && (
              <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      {tides.moon.phaseName} • {tides.moon.illuminationPercent}% iluminada
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Idade da lua: {tides.moon.moonAgeDays} dias
                    </p>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-xs font-bold text-brand-deep">
                      {isSizigia ? "Maré de Sizígia" : "Maré de Quadratura"}
                    </p>
                    <p className="text-[11px] text-slate-500 line-clamp-1 max-w-xs">
                      {tides.moon.tideRegimenDescription}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold text-slate-700">
                      Horários & Alturas da Maré
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium">
                      Referência: NR BTS
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 rounded-lg border border-slate-200 bg-slate-50/70">
                    {tides.events.map((evt, idx) => {
                      const isHigh = evt.kind === "high";
                      return (
                        <div
                          key={`${evt.timeFormatted}-${idx}`}
                          className="p-2.5 text-center flex flex-col justify-between"
                        >
                          <span className="text-xs font-bold text-slate-900">
                            {isHigh ? "▲" : "▼"} {evt.timeFormatted}h
                          </span>
                          <span
                            className={[
                              "text-sm font-extrabold my-0.5",
                              isHigh ? "text-brand-tide" : "text-amber-700"
                            ].join(" ")}
                          >
                            {evt.height.toFixed(1)}m
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                            {isHigh ? "Preamar" : "Baixa-mar"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-700 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-brand-deep">
                    <ClockIcon className="w-3.5 h-3.5 text-brand-sea" />
                    <span>
                      Janela do passeio ({includeSunset ? "09:00 às 17:30" : "09:00 às 16:00"}):
                    </span>
                  </div>
                  <p className="leading-relaxed">{tides.tourWindowSummary}</p>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-1 text-[11px] text-slate-600">
                  <p className="leading-snug">
                    <strong className="text-slate-800">Ilha dos Frades:</strong> {tides.islandAdvice.ilhaDosFrades}
                  </p>
                  <p className="leading-snug">
                    <strong className="text-slate-800">Bom Jesus & Madre de Deus:</strong> {tides.islandAdvice.bomJesus}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
