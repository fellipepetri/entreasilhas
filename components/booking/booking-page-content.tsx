"use client";

import { useSearchParams } from "next/navigation";
import { useState, useId, useMemo, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BOOKING_ROUTES,
  LUNCH_PREFERENCES,
  PAYMENT_METHODS,
  INCLUDED_AMENITIES,
  type BookingRouteOption
} from "@/data/booking";
import { useSiteContent } from "@/lib/use-site-content";
import {
  evaluateRouteTideCompatibility,
  getDayTideEvaluation
} from "@/lib/tide-engine";
import { calculateTourPrice, formatBRL } from "@/lib/pricing";
import { PlanTourWeather } from "./plan-tour-weather";
import { TideWarningDialog } from "./tide-warning-dialog";
import {
  AlertTriangleIcon,
  ArrowUpRightIcon,
  CalendarIcon,
  CheckIcon,
  CompassIcon,
  LockIcon,
  ShieldIcon,
  WhatsAppIcon
} from "@/components/ui/icons";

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

const WEEKDAY_NAMES = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function BookingPageContent() {
  const searchParams = useSearchParams();
  const { content } = useSiteContent();

  const routesList: BookingRouteOption[] = useMemo(() => {
    if (content?.routes?.bookingRoutes && content.routes.bookingRoutes.length > 0) {
      return content.routes.bookingRoutes;
    }
    return BOOKING_ROUTES;
  }, [content]);

  // Parse dos parâmetros vindos do modal ou link
  const paramDate = searchParams?.get("data");
  const paramAdults = Number(searchParams?.get("adultos")) || 2;
  const paramChildren = Number(searchParams?.get("criancas")) || 0;
  const paramSunset = searchParams?.get("porDoSol") === "true";
  const paramRoute = searchParams?.get("roteiro") || "roteiro-1";

  const normalizeRouteId = (id: string, list: BookingRouteOption[]): string => {
    if (list.some((r) => r.id === id || r.slug === id)) {
      const match = list.find((r) => r.id === id || r.slug === id);
      return match ? match.id : id;
    }
    if (id === "ilha-dos-frades-guadalupe") return "roteiro-1";
    if (id === "bom-jesus-dos-passos") return "roteiro-2";
    if (id === "coroa-do-frade-bancos-de-areia") return "roteiro-3";
    if (id === "volta-completa-nas-ilhas") return "roteiro-4";
    return list[0]?.id || "roteiro-1";
  };

  // Data inicial segura
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let initialDate = new Date(today);
  initialDate.setDate(initialDate.getDate() + 1);

  if (paramDate) {
    const parts = paramDate.split("-");
    if (parts.length === 3) {
      const parsed = new Date(
        Number(parts[0]),
        Number(parts[1]) - 1,
        Number(parts[2])
      );
      if (!isNaN(parsed.getTime()) && parsed >= today) {
        initialDate = parsed;
      }
    }
  }

  // Estados Básicos (preenchidos e editáveis)
  const [selectedDate, setSelectedDate] = useState<Date>(initialDate);
  const [calendarMonth, setCalendarMonth] = useState<number>(initialDate.getMonth());
  const [calendarYear, setCalendarYear] = useState<number>(initialDate.getFullYear());
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const [adults, setAdults] = useState<number>(Math.max(1, paramAdults));
  const [children, setChildren] = useState<number>(Math.max(0, paramChildren));
  const [includeSunset, setIncludeSunset] = useState<boolean>(paramSunset);
  const [selectedRouteId, setSelectedRouteId] = useState<string>(() =>
    normalizeRouteId(paramRoute, routesList)
  );

  // Estado para alert/modal de maré não favorável
  const [warningRoute, setWarningRoute] = useState<BookingRouteOption | null>(null);

  // Estados Completos
  const [lunchPreference, setLunchPreference] = useState<"restaurante" | "churrasqueira" | "proprio">("restaurante");
  const [paymentMethod, setPaymentMethod] = useState<"pix" | "cartao" | "whatsapp">("pix");

  // Dados do Cliente
  const [nome, setNome] = useState("");
  const [cpf, setCpf] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [observacoes, setObservacoes] = useState("");

  // UI Popover do CPF
  const [showCpfTooltip, setShowCpfTooltip] = useState(false);

  // Estados de Envio e Sucesso
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedBookingCode, setSubmittedBookingCode] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [activeCheckoutUrl, setActiveCheckoutUrl] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [paymentSuccessData, setPaymentSuccessData] = useState<{
    code: string;
    isPaid: boolean;
    paidAmount?: number;
    tourTitle?: string;
  } | null>(null);
  const [isCheckingPayment, setIsCheckingPayment] = useState(false);

  const formId = useId();

  // Roteiro ativo
  const currentRoute: BookingRouteOption =
    routesList.find((r) => r.id === selectedRouteId) || routesList[0] || BOOKING_ROUTES[0];

  // Cálculo dinâmico de valores baseado nas tarifas do painel admin
  const priceBreakdown = useMemo(
    () =>
      calculateTourPrice(content?.pricing, {
        date: selectedDate,
        adults,
        children,
        includeSunset,
        routeId: currentRoute.id
      }),
    [content?.pricing, selectedDate, adults, children, includeSunset, currentRoute.id]
  );

  // Avaliação da maré da data
  const dayTideEval = getDayTideEvaluation(selectedDate);
  const currentRouteTideStatus = evaluateRouteTideCompatibility(
    currentRoute.bestTides,
    selectedDate,
    currentRoute.name,
    currentRoute.id
  );

  // Ações de seleção de rota e confirmação no alert de maré
  const handleRouteClick = (route: BookingRouteOption) => {
    const tideStatus = evaluateRouteTideCompatibility(
      route.bestTides,
      selectedDate,
      route.name,
      route.id
    );
    if (!tideStatus.isFavorable) {
      setWarningRoute(route);
    } else {
      setSelectedRouteId(route.id);
    }
  };

  const handleConfirmWarning = () => {
    if (warningRoute) {
      setSelectedRouteId(warningRoute.id);
      setWarningRoute(null);
    }
  };

  const handleCancelWarning = () => {
    if (warningRoute && selectedRouteId === warningRoute.id) {
      const firstFavorable = routesList.find(
        (r) => evaluateRouteTideCompatibility(r.bestTides, selectedDate, r.name, r.id).isFavorable
      );
      if (firstFavorable) {
        setSelectedRouteId(firstFavorable.id);
      }
    }
    setWarningRoute(null);
  };

  // 1. Sincronização em tempo real quando o usuário altera opções no modal "Planejar passeio"
  useEffect(() => {
    const handleSyncTourPlan = (e: Event) => {
      const customEvent = e as CustomEvent<{
        date?: Date;
        dateISO?: string;
        adults?: number;
        children?: number;
        includeSunset?: boolean;
        routeId?: string;
      }>;
      if (!customEvent.detail) return;
      const {
        date,
        adults: nextAdults,
        children: nextChildren,
        includeSunset: nextSunset,
        routeId
      } = customEvent.detail;

      if (date && date instanceof Date && !isNaN(date.getTime())) {
        setSelectedDate(date);
        setCalendarMonth(date.getMonth());
        setCalendarYear(date.getFullYear());
      }
      if (typeof nextAdults === "number") {
        setAdults(Math.max(1, nextAdults));
      }
      if (typeof nextChildren === "number") {
        setChildren(Math.max(0, nextChildren));
      }
      if (typeof nextSunset === "boolean") {
        setIncludeSunset(nextSunset);
      }
      if (routeId) {
        setSelectedRouteId(normalizeRouteId(routeId, routesList));
      }
    };

    window.addEventListener("entreasilhas:sync-tour-plan", handleSyncTourPlan);
    return () => {
      window.removeEventListener("entreasilhas:sync-tour-plan", handleSyncTourPlan);
    };
  }, [routesList]);

  // 2. Verifica se o usuário retornou de um pagamento aprovado no gateway InfinitePay
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const status = params.get("status");
    const code = params.get("code") || params.get("order_nsu");
    const transactionNsu = params.get("transaction_nsu");
    const slug = params.get("slug");
    const simulated = params.get("simulated");

    if (code && (status === "sucesso" || status === "success" || transactionNsu)) {
      setIsCheckingPayment(true);
      const query = new URLSearchParams({ code });
      if (transactionNsu) query.set("transaction_nsu", transactionNsu);
      if (slug) query.set("slug", slug);
      if (simulated) query.set("simulated", "true");

      fetch(`/api/bookings/payment-check?${query.toString()}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.booking) {
            setSubmittedBookingCode(data.booking.code);
            setPaymentSuccessData({
              code: data.booking.code,
              isPaid: Boolean(data.paid),
              paidAmount: data.booking.financial?.paidAmount,
              tourTitle: data.booking.tourTitle
            });
          }
        })
        .catch((err) => {
          console.error("Erro ao validar retorno da InfinitePay:", err);
        })
        .finally(() => {
          setIsCheckingPayment(false);
        });
    }
  }, []);

  // 3. Mantém a URL sincronizada para que, se o modal abrir a qualquer momento, ele já comece com os valores atuais da página
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    // Se o cliente estiver na tela de sucesso/confirmação de pagamento, preserva os parâmetros da URL
    if (params.get("status") === "sucesso" || params.get("code")) return;

    const dateISO = selectedDate.toISOString().split("T")[0];
    params.set("data", dateISO);
    params.set("adultos", adults.toString());
    params.set("criancas", children.toString());
    params.set("porDoSol", includeSunset ? "true" : "false");
    params.set("roteiro", selectedRouteId);
    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, "", newUrl);
  }, [selectedDate, adults, children, includeSunset, selectedRouteId]);

  // Formatação de Máscaras
  const handleCpfChange = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 11);
    let formatted = digits;
    if (digits.length > 9) {
      formatted = `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
    } else if (digits.length > 6) {
      formatted = `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
    } else if (digits.length > 3) {
      formatted = `${digits.slice(0, 3)}.${digits.slice(3)}`;
    }
    setCpf(formatted);
  };

  const handleTelefoneChange = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 11);
    let formatted = digits;
    if (digits.length > 10) {
      formatted = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    } else if (digits.length > 6) {
      formatted = `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    } else if (digits.length > 2) {
      formatted = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    }
    setTelefone(formatted);
  };

  // Calendário
  const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
  const firstDayIndex = new Date(calendarYear, calendarMonth, 1).getDay();

  const isPastDate = (day: number) => {
    const testDate = new Date(calendarYear, calendarMonth, day);
    testDate.setHours(0, 0, 0, 0);
    return testDate < today;
  };

  const isDateSelected = (day: number) => {
    return (
      selectedDate.getDate() === day &&
      selectedDate.getMonth() === calendarMonth &&
      selectedDate.getFullYear() === calendarYear
    );
  };

  const formattedDateDisplay = selectedDate.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  const formattedDateShort = selectedDate.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  });

  // Submissão do Formulário de Agendamento
  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!nome.trim() || nome.trim().length < 3) {
      setValidationError("Por favor, preencha seu nome completo.");
      return;
    }

    const cleanCpf = cpf.replace(/\D/g, "");
    if (cleanCpf.length !== 11) {
      setValidationError("Por favor, digite um CPF válido com 11 dígitos.");
      return;
    }

    const cleanTel = telefone.replace(/\D/g, "");
    if (cleanTel.length < 10) {
      setValidationError("Por favor, preencha um telefone/WhatsApp válido com DDD.");
      return;
    }

    if (!email.trim() || !email.includes("@") || !email.includes(".")) {
      setValidationError("Por favor, preencha um endereço de e-mail válido.");
      return;
    }

    setIsSubmitting(true);

    // Gerar código de reserva exclusivo
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const bookingCode = `EAI-${new Date().getFullYear()}-${randomCode}`;

    // Salva a reserva no backend e gera checkout caso Pix/Cartão via InfinitePay
    try {
      const response = await fetch("/api/bookings/public-create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: bookingCode,
          nome: nome.trim(),
          cpf: cpf.trim(),
          telefone: telefone.trim(),
          email: email.trim(),
          observacoes: observacoes.trim(),
          data: selectedDate.toISOString().split("T")[0],
          horario: includeSunset ? "09:00h às 17:30h (Com Pôr do Sol)" : "09:00h às 16:00h (Padrão)",
          roteiroId: currentRoute.id,
          roteiroNome: currentRoute.name,
          roteiroSlug: currentRoute.slug,
          adults,
          children,
          includeSunset,
          lunchPreference: selectedLunchObj?.title || lunchPreference,
          paymentMethod
        })
      });

      const data = await response.json();
      setIsSubmitting(false);

      if (data.checkoutUrl) {
        setPaymentError(null);
        setActiveCheckoutUrl(data.checkoutUrl);
        setSubmittedBookingCode(bookingCode);
        window.scrollTo({ top: 0, behavior: "smooth" });

        // Redireciona para o checkout oficial da InfinitePay
        setTimeout(() => {
          if (data.checkoutUrl) {
            window.location.href = data.checkoutUrl;
          }
        }, 1200);
        return;
      }

      if (data.paymentError) {
        setPaymentError(data.paymentError);
      }

      setSubmittedBookingCode(bookingCode);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error("Erro ao registrar agendamento:", err);
      setIsSubmitting(false);
      setSubmittedBookingCode(bookingCode);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Mensagem pré-formatada para o WhatsApp
  const selectedLunchObj = LUNCH_PREFERENCES.find((l) => l.id === lunchPreference);
  const selectedPaymentObj = PAYMENT_METHODS.find((p) => p.id === paymentMethod);

  const whatsappMessage = `*SOLICITAÇÃO DE AGENDAMENTO — ENTRE AS ILHAS*
Reserva: *#${submittedBookingCode || "NOVA"}*

*DETALHES DO PASSEIO:*
• *Roteiro:* ${currentRoute.name}
• *Data:* ${formattedDateDisplay}
• *Horário:* ${includeSunset ? "09:00h às 17:30h (Com Pôr do Sol)" : "09:00h às 16:00h (Padrão)"}
• *Passageiros:* ${adults} adulto(s)${children > 0 ? ` e ${children} criança(s)` : ""} (Total: ${adults + children})
• *Almoço:* ${selectedLunchObj?.title || lunchPreference}
• *Valor Estimado:* ${formatBRL(priceBreakdown.totalAmount)} (Sinal ${priceBreakdown.depositPercent}%: ${formatBRL(priceBreakdown.depositAmount)})
• *Forma de Pagamento:* ${selectedPaymentObj?.title || paymentMethod}

*DADOS DO TITULAR (CHARTER):*
• *Nome:* ${nome}
• *CPF:* ${cpf}
• *WhatsApp:* ${telefone}
• *E-mail:* ${email}
${observacoes ? `• *Observações:* ${observacoes}` : ""}

Olá equipe Entre as Ilhas! Acabei de preencher o agendamento no site e gostaria de formalizar a reserva e o contrato de afretamento.`;

  const whatsappUrl = `https://wa.me/5571992517302?text=${encodeURIComponent(whatsappMessage)}`;

  return (
    <div className="min-h-screen bg-slate-50 pt-28 pb-20 sm:pt-32 sm:pb-28">
      <div className="mx-auto w-full max-w-7xl xl:max-w-[1420px] 2xl:max-w-[1520px] px-4 sm:px-6 lg:px-8">
        {/* Banner de Título */}
        <div className="mb-8 sm:mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-sea mb-2.5">
            Agendamento de Passeios
          </p>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-brand-deep leading-[1.08]">
            Agendamento de Passeio Náutico
          </h1>

          <p className="mt-2.5 max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed">
            Personalize seu roteiro, selecione a preferência de almoço e garanta o afretamento exclusivo da sua lancha na Baía de Todos-os-Santos.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined") {
                  window.dispatchEvent(new CustomEvent("entreasilhas:open-plan-tour-modal"));
                }
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-deep hover:bg-brand-tide text-white font-bold text-xs sm:text-sm transition cursor-pointer"
            >
              <CompassIcon className="w-4 h-4 shrink-0" />
              <span>Planejar passeio com Tábua de Marés</span>
            </button>
          </div>
        </div>

        {/* Estado de Sucesso / Confirmação */}
        {submittedBookingCode ? (
          <div className="rounded-[2.5rem] bg-white border border-slate-200 p-6 sm:p-10 shadow-lg space-y-8 animate-fadeIn">
            {/* Bloco de Redirecionamento para InfinitePay */}
            {activeCheckoutUrl && (
              <div className="rounded-2xl bg-brand-deep p-6 text-white text-center space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
                  Checkout Seguro InfinitePay
                </p>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                  Redirecionando para o Pagamento...
                </h3>
                <p className="text-xs sm:text-sm text-slate-200 max-w-lg mx-auto leading-relaxed">
                  Conclua sua reserva com tranquilidade via <strong>PIX instantâneo com taxa zero</strong> ou <strong>Cartão de Crédito em até 12x</strong> no ambiente criptografado da InfinitePay.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <a
                    href={activeCheckoutUrl}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[linear-gradient(135deg,#16c2c0,#1498d5)] hover:brightness-105 text-white font-bold text-sm transition"
                  >
                    <span>Ir para o Checkout da InfinitePay Agora</span>
                    <ArrowUpRightIcon className="w-4 h-4 shrink-0" />
                  </a>
                </div>
              </div>
            )}

            {/* Aviso caso o link online não tenha sido gerado */}
            {!activeCheckoutUrl && paymentError && (
              <div className="rounded-2xl bg-amber-50 border border-amber-300 p-5 text-amber-950 text-center space-y-2">
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-amber-800">
                  Pagamento Online Indisponível no Momento
                </p>
                <p className="text-sm text-amber-900 max-w-xl mx-auto leading-relaxed">
                  {paymentError}
                </p>
              </div>
            )}

            <div className="text-center max-w-2xl mx-auto space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <CheckIcon className="w-8 h-8" />
              </div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
                {paymentSuccessData?.isPaid
                  ? "Pagamento Confirmado via InfinitePay"
                  : "Solicitação Registrada com Sucesso"}
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-deep">
                Reserva <span className="text-emerald-600">#{submittedBookingCode}</span>
                {paymentSuccessData?.isPaid ? " Confirmada!" : ""}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {paymentSuccessData?.isPaid ? (
                  <>
                    Olá, <strong>{nome || "Comandante"}</strong>! Seu pagamento foi aprovado com sucesso e sua embarcação está <strong>oficialmente reservada</strong>. Envie o resumo para nossa equipe no WhatsApp para combinar os detalhes de embarque e marinharia:
                  </>
                ) : (
                  <>
                    Olá, <strong>{nome}</strong>! Sua solicitação de passeio para <strong>{formattedDateDisplay}</strong> foi processada. Para validar a disponibilidade imediata e assinar digitalmente o Charter da embarcação, envie seu resumo para nossa equipe:
                  </>
                )}
              </p>
            </div>

            {/* Cartão de Resumo Oficial */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200/90 p-5 sm:p-7 max-w-2xl mx-auto space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Roteiro Escolhido
                </span>
                <span className="font-bold text-brand-deep text-sm sm:text-base">
                  {currentRoute.name}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs sm:text-sm border-b border-slate-200 pb-3">
                <div>
                  <span className="text-slate-400 block text-[11px] uppercase">Data:</span>
                  <span className="font-semibold text-slate-900">{formattedDateShort}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px] uppercase">Horário:</span>
                  <span className="font-semibold text-slate-900">
                    {includeSunset ? "09:00h às 17:30h (Pôr do Sol)" : "09:00h às 16:00h"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px] uppercase">Passageiros:</span>
                  <span className="font-semibold text-slate-900">
                    {adults} adulto(s){children > 0 ? `, ${children} criança(s)` : ""}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px] uppercase">Almoço:</span>
                  <span className="font-semibold text-slate-900">
                    {selectedLunchObj?.title}
                  </span>
                </div>
              </div>

              <div className="text-xs text-slate-500 space-y-1">
                <p><strong>Titular da Reserva:</strong> {nome || "Cliente"} {cpf ? `(CPF: ${cpf})` : ""}</p>
                {telefone && <p><strong>Contato:</strong> {telefone} {email ? `• ${email}` : ""}</p>}
                <p><strong>Forma de Pagamento:</strong> {selectedPaymentObj?.title}</p>
                {paymentSuccessData?.isPaid && (
                  <p className="text-emerald-700 font-bold pt-1">
                    Status do Gateway: Pagamento Aprovado (InfinitePay)
                  </p>
                )}
              </div>
            </div>

            {/* Ações de Finalização */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-8 py-4 text-base transition"
              >
                <WhatsAppIcon className="w-5 h-5 shrink-0" />
                <span>Enviar pelo WhatsApp Oficial</span>
              </a>

              <Link
                href="/"
                className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-white hover:bg-slate-100 text-slate-700 font-semibold px-6 py-4 text-sm transition border border-slate-200 text-center"
              >
                Voltar à Página Inicial
              </Link>
            </div>
          </div>
        ) : (
          /* Formulário Principal em 2 Colunas Arejadas */
          <form onSubmit={handleSubmitBooking} className="grid gap-8 lg:grid-cols-[1fr_390px] xl:grid-cols-[1fr_420px]">
            {/* Coluna da Esquerda: Etapas do Formulário */}
            <div className="space-y-8">
              {/* ETAPA 1: Configurações Básicas do Passeio */}
              <section className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-7 shadow-soft space-y-6">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                  <span className="w-8 h-8 rounded-full bg-cyan-500 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                    1
                  </span>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-brand-deep">
                      Configuração do Passeio
                    </h2>
                    <p className="text-xs text-slate-500">
                      Revise ou altere a data, horário e quantidade de passageiros.
                    </p>
                  </div>
                </div>

                {/* Data e Calendário Dropdown */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Data Selecionada:
                  </label>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-3">
                      <CalendarIcon className="w-5 h-5 text-brand-sea shrink-0" />
                      <div>
                        <p className="font-bold text-sm text-slate-900 capitalize">
                          {formattedDateDisplay}
                        </p>
                        <p className="text-xs text-slate-500">
                          {isDateSelected(today.getDate() + 1)
                            ? "Data sugerida para agendamento"
                            : "Data confirmada para o passeio"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (typeof window !== "undefined") {
                            window.dispatchEvent(new CustomEvent("entreasilhas:open-plan-tour-modal"));
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-brand-deep font-bold text-xs border border-slate-200 transition cursor-pointer"
                        title="Abrir modal Planejar passeio"
                      >
                        <CompassIcon className="w-3.5 h-3.5 text-brand-sea" />
                        <span>Planejar passeio</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                        className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs border border-slate-200 transition cursor-pointer"
                      >
                        {isCalendarOpen ? "Ocultar Calendário" : "Alterar Data"}
                      </button>
                    </div>
                  </div>

                  {/* Calendário Expansível */}
                  {isCalendarOpen && (
                    <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-md animate-fadeIn">
                      <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
                        <button
                          type="button"
                          onClick={() => {
                            if (calendarMonth === 0) {
                              setCalendarMonth(11);
                              setCalendarYear((prev) => prev - 1);
                            } else {
                              setCalendarMonth((prev) => prev - 1);
                            }
                          }}
                          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-100 font-bold cursor-pointer"
                        >
                          ‹
                        </button>
                        <span className="font-bold text-sm text-brand-deep">
                          {MONTH_NAMES[calendarMonth]} {calendarYear}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (calendarMonth === 11) {
                              setCalendarMonth(0);
                              setCalendarYear((prev) => prev + 1);
                            } else {
                              setCalendarMonth((prev) => prev + 1);
                            }
                          }}
                          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-100 font-bold cursor-pointer"
                        >
                          ›
                        </button>
                      </div>

                      <div className="grid grid-cols-7 gap-1 text-center mb-1">
                        {WEEKDAY_NAMES.map((w) => (
                          <span key={w} className="text-[10px] font-bold text-slate-400 uppercase">
                            {w}
                          </span>
                        ))}
                      </div>

                      <div className="grid grid-cols-7 gap-1">
                        {Array.from({ length: firstDayIndex }).map((_, i) => (
                          <div key={`empty-${i}`} className="h-8" />
                        ))}
                        {Array.from({ length: daysInMonth }).map((_, i) => {
                          const day = i + 1;
                          const isSelected = isDateSelected(day);
                          const isPast = isPastDate(day);
                          return (
                            <button
                              key={day}
                              type="button"
                              disabled={isPast}
                              onClick={() => {
                                if (isPast) return;
                                setSelectedDate(new Date(calendarYear, calendarMonth, day));
                                setIsCalendarOpen(false);
                              }}
                              className={[
                                "h-8 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center justify-center",
                                isSelected
                                  ? "bg-cyan-500 text-white font-bold"
                                  : isPast
                                  ? "text-slate-300 opacity-40 cursor-not-allowed"
                                  : "text-slate-700 hover:bg-cyan-50"
                              ].join(" ")}
                            >
                              {day}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Horário & Checkbox Pôr do Sol */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Horário do Passeio:
                      </p>
                      <p className="text-sm font-bold text-slate-900 mt-0.5">
                        {includeSunset
                          ? "09:00h às 17:30h (Duração Estendida)"
                          : "09:00h às 16:00h (7 horas de navegação)"}
                      </p>
                    </div>

                    <label className="flex items-center gap-2.5 cursor-pointer bg-amber-50 border border-amber-300 px-3.5 py-2.5 rounded-xl hover:border-amber-400 transition select-none">
                      <input
                        type="checkbox"
                        checked={includeSunset}
                        onChange={(e) => setIncludeSunset(e.target.checked)}
                        className="w-4 h-4 rounded text-amber-500 focus:ring-amber-400 cursor-pointer"
                      />
                      <span className="text-xs font-bold text-amber-950">
                        Incluir Pôr do Sol
                      </span>
                    </label>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    O pôr do sol na Baía é um espetáculo à parte. Marcando a opção, a lancha ancora em enseada estratégica para o brinde ao entardecer.
                  </p>
                </div>

                {/* Quantidade de Passageiros (Sem vazamento de botões) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Adultos */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 shadow-2xs flex items-center justify-between">
                    <div className="min-w-0 pr-2">
                      <p className="text-xs sm:text-sm font-bold text-slate-900">Adultos</p>
                      <p className="text-[11px] text-slate-500">12 anos ou mais</p>
                    </div>
                    <div className="inline-flex items-center bg-white border border-slate-200/90 rounded-xl p-1 shadow-2xs shrink-0">
                      <button
                        type="button"
                        onClick={() => setAdults((prev) => Math.max(1, prev - 1))}
                        disabled={adults <= 1}
                        className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-base transition disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer active:scale-95"
                        aria-label="Diminuir adultos"
                      >
                        −
                      </button>
                      <span className="w-8 text-center font-extrabold text-sm text-slate-900 select-none">
                        {adults}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAdults((prev) => Math.min(16, prev + 1))}
                        className="w-8 h-8 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-white flex items-center justify-center font-bold text-base transition cursor-pointer active:scale-95 shadow-2xs"
                        aria-label="Aumentar adultos"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Crianças */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 shadow-2xs flex items-center justify-between">
                    <div className="min-w-0 pr-2">
                      <p className="text-xs sm:text-sm font-bold text-slate-900">Crianças</p>
                      <p className="text-[11px] text-slate-500">Até 11 anos</p>
                    </div>
                    <div className="inline-flex items-center bg-white border border-slate-200/90 rounded-xl p-1 shadow-2xs shrink-0">
                      <button
                        type="button"
                        onClick={() => setChildren((prev) => Math.max(0, prev - 1))}
                        disabled={children <= 0}
                        className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-base transition disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer active:scale-95"
                        aria-label="Diminuir crianças"
                      >
                        −
                      </button>
                      <span className="w-8 text-center font-extrabold text-sm text-slate-900 select-none">
                        {children}
                      </span>
                      <button
                        type="button"
                        onClick={() => setChildren((prev) => Math.min(10, prev + 1))}
                        className="w-8 h-8 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-white flex items-center justify-center font-bold text-base transition cursor-pointer active:scale-95 shadow-2xs"
                        aria-label="Aumentar crianças"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              {/* ETAPA 2: Seleção e Detalhamento do Roteiro */}
              <section className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-7 shadow-soft space-y-6">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                  <span className="w-8 h-8 rounded-full bg-cyan-500 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                    2
                  </span>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-brand-deep">
                      Roteiro Escolhido & Detalhamento
                    </h2>
                    <p className="text-xs text-slate-500">
                      Roteiros sincronizados com a tábua de marés local de Madre de Deus.
                    </p>
                  </div>
                </div>

                {/* Informação objetiva da maré da data */}
                <div className="border-l-2 border-brand-sea pl-3.5 py-1 text-xs text-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <p className="leading-snug">
                    Maré prevista para <strong>{formattedDateShort}</strong>:{" "}
                    <strong className="text-brand-deep">{dayTideEval.middayPhase.name}</strong>. Roteiros indicados na data estão marcados como <strong className="text-emerald-700">Recomendado</strong>.
                  </p>
                  <span className="shrink-0 text-[11px] font-semibold text-slate-500">
                    Madre de Deus • BTS
                  </span>
                </div>

                {/* Seletores de Roteiro */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  {routesList.map((route) => {
                    const isSelected = route.id === selectedRouteId;
                    const tideStatus = evaluateRouteTideCompatibility(
                      route.bestTides,
                      selectedDate,
                      route.name,
                      route.id
                    );
                    const isFavorable = tideStatus.isFavorable;

                    return (
                      <button
                        key={route.id}
                        type="button"
                        onClick={() => handleRouteClick(route)}
                        className={[
                          "p-4 sm:p-5 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between space-y-3.5",
                          isSelected
                            ? "bg-cyan-50/70 border-brand-sea ring-1 ring-brand-sea"
                            : "bg-white border-slate-200 hover:border-slate-300"
                        ].join(" ")}
                      >
                        <div className="relative z-10 space-y-3 w-full">
                          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                            <span className="text-[11px] font-semibold text-slate-500">
                              {route.badge || "Roteiro Exclusivo"} • 7h de passeio
                            </span>

                            {isFavorable ? (
                              <span
                                className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300 shrink-0"
                                title={`Maré favorável: ${route.bestTidesLabel}`}
                              >
                                Recomendado
                              </span>
                            ) : (
                              <span
                                className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200 shrink-0"
                                title={`Melhor com: ${route.bestTidesLabel}`}
                              >
                                {route.bestTidesLabel ? `Melhor: ${route.bestTidesLabel.split("•")[0].trim()}` : "Alternativa"}
                              </span>
                            )}
                          </div>

                          <div className="flex items-start gap-3.5 sm:gap-4">
                            <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden shrink-0 bg-slate-100 border border-slate-200 mt-0.5">
                              <Image
                                src={route.image}
                                alt={route.name}
                                fill
                                sizes="80px"
                                className="object-cover"
                              />
                            </div>

                            <div className="min-w-0 flex-1">
                              <h3
                                className={[
                                  "font-extrabold text-base sm:text-lg leading-tight tracking-tight",
                                  isSelected
                                    ? "text-brand-deep"
                                    : "text-slate-900"
                                ].join(" ")}
                              >
                                {route.name}
                              </h3>
                              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1 line-clamp-2">
                                {route.shortDescription}
                              </p>
                            </div>
                          </div>

                          {tideStatus.specificNotice && (
                            <p className="text-[11px] text-brand-deep font-medium leading-relaxed border-l-2 border-brand-sea pl-2.5">
                              {tideStatus.specificNotice}
                            </p>
                          )}

                          {route.stops && route.stops.length > 0 && (
                            <div className="pt-2 border-t border-slate-100">
                              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block mb-1">
                                Paradas Programadas:
                              </span>
                              <ul className="space-y-1 text-xs text-slate-700">
                                {route.stops.map((stop, sIdx) => (
                                  <li key={sIdx} className="flex items-start gap-2 leading-snug">
                                    <span className="text-brand-sea font-bold shrink-0">•</span>
                                    <span>{stop}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="text-slate-500 text-[11px]">
                              Melhor maré: <strong className="text-slate-700">{route.bestTidesLabel}</strong>
                            </span>
                            <span className={isSelected ? "text-brand-sea font-bold" : "text-slate-400 font-semibold"}>
                              {isSelected ? "● Selecionado" : "○ Escolher"}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Box de Detalhamento do Roteiro Ativo */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 space-y-5">
                  <div className="relative aspect-[21/9] sm:aspect-[24/9] rounded-xl overflow-hidden">
                    <Image
                      src={currentRoute.image}
                      alt={currentRoute.name}
                      fill
                      sizes="(max-width: 1024px) 100vw, 700px"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4 text-white flex items-end justify-between gap-3">
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-widest text-cyan-300">
                          Roteiro Ativo
                        </span>
                        <h4 className="text-base sm:text-lg font-bold leading-tight">
                          {currentRoute.name}
                        </h4>
                      </div>
                      <span
                        className={[
                          "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase shrink-0",
                          currentRouteTideStatus.isFavorable
                            ? "bg-emerald-600 text-white"
                            : "bg-amber-600 text-white"
                        ].join(" ")}
                      >
                        {currentRouteTideStatus.isFavorable ? "Maré Favorável" : "Maré Desfavorável"}
                      </span>
                    </div>
                  </div>

                  {/* Condição da Maré para o Roteiro Ativo */}
                  <div
                    className={[
                      "p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs",
                      currentRouteTideStatus.isFavorable
                        ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                        : "bg-amber-50 border-amber-200 text-amber-950"
                    ].join(" ")}
                  >
                    <div>
                      <p className="font-bold">
                        Condição de Maré na Data:{" "}
                        <span className="underline decoration-current">
                          {currentRouteTideStatus.currentTide.name}
                        </span>
                      </p>
                      <p className="text-[11px] opacity-85 mt-0.5">
                        {currentRouteTideStatus.explanation}
                      </p>
                    </div>

                    <div className="shrink-0 sm:text-right">
                      <span className="text-[10px] uppercase font-bold tracking-wider opacity-70 block">
                        Melhores Condições:
                      </span>
                      <span className="text-[11px] font-bold">
                        {currentRoute.bestTidesLabel}
                      </span>
                    </div>
                  </div>

                  {currentRouteTideStatus.specificNotice && (
                    <p className="border-l-2 border-brand-sea pl-3 text-brand-deep text-xs font-medium leading-relaxed">
                      {currentRouteTideStatus.specificNotice}
                    </p>
                  )}

                  <div>
                    <h5 className="font-bold text-xs uppercase tracking-wider text-slate-500 mb-1">
                      Sobre a Experiência:
                    </h5>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {currentRoute.detailedDescription}
                    </p>
                  </div>

                  {currentRoute.stops && currentRoute.stops.length > 0 && (
                    <div>
                      <h5 className="font-bold text-xs uppercase tracking-wider text-slate-500 mb-2">
                        Paradas Principais:
                      </h5>
                      <ul className="grid sm:grid-cols-2 gap-2 text-xs sm:text-sm text-slate-700">
                        {currentRoute.stops.map((stop, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-brand-sea font-bold shrink-0">•</span>
                            <span>{stop}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div>
                    <h5 className="font-bold text-xs uppercase tracking-wider text-slate-500 mb-2.5">
                      Itinerário e Ordem de Navegação:
                    </h5>
                    <ul className="space-y-2">
                      {currentRoute.itinerary.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                          <span className="w-5 h-5 rounded-full bg-cyan-100 text-brand-deep font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-slate-200">
                    <h5 className="font-bold text-xs uppercase tracking-wider text-slate-500 mb-2">
                      Destaques deste Roteiro:
                    </h5>
                    <div className="grid sm:grid-cols-2 gap-2 text-xs text-slate-600">
                      {currentRoute.highlights.map((h, i) => (
                        <div key={i} className="flex items-center gap-1.5">
                          <CheckIcon className="w-3.5 h-3.5 text-brand-sea shrink-0" />
                          <span>{h}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* Seção Weather: Informações Meteorológicas, Vento e Tábua de Marés */}
              <PlanTourWeather
                selectedDate={selectedDate}
                includeSunset={includeSunset}
                className="shadow-soft"
              />

              {/* ETAPA 3: Preferência de Almoço */}
              <section className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-7 shadow-soft space-y-6">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                  <span className="w-8 h-8 rounded-full bg-cyan-500 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                    3
                  </span>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-brand-deep">
                      Preferência de Almoço / Alimentação
                    </h2>
                    <p className="text-xs text-slate-500">
                      Como você prefere saborear as delícias do litoral durante o passeio?
                    </p>
                  </div>
                </div>

                <div className="grid gap-3.5">
                  {LUNCH_PREFERENCES.map((option) => {
                    const isSelected = option.id === lunchPreference;
                    return (
                      <label
                        key={option.id}
                        className={[
                          "p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-4",
                          isSelected
                            ? "bg-amber-50/60 border-amber-500 ring-2 ring-amber-400/20 shadow-xs"
                            : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                        ].join(" ")}
                      >
                        <input
                          type="radio"
                          name="lunchPreference"
                          value={option.id}
                          checked={isSelected}
                          onChange={() => setLunchPreference(option.id)}
                          className="mt-1 w-4 h-4 text-amber-500 focus:ring-amber-400 cursor-pointer"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h3 className="font-bold text-sm sm:text-base text-slate-900">
                              {option.title}
                            </h3>
                            <span className="text-[11px] font-semibold text-amber-800">
                              {option.tag}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-amber-900/80 mt-0.5">
                            {option.subtitle}
                          </p>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            {option.description}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </section>

              {/* ETAPA 4: Formulário de Dados Obrigatórios do Cliente */}
              <section className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-7 shadow-soft space-y-6">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                  <span className="w-8 h-8 rounded-full bg-cyan-500 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                    4
                  </span>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-brand-deep">
                      Dados do Titular da Reserva (Contrato / Charter)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Informações obrigatórias para formalização do afretamento náutico.
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {/* Nome Completo */}
                  <div className="sm:col-span-2 space-y-1.5">
                    <label
                      htmlFor={`${formId}-nome`}
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Nome Completo <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id={`${formId}-nome`}
                      type="text"
                      required
                      placeholder="Ex: Carlos Eduardo de Oliveira"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-400/20 text-sm text-slate-900 bg-slate-50/50"
                    />
                  </div>

                  {/* CPF com Tooltip Informativo da Capitania dos Portos */}
                  <div className="space-y-1.5 relative">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor={`${formId}-cpf`}
                        className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                      >
                        CPF <span className="text-rose-500">*</span>
                      </label>

                      {/* Botão de Dúvida / Ajuda com Tooltip Popover */}
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setShowCpfTooltip(!showCpfTooltip)}
                          onMouseEnter={() => setShowCpfTooltip(true)}
                          onMouseLeave={() => setShowCpfTooltip(false)}
                          className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-slate-200 hover:bg-cyan-100 text-slate-700 hover:text-cyan-800 text-xs font-bold transition cursor-pointer"
                          aria-label="Por que precisamos do seu CPF?"
                          title="Clique para saber por que precisamos do CPF"
                        >
                          ?
                        </button>

                        {showCpfTooltip && (
                          <div className="absolute right-0 bottom-full mb-2 w-72 p-3.5 rounded-2xl bg-slate-900 text-white text-xs shadow-2xl z-30 border border-white/20 animate-fadeIn pointer-events-none">
                            <p className="text-cyan-300 font-bold mb-1">
                              Exigência Legal Marítima
                            </p>
                            <p className="leading-relaxed text-slate-200 text-[11px]">
                              O CPF do contratante é obrigatório por exigência da <strong>Capitania dos Portos da Bahia</strong> para emissão do Termo de Afretamento (Charter Náutico) e da lista oficial de passageiros da embarcação.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <input
                      id={`${formId}-cpf`}
                      type="text"
                      required
                      placeholder="000.000.000-00"
                      value={cpf}
                      onChange={(e) => handleCpfChange(e.target.value)}
                      maxLength={14}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-400/20 text-sm text-slate-900 bg-slate-50/50"
                    />
                  </div>

                  {/* WhatsApp */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor={`${formId}-tel`}
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      WhatsApp / Telefone <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id={`${formId}-tel`}
                      type="tel"
                      required
                      placeholder="(71) 99999-9999"
                      value={telefone}
                      onChange={(e) => handleTelefoneChange(e.target.value)}
                      maxLength={15}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-400/20 text-sm text-slate-900 bg-slate-50/50"
                    />
                  </div>

                  {/* E-mail */}
                  <div className="sm:col-span-2 space-y-1.5">
                    <label
                      htmlFor={`${formId}-email`}
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      E-mail para Confirmação <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id={`${formId}-email`}
                      type="email"
                      required
                      placeholder="seuemail@exemplo.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-400/20 text-sm text-slate-900 bg-slate-50/50"
                    />
                  </div>

                  {/* Observações Opcionais */}
                  <div className="sm:col-span-2 space-y-1.5">
                    <label
                      htmlFor={`${formId}-obs`}
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Observações Especiais (Opcional)
                    </label>
                    <textarea
                      id={`${formId}-obs`}
                      rows={3}
                      placeholder="Ex: Aniversário de casamento, necessidade de gelo extra, restrições alimentares ou preferências de música."
                      value={observacoes}
                      onChange={(e) => setObservacoes(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-400/20 text-sm text-slate-900 bg-slate-50/50 resize-none"
                    />
                  </div>
                </div>
              </section>

              {/* ETAPA 5: Forma de Pagamento */}
              <section className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-7 shadow-soft space-y-6">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                  <span className="w-8 h-8 rounded-full bg-cyan-500 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                    5
                  </span>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-brand-deep">
                      Forma de Pagamento
                    </h2>
                    <p className="text-xs text-slate-500">
                      Como funciona o pagamento do afretamento náutico.
                    </p>
                  </div>
                </div>

                <div className="grid gap-3.5">
                  {PAYMENT_METHODS.map((method) => {
                    const isSelected = method.id === paymentMethod;
                    return (
                      <label
                        key={method.id}
                        className={[
                          "p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-4",
                          isSelected
                            ? "bg-cyan-50/60 border-cyan-500 ring-2 ring-cyan-400/20 shadow-xs"
                            : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                        ].join(" ")}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={method.id}
                          checked={isSelected}
                          onChange={() => setPaymentMethod(method.id)}
                          className="mt-1 w-4 h-4 text-cyan-600 focus:ring-cyan-400 cursor-pointer"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h3 className="font-bold text-sm sm:text-base text-slate-900">
                              {method.title}
                            </h3>
                            <span className="text-[11px] font-semibold text-brand-sea">
                              {method.badge}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            {method.description}
                          </p>

                          <div className="mt-2.5 space-y-1">
                            {method.details.map((item, idx) => (
                              <p key={idx} className="text-[11px] text-slate-500 flex items-center gap-1.5">
                                <span className="text-brand-sea font-bold">•</span>
                                <span>{item}</span>
                              </p>
                            ))}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>

                {/* Termo de Garantia Climática */}
                <div className="border-l-2 border-brand-deep pl-3.5 py-1 text-xs text-slate-600 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-brand-deep">
                    <ShieldIcon className="w-4 h-4 text-brand-sea shrink-0" />
                    <span>Garantia Climática & Reagendamento</span>
                  </div>
                  <p className="leading-relaxed">
                    Sua segurança é nossa prioridade. Em caso de condições climáticas adversas determinadas pela Capitania dos Portos que impeçam a navegação segura, o passeio é reagendado sem qualquer custo ou penalidade.
                  </p>
                </div>
              </section>

              {/* Mensagem de Erro de Validação */}
              {validationError && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-300 text-rose-800 text-sm font-semibold flex items-center gap-2 animate-fadeIn">
                  <AlertTriangleIcon className="w-4 h-4 shrink-0" />
                  <span>{validationError}</span>
                </div>
              )}
            </div>

            {/* Coluna da Direita: Card Resumo Sticky */}
            <div className="lg:sticky lg:top-28 h-fit space-y-6">
              <div className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-7 shadow-lg space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Resumo do Agendamento
                  </span>
                </div>

                {/* Roteiro */}
                <div>
                  <span className="text-[11px] font-semibold uppercase text-slate-400">
                    Roteiro Selecionado:
                  </span>
                  <h3 className="font-extrabold text-base text-brand-deep mt-0.5">
                    {currentRoute.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {currentRoute.tagline}
                  </p>
                </div>

                {/* Data e Horário */}
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Data:</span>
                    <strong className="text-slate-900 capitalize">{formattedDateShort}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Horário:</span>
                    <strong className="text-slate-900">
                      {includeSunset ? "09:00h às 17:30h" : "09:00h às 16:00h"}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Pôr do Sol:</span>
                    <strong className={includeSunset ? "text-amber-700 font-bold" : "text-slate-600"}>
                      {includeSunset ? "Incluso (+1h30)" : "Não incluso"}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Passageiros:</span>
                    <strong className="text-slate-900">
                      {adults} adulto(s){children > 0 ? `, ${children} criança(s)` : ""}
                    </strong>
                  </div>
                </div>

                {/* Detalhamento Dinâmico de Valores */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Valor base ({priceBreakdown.minGuests} pessoas)</span>
                    <span className="font-semibold text-slate-900">
                      {formatBRL(priceBreakdown.basePrice)}
                    </span>
                  </div>

                  {priceBreakdown.matchedSeason && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600">
                        {priceBreakdown.matchedSeason.name}
                      </span>
                      <span
                        className={`font-semibold ${
                          priceBreakdown.seasonAdjustment >= 0
                            ? "text-amber-700"
                            : "text-emerald-700"
                        }`}
                      >
                        {priceBreakdown.seasonAdjustment >= 0 ? "+" : ""}
                        {formatBRL(priceBreakdown.seasonAdjustment)}
                      </span>
                    </div>
                  )}

                  {priceBreakdown.routeAdjustment !== 0 && (
                    <div className="flex items-center justify-between text-slate-600">
                      <span>Ajuste do roteiro</span>
                      <span className="font-semibold text-slate-900">
                        {priceBreakdown.routeAdjustment >= 0 ? "+" : ""}
                        {formatBRL(priceBreakdown.routeAdjustment)}
                      </span>
                    </div>
                  )}

                  {priceBreakdown.extraAdultsCount > 0 && (
                    <div className="flex items-center justify-between text-slate-600">
                      <span>{priceBreakdown.extraAdultsCount} adulto(s) adicional(is)</span>
                      <span className="font-semibold text-slate-900">
                        +{formatBRL(priceBreakdown.extraAdultsTotal)}
                      </span>
                    </div>
                  )}

                  {priceBreakdown.billableChildrenCount > 0 && (
                    <div className="flex items-center justify-between text-slate-600">
                      <span>{priceBreakdown.billableChildrenCount} criança(s)</span>
                      <span className="font-semibold text-slate-900">
                        +{formatBRL(priceBreakdown.childrenTotal)}
                      </span>
                    </div>
                  )}

                  {priceBreakdown.sunsetTotal > 0 && (
                    <div className="flex items-center justify-between text-amber-800">
                      <span>Extensão pôr do sol (até 17h30)</span>
                      <span className="font-semibold">
                        +{formatBRL(priceBreakdown.sunsetTotal)}
                      </span>
                    </div>
                  )}

                  <div className="pt-2.5 border-t border-slate-200 flex items-baseline justify-between">
                    <span className="font-bold text-slate-900 text-sm">Total do passeio</span>
                    <span className="font-extrabold text-xl text-brand-deep">
                      {formatBRL(priceBreakdown.totalAmount)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-600 pt-0.5">
                    <span>Sinal agora ({priceBreakdown.depositPercent}%)</span>
                    <strong className="text-brand-deep">
                      {formatBRL(priceBreakdown.depositAmount)}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Saldo no embarque</span>
                    <span>{formatBRL(priceBreakdown.remainingAmount)}</span>
                  </div>
                </div>

                {/* Almoço Selecionado */}
                <div className="text-xs">
                  <span className="text-[11px] font-semibold uppercase text-slate-400">
                    Almoço / Gastronomia:
                  </span>
                  <p className="font-bold text-slate-900 mt-0.5">
                    {selectedLunchObj?.title}
                  </p>
                </div>

                {/* O Que Está Incluso */}
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                    Inclusos na Embarcação:
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px] text-slate-600">
                    {INCLUDED_AMENITIES.map((item, i) => (
                      <div key={i} className="flex items-center gap-1.5 truncate">
                        <CheckIcon className="w-3.5 h-3.5 text-brand-sea shrink-0" />
                        <span className="truncate">{item.title}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Botão de Envio do Agendamento */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#16c2c0,#1498d5)] hover:brightness-105 text-white font-extrabold px-6 py-4 text-base transition shadow-md disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>
                        {paymentMethod === "whatsapp"
                          ? "Registrando Solicitação..."
                          : "Gerando Pagamento Seguro InfinitePay..."}
                      </span>
                    </>
                  ) : paymentMethod === "whatsapp" ? (
                    <>
                      <WhatsAppIcon className="w-5 h-5 shrink-0" />
                      <span>Confirmar e Enviar para WhatsApp</span>
                    </>
                  ) : (
                    <>
                      <LockIcon className="w-4 h-4 shrink-0" />
                      <span>
                        Pagar Sinal ({formatBRL(priceBreakdown.depositAmount)}) via InfinitePay
                      </span>
                    </>
                  )}
                </button>

                <p className="text-[11px] text-slate-400 text-center leading-snug">
                  Ao confirmar, você receberá o voucher prévio da lancha e o atendimento oficial da agência.
                </p>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* Alert / Modal de Confirmação no Centro da Tela para Maré Não Favorável */}
      <TideWarningDialog
        isOpen={Boolean(warningRoute)}
        route={warningRoute}
        selectedDate={selectedDate}
        onConfirm={handleConfirmWarning}
        onCancel={handleCancelWarning}
      />
    </div>
  );
}
