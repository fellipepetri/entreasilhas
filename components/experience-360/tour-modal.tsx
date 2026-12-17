"use client";

import { useEffect, useRef } from "react";
import type { HotspotTourContent } from "@/data/experience-360";
import { CheckIcon, CloseIcon, WhatsAppIcon } from "@/components/ui/icons";

interface TourModalProps {
  content: HotspotTourContent;
  onClose: () => void;
}

export function TourModal({ content, onClose }: TourModalProps) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    const backdrop = backdropRef.current;
    if (!backdrop) return;

    const handleBackdropWheel = (e: WheelEvent) => {
      if (e.target === backdrop) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    backdrop.addEventListener("wheel", handleBackdropWheel, { passive: false });
    return () => backdrop.removeEventListener("wheel", handleBackdropWheel);
  }, []);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const handleCardWheel = (e: WheelEvent) => {
      const scrollBody = card.querySelector<HTMLElement>("[data-modal-scroll='true']");
      if (!scrollBody) return;

      const target = e.target as HTMLElement | null;
      const isInsideScroll = Boolean(target?.closest("[data-modal-scroll='true']"));

      if (!isInsideScroll) {
        e.preventDefault();
        scrollBody.scrollTop += e.deltaY;
      }
    };

    card.addEventListener("wheel", handleCardWheel, { passive: false });
    return () => card.removeEventListener("wheel", handleCardWheel);
  }, []);

  const whatsappUrl = `https://wa.me/5571992517302?text=${encodeURIComponent(
    content.whatsappMessage
  )}`;

  return (
    <div
      ref={backdropRef}
      data-modal-container="true"
      className="fixed inset-0 z-50 flex items-center justify-center px-2.5 sm:px-6 pt-14 sm:pt-24 pb-2.5 sm:pb-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        ref={cardRef}
        data-modal-card="true"
        data-native-scroll="true"
        className="relative w-full max-w-xl max-h-full flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl bg-slate-900 border border-white/15 text-white shadow-2xl transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho do Roteiro */}
        <div className="shrink-0 relative p-5 sm:p-6 bg-brand-deep text-white border-b border-white/10">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-cyan-300">
              Experiência Náutica Exclusiva
            </p>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition focus:outline-none"
              aria-label="Fechar modal de passeio"
            >
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-2 text-white">
            {content.tourTitle}
          </h3>
          <p className="text-slate-200 font-normal text-xs sm:text-sm mt-1">
            Navegue pelos cenários que você está explorando agora em 360°.
          </p>
        </div>

        {/* Ficha técnica */}
        <div
          data-modal-scroll="true"
          data-native-scroll="true"
          className="flex-1 min-h-0 p-5 sm:p-7 space-y-5 overflow-y-auto overscroll-contain"
        >
          <div className="grid grid-cols-2 gap-4 pb-4 border-b border-white/10">
            <div>
              <span className="text-xs text-slate-400 block">Duração</span>
              <span className="font-semibold text-sm sm:text-base text-white">
                {content.duration}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-400 block">Capacidade</span>
              <span className="font-semibold text-sm sm:text-base text-white">
                {content.capacity}
              </span>
            </div>
            <div className="col-span-2">
              <span className="text-xs text-slate-400 block">Embarcação</span>
              <span className="font-semibold text-sm sm:text-base text-brand-sand">
                {content.boatType}
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold tracking-wider uppercase text-cyan-300 mb-3">
              Itinerário & Paradas
            </h4>
            <ul className="space-y-2 text-sm text-slate-200">
              {content.itinerary.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-bold flex items-center justify-center mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-white/10 pt-4">
            <h4 className="text-xs font-semibold tracking-wider uppercase text-emerald-300 mb-3">
              O que está incluso
            </h4>
            <div className="grid sm:grid-cols-2 gap-2 text-xs sm:text-sm text-slate-200">
              {content.includes.map((inc, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <CheckIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{inc}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-white/10 pt-4 text-slate-200 text-xs sm:text-sm">
            <span className="font-semibold text-brand-sand block mb-1">Valores & Condições</span>
            <p className="leading-relaxed">{content.priceInfo}</p>
          </div>
        </div>

        {/* Rodapé */}
        <div className="shrink-0 p-4 sm:p-5 bg-slate-950/90 border-t border-white/10 flex flex-col sm:flex-row items-center gap-3 justify-between">
          <p className="text-xs text-slate-400 text-center sm:text-left">
            Atendimento imediato via WhatsApp da Entre as Ilhas.
          </p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-6 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition"
          >
            <WhatsAppIcon className="w-4 h-4 shrink-0" />
            <span>Conversar & Reservar</span>
          </a>
        </div>
      </div>
    </div>
  );
}
