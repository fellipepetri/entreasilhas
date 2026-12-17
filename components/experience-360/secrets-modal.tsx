"use client";

import { useEffect, useRef } from "react";
import {
  TOTAL_SECRETS_COUNT,
  REGIONAL_SECRETS_CATALOG,
  type HotspotSecretContent
} from "@/data/experience-360";
import { CheckIcon, CloseIcon, CompassIcon, MapPinIcon } from "@/components/ui/icons";

interface SecretsModalProps {
  discoveredContent: HotspotSecretContent | null;
  foundSecrets: string[];
  onClose: () => void;
  secretsCatalog?: typeof REGIONAL_SECRETS_CATALOG;
  totalSecretsCount?: number;
}

export function SecretsModal({
  discoveredContent,
  foundSecrets,
  onClose,
  secretsCatalog = REGIONAL_SECRETS_CATALOG,
  totalSecretsCount = TOTAL_SECRETS_COUNT
}: SecretsModalProps) {
  const isAllCompleted = foundSecrets.length >= totalSecretsCount;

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
        className="relative w-full max-w-lg max-h-full flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl bg-slate-900 border border-white/15 text-white shadow-2xl transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Topo */}
        <div className="relative shrink-0 p-5 sm:p-6 bg-brand-deep text-center border-b border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition focus:outline-none"
            aria-label="Fechar modal de segredo"
          >
            <CloseIcon className="w-4 h-4" />
          </button>

          <div className="w-14 h-14 mx-auto rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-300 flex items-center justify-center">
            <CompassIcon className="w-7 h-7" />
          </div>

          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-300 mt-3">
            {discoveredContent?.rarity || "Espécie Descoberta"}
            {discoveredContent?.category ? ` • ${discoveredContent.category}` : ""}
          </p>

          <h3 className="text-lg sm:text-2xl font-black text-white mt-1.5 leading-tight">
            {discoveredContent?.name || "Espécie Descoberta"}
          </h3>

          {discoveredContent?.scientificName && (
            <p className="text-xs italic text-slate-300 font-serif mt-0.5">
              {discoveredContent.scientificName}
            </p>
          )}

          {discoveredContent?.habitat && (
            <p className="text-[11px] text-slate-300 mt-1.5 inline-flex items-center justify-center gap-1">
              <MapPinIcon className="w-3.5 h-3.5 text-cyan-300" />
              <span>{discoveredContent.habitat}</span>
            </p>
          )}
        </div>

        {/* Corpo */}
        <div
          data-modal-scroll="true"
          data-native-scroll="true"
          className="flex-1 min-h-0 p-5 sm:p-6 space-y-5 overflow-y-auto overscroll-contain"
        >
          <div>
            <p className="text-cyan-300 font-bold text-xs uppercase tracking-wider mb-1">
              Sobre a Espécie na Região
            </p>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              {discoveredContent?.story}
            </p>
          </div>

          {discoveredContent?.culinaryTradition && (
            <div className="border-t border-white/10 pt-4">
              <p className="text-amber-300 font-bold text-xs uppercase tracking-wider mb-1">
                Culinária & Tradição Baiana
              </p>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {discoveredContent.culinaryTradition}
              </p>
            </div>
          )}

          {discoveredContent?.ecologicalCuriosity && (
            <div className="border-t border-white/10 pt-4">
              <p className="text-emerald-300 font-bold text-xs uppercase tracking-wider mb-1">
                Curiosidade & Preservação
              </p>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {discoveredContent.ecologicalCuriosity}
              </p>
            </div>
          )}

          {/* Mini Álbum */}
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-white/10">
            <div className="flex items-center justify-between text-xs font-semibold mb-2.5">
              <span className="text-slate-200">Álbum da Fauna da Baía</span>
              <span className="text-cyan-300 font-bold">
                {foundSecrets.length} de {TOTAL_SECRETS_COUNT} encontrados
              </span>
            </div>

            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden mb-3">
              <div
                className="h-full bg-brand-sea transition-all duration-500 rounded-full"
                style={{
                  width: `${(foundSecrets.length / Math.max(1, totalSecretsCount)) * 100}%`
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              {secretsCatalog.map((item) => {
                const isFound = foundSecrets.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className={[
                      "p-2.5 rounded-xl flex items-center gap-2 border transition",
                      isFound
                        ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-200"
                        : "bg-white/5 border-white/10 text-slate-400 opacity-65"
                    ].join(" ")}
                  >
                    <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 bg-white/10">
                      {isFound ? <CheckIcon className="w-3 h-3 text-emerald-300" /> : <CompassIcon className="w-3 h-3" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold truncate text-[11px] text-white">
                        {item.name}
                      </p>
                      <p className="text-[9px] text-slate-400 truncate">
                        {isFound ? "Descoberto" : item.location}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {isAllCompleted && (
            <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 text-center">
              <h5 className="font-bold text-sm text-emerald-300">
                Todas as espécies descobertas
              </h5>
              <p className="text-xs text-emerald-100 mt-1 leading-relaxed">
                Você encontrou todas as espécies nativas da Baía no tour 360°. Apresente o código abaixo ao embarcar:
              </p>
              <div className="mt-2.5 px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-200 font-mono font-bold text-sm inline-block border border-emerald-400/40">
                CUPOM: EXPLORA360
              </div>
            </div>
          )}
        </div>

        {/* Rodapé */}
        <div className="shrink-0 p-4 sm:p-5 bg-slate-950/90 border-t border-white/10 text-center">
          <button
            type="button"
            onClick={onClose}
            className="w-full px-6 py-3 rounded-full bg-[linear-gradient(135deg,#16c2c0,#1498d5)] hover:brightness-105 text-white font-bold text-sm transition"
          >
            {isAllCompleted ? "Continuar Navegando" : "Continuar Caçada 360°"}
          </button>
        </div>
      </div>
    </div>
  );
}
