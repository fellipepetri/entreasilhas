"use client";

import { useState, useMemo } from "react";
import type { BookingItem } from "@/lib/booking-types";
import { CheckIcon, CloseIcon, SearchIcon } from "@/components/ui/icons";

interface AgendaHistoryViewProps {
  bookings: BookingItem[];
  onSelectBooking: (booking: BookingItem) => void;
  onClearHistory?: () => Promise<void>;
  showFinancials?: boolean;
}

export function AgendaHistoryView({
  bookings,
  onSelectBooking,
  onClearHistory,
  showFinancials = false
}: AgendaHistoryViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isClearing, setIsClearing] = useState(false);
  const todayStr = new Date().toISOString().split("T")[0];

  const formatCurrency = (val: number) =>
    val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  const formatDateDisplay = (dateStr: string) => {
    try {
      const parts = dateStr.split("-");
      if (parts.length === 3) {
        const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        return d.toLocaleDateString("pt-BR", {
          weekday: "short",
          day: "2-digit",
          month: "short",
          year: "numeric"
        });
      }
    } catch {
      // fallback
    }
    return dateStr;
  };

  // Filtra apenas os que já aconteceram
  const realizedList = useMemo(() => {
    return bookings.filter(
      (b) => b.bookingStatus === "realizado" || (b.bookingStatus === "confirmado" && b.date < todayStr)
    );
  }, [bookings, todayStr]);

  // Aplica busca
  const filteredList = useMemo(() => {
    if (!searchTerm.trim()) return realizedList;
    const q = searchTerm.toLowerCase();
    return realizedList.filter(
      (b) =>
        b.client.name.toLowerCase().includes(q) ||
        b.code.toLowerCase().includes(q) ||
        b.tourTitle.toLowerCase().includes(q) ||
        b.boatName.toLowerCase().includes(q) ||
        b.notes.toLowerCase().includes(q)
    );
  }, [realizedList, searchTerm]);

  // Ordena pelo mais recente
  const sortedList = useMemo(() => {
    return [...filteredList].sort((a, b) => b.date.localeCompare(a.date));
  }, [filteredList]);

  // Métricas históricas
  const totalRealizedRevenue = realizedList.reduce(
    (acc, b) => acc + (b.financial.paidAmount || 0),
    0
  );
  const totalPassengersEmbarcados = realizedList.reduce(
    (acc, b) => acc + (b.guests.totalGuests || 0),
    0
  );
  const avgPassengers =
    realizedList.length > 0 ? (totalPassengersEmbarcados / realizedList.length).toFixed(1) : "0";

  // Roteiro mais realizado (exibido no lugar do faturamento quando valores estão desativados)
  const topTour = useMemo(() => {
    const counts = new Map<string, number>();
    for (const b of realizedList) {
      counts.set(b.tourTitle, (counts.get(b.tourTitle) || 0) + 1);
    }
    let bestTitle = "Nenhum";
    let bestCount = 0;
    for (const [title, count] of counts.entries()) {
      if (count > bestCount) {
        bestTitle = title;
        bestCount = count;
      }
    }
    return { title: bestTitle, count: bestCount };
  }, [realizedList]);

  return (
    <div className="space-y-6">
      {/* Topo com Estatísticas Históricas */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-white/10 rounded-2xl border border-white/10 overflow-hidden">
        <div className="p-3.5 sm:p-5 bg-slate-900">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Passeios Concluídos</span>
          <p className="text-2xl sm:text-3xl font-extrabold text-blue-300 mt-1">
            {realizedList.length}
          </p>
          <span className="text-[11px] text-slate-400 block mt-1">
            Total de charters realizados
          </span>
        </div>

        {showFinancials ? (
          <div className="p-3.5 sm:p-5 bg-slate-900">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Faturamento Realizado</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-emerald-400 mt-1 truncate">
              {formatCurrency(totalRealizedRevenue)}
            </p>
            <span className="text-[11px] text-slate-400 block mt-1">
              100% recebido e liquidado
            </span>
          </div>
        ) : (
          <div className="p-3.5 sm:p-5 bg-slate-900">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Roteiro Mais Pedido</span>
            <p className="text-base sm:text-lg font-extrabold text-emerald-400 mt-1.5 line-clamp-1" title={topTour.title}>
              {topTour.title}
            </p>
            <span className="text-[11px] text-slate-400 block mt-1">
              {topTour.count > 0 ? `${topTour.count} passeio(s) concluído(s)` : "Sem registros"}
            </span>
          </div>
        )}

        <div className="p-3.5 sm:p-5 bg-slate-900">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Passageiros Embarcados</span>
          <p className="text-2xl sm:text-3xl font-extrabold text-cyan-300 mt-1">
            {totalPassengersEmbarcados}
          </p>
          <span className="text-[11px] text-slate-400 block mt-1">
            Navegantes na Baía
          </span>
        </div>

        <div className="p-3.5 sm:p-5 bg-slate-900">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Média p/ Passeio</span>
          <p className="text-2xl sm:text-3xl font-extrabold text-amber-300 mt-1">
            {avgPassengers} <span className="text-sm font-normal text-slate-400">pessoas</span>
          </p>
          <span className="text-[11px] text-slate-400 block mt-1">
            Ocupação média por charter
          </span>
        </div>
      </div>

      {/* Caixa de Busca no Histórico */}
      <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-white">
            Registro Histórico Cronológico
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Clique em qualquer registro para visualizar ou editar as anotações do cliente e da viagem.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filtrar histórico..."
              className="w-full rounded-xl border border-white/15 bg-white/5 py-2 pl-9 pr-8 text-xs text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
            />
            <SearchIcon className="h-3.5 w-3.5 absolute left-3 top-2.5 text-slate-400 pointer-events-none" />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Limpar busca"
                className="absolute right-2.5 top-2 text-slate-400 hover:text-white cursor-pointer"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {onClearHistory && realizedList.length > 0 && (
            <button
              type="button"
              disabled={isClearing}
              onClick={async () => {
                const confirmed = window.confirm(
                  `Tem certeza que deseja limpar todo o Histórico de Realizados? (${realizedList.length} registro(s) serão removidos permanentemente)`
                );
                if (!confirmed) return;
                setIsClearing(true);
                try {
                  await onClearHistory();
                } finally {
                  setIsClearing(false);
                }
              }}
              className="min-h-[36px] rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs font-bold text-rose-300 transition hover:bg-rose-500 hover:text-white disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              {isClearing ? "Limpando..." : "Limpar Histórico"}
            </button>
          )}
        </div>
      </div>

      {/* Tabela / Cards do Histórico */}
      {sortedList.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-slate-900/40 p-12 text-center text-slate-400">
          <p className="text-base font-semibold text-white">Nenhum passeio histórico encontrado</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedList.map((bk) => (
            <div
              key={bk.id}
              className="group rounded-2xl border border-white/10 bg-slate-900/60 p-4 sm:p-5 transition-colors hover:border-blue-400/50 hover:bg-slate-900/90"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                {/* Informações da Data e Cliente (Clicável) */}
                <button
                  type="button"
                  onClick={() => onSelectBooking(bk)}
                  className="flex-1 text-left flex flex-col sm:flex-row sm:items-center gap-4 cursor-pointer"
                  title="Clique para ver a ficha completa de histórico deste cliente"
                >
                  <div className="shrink-0 flex items-center justify-center h-11 w-11 rounded-xl bg-blue-500/15 text-blue-300 border border-blue-400/30">
                    <CheckIcon className="h-5 w-5" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-white text-base group-hover:text-cyan-300 transition truncate">
                        {bk.client.name}
                      </span>
                      <span className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-white/10 text-cyan-200">
                        {bk.code}
                      </span>
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                        Realizado em {formatDateDisplay(bk.date)}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 mt-1">
                      <strong className="text-brand-sand">{bk.tourTitle}</strong> • {bk.boatName}
                    </p>

                    {bk.notes ? (
                      <p className="text-xs text-slate-400 italic mt-1.5 truncate max-w-xl">
                        &ldquo;{bk.notes}&rdquo;
                      </p>
                    ) : null}
                  </div>
                </button>

                {/* Resumo Financeiro ou Operacional e Ação */}
                <div className="flex items-center justify-between sm:justify-end gap-5 border-t sm:border-t-0 border-white/10 pt-3 sm:pt-0">
                  {showFinancials ? (
                    <div className="text-left sm:text-right">
                      <span className="text-xs text-slate-400 block">Total Quitado</span>
                      <span className="text-base sm:text-lg font-extrabold text-emerald-400">
                        {formatCurrency(bk.financial.totalAmount)}
                      </span>
                      <span className="text-[10px] text-slate-400 block">
                        {bk.financial.paymentMethod} • {bk.guests.totalGuests} passageiros
                      </span>
                    </div>
                  ) : (
                    <div className="text-left sm:text-right max-w-[220px]">
                      <span className="text-xs text-slate-300 block truncate">
                        {bk.guests.adults} ad.{bk.guests.children > 0 ? ` + ${bk.guests.children} cr.` : ""} ({bk.guests.totalGuests} pessoas)
                      </span>
                      <span className="text-[11px] text-cyan-300 font-semibold block truncate mt-0.5">
                        {bk.lunchPreference || "Almoço a definir"}
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        {bk.time}
                      </span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => onSelectBooking(bk)}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-cyan-500 hover:text-slate-950 text-xs font-bold text-white transition cursor-pointer shadow-sm shrink-0"
                  >
                    Ver Ficha ↗
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
