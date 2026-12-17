"use client";

import { useState } from "react";
import type { PanoramaHotspot } from "@/data/experience-360";
import {
  AnchorIcon,
  CheckIcon,
  CompassIcon,
  MapPinIcon
} from "@/components/ui/icons";

interface HotspotItemProps {
  hotspot: PanoramaHotspot;
  screenX: number;
  screenY: number;
  isVisible: boolean;
  isSecretFound?: boolean;
  onClick: (hotspot: PanoramaHotspot) => void;
}

export function HotspotItem({
  hotspot,
  screenX,
  screenY,
  isVisible,
  isSecretFound = false,
  onClick
}: HotspotItemProps) {
  const [isHovered, setIsHovered] = useState(false);

  if (!isVisible) return null;

  return (
    <div
      className="absolute pointer-events-auto transform -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200 z-10"
      style={{
        left: `${screenX}px`,
        top: `${screenY}px`,
        opacity: isVisible ? 1 : 0
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <button
        type="button"
        onClick={() => onClick(hotspot)}
        className="relative group flex items-center justify-center focus:outline-none"
        aria-label={`${hotspot.title}: ${hotspot.shortDesc}`}
      >
        {hotspot.type === "navigation" && (
          <div className="relative flex items-center justify-center">
            <span className="absolute w-11 h-11 rounded-full border border-cyan-300/50 animate-ping opacity-40" />
            <div className="relative w-9 h-9 rounded-full bg-brand-sea text-white flex items-center justify-center shadow-lg border border-white/70 transition-transform duration-200 group-hover:scale-110">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </div>
          </div>
        )}

        {hotspot.type === "info" && (
          <div className="relative flex items-center justify-center">
            <div className="relative w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-lg border border-white/70 transition-transform duration-200 group-hover:scale-110">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        )}

        {hotspot.type === "tour" && (
          <div className="relative flex items-center justify-center">
            <div className="relative px-3 py-1.5 rounded-full bg-brand-sand text-brand-deep font-bold text-xs flex items-center gap-1.5 shadow-lg border border-white transition-transform duration-200 group-hover:scale-105">
              <AnchorIcon className="w-3.5 h-3.5 shrink-0" />
              <span className="tracking-wide uppercase font-extrabold text-[10px]">Passeio</span>
            </div>
          </div>
        )}

        {hotspot.type === "secret" && (
          <div className="relative flex items-center justify-center">
            {isSecretFound ? (
              <div className="w-8 h-8 rounded-full bg-emerald-600/90 text-white border border-white/70 flex items-center justify-center shadow">
                <CheckIcon className="w-4 h-4" />
              </div>
            ) : (
              <div className="relative w-8 h-8 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg border border-white transition-transform duration-200 group-hover:scale-110">
                <CompassIcon className="w-4 h-4" />
              </div>
            )}
          </div>
        )}
      </button>

      {(isHovered || hotspot.type === "tour") && (
        <div
          className={[
            "absolute bottom-full mb-3 left-1/2 -translate-x-1/2 pointer-events-none transition-all duration-200 z-30",
            isHovered ? "opacity-100 scale-100" : "opacity-90 scale-95"
          ].join(" ")}
        >
          <div className="min-w-[160px] max-w-[240px] px-3 py-2 rounded-xl bg-slate-950/90 text-white backdrop-blur-md border border-white/20 shadow-xl text-center">
            <div className="flex items-center justify-center gap-1 mb-0.5 text-[11px] font-semibold">
              {hotspot.type === "navigation" && (
                <span className="text-cyan-300 inline-flex items-center gap-1">
                  <CompassIcon className="w-3 h-3" /> Destino
                </span>
              )}
              {hotspot.type === "info" && (
                <span className="text-emerald-300 inline-flex items-center gap-1">
                  <MapPinIcon className="w-3 h-3" /> História & Cultura
                </span>
              )}
              {hotspot.type === "tour" && (
                <span className="text-amber-300 inline-flex items-center gap-1">
                  <AnchorIcon className="w-3 h-3" /> Roteiro Náutico
                </span>
              )}
              {hotspot.type === "secret" && (
                <span className="text-amber-200">
                  {isSecretFound ? "Espécie Descoberta" : "Tesouro da Baía"}
                </span>
              )}
            </div>
            <p className="font-semibold text-xs leading-tight text-white">{hotspot.title}</p>
            <p className="text-[10px] text-slate-300 mt-1 line-clamp-2 leading-snug">
              {hotspot.shortDesc}
            </p>
            <div className="mt-1.5 text-[9px] text-cyan-300 font-medium tracking-wide uppercase">
              Clique para {hotspot.type === "navigation" ? "navegar" : "explorar"} →
            </div>
          </div>
          <div className="w-0 h-0 border-x-4 border-x-transparent border-t-6 border-t-slate-950 mx-auto" />
        </div>
      )}
    </div>
  );
}
