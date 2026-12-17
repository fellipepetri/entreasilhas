"use client";

import Image from "next/image";
import type { MaintenanceSettings } from "@/lib/content-types";
import { InstagramIcon, WhatsAppIcon } from "@/components/ui/icons";

interface UnderConstructionProps {
  maintenance?: MaintenanceSettings;
}

const PREVIEW_HIGHLIGHTS = [
  {
    title: "Lanchas Privativas",
    description: "Marinheiro habilitado, cooler, som e churrasqueira a bordo."
  },
  {
    title: "Ilhas Paradisíacas",
    description: "Conheça a Ilha dos Frades, Bom Jesus dos Passos e muito mais."
  },
  {
    title: "Experiência 360°",
    description: "Explore praias e enseadas em 360 graus antes mesmo de embarcar."
  },
  {
    title: "Reserva Online",
    description: "Planejamento de datas, pôr do sol e roteiro em instantes."
  }
];

export function UnderConstruction({ maintenance }: UnderConstructionProps) {
  const title = maintenance?.title || "Estamos Preparando Novas Experiências";
  const subtitle =
    maintenance?.subtitle ||
    "Nosso novo portal está sendo finalizado para oferecer o melhor em passeios de lancha privativos, roteiros pelas ilhas e agendamento online na Baía de Todos-os-Santos.";
  const estimatedReturn = maintenance?.estimatedReturn || "Previsão de retorno: em breve";
  const whatsappNumber = maintenance?.contactWhatsApp?.replace(/\D/g, "") || "5571992517302";
  const whatsappMessage =
    maintenance?.whatsappMessage ||
    "Olá! Vi que o site da Entre as Ilhas está em construção, mas gostaria de tirar dúvidas e consultar disponibilidade de passeios de lancha.";
  const instagramHandle = maintenance?.instagramHandle || "@entreasilhas";
  const instagramUrl = maintenance?.instagramUrl || "https://www.instagram.com/entreasilhas";

  const whatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-hidden bg-[#071a33] text-white selection:bg-cyan-500 selection:text-white">
      {/* Ondas náuticas discretas ao fundo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <svg
          className="absolute bottom-0 left-0 w-full opacity-15"
          viewBox="0 0 1440 320"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fill="#1498d5"
            fillOpacity="0.35"
            d="M0,192L48,197.3C96,203,192,213,288,197.3C384,181,480,139,576,144C672,149,768,203,864,218.7C960,235,1056,213,1152,186.7C1248,160,1344,128,1392,112L1440,96L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
          />
          <path
            fill="#0e6aa8"
            fillOpacity="0.4"
            d="M0,256L48,245.3C96,235,192,213,288,213.3C384,213,480,235,576,218.7C672,203,768,149,864,133.3C960,117,1056,139,1152,165.3C1248,192,1344,224,1392,240L1440,256L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
          />
        </svg>
      </div>

      {/* Topo: Logo & Estado do Portal */}
      <header className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6 pt-8 sm:pt-10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative h-12 w-12 sm:h-14 sm:w-14 shrink-0">
            <Image
              src="/images/logoeai.png"
              alt="Entre as Ilhas"
              fill
              className="object-contain"
              priority
            />
          </div>
          <div>
            <span className="block font-display text-lg sm:text-xl font-extrabold tracking-tight text-white leading-none">
              Entre as Ilhas
            </span>
            <span className="text-[11px] font-semibold text-cyan-200 uppercase tracking-widest">
              Turismo Náutico • Bahia
            </span>
          </div>
        </div>

        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">
          Portal em atualização
        </p>
      </header>

      {/* Conteúdo Central */}
      <main className="relative z-10 mx-auto w-full max-w-4xl px-4 sm:px-6 py-12 sm:py-16 text-center space-y-8 my-auto">
        {/* Logo de Destaque com efeito Fade In / Fade Out */}
        <div className="relative mx-auto w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 animate-pulse">
          <Image
            src="/images/logoeai.png"
            alt="Entre as Ilhas"
            fill
            className="object-contain"
            priority
          />
        </div>

        {/* Textos Principais */}
        <div className="space-y-4 max-w-2xl mx-auto">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.08]">
            {title}
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-slate-200 leading-relaxed font-normal">
            {subtitle}
          </p>
          {estimatedReturn && (
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-brand-sand pt-1">
              {estimatedReturn}
            </p>
          )}
        </div>

        {/* Ações Principais (WhatsApp & Instagram) */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 max-w-lg mx-auto">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 px-7 py-3.5 text-sm sm:text-base font-bold text-white shadow-md transition duration-200"
          >
            <WhatsAppIcon className="w-5 h-5 shrink-0" />
            <span>Fale Conosco no WhatsApp</span>
          </a>

          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 hover:bg-white/15 px-6 py-3.5 text-sm sm:text-base font-bold text-white transition duration-200"
          >
            <InstagramIcon className="w-5 h-5 text-white shrink-0" />
            <span>Seguir {instagramHandle}</span>
          </a>
        </div>

        {/* Destaques Editoriais (sem grades repetitivas de cards) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 text-left pt-8 border-t border-white/15">
          {PREVIEW_HIGHLIGHTS.map((item, idx) => (
            <div key={item.title} className="space-y-1.5">
              <span className="text-[11px] font-bold tracking-[0.2em] text-cyan-300">
                0{idx + 1}
              </span>
              <h3 className="font-bold text-sm text-white">{item.title}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </main>

      {/* Rodapé */}
      <footer className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 sm:py-8 border-t border-white/10 flex flex-col items-center justify-center gap-1.5 text-center text-[11px] sm:text-xs uppercase tracking-[0.25em] text-white/90">
        <p className="text-white">
          Entre as Ilhas • 2026 • Todos os direitos reservados
        </p>
        <p className="text-white">
          <span className="text-white">Desenvolvido pela </span>
          <a
            href="https://squidflare.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-300 no-underline hover:text-cyan-100 transition-colors"
          >
            SquidFlare
          </a>
        </p>
      </footer>
    </div>
  );
}
