"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { PwaInstallModal } from "@/components/pwa-install-modal";
import { CloseIcon, SmartphoneIcon } from "@/components/ui/icons";

export function PwaTopBanner() {
  const [isVisible, setIsVisible] = useState(false);
  const [isRendered, setIsRendered] = useState(false);
  const [isBoxOpen, setIsBoxOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true;

    if (isStandalone) {
      return;
    }

    const handleBeforeInstall = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    setIsRendered(true);
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 450);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  useEffect(() => {
    if (!isBoxOpen) return;

    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsBoxOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsBoxOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isBoxOpen]);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setIsBoxOpen(false);
        setIsVisible(false);
        setDeferredPrompt(null);
        return;
      }
    }
    setIsModalOpen(true);
  };

  if (!isRendered) return null;

  return (
    <>
      <div
        ref={containerRef}
        aria-label="Instalação do Aplicativo"
        className={`fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 transition-all duration-500 ease-out transform ${
          isVisible
            ? "translate-y-0 opacity-100 scale-100"
            : "translate-y-16 opacity-0 scale-75 pointer-events-none"
        }`}
      >
        {isBoxOpen && (
          <div className="absolute bottom-16 sm:bottom-18 right-0 mb-1 w-[calc(100vw-2.5rem)] max-w-sm sm:w-96 rounded-2xl border border-white/20 bg-[#122644] p-4 shadow-2xl animate-fadeIn">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 p-1.5 border border-white/15">
                  <Image
                    src="/icons/icon-192x192.png"
                    alt="Entre as Ilhas"
                    width={36}
                    height={36}
                    className="object-contain rounded-lg"
                  />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-bold text-white tracking-tight leading-snug">
                    Instale o app Entre as Ilhas
                  </p>
                  <p className="text-xs text-slate-300 leading-tight mt-0.5">
                    Acesse mais rápido direto da sua tela inicial
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsBoxOpen(false)}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition cursor-pointer"
                title="Fechar caixa"
                aria-label="Fechar"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
              <span className="text-[11px] text-slate-300 font-medium">
                Android, iOS e Desktop
              </span>
              <button
                type="button"
                onClick={handleInstallClick}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[linear-gradient(135deg,#16c2c0,#1498d5)] hover:brightness-105 px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
              >
                <SmartphoneIcon className="w-3.5 h-3.5" />
                <span>Instalar app</span>
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsBoxOpen((prev) => !prev)}
          className={`flex h-12 w-12 sm:h-13 sm:w-13 items-center justify-center rounded-full bg-brand-deep hover:bg-brand-tide text-white border-2 border-white/30 shadow-lg transition duration-200 cursor-pointer ${
            isBoxOpen ? "ring-2 ring-cyan-300" : ""
          }`}
          title={isBoxOpen ? "Fechar ajuda" : "Instalar aplicativo Entre as Ilhas"}
          aria-expanded={isBoxOpen}
          aria-label="Ajuda e instalação do aplicativo Entre as Ilhas"
        >
          {isBoxOpen ? (
            <CloseIcon className="w-5 h-5" />
          ) : (
            <span className="text-xl font-black tracking-tight leading-none">
              ?
            </span>
          )}
        </button>
      </div>

      <PwaInstallModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}
