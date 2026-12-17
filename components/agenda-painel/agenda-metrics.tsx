"use client";

import type { BookingItem } from "@/lib/booking-types";

interface AgendaMetricsProps {
  bookings: BookingItem[];
  onSelectFilter?: (filter: string) => void;
  activeFilter?: string;
}

export function AgendaMetrics({
  bookings,
  onSelectFilter,
  activeFilter
}: AgendaMetricsProps) {
  const todayStr = new Date().toISOString().split("T")[0];

  const upcomingBookings = bookings.filter(
    (b) => b.bookingStatus === "confirmado" && b.date >= todayStr
  );

  const fullyPaidBookings = bookings.filter(
    (b) => b.bookingStatus !== "cancelado" && b.financial.paymentStatus === "pago_total"
  );

  const partialPaidBookings = bookings.filter(
    (b) => b.bookingStatus === "confirmado" && b.financial.paymentStatus === "pago_parcial"
  );

  const pendingBookings = bookings.filter(
    (b) => b.bookingStatus === "confirmado" && b.financial.paymentStatus === "pendente"
  );

  const realizedBookings = bookings.filter(
    (b) => b.bookingStatus === "realizado" || (b.bookingStatus === "confirmado" && b.date < todayStr)
  );

  const totalReceived = bookings
    .filter((b) => b.bookingStatus !== "cancelado")
    .reduce((acc, b) => acc + (b.financial.paidAmount || 0), 0);

  const totalPending = upcomingBookings.reduce(
    (acc, b) => acc + (b.financial.remainingAmount || 0),
    0
  );

  const formatCurrency = (val: number) =>
    val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  const metrics = [
    {
      id: "proximos",
      title: "Próximos Passeios",
      mainValue: upcomingBookings.length.toString(),
      subValue: `Próximo: ${upcomingBookings[0]?.date ? new Date(upcomingBookings[0].date + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) : "Nenhum"}`,
      textColor: "text-cyan-300"
    },
    {
      id: "pago_total",
      title: "100% Pago (Total)",
      mainValue: fullyPaidBookings.length.toString(),
      subValue: formatCurrency(
        fullyPaidBookings.reduce((acc, b) => acc + b.financial.paidAmount, 0)
      ),
      textColor: "text-emerald-300"
    },
    {
      id: "pago_parcial",
      title: "50% Pago (Sinal)",
      mainValue: partialPaidBookings.length.toString(),
      subValue: `Recebido: ${formatCurrency(
        partialPaidBookings.reduce((acc, b) => acc + b.financial.paidAmount, 0)
      )}`,
      textColor: "text-amber-300"
    },
    {
      id: "pendente",
      title: "A Receber",
      mainValue: formatCurrency(totalPending),
      subValue: `${pendingBookings.length} pendente(s)`,
      textColor: "text-rose-300"
    },
    {
      id: "realizado",
      title: "Realizados",
      mainValue: realizedBookings.length.toString(),
      subValue: `Total: ${formatCurrency(totalReceived)}`,
      textColor: "text-sky-300"
    }
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-white/10 rounded-2xl border border-white/10 bg-slate-900/90 overflow-hidden">
      {metrics.map((m) => {
        const isSelected = activeFilter === m.id;
        return (
          <button
            key={m.id}
            type="button"
            onClick={() => onSelectFilter?.(m.id)}
            className={[
              "text-left p-4 sm:p-5 transition cursor-pointer",
              isSelected
                ? "bg-white/10 ring-1 ring-inset ring-cyan-400/50"
                : "hover:bg-white/5"
            ].join(" ")}
          >
            <p className="text-xs font-semibold text-slate-400 truncate">
              {m.title}
            </p>
            <p className={["text-xl sm:text-2xl font-extrabold tracking-tight mt-1", m.textColor].join(" ")}>
              {m.mainValue}
            </p>
            <p className="text-[11px] text-slate-400 mt-1 truncate">
              {m.subValue}
            </p>
          </button>
        );
      })}
    </div>
  );
}
