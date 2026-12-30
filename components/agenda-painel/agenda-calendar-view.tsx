"use client";

import { useState } from "react";
import type { BookingItem, BlockedDate } from "@/lib/booking-types";
import { CalendarIcon, ClockIcon, LockIcon, PlusIcon, UsersIcon } from "@/components/ui/icons";

interface AgendaCalendarViewProps {
  bookings: BookingItem[];
  blockedDates: BlockedDate[];
  onSelectBooking: (booking: BookingItem) => void;
  onOpenNewBookingWithDate?: (dateStr: string) => void;
  onToggleBlockDate: (dateStr: string, reason?: string) => Promise<void>;
  showFinancials?: boolean;
}

const MONTH_NAMES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro"
];

const WEEKDAY_NAMES = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const WEEKDAY_SHORT = ["S", "T", "Q", "Q", "S", "S", "D"];

export function AgendaCalendarView({
  bookings,
  blockedDates,
  onSelectBooking,
  onOpenNewBookingWithDate,
  onToggleBlockDate,
  showFinancials = false
}: AgendaCalendarViewProps) {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState<number>(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(today.getMonth());

  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const [selectedDateStr, setSelectedDateStr] = useState<string>(todayStr);

  // Navegação
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const handleGoToday = () => {
    setCurrentYear(today.getFullYear());
    setCurrentMonth(today.getMonth());
    setSelectedDateStr(todayStr);
  };

  // Construção dos dias da grade (segunda a domingo)
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
  const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);

  // No JS, 0 é domingo, 1 é segunda. Ajusta para Segunda=0 ... Domingo=6
  let firstDayIndex = firstDayOfMonth.getDay() - 1;
  if (firstDayIndex === -1) firstDayIndex = 6;

  const totalDays = lastDayOfMonth.getDate();

  // Dias do mês anterior para preencher a primeira semana
  const prevMonthLastDay = new Date(currentYear, currentMonth, 0).getDate();
  const prevDays: { day: number; isCurrentMonth: boolean; dateStr: string }[] = [];
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const day = prevMonthLastDay - i;
    const m = currentMonth === 0 ? 12 : currentMonth;
    const y = currentMonth === 0 ? currentYear - 1 : currentYear;
    const dateStr = `${y}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    prevDays.push({ day, isCurrentMonth: false, dateStr });
  }

  // Dias do mês atual
  const currentDays: { day: number; isCurrentMonth: boolean; dateStr: string }[] = [];
  for (let day = 1; day <= totalDays; day++) {
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    currentDays.push({ day, isCurrentMonth: true, dateStr });
  }

  // Dias do próximo mês para completar a última semana
  const totalSlots = prevDays.length + currentDays.length;
  const remainingSlots = (7 - (totalSlots % 7)) % 7;
  const nextDays: { day: number; isCurrentMonth: boolean; dateStr: string }[] = [];
  for (let day = 1; day <= remainingSlots; day++) {
    const m = currentMonth === 11 ? 1 : currentMonth + 2;
    const y = currentMonth === 11 ? currentYear + 1 : currentYear;
    const dateStr = `${y}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    nextDays.push({ day, isCurrentMonth: false, dateStr });
  }

  const allCalendarDays = [...prevDays, ...currentDays, ...nextDays];

  // Helpers de busca
  const getBookingsForDate = (dateStr: string) =>
    bookings.filter((b) => b.date === dateStr && b.bookingStatus !== "cancelado");

  const getBlockedForDate = (dateStr: string) =>
    blockedDates.find((b) => b.date === dateStr);

  // Dados do dia selecionado (visão mobile intuitiva)
  const selectedDayBookings = getBookingsForDate(selectedDateStr);
  const selectedDayBlocked = getBlockedForDate(selectedDateStr);
  const isSelectedPast = selectedDateStr < todayStr;
  const isSelectedToday = selectedDateStr === todayStr;

  const formatSelectedDayLabel = (dateStr: string) => {
    const [y, m, d] = dateStr.split("-").map(Number);
    if (!y || !m || !d) return dateStr;
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long"
    });
  };

  const getBookingStyle = (bk: BookingItem, isPastDay: boolean) => {
    const isRealized = bk.bookingStatus === "realizado" || (bk.bookingStatus === "confirmado" && isPastDay);
    const isFull = bk.financial.paymentStatus === "pago_total";
    const isPartial = bk.financial.paymentStatus === "pago_parcial";

    if (showFinancials) {
      if (isRealized) {
        return {
          card: "border-blue-500/30 bg-blue-950/40 text-blue-200 hover:border-blue-400",
          dot: "bg-blue-400",
          label: "Realizado",
          labelColor: "text-blue-300"
        };
      }
      if (isFull) {
        return {
          card: "border-emerald-500/30 bg-emerald-950/40 text-emerald-200 hover:border-emerald-400",
          dot: "bg-emerald-400",
          label: "100% Pago",
          labelColor: "text-emerald-300"
        };
      }
      if (isPartial) {
        return {
          card: "border-amber-500/30 bg-amber-950/40 text-amber-200 hover:border-amber-400",
          dot: "bg-amber-400",
          label: "50% Pago",
          labelColor: "text-amber-300"
        };
      }
      return {
        card: "border-rose-500/30 bg-rose-950/40 text-rose-200 hover:border-rose-400",
        dot: "bg-rose-400",
        label: "Falta Pagar",
        labelColor: "text-rose-300"
      };
    }

    if (isRealized) {
      return {
        card: "border-blue-500/30 bg-blue-950/40 text-blue-200 hover:border-blue-400",
        dot: "bg-blue-400",
        label: "Realizado",
        labelColor: "text-blue-300"
      };
    }
    if (bk.includeSunset) {
      return {
        card: "border-amber-500/30 bg-amber-950/40 text-amber-200 hover:border-amber-400",
        dot: "bg-amber-400",
        label: "Pôr do Sol",
        labelColor: "text-amber-300"
      };
    }
    return {
      card: "border-cyan-500/30 bg-cyan-950/40 text-cyan-200 hover:border-cyan-400",
      dot: "bg-cyan-400",
      label: "Confirmado",
      labelColor: "text-cyan-300"
    };
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-3.5 sm:p-7 backdrop-blur-xl shadow-xl">
      {/* Controles de Navegação do Calendário */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 border-b border-white/10 pb-4 sm:pb-5">
        <div>
          <h2 className="text-lg sm:text-2xl font-extrabold text-white flex items-center gap-2">
            <CalendarIcon className="h-5 w-5 text-brand-sea shrink-0" />
            <span>
              {MONTH_NAMES[currentMonth]} de {currentYear}
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            <span className="md:hidden">Toque em um dia para ver os passeios ou agendar.</span>
            <span className="hidden md:inline">Clique em qualquer agendamento para abrir a ficha completa do cliente e do passeio.</span>
          </p>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2">
          <button
            type="button"
            onClick={handleGoToday}
            className="min-h-[40px] rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-white transition cursor-pointer"
          >
            Ir para Hoje
          </button>
          <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-lg text-slate-200 hover:bg-white/10 hover:text-white transition cursor-pointer text-sm"
              aria-label="Mês anterior"
            >
              ◀
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              className="flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-lg text-slate-200 hover:bg-white/10 hover:text-white transition cursor-pointer text-sm"
              aria-label="Próximo mês"
            >
              ▶
            </button>
          </div>
        </div>
      </div>

      {/* ============================
          VISÃO MOBILE (Compacta + Painel do Dia)
          ============================ */}
      <div className="md:hidden mt-4 space-y-5">
        {/* Dias da semana (letras grandes e claras) */}
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold uppercase text-slate-400">
          {WEEKDAY_SHORT.map((letter, i) => (
            <div key={`${letter}-${i}`} className={i >= 5 ? "text-cyan-400" : ""}>
              {letter}
            </div>
          ))}
        </div>

        {/* Grade compacta clicável */}
        <div className="grid grid-cols-7 gap-1.5">
          {allCalendarDays.map((slot, idx) => {
            const isToday = slot.dateStr === todayStr;
            const isSelected = slot.dateStr === selectedDateStr;
            const dayBookings = getBookingsForDate(slot.dateStr);
            const blocked = getBlockedForDate(slot.dateStr);
            const isPast = slot.dateStr < todayStr;

            return (
              <button
                key={`mob-${slot.dateStr}-${idx}`}
                type="button"
                onClick={() => {
                  setSelectedDateStr(slot.dateStr);
                  // Se tocou em um dia do mês anterior/próximo, navega até aquele mês
                  if (!slot.isCurrentMonth) {
                    const [y, m] = slot.dateStr.split("-").map(Number);
                    setCurrentYear(y);
                    setCurrentMonth(m - 1);
                  }
                }}
                aria-label={`Dia ${slot.day}${dayBookings.length ? `, ${dayBookings.length} reserva(s)` : blocked ? ", bloqueado" : ""}`}
                className={[
                  "aspect-square min-h-[44px] rounded-xl border flex flex-col items-center justify-center gap-1 transition cursor-pointer active:scale-95",
                  isSelected
                    ? "border-cyan-400 bg-cyan-500/20 text-white ring-2 ring-cyan-400/40"
                    : !slot.isCurrentMonth
                    ? "border-transparent bg-transparent text-slate-600 opacity-45"
                    : blocked
                    ? "border-rose-500/40 bg-rose-950/30 text-rose-200"
                    : isToday
                    ? "border-cyan-400/50 bg-cyan-950/30 text-cyan-200"
                    : dayBookings.length > 0
                    ? "border-white/15 bg-white/[0.06] text-white"
                    : isPast
                    ? "border-white/5 bg-white/[0.01] text-slate-500"
                    : "border-white/10 bg-white/[0.03] text-slate-100"
                ].join(" ")}
              >
                <span className={["text-sm leading-none", isToday || isSelected ? "font-extrabold" : "font-semibold"].join(" ")}>
                  {slot.day}
                </span>

                {/* Pontinhos indicativos claros */}
                <div className="flex items-center justify-center gap-0.5 h-2">
                  {blocked ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                  ) : dayBookings.length > 0 ? (
                    dayBookings.slice(0, 3).map((bk) => (
                      <span
                        key={bk.id}
                        className={["h-1.5 w-1.5 rounded-full", getBookingStyle(bk, isPast).dot].join(" ")}
                      />
                    ))
                  ) : slot.isCurrentMonth && !isPast ? (
                    <span className="h-1 w-1 rounded-full bg-emerald-400/70" />
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>

        {/* Painel Detalhado do Dia Selecionado ("Agenda do Dia") */}
        <div className="rounded-2xl border border-white/15 bg-slate-950/70 p-4 space-y-3.5">
          <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                {isSelectedToday ? "Hoje" : "Dia selecionado"}
              </p>
              <h3 className="text-base font-extrabold text-white capitalize leading-snug mt-0.5">
                {formatSelectedDayLabel(selectedDateStr)}
              </h3>
            </div>

            {selectedDayBlocked ? (
              <span className="shrink-0 rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-[11px] font-bold text-rose-300">
                Bloqueado
              </span>
            ) : selectedDayBookings.length > 0 ? (
              <span className="shrink-0 rounded-full border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-bold text-cyan-200">
                {selectedDayBookings.length} {selectedDayBookings.length === 1 ? "passeio" : "passeios"}
              </span>
            ) : isSelectedPast ? (
              <span className="shrink-0 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-slate-400">
                Passado
              </span>
            ) : (
              <span className="shrink-0 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                Dia livre
              </span>
            )}
          </div>

          {/* Bloqueio */}
          {selectedDayBlocked && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 space-y-3">
              <p className="text-sm font-semibold text-rose-200">
                {selectedDayBlocked.reason}
              </p>
              <button
                type="button"
                onClick={() => onToggleBlockDate(selectedDateStr)}
                className="w-full min-h-[42px] rounded-xl border border-rose-400/50 bg-rose-500/20 px-4 py-2 text-xs font-bold text-rose-100 hover:bg-rose-500 hover:text-white transition cursor-pointer"
              >
                Desbloquear esta data
              </button>
            </div>
          )}

          {/* Lista de reservas do dia selecionado */}
          {selectedDayBookings.length > 0 && (
            <div className="space-y-2.5">
              {selectedDayBookings.map((bk) => {
                const style = getBookingStyle(bk, isSelectedPast);
                return (
                  <button
                    key={bk.id}
                    type="button"
                    onClick={() => onSelectBooking(bk)}
                    className={[
                      "w-full text-left rounded-2xl border p-3.5 transition cursor-pointer active:scale-[0.98] space-y-2",
                      style.card
                    ].join(" ")}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-white truncate">
                          {bk.client.name}
                        </p>
                        <p className="text-xs text-slate-300 truncate mt-0.5">
                          {bk.tourTitle}
                        </p>
                      </div>
                      <span className={["shrink-0 text-[11px] font-bold", style.labelColor].join(" ")}>
                        {style.label}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 pt-1.5 border-t border-white/10">
                      <span className="inline-flex items-center gap-1">
                        <UsersIcon className="h-3.5 w-3.5 opacity-80" />
                        <span>{bk.guests.totalGuests} pessoas</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <ClockIcon className="h-3.5 w-3.5 opacity-80" />
                        <span>{bk.time}</span>
                      </span>
                    </div>

                    <p className="text-[11px] font-bold text-cyan-300 text-right">
                      Toque para ver detalhes e WhatsApp →
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          {/* Sem reservas e sem bloqueio */}
          {!selectedDayBlocked && selectedDayBookings.length === 0 && (
            <p className="text-sm text-slate-400 py-1">
              {isSelectedPast
                ? "Nenhum passeio registrado nesta data passada."
                : "Nenhum passeio agendado para este dia."}
            </p>
          )}

          {/* Ações rápidas sempre visíveis no mobile para datas futuras/hoje */}
          {!isSelectedPast && !selectedDayBlocked && (
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <button
                type="button"
                onClick={() => onOpenNewBookingWithDate?.(selectedDateStr)}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,#16c2c0,#1498d5)] px-4 py-2.5 text-sm font-bold text-white shadow-md cursor-pointer active:scale-[0.98]"
              >
                <PlusIcon className="h-4 w-4 shrink-0" />
                <span>Agendar passeio neste dia</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleBlockDate(selectedDateStr)}
                className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-rose-500/20 hover:border-rose-400/40 hover:text-rose-200 transition cursor-pointer"
              >
                <LockIcon className="h-3.5 w-3.5" />
                <span>Bloquear dia</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ============================
          VISÃO DESKTOP (Grade Mensal Completa)
          ============================ */}
      <div className="hidden md:block">
        {/* Cabeçalho dos Dias da Semana */}
        <div className="grid grid-cols-7 gap-2 pt-4 pb-2 text-center text-xs font-bold uppercase tracking-wider text-slate-400">
          {WEEKDAY_NAMES.map((name, i) => (
            <div
              key={name}
              className={i >= 5 ? "text-cyan-400" : ""}
            >
              {name}
            </div>
          ))}
        </div>

        {/* Grade Mensal do Calendário */}
        <div className="grid grid-cols-7 gap-2">
          {allCalendarDays.map((slot, idx) => {
            const isToday = slot.dateStr === todayStr;
            const dayBookings = getBookingsForDate(slot.dateStr);
            const blocked = getBlockedForDate(slot.dateStr);
            const isPast = slot.dateStr < todayStr;
            const isAvailable = slot.isCurrentMonth && !blocked && dayBookings.length === 0 && !isPast;

            return (
              <div
                key={`${slot.dateStr}-${idx}`}
                className={[
                  "group relative min-h-[140px] rounded-2xl border p-2.5 transition-all flex flex-col justify-between",
                  !slot.isCurrentMonth
                    ? "border-white/5 bg-slate-950/20 opacity-35"
                    : blocked
                    ? "border-rose-500/30 bg-rose-950/15"
                    : dayBookings.length > 0
                    ? "border-white/15 bg-white/[0.04] shadow-sm"
                    : isToday
                    ? "border-cyan-400/50 bg-cyan-950/20 shadow-md"
                    : "border-white/8 bg-white/[0.02] hover:bg-white/[0.05]"
                ].join(" ")}
              >
                {/* Topo da Célula: Dia & Badges rápidos */}
                <div className="flex items-center justify-between">
                  <span
                    className={[
                      "inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold",
                      isToday
                        ? "bg-cyan-500 text-slate-950 shadow-md"
                        : isPast
                        ? "text-slate-500"
                        : "text-white"
                    ].join(" ")}
                  >
                    {slot.day}
                  </span>

                  {/* Status Rápido no topo */}
                  {blocked ? (
                    <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">
                      Bloqueado
                    </span>
                  ) : dayBookings.length > 0 ? (
                    <span className="text-[10px] font-bold text-slate-400">
                      {dayBookings.length} {dayBookings.length === 1 ? "charter" : "charters"}
                    </span>
                  ) : isAvailable ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      <span>Livre</span>
                    </span>
                  ) : null}
                </div>

                {/* Corpo da Célula: Agendamentos, Bloqueio ou Ações */}
                <div className="my-1.5 space-y-1.5 flex-1">
                  {/* Se há bloqueio manual */}
                  {blocked ? (
                    <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-1.5 text-[11px] text-rose-200">
                      <p className="font-semibold truncate">{blocked.reason}</p>
                      <button
                        type="button"
                        onClick={() => onToggleBlockDate(slot.dateStr)}
                        className="mt-1 text-[10px] underline text-rose-300 hover:text-white cursor-pointer"
                      >
                        Desbloquear
                      </button>
                    </div>
                  ) : null}

                  {/* Se há reservas nesta data */}
                  {dayBookings.map((bk) => {
                    const style = getBookingStyle(bk, isPast);

                    return (
                      <button
                        key={bk.id}
                        type="button"
                        onClick={() => onSelectBooking(bk)}
                        title={`Clique para ver a ficha completa de ${bk.client.name}`}
                        className={[
                          "w-full text-left rounded-xl p-2 border transition-all duration-200 cursor-pointer shadow-xs",
                          "hover:scale-[1.03] active:scale-95",
                          style.card
                        ].join(" ")}
                      >
                        {/* Nome do Cliente */}
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-xs truncate text-white inline-flex items-center gap-1">
                            <UsersIcon className="h-3 w-3 text-white/70 shrink-0" />
                            <span className="truncate">{bk.client.name.split(" ")[0]} {bk.client.name.split(" ")[1]?.[0] || ""}.</span>
                          </span>
                          <span className="text-[10px] shrink-0 font-mono opacity-80">
                            {bk.guests.totalGuests}p
                          </span>
                        </div>

                        {/* Tag de Status (Financeiro ou Operacional) */}
                        <div className="mt-1 flex items-center justify-between text-[10px]">
                          <span className={["font-bold", style.labelColor].join(" ")}>
                            {style.label}
                          </span>

                          <span className="text-[9px] text-slate-400 truncate max-w-[60px]">
                            {bk.tourTitle.split("&")[0].trim()}
                          </span>
                        </div>
                      </button>
                    );
                  })}

                  {/* Se está disponível e o admin quiser ação rápida */}
                  {isAvailable && !blocked ? (
                    <div className="hidden group-hover:flex items-center gap-1 pt-1 animate-fadeIn">
                      <button
                        type="button"
                        onClick={() => onOpenNewBookingWithDate?.(slot.dateStr)}
                        className="flex-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 text-[10px] font-bold py-1 transition cursor-pointer"
                        title="Agendar reserva nesta data"
                      >
                        + Agendar
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleBlockDate(slot.dateStr)}
                        className="px-1.5 rounded-lg bg-white/10 hover:bg-rose-500 hover:text-white text-slate-400 text-[10px] font-semibold py-1 transition cursor-pointer inline-flex items-center justify-center"
                        title="Bloquear data para manutenção"
                        aria-label="Bloquear data para manutenção"
                      >
                        <LockIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : null}
                </div>

                {/* Rodapé da Célula */}
                <div className="text-[10px] text-slate-500 truncate">
                  {slot.isCurrentMonth && !blocked && dayBookings.length === 0 && isPast ? (
                    <span>Data passada</span>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legenda Explicativa de Cores */}
      <div className="mt-5 flex flex-wrap items-center justify-start gap-x-4 gap-y-2 border-t border-white/10 pt-4 text-xs text-slate-300">
        <span className="font-semibold text-slate-400 text-xs w-full sm:w-auto">Legenda:</span>

        {showFinancials ? (
          <>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-emerald-500 shadow-sm" />
              <span>100% Pago (Total)</span>
            </span>

            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-amber-500 shadow-sm" />
              <span>50% Pago (Sinal)</span>
            </span>

            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-rose-500 shadow-sm" />
              <span>Falta Pagar (Pendente)</span>
            </span>
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-cyan-500 shadow-sm" />
              <span>Confirmado (Padrão)</span>
            </span>

            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-amber-500 shadow-sm" />
              <span>Confirmado (Pôr do Sol)</span>
            </span>
          </>
        )}

        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-blue-500 shadow-sm" />
          <span>Passeio Realizado</span>
        </span>

        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-slate-600 shadow-sm" />
          <span>Data Bloqueada</span>
        </span>

        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full border border-emerald-400 bg-transparent shadow-sm" />
          <span>Data Disponível</span>
        </span>
      </div>
    </div>
  );
}
