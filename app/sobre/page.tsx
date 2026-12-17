import { redirect } from "next/navigation";
import { SectionShell } from "@/components/section-shell";
import { getSiteContent } from "@/lib/content-store";
import { WhatsAppIcon } from "@/components/ui/icons";

export const dynamic = "force-dynamic";

export default async function SobrePage() {
  const content = await getSiteContent().catch(() => null);
  if (content?.settings?.features?.about === false) {
    redirect("/");
  }

  const about = content?.about;
  const pillars = about?.cards && about.cards.length > 0 ? about.cards : [
    {
      id: "card-1",
      icon: "",
      title: "Embarcações Exclusivas",
      description:
        "Lanchas modernas equipadas com churrasqueira, som bluetooth, cabine e marinheiros credenciados pela Capitania dos Portos."
    },
    {
      id: "card-2",
      icon: "",
      title: "Roteiros Sob Medida",
      description:
        "Passeios personalizados por Ilha dos Frades, Bom Jesus dos Passos, Ilha de Maré e enseadas de águas calmas e cristalinas."
    },
    {
      id: "card-3",
      icon: "",
      title: "Hospitalidade Baiana",
      description:
        "Atendimento humanizado do planejamento ao desembarque, conectando nossos clientes às melhores mariscadas e tradições locais."
    }
  ];

  const whatsappNumber = content?.settings?.whatsappNumber || "5571992517302";

  return (
    <SectionShell
      eyebrow={about?.pageEyebrow || "Sobre a Entre as Ilhas"}
      title={about?.pageTitle || "Navegando pelos paraísos da Bahia"}
      description={
        about?.pageDescription ||
        "Conheça nossa proposta de turismo náutico exclusivo na Baía de Todos-os-Santos com conforto, segurança e roteiros personalizados."
      }
    >
      {/* Pilares editoriais com divisórias limpas (sem grade repetitiva de cards) */}
      <div className="grid gap-8 md:grid-cols-3 border-t border-slate-200 pt-8">
        {pillars.map((pillar, idx) => (
          <div key={pillar.id || idx} className="space-y-2.5 border-l-2 border-brand-sea/40 pl-5">
            <span className="text-xs font-bold tracking-[0.2em] text-brand-sea">
              0{idx + 1}
            </span>
            <h2 className="text-lg font-bold text-brand-deep">{pillar.title}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {pillar.description}
            </p>
          </div>
        ))}
      </div>

      {/* Faixa de Chamada */}
      <div className="mt-14 rounded-3xl bg-brand-deep p-7 sm:p-10 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="max-w-xl">
          <h3 className="text-xl sm:text-2xl font-bold text-white">
            {about?.ctaTitle || "Quer planejar um dia no mar?"}
          </h3>
          <p className="text-sm sm:text-base text-slate-200 mt-1.5 leading-relaxed">
            {about?.ctaDescription ||
              "Fale conosco diretamente pelo WhatsApp e monte o roteiro perfeito para a sua família ou grupo de amigos."}
          </p>
        </div>
        <a
          href={`https://wa.me/${whatsappNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#16c2c0,#1498d5)] hover:brightness-105 text-white font-bold px-7 py-3.5 text-sm transition"
        >
          <WhatsAppIcon className="w-4 h-4 shrink-0" />
          <span>{about?.ctaButtonText || "Falar com a Equipe"}</span>
        </a>
      </div>
    </SectionShell>
  );
}
