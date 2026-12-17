"use client";

import { useEffect } from "react";
import type { BookingRouteOption } from "@/data/booking";
import { evaluateRouteTideCompatibility } from "@/lib/tide-engine";
import { CompassIcon } from "@/components/ui/icons";

export interface TideWarningDialogProps {
  isOpen: boolean;
  route: BookingRouteOption | null;
  selectedDate: Date;
  onConfirm: () => void;
  onCancel: () => void;
}

export function TideWarningDialog({
  isOpen,
  route,
  selectedDate,
  onConfirm,
  onCancel
}: TideWarningDialogProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCancel();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen || !route) return null;

  const tideStatus = evaluateRouteTideCompatibility(
    route.bestTides,
    selectedDate,
    route.name,
    route.id
  );

  const formattedDate = selectedDate.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-fadeIn"
      onClick={onCancel}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="tide-warning-title"
      aria-describedby="tide-warning-desc"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg rounded-3xl bg-white p-6 sm:p-7 shadow-2xl border border-slate-200 text-slate-900 animate-scaleUp"
      >
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-brand-deep text-cyan-300 flex items-center justify-center shrink-0">
            <CompassIcon className="w-5 h-5" />
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-sea">
              Orientação Náutica de Maré
            </p>
            <h3
              id="tide-warning-title"
              className="text-lg sm:text-xl font-extrabold text-brand-deep leading-snug mt-0.5"
            >
              {route.name}
            </h3>
          </div>
        </div>

        <div id="tide-warning-desc" className="mt-5 space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
          <p>
            Na data selecionada (<strong className="text-slate-900 capitalize">{formattedDate}</strong>), a maré prevista na saída estará como:
          </p>

          <div className="border-l-2 border-brand-sea pl-3.5 py-1 space-y-1 text-slate-800">
            <p className="font-bold text-brand-deep">
              Maré Prevista: {tideStatus.morningTide.name}
            </p>
            <p className="text-xs text-slate-600 leading-normal">
              {tideStatus.morningTide.description}
            </p>
          </div>

          <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3 leading-relaxed">
            <strong>Adaptação do Marinheiro:</strong>{" "}
            {tideStatus.alternativeStopNote ||
              "Nosso marinheiro ajustará as melhores paradas e horários para você aproveitar o passeio com segurança e conforto."}
          </p>

          <p className="text-xs text-slate-500">
            Melhor condição para este roteiro: <strong className="text-slate-800">{route.bestTidesLabel}</strong>
          </p>
        </div>

        <div className="mt-6 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm transition cursor-pointer text-center"
          >
            Ver outros roteiros
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className="px-6 py-2.5 rounded-xl bg-[linear-gradient(135deg,#16c2c0,#1498d5)] hover:brightness-105 text-white font-extrabold text-xs sm:text-sm transition cursor-pointer text-center"
          >
            Confirmar este Roteiro
          </button>
        </div>
      </div>
    </div>
  );
}
