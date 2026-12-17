"use client";

import type { SiteContent } from "@/lib/content-types";
import { defaultSiteFeatures } from "@/data/default-content";
import { ArrowUpRightIcon, CalendarIcon } from "@/components/ui/icons";

interface TabOverviewProps {
  content: SiteContent;
  onNavigateTab: (tabId: string) => void;
}

export function TabOverview({ content, onNavigateTab }: TabOverviewProps) {
  const features = content.settings.features || defaultSiteFeatures;
  const totalHotspots = content.experience360.scenes.reduce(
    (acc, scene) => acc + (scene.hotspots?.length || 0),
    0
  );

  const metrics = [
    {
      label: "Slides no Hero",
      count: content.heroSlides.length,
      tab: "hero",
      description: "Carrossel de abertura com fotos e números"
    },
    {
      label: "Cenas 360°",
      count: content.experience360.scenes.length,
      tab: "360",
      description: "Panoramas imersivos navegáveis da Baía"
    },
    {
      label: "Pontos Interativos 360°",
      count: totalHotspots,
      tab: "360",
      description: "Curiosidades, lanchas e tesouros nas cenas"
    },
    {
      label: "Fotos na Galeria",
      count: content.gallery.cards.length,
      tab: "gallery",
      description: "Recortes visuais com efeito parallax"
    },
    {
      label: "Roteiros & Passeios",
      count: content.routes.homeItems.length + content.routes.tours.length,
      tab: "routes",
      description: "Rotas da Home e catálogo /passeios"
    },
    {
      label: "Avaliações & Depoimentos",
      count: content.testimonials.length,
      tab: "testimonials",
      description: "Feedbacks com notas 5 estrelas de clientes"
    },
    {
      label: "Posts no Feed Instagram",
      count: content.instagram?.curatedPosts?.length || 0,
      tab: "instagram",
      description: "Galeria de publicações em destaque"
    },
    {
      label: "Canais de Contato",
      count: 3,
      tab: "contact",
      description: "WhatsApp, Instagram e Base de Operação"
    },
    {
      label: "Chamada Final & Barco",
      count: 1,
      tab: "cta",
      description: "CTA de fechamento com barco flutuante"
    }
  ];

  return (
    <div className="space-y-8">
      {/* Banner de Boas-Vindas */}
      <div className="rounded-3xl bg-brand-deep p-6 sm:p-8 text-white">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-300 mb-2">
            Central de Controle
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Painel de Administração
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-200 leading-relaxed">
            Gerencie o conteúdo da <strong>Experiência 360°</strong>, imagens da{" "}
            <strong>Galeria</strong>, slides da <strong>Hero</strong>, catálogo de{" "}
            <strong>Roteiros</strong> e depoimentos em tempo real.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-slate-100 text-brand-deep px-4 py-2.5 text-xs font-bold transition"
          >
            <span>Ver Site Aberto</span>
            <ArrowUpRightIcon className="w-3.5 h-3.5" />
          </a>
          <a
            href="/agenda-painel"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 text-xs font-bold transition"
          >
            <CalendarIcon className="w-3.5 h-3.5" />
            <span>Gerenciar Reservas & Agenda</span>
          </a>
          <button
            type="button"
            onClick={() => onNavigateTab("360")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/20 text-white border border-white/20 px-4 py-2.5 text-xs font-bold transition cursor-pointer"
          >
            <span>Configurar Experiência 360°</span>
          </button>
        </div>
      </div>

      {/* Status do Site */}
      <div
        className={`rounded-2xl border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          content.settings.maintenance?.enabled
            ? "border-amber-300 bg-amber-50"
            : "border-emerald-200 bg-emerald-50/50"
        }`}
      >
        <div>
          <p
            className={`text-xs font-extrabold uppercase tracking-wider ${
              content.settings.maintenance?.enabled
                ? "text-amber-800"
                : "text-emerald-800"
            }`}
          >
            {content.settings.maintenance?.enabled
              ? "Modo Em Construção: Ativado"
              : "Site Público: No Ar"}
          </p>
          <p className="text-xs sm:text-sm text-slate-700 mt-1">
            {content.settings.maintenance?.enabled
              ? "Visitantes que acessam entreasilhas.com.br veem a página de 'Em Construção'."
              : "Seu site está visível ao público com todos os recursos ativos."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab("settings")}
          className={`inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-xs font-bold transition shrink-0 cursor-pointer ${
            content.settings.maintenance?.enabled
              ? "bg-amber-600 hover:bg-amber-700 text-white"
              : "bg-slate-900 hover:bg-slate-800 text-white"
          }`}
        >
          {content.settings.maintenance?.enabled
            ? "Desativar ou Configurar"
            : "Gerenciar Modo Construção"}
        </button>
      </div>

      {/* Visibilidade das Funcionalidades */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Visibilidade das Funcionalidades do Site
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Ative ou desative seções do site e do menu quando necessário.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab("settings")}
            className="inline-flex items-center px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition self-start sm:self-auto cursor-pointer"
          >
            Configurar Módulos
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {[
            { key: "experience360", label: "Experiência 360°", active: features.experience360 !== false, tab: "360" },
            { key: "routes", label: "Roteiros & Passeios", active: features.routes !== false, tab: "routes" },
            { key: "gallery", label: "Galeria de Fotos", active: features.gallery !== false, tab: "gallery" },
            { key: "testimonials", label: "Avaliações", active: features.testimonials !== false, tab: "testimonials" },
            { key: "about", label: "Sobre a Agência", active: features.about !== false, tab: "about" },
            { key: "instagram", label: "Feed do Instagram", active: features.instagram !== false, tab: "instagram" },
            { key: "cta", label: "Chamada Final (CTA)", active: features.cta !== false, tab: "cta" },
            { key: "contact", label: "Contato & Canais", active: true, tab: "contact" },
            { key: "footer", label: "Rodapé do Site", active: true, tab: "footer" },
            { key: "booking", label: "Agendamento", active: features.booking !== false, tab: "settings" }
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => onNavigateTab(item.tab)}
              className={`flex items-center justify-between p-3 rounded-xl border text-left transition cursor-pointer ${
                item.active
                  ? "bg-white border-slate-200 hover:border-brand-sea"
                  : "bg-slate-50 border-slate-200 opacity-65 hover:opacity-100"
              }`}
            >
              <span className="text-xs font-semibold text-slate-800 truncate">
                {item.label}
              </span>
              <span
                className={`text-[10px] font-bold uppercase shrink-0 ml-2 ${
                  item.active ? "text-emerald-700" : "text-slate-500"
                }`}
              >
                {item.active ? "Ativo" : "Oculto"}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Resumo dos Conteúdos */}
      <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900">
            Resumo dos Conteúdos Atuais
          </h3>
          <span className="text-xs text-slate-500">
            Clique em qualquer item para editar
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
          {metrics.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onNavigateTab(item.tab)}
              className="text-left p-5 hover:bg-slate-50 transition group flex flex-col justify-between border-b border-slate-100 cursor-pointer"
            >
              <div className="flex items-baseline justify-between w-full gap-2">
                <h4 className="text-sm font-bold text-brand-deep group-hover:text-brand-sea transition">
                  {item.label}
                </h4>
                <span className="text-2xl font-extrabold text-slate-900">
                  {item.count}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500 leading-normal">
                {item.description}
              </p>
              <span className="mt-3 text-[11px] font-semibold text-brand-sea">
                Editar →
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Orientações Rápidas */}
      <div className="border-t border-slate-200 pt-5 text-xs text-slate-600 space-y-1.5 leading-relaxed">
        <p className="text-sm font-bold text-slate-900">Como gerenciar as informações</p>
        <p><strong>1. Salvamento:</strong> Após editar qualquer campo ou imagem, clique em <strong>Salvar Alterações</strong> no topo da tela.</p>
        <p><strong>2. Upload de Mídia:</strong> Use o envio direto de arquivos para otimização automática no servidor.</p>
        <p><strong>3. Backup:</strong> Na aba <em>Configurações</em> você pode exportar ou restaurar o JSON completo do site.</p>
      </div>
    </div>
  );
}
