"use client";

import Link from "next/link";
import { PanoramaViewer } from "@/components/experience-360/panorama-viewer";
import type { Experience360SectionData } from "@/lib/content-types";
import { ArrowUpRightIcon } from "@/components/ui/icons";

interface Experience360SectionProps {
  data?: Experience360SectionData;
}

const EXPERIENCE_FEATURES = [
  {
    title: "Navegação 360°",
    description: "Transite entre ilhas, enseadas e bancos de areia."
  },
  {
    title: "Radar Náutico",
    description: "Localização e cone de visão da Baía em tempo real."
  },
  {
    title: "Hotspots Culturais",
    description: "Histórias, curiosidades e dicas de cada recanto."
  },
  {
    title: "Vivencie o Passeio",
    description: "Descubra roteiros de lancha e consulte disponibilidade."
  },
  {
    title: "Modo Fotógrafo",
    description: "Capture seu enquadramento e gere cartão postal PNG."
  },
  {
    title: "Modo Descubra",
    description: "Encontre conchas (peguari), siris e espécies nativas da Baía."
  }
];

export function Experience360Section({ data }: Experience360SectionProps) {
  const badge = data?.badge || "Entre as Ilhas 360º";
  const title = data?.title || "ENTRE AS ILHAS";
  const highlight = data?.highlight || "360°";
  const subtitle = data?.subtitle || "Explore a Baía antes mesmo de embarcar.";
  const description =
    data?.description ||
    "Arraste com o mouse ou gire o smartphone para olhar em todas as direções. Conecte-se com as praias da Ilha dos Frades, o cais de Bom Jesus dos Passos e os bancos de areia da Coroa do Frade.";

  return (
    <section
      id="experiencia-360"
      className="scroll-mt-20 lg:scroll-mt-24 relative z-0 -mt-14 md:-mt-16 lg:-mt-20 overflow-hidden bg-[#071a33] pt-28 sm:pt-32 lg:pt-36 pb-20 lg:pb-32 text-white"
    >
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Cabeçalho da Seção */}
        <div className="mb-10 sm:mb-14 flex flex-col md:flex-row md:items-end md:justify-between gap-6 border-b border-white/12 pb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cyan-300 mb-3">
              {badge}
            </p>
            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.08]">
              {title} <span className="text-cyan-300">{highlight}</span>
            </h2>
            <p className="mt-3 text-lg sm:text-xl font-medium text-slate-200">
              {subtitle}
            </p>
            <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed whitespace-pre-line">
              {description}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <Link
              href="/experiencia-360"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#16c2c0,#1498d5)] hover:brightness-105 px-7 py-3.5 text-sm font-bold text-white shadow-md transition"
            >
              <span>Abrir Experiência Imersiva</span>
              <ArrowUpRightIcon className="h-4 w-4 shrink-0" />
            </Link>
          </div>
        </div>

        {/* Visualizador 360 Incorporado */}
        <div className="relative">
          <PanoramaViewer
            scenes={data?.scenes}
            secretsCatalog={data?.secretsCatalog}
            totalSecretsCount={data?.totalSecretsCount}
          />
        </div>

        {/* Recursos da Experiência em composição editorial */}
        <div className="mt-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-6">
          {EXPERIENCE_FEATURES.map((item, idx) => (
            <div key={item.title} className="border-t border-white/15 pt-4">
              <span className="text-[11px] font-bold tracking-[0.2em] text-cyan-300 block mb-1.5">
                0{idx + 1}
              </span>
              <h3 className="font-semibold text-xs sm:text-sm text-white">
                {item.title}
              </h3>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Onda inferior suave conectando com a galeria branca */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-[-1px] overflow-hidden pointer-events-none">
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="block h-14 w-full md:h-16 lg:h-20"
        >
          <path
            fill="#ffffff"
            d="M0 68C40 56 80 44 120 44C160 44 200 56 240 68C280 80 320 92 360 92C400 92 440 80 480 68C520 56 560 44 600 44C640 44 680 56 720 68C760 80 800 92 840 92C880 92 920 80 960 68C1000 56 1040 44 1080 44C1120 44 1160 56 1200 68C1240 80 1280 92 1320 92C1360 92 1400 80 1440 68V160H0Z"
          />
        </svg>
      </div>
    </section>
  );
}
