"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { CloseIcon, DownloadIcon } from "@/components/ui/icons";

interface PwaInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PwaInstallModal({ isOpen, onClose }: PwaInstallModalProps) {
  const [deviceType, setDeviceType] = useState<"ios" | "android" | "desktop">("desktop");
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIos = /iphone|ipad|ipod/.test(userAgent);
    const isAndroid = /android/.test(userAgent);

    if (isIos) {
      setDeviceType("ios");
    } else if (isAndroid) {
      setDeviceType("android");
    } else {
      setDeviceType("desktop");
    }

    const handleBeforeInstall = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  if (!isOpen) return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setDeferredPrompt(null);
        onClose();
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label="Instalar aplicativo no celular"
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/15 bg-[#0b1a2e] p-6 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 p-2 border border-white/15">
              <Image
                src="/icons/icon-192x192.png"
                alt="Entre as Ilhas"
                width={40}
                height={40}
                className="object-contain rounded-xl"
              />
            </div>
            <div>
              <h3 className="text-base font-bold text-white leading-tight">
                Instalar no Celular
              </h3>
              <p className="text-xs text-slate-300">
                Acesse como aplicativo no Android ou iOS
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition"
            title="Fechar"
            aria-label="Fechar"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-slate-900 p-1 border border-white/10 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setDeviceType("ios")}
            className={`flex items-center justify-center rounded-lg py-2 transition ${
              deviceType === "ios"
                ? "bg-[linear-gradient(135deg,#16c2c0,#1498d5)] text-white"
                : "text-slate-300 hover:text-white"
            }`}
          >
            iPhone / iPad (iOS)
          </button>
          <button
            type="button"
            onClick={() => setDeviceType("android")}
            className={`flex items-center justify-center rounded-lg py-2 transition ${
              deviceType === "android"
                ? "bg-[linear-gradient(135deg,#16c2c0,#1498d5)] text-white"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Android
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-white/10 bg-slate-900/60 p-4">
          {deviceType === "ios" ? (
            <div className="space-y-3 text-xs sm:text-sm text-slate-200">
              <div className="flex items-start gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300 font-bold text-xs">
                  1
                </span>
                <p>
                  Abra este link no navegador <strong className="text-white">Safari</strong> do seu iPhone.
                </p>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300 font-bold text-xs">
                  2
                </span>
                <p>
                  Toque no botão <strong className="text-white">Compartilhar</strong> (ícone de quadrado com seta para cima) na barra inferior do Safari.
                </p>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300 font-bold text-xs">
                  3
                </span>
                <p>
                  Role a lista e toque em <strong className="text-cyan-300">&quot;Adicionar à Tela de Início&quot;</strong> e depois em <strong className="text-white">Adicionar</strong>.
                </p>
              </div>

              <p className="mt-3 pt-3 border-t border-white/10 text-xs text-emerald-300">
                <strong>Pronto:</strong> o atalho será fixado na tela inicial em modo tela cheia.
              </p>
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm text-slate-200">
              <div className="flex items-start gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300 font-bold text-xs">
                  1
                </span>
                <p>
                  Abra este link no navegador <strong className="text-white">Google Chrome</strong> do seu celular Android.
                </p>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300 font-bold text-xs">
                  2
                </span>
                <p>
                  Toque no menu de <strong className="text-white">três pontinhos (⋮)</strong> no canto superior direito da tela.
                </p>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300 font-bold text-xs">
                  3
                </span>
                <p>
                  Selecione <strong className="text-cyan-300">&quot;Instalar aplicativo&quot;</strong> ou <strong className="text-cyan-300">&quot;Adicionar à tela inicial&quot;</strong>.
                </p>
              </div>

              {deferredPrompt && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleInstallClick}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,#16c2c0,#1498d5)] py-2.5 text-xs sm:text-sm font-bold text-white transition hover:brightness-105"
                  >
                    <DownloadIcon className="w-4 h-4" />
                    <span>Instalar Diretamente Agora</span>
                  </button>
                </div>
              )}

              <p className="mt-3 pt-3 border-t border-white/10 text-xs text-emerald-300">
                <strong>Pronto:</strong> o ícone da Entre as Ilhas será criado junto aos seus aplicativos.
              </p>
            </div>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300">
          <span>Tela cheia</span>
          <span className="text-white/25">•</span>
          <span>Sessão salva</span>
          <span className="text-white/25">•</span>
          <span>Sempre atualizado</span>
        </div>

        <div className="mt-4">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl border border-white/15 bg-white/5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/10 hover:text-white transition"
          >
            Entendi, fechar
          </button>
        </div>
      </div>
    </div>
  );
}
