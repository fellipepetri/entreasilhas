"use client";

import { useEffect, useState } from "react";
import { BOOKING_ROUTES } from "@/data/booking";
import type { BookingItem, PaymentStatus, BookingStatus } from "@/lib/booking-types";
import { CloseIcon, TrashIcon, WhatsAppIcon } from "@/components/ui/icons";

function formatCpfInput(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 11);
  if (digits.length > 9) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
  }
  if (digits.length > 6) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  }
  if (digits.length > 3) {
    return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  }
  return digits;
}

interface ClientDetailsModalProps {
  booking: BookingItem | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateBooking: (id: string, partial: Partial<BookingItem>) => Promise<void>;
  onDeleteBooking?: (id: string) => Promise<void>;
  showFinancials?: boolean;
}

export function ClientDetailsModal({
  booking,
  isOpen,
  onClose,
  onUpdateBooking,
  onDeleteBooking,
  showFinancials = false
}: ClientDetailsModalProps) {
  const [internalNotes, setInternalNotes] = useState("");
  const [isSavingNotes, setIsSavingNotes] = useState(false);
  const [notesFeedback, setNotesFeedback] = useState("");

  // Estado de edição e exclusão
  const [isEditing, setIsEditing] = useState(false);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editError, setEditError] = useState("");

  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editCpf, setEditCpf] = useState("");
  const [editTourSlug, setEditTourSlug] = useState(BOOKING_ROUTES[0].slug);
  const [editDate, setEditDate] = useState("");
  const [editTime, setEditTime] = useState("");
  const [editBoatName, setEditBoatName] = useState("");
  const [editBoardingLocation, setEditBoardingLocation] = useState("");
  const [editAdults, setEditAdults] = useState(2);
  const [editChildren, setEditChildren] = useState(0);
  const [editLunchPreference, setEditLunchPreference] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [editTotalAmount, setEditTotalAmount] = useState(0);
  const [editPaymentMethod, setEditPaymentMethod] = useState<BookingItem["financial"]["paymentMethod"]>("WhatsApp");

  // Sincroniza anotações e campos de edição ao abrir/mudar reserva
  useEffect(() => {
    if (booking) {
      setInternalNotes(booking.notes || "");
      setNotesFeedback("");
      setIsEditing(false);
      setEditError("");

      setEditName(booking.client.name || "");
      setEditPhone(booking.client.phone || "");
      setEditEmail(booking.client.email || "");
      setEditCpf(booking.client.cpf || "");
      setEditTourSlug(booking.tourSlug || BOOKING_ROUTES[0].slug);
      setEditDate(booking.date || "");
      setEditTime(booking.time || "09:00h às 16:00h");
      setEditBoatName(booking.boatName || "");
      setEditBoardingLocation(booking.boardingLocation || "");
      setEditAdults(booking.guests.adults || 1);
      setEditChildren(booking.guests.children || 0);
      setEditLunchPreference(booking.lunchPreference || "A definir com o cliente");
      setEditNotes(booking.notes || "");
      setEditTotalAmount(booking.financial.totalAmount || 0);
      setEditPaymentMethod(booking.financial.paymentMethod || "WhatsApp");
    }
  }, [booking]);

  // Fechar no Esc
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Trava scroll da tela
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen || !booking) return null;

  const formatCurrency = (val: number) =>
    val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  const formatDateDisplay = (dateStr: string) => {
    try {
      const parts = dateStr.split("-");
      if (parts.length === 3) {
        const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        return d.toLocaleDateString("pt-BR", {
          weekday: "long",
          day: "2-digit",
          month: "long",
          year: "numeric"
        });
      }
    } catch {
      // fallback
    }
    return dateStr;
  };

  const getPaymentStatusBadge = (status: PaymentStatus) => {
    switch (status) {
      case "pago_total":
        return {
          label: "100% Pago (Total)",
          bg: "bg-emerald-500/20 text-emerald-300 border-emerald-400/40"
        };
      case "pago_parcial":
        return {
          label: "50% Pago (Sinal Recebido)",
          bg: "bg-amber-500/20 text-amber-300 border-amber-400/40"
        };
      case "pendente":
        return {
          label: "Falta Pagar (Pendente)",
          bg: "bg-rose-500/20 text-rose-300 border-rose-400/40"
        };
      case "reembolsado":
        return {
          label: "Reembolsado",
          bg: "bg-slate-500/20 text-slate-300 border-slate-400/40"
        };
    }
  };

  const getBookingStatusBadge = (status: BookingStatus) => {
    switch (status) {
      case "confirmado":
        return {
          label: "Agendamento Confirmado",
          bg: "bg-cyan-500/20 text-cyan-300 border-cyan-400/40"
        };
      case "realizado":
        return {
          label: "Passeio Realizado",
          bg: "bg-blue-500/20 text-blue-300 border-blue-400/40"
        };
      case "cancelado":
        return {
          label: "Reserva Cancelada",
          bg: "bg-rose-500/20 text-rose-300 border-rose-400/40"
        };
    }
  };

  const paymentBadge = getPaymentStatusBadge(booking.financial.paymentStatus);
  const statusBadge = getBookingStatusBadge(booking.bookingStatus);

  // Link para o WhatsApp com mensagem amigável
  const cleanPhone = booking.client.phone.replace(/\D/g, "");
  const whatsappText = `Olá ${booking.client.name}! Aqui é da equipe Entre as Ilhas. Entro em contato referente à sua reserva *${booking.code}* do passeio *${booking.tourTitle}* agendado para o dia *${booking.date}*.`;
  const whatsappUrl = `https://wa.me/55${cleanPhone}?text=${encodeURIComponent(whatsappText)}`;

  // Ações de alteração de status
  const handleSetPayment = async (status: PaymentStatus) => {
    let paidAmount = booking.financial.paidAmount;
    const total = booking.financial.totalAmount;

    if (status === "pago_total") {
      paidAmount = total;
    } else if (status === "pago_parcial") {
      paidAmount = Math.round(total / 2);
    } else if (status === "pendente") {
      paidAmount = 0;
    }

    await onUpdateBooking(booking.id, {
      financial: {
        ...booking.financial,
        paidAmount,
        remainingAmount: Math.max(0, total - paidAmount),
        paymentStatus: status,
        paidAt: status === "pago_total" ? new Date().toISOString() : booking.financial.paidAt
      }
    });
  };

  const handleSetBookingStatus = async (status: BookingStatus) => {
    await onUpdateBooking(booking.id, {
      bookingStatus: status
    });
  };

  const handleSaveNotes = async () => {
    setIsSavingNotes(true);
    setNotesFeedback("");
    try {
      await onUpdateBooking(booking.id, {
        notes: internalNotes.trim()
      });
      setNotesFeedback("Anotações salvas com sucesso!");
      setTimeout(() => setNotesFeedback(""), 3000);
    } catch {
      setNotesFeedback("Erro ao salvar anotações.");
    } finally {
      setIsSavingNotes(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDeleteClick = async () => {
    if (!onDeleteBooking) return;
    const confirmed = window.confirm(
      `Tem certeza que deseja excluir o agendamento de "${booking.client.name}" (${booking.code})?\n\nEsta ação não pode ser desfeita.`
    );
    if (!confirmed) return;

    setIsDeleting(true);
    try {
      await onDeleteBooking(booking.id);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditError("");

    if (!editName.trim()) {
      setEditError("Nome do cliente é obrigatório.");
      return;
    }
    if (!editPhone.trim()) {
      setEditError("Telefone / WhatsApp do cliente é obrigatório.");
      return;
    }
    const cpfDigits = editCpf.replace(/\D/g, "");
    if (cpfDigits.length !== 11) {
      setEditError("CPF do cliente é obrigatório (informe os 11 dígitos).");
      return;
    }
    if (!editDate) {
      setEditError("Data do passeio é obrigatória.");
      return;
    }

    setIsSavingEdit(true);
    try {
      const selectedTour = BOOKING_ROUTES.find((r) => r.slug === editTourSlug);
      const nextTourTitle = selectedTour ? selectedTour.name : booking.tourTitle;
      const nextTourSlug = selectedTour ? selectedTour.slug : booking.tourSlug;
      const adultsNum = Math.max(1, Number(editAdults) || 1);
      const childrenNum = Math.max(0, Number(editChildren) || 0);

      const partial: Partial<BookingItem> = {
        date: editDate,
        time: editTime,
        includeSunset: editTime.includes("Pôr do Sol"),
        tourTitle: nextTourTitle,
        tourSlug: nextTourSlug,
        boatName: editBoatName.trim(),
        boardingLocation: editBoardingLocation.trim(),
        lunchPreference: editLunchPreference.trim(),
        notes: editNotes.trim(),
        client: {
          name: editName.trim(),
          phone: editPhone.trim(),
          email: editEmail.trim(),
          cpf: editCpf.trim()
        },
        guests: {
          adults: adultsNum,
          children: childrenNum,
          totalGuests: adultsNum + childrenNum
        }
      };

      if (showFinancials) {
        partial.financial = {
          ...booking.financial,
          totalAmount: Math.max(0, Number(editTotalAmount) || 0),
          paymentMethod: editPaymentMethod
        };
      }

      await onUpdateBooking(booking.id, partial);
      setInternalNotes(editNotes.trim());
      setIsEditing(false);
    } catch {
      setEditError("Erro ao salvar as alterações do agendamento.");
    } finally {
      setIsSavingEdit(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-md transition-opacity duration-300 animate-fadeIn"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Card do Modal */}
      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[2rem] border border-white/20 bg-gradient-to-b from-slate-900 via-slate-900 to-[#071d3a] p-5 sm:p-8 text-white shadow-[0_25px_80px_rgba(3,14,33,0.95)] animate-scaleUp">
        {/* Topo do Modal */}
        <div className="flex items-start justify-between border-b border-white/10 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 text-xl font-bold shadow-inner">
              {booking.client.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                  {booking.client.name}
                </h3>
                <span className="font-mono text-xs px-2.5 py-0.5 rounded-md bg-white/10 text-cyan-300 font-semibold border border-white/10">
                  {booking.code}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                Reserva registrada em {new Date(booking.createdAt).toLocaleDateString("pt-BR")} às {new Date(booking.createdAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white cursor-pointer"
            aria-label="Fechar"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        {/* Badges de Status e Ações Principais */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {showFinancials && (
            <span className={["inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border", paymentBadge.bg].join(" ")}>
              <span>{paymentBadge.label}</span>
            </span>
          )}

          <span className={["inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border", statusBadge.bg].join(" ")}>
            <span>{statusBadge.label}</span>
          </span>

          {!showFinancials && booking.includeSunset && (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border bg-amber-500/20 text-amber-300 border-amber-400/40">
              Com Pôr do Sol
            </span>
          )}

          <div className="w-full sm:w-auto flex flex-wrap items-center gap-2 sm:ml-auto pt-1 sm:pt-0">
            <button
              type="button"
              onClick={() => {
                setEditError("");
                setIsEditing((prev) => !prev);
              }}
              className={[
                "flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer",
                isEditing
                  ? "bg-white/15 text-white border-white/30 hover:bg-white/25"
                  : "bg-cyan-500/20 text-cyan-200 border-cyan-400/40 hover:bg-cyan-500 hover:text-slate-950"
              ].join(" ")}
            >
              <span>{isEditing ? "Cancelar Edição" : "Editar"}</span>
            </button>

            {onDeleteBooking && (
              <button
                type="button"
                onClick={handleDeleteClick}
                disabled={isDeleting}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold bg-rose-500/15 text-rose-300 border border-rose-500/40 hover:bg-rose-500 hover:text-white transition disabled:opacity-50 cursor-pointer"
              >
                <TrashIcon className="h-3.5 w-3.5 shrink-0" />
                <span>{isDeleting ? "Excluindo..." : "Excluir"}</span>
              </button>
            )}

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-full text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white transition shadow-sm cursor-pointer"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        {/* MODO EDIÇÃO OU VISUALIZAÇÃO */}
        {isEditing ? (
          <form onSubmit={handleSaveEdit} className="mt-5 sm:mt-6 space-y-4">
            {editError && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
                {editError}
              </div>
            )}

            {/* Dados do Cliente */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 block">
                1. Dados do Cliente
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Nome Completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3 py-2 text-xs sm:text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Telefone / WhatsApp *
                  </label>
                  <input
                    type="text"
                    required
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3 py-2 text-xs sm:text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    CPF *
                  </label>
                  <input
                    type="text"
                    required
                    inputMode="numeric"
                    value={editCpf}
                    onChange={(e) => setEditCpf(formatCpfInput(e.target.value))}
                    placeholder="000.000.000-00"
                    className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3 py-2 text-xs sm:text-sm text-white font-mono focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    E-mail (Opcional)
                  </label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    placeholder="cliente@email.com"
                    className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3 py-2 text-xs sm:text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Detalhes do Passeio */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 block">
                2. Detalhes do Passeio
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Roteiro *
                  </label>
                  <select
                    value={editTourSlug}
                    onChange={(e) => setEditTourSlug(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-xs sm:text-sm text-white focus:border-cyan-400 focus:outline-none"
                  >
                    {BOOKING_ROUTES.map((r) => (
                      <option key={r.slug} value={r.slug}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Data do Passeio *
                  </label>
                  <input
                    type="date"
                    required
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3 py-2 text-xs sm:text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Horário
                  </label>
                  <select
                    value={editTime}
                    onChange={(e) => setEditTime(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-xs sm:text-sm text-white focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="09:00h às 16:00h">09:00h às 16:00h (Padrão 7h)</option>
                    <option value="09:00h às 17:30h (Com Pôr do Sol)">09:00h às 17:30h (Com Pôr do Sol)</option>
                    <option value="10:00h às 17:00h">10:00h às 17:00h</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Embarcação
                  </label>
                  <input
                    type="text"
                    value={editBoatName}
                    onChange={(e) => setEditBoatName(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3 py-2 text-xs sm:text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Passageiros (Adultos / Crianças)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={editAdults}
                      onChange={(e) => setEditAdults(Number(e.target.value))}
                      className="w-1/2 rounded-xl border border-white/15 bg-slate-950/60 px-3 py-2 text-xs sm:text-sm text-white text-center focus:border-cyan-400 focus:outline-none"
                      title="Adultos"
                    />
                    <input
                      type="number"
                      min={0}
                      max={10}
                      value={editChildren}
                      onChange={(e) => setEditChildren(Number(e.target.value))}
                      className="w-1/2 rounded-xl border border-white/15 bg-slate-950/60 px-3 py-2 text-xs sm:text-sm text-white text-center focus:border-cyan-400 focus:outline-none"
                      title="Crianças"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Local de Embarque
                  </label>
                  <input
                    type="text"
                    value={editBoardingLocation}
                    onChange={(e) => setEditBoardingLocation(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3 py-2 text-xs sm:text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Preferência de Almoço
                  </label>
                  <input
                    type="text"
                    value={editLunchPreference}
                    onChange={(e) => setEditLunchPreference(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3 py-2 text-xs sm:text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {showFinancials && (
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-950/20 p-4 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 block">
                  3. Financeiro
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                      Valor Total (R$)
                    </label>
                    <input
                      type="number"
                      step={50}
                      min={0}
                      value={editTotalAmount}
                      onChange={(e) => setEditTotalAmount(Number(e.target.value))}
                      className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3 py-2 text-xs sm:text-sm text-white font-bold focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                      Forma de Pagamento
                    </label>
                    <select
                      value={editPaymentMethod}
                      onChange={(e) => setEditPaymentMethod(e.target.value as BookingItem["financial"]["paymentMethod"])}
                      className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-xs sm:text-sm text-white focus:border-cyan-400 focus:outline-none"
                    >
                      <option value="PIX">PIX</option>
                      <option value="Cartão de Crédito">Cartão de Crédito</option>
                      <option value="Dinheiro">Dinheiro</option>
                      <option value="Transferência">Transferência</option>
                      <option value="WhatsApp">WhatsApp</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-amber-400 block">
                Anotações Internas
              </label>
              <textarea
                rows={3}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className="w-full resize-none rounded-xl border border-white/15 bg-slate-950/60 p-3 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="min-h-[42px] rounded-full border border-white/20 bg-white/5 hover:bg-white/15 px-6 py-2 text-sm font-bold text-slate-200 transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSavingEdit}
                className="min-h-[42px] rounded-full bg-[linear-gradient(135deg,#16c2c0,#1498d5)] hover:brightness-105 px-6 py-2 text-sm font-bold text-white shadow-lg transition disabled:opacity-50 cursor-pointer"
              >
                {isSavingEdit ? "Salvando..." : "Salvar Alterações"}
              </button>
            </div>
          </form>
        ) : (
        <>
        {/* Grid de Informações Detalhadas */}
        <div className="mt-5 sm:mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {/* Card: Dados do Cliente */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                Dados do Titular (Charter)
              </span>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm">
              <div className="flex items-start justify-between gap-3">
                <span className="text-slate-400 shrink-0">Nome:</span>
                <span className="font-semibold text-white text-right break-words">{booking.client.name}</span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="text-slate-400 shrink-0">CPF:</span>
                <span className="font-semibold text-white font-mono text-right">{booking.client.cpf || "Não informado"}</span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="text-slate-400 shrink-0">WhatsApp:</span>
                <span className="font-semibold text-emerald-400 text-right">{booking.client.phone}</span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="text-slate-400 shrink-0">E-mail:</span>
                <span className="font-semibold text-white text-right break-all">{booking.client.email || "Não informado"}</span>
              </div>
            </div>
          </div>

          {/* Card: Logística & Passeio */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                Detalhes do Passeio
              </span>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm">
              <div className="flex items-start justify-between gap-3">
                <span className="text-slate-400 shrink-0">Roteiro:</span>
                <span className="font-bold text-brand-sand text-right break-words">{booking.tourTitle}</span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="text-slate-400 shrink-0">Data:</span>
                <span className="font-semibold text-white text-right capitalize">
                  {formatDateDisplay(booking.date)}
                </span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="text-slate-400 shrink-0">Horário:</span>
                <span className="font-semibold text-white text-right">{booking.time}</span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="text-slate-400 shrink-0">Embarcação:</span>
                <span className="font-semibold text-cyan-300 text-right break-words">{booking.boatName}</span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="text-slate-400 shrink-0">Embarque:</span>
                <span className="font-semibold text-white text-right break-words">{booking.boardingLocation}</span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="text-slate-400 shrink-0">Passageiros:</span>
                <span className="font-bold text-white text-right">
                  {booking.guests.adults} adulto(s) {booking.guests.children > 0 ? `+ ${booking.guests.children} criança(s)` : ""} (Total: {booking.guests.totalGuests})
                </span>
              </div>
            </div>
          </div>

          {/* Card: Financeiro Detalhado (somente quando valores estão ativos) */}
          {showFinancials ? (
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-950/20 p-4 sm:p-5 space-y-3 md:col-span-2">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Extrato Financeiro & Pagamento
                </span>
                <span className="text-xs text-slate-400">
                  Método: <strong className="text-white">{booking.financial.paymentMethod}</strong>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="rounded-xl bg-white/5 p-3 text-center border border-white/10">
                  <span className="text-[11px] text-slate-400 uppercase font-semibold">Valor Total</span>
                  <p className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
                    {formatCurrency(booking.financial.totalAmount)}
                  </p>
                </div>

                <div className="rounded-xl bg-emerald-500/10 p-3 text-center border border-emerald-500/30">
                  <span className="text-[11px] text-emerald-300 uppercase font-semibold">Valor Pago</span>
                  <p className="text-xl sm:text-2xl font-extrabold text-emerald-400 mt-0.5">
                    {formatCurrency(booking.financial.paidAmount)}
                  </p>
                  {booking.financial.paidAt ? (
                    <span className="text-[10px] text-emerald-300 block">
                      Recebido em {new Date(booking.financial.paidAt).toLocaleDateString("pt-BR")}
                    </span>
                  ) : null}
                </div>

                <div className="rounded-xl bg-rose-500/10 p-3 text-center border border-rose-500/30">
                  <span className="text-[11px] text-rose-300 uppercase font-semibold">Falta Pagar</span>
                  <p className="text-xl sm:text-2xl font-extrabold text-rose-400 mt-0.5">
                    {formatCurrency(booking.financial.remainingAmount)}
                  </p>
                  <span className="text-[10px] text-slate-400 block">
                    {booking.financial.remainingAmount === 0 ? "100% Quitado" : "Cobrar no embarque"}
                  </span>
                </div>
              </div>

              {/* Ações Rápidas de Alteração de Pagamento */}
              <div className="pt-2 flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-300 font-semibold mr-1">Alterar Pagamento:</span>
                <button
                  type="button"
                  onClick={() => handleSetPayment("pago_total")}
                  disabled={booking.financial.paymentStatus === "pago_total"}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500 hover:text-white transition disabled:opacity-40 cursor-pointer"
                >
                  Marcar 100% Pago
                </button>
                <button
                  type="button"
                  onClick={() => handleSetPayment("pago_parcial")}
                  disabled={booking.financial.paymentStatus === "pago_parcial"}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500 hover:text-white transition disabled:opacity-40 cursor-pointer"
                >
                  Marcar 50% Pago (Sinal)
                </button>
                <button
                  type="button"
                  onClick={() => handleSetPayment("pendente")}
                  disabled={booking.financial.paymentStatus === "pendente"}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500 hover:text-white transition disabled:opacity-40 cursor-pointer"
                >
                  Marcar como Pendente
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-cyan-500/20 bg-cyan-950/20 p-4 sm:p-5 space-y-3 md:col-span-2">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                  Resumo Operacional & Logística
                </span>
                <span className="text-xs text-slate-400">
                  Código: <strong className="text-white font-mono">{booking.code}</strong>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="rounded-xl bg-white/5 p-3 border border-white/10">
                  <span className="text-[11px] text-slate-400 uppercase font-semibold block">Pôr do Sol</span>
                  <p className="text-sm font-bold text-white mt-1">
                    {booking.includeSunset ? "Incluído (até 17:30h)" : "Não incluído (padrão)"}
                  </p>
                </div>

                <div className="rounded-xl bg-white/5 p-3 border border-white/10">
                  <span className="text-[11px] text-slate-400 uppercase font-semibold block">Composição do Grupo</span>
                  <p className="text-sm font-bold text-white mt-1">
                    {booking.guests.adults} ad. • {booking.guests.children} cr. ({booking.guests.totalGuests} total)
                  </p>
                </div>

                <div className="rounded-xl bg-white/5 p-3 border border-white/10">
                  <span className="text-[11px] text-slate-400 uppercase font-semibold block">Atendimento</span>
                  <p className="text-sm font-bold text-emerald-300 mt-1">
                    Reserva via Equipe / WhatsApp
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Card: Preferência de Almoço e Observações do Cliente */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-5 space-y-2 md:col-span-2">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 block">
              Almoço & Observações do Cliente
            </span>
            <p className="text-xs sm:text-sm text-slate-200">
              <strong>Preferência de Refeição:</strong> {booking.lunchPreference}
            </p>
            {booking.clientNotes ? (
              <div className="rounded-xl bg-white/5 p-3 border border-white/10 text-xs sm:text-sm text-slate-300">
                <strong>Pedido Especial do Cliente:</strong> &ldquo;{booking.clientNotes}&rdquo;
              </div>
            ) : null}
          </div>

          {/* Card: Anotações Internas da Agência */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-5 space-y-3 md:col-span-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Anotações Internas da Agência (Visível apenas para admins)
              </span>
              {notesFeedback && (
                <span className="text-xs font-bold text-emerald-400 animate-fadeIn">
                  {notesFeedback}
                </span>
              )}
            </div>

            <textarea
              rows={2}
              value={internalNotes}
              onChange={(e) => setInternalNotes(e.target.value)}
              placeholder="Ex: Marinheiro Jorge designado. Cliente pediu para levar coolers extras com gelo..."
              className="w-full resize-none rounded-xl border border-white/15 bg-slate-950/50 p-3 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleSaveNotes}
                disabled={isSavingNotes}
                className="w-full sm:w-auto min-h-[40px] px-4 py-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold hover:bg-amber-500 hover:text-slate-950 transition disabled:opacity-50 cursor-pointer"
              >
                {isSavingNotes ? "Salvando..." : "Salvar Anotações"}
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-400 font-semibold w-full sm:w-auto">Status do Passeio:</span>
                <button
                  type="button"
                  onClick={() => handleSetBookingStatus("realizado")}
                  disabled={booking.bookingStatus === "realizado"}
                  className="flex-1 sm:flex-none min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/40 hover:bg-blue-500 hover:text-white transition disabled:opacity-40 cursor-pointer"
                >
                  Marcar Realizado
                </button>
                <button
                  type="button"
                  onClick={() => handleSetBookingStatus("cancelado")}
                  disabled={booking.bookingStatus === "cancelado"}
                  className="flex-1 sm:flex-none min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500 hover:text-white transition disabled:opacity-40 cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Rodapé com Fechar e Imprimir */}
        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition cursor-pointer"
          >
            <span>Imprimir Resumo da Reserva</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-white/10 hover:bg-white/20 px-6 py-2 text-sm font-bold text-white transition cursor-pointer"
          >
            Fechar
          </button>
        </div>
        </>
        )}
      </div>
    </div>
  );
}
