import Link from "next/link";
import { redirect } from "next/navigation";
import { SectionShell } from "@/components/section-shell";
import { getSiteContent } from "@/lib/content-store";
import { tours as defaultTours } from "@/data/tours";
import { ArrowUpRightIcon, WhatsAppIcon } from "@/components/ui/icons";

export const dynamic = "force-dynamic";

export default async function PasseiosPage() {
  const content = await getSiteContent().catch(() => null);

  if (content?.settings?.features?.routes === false) {
    redirect("/");
  }

  const routes = content?.routes;
  const tours = routes?.tours || defaultTours;
  const whatsappNumber = content?.settings?.whatsappNumber || "5571992517302";

  return (
    <SectionShell
      eyebrow={routes?.pageEyebrow || "Experiências Náuticas"}
      title={routes?.pageTitle || "Roteiros de Lancha & Passeios"}
      description={
        routes?.pageDescription ||
        "Descubra nossos passeios privativos e programados pela Baía de Todos-os-Santos. Embarcações seguras com marinheiro e estrutura completa."
      }
    >
      <div className="divide-y divide-slate-200 border-y border-slate-200">
        {tours.map((tour, index) => (
          <Link
            key={tour.slug}
            href={`/passeios/${tour.slug}`}
            className="group py-7 sm:py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition hover:bg-slate-50/70 px-2 sm:px-4 -mx-2 sm:-mx-4 rounded-2xl"
          >
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-sea mb-1.5">
                Roteiro Privativo • 0{index + 1}
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-brand-deep group-hover:text-brand-sea transition">
                {tour.name}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                {tour.summary}
              </p>
            </div>

            <div className="inline-flex items-center gap-2 text-sm font-bold text-brand-deep group-hover:text-brand-sea shrink-0">
              <span>Ver detalhes do roteiro</span>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 group-hover:border-brand-sea group-hover:bg-brand-sea group-hover:text-white transition">
                <ArrowUpRightIcon className="w-4 h-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-12 rounded-3xl bg-brand-deep p-7 sm:p-10 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="max-w-xl">
          <h3 className="text-xl sm:text-2xl font-bold text-white">
            {routes?.ctaTitle || "Deseja um roteiro sob medida?"}
          </h3>
          <p className="text-sm sm:text-base text-slate-200 mt-1.5 leading-relaxed">
            {routes?.ctaDescription ||
              "Personalizamos saídas para aniversários, ensaios fotográficos e passeios em família."}
          </p>
        </div>
        <a
          href={`https://wa.me/${whatsappNumber}?text=Ol%C3%A1!%20Gostaria%20de%20um%20or%C3%A7amento%20personalizado%20para%20passeio%20de%20lancha.`}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-7 py-3.5 text-sm transition"
        >
          <WhatsAppIcon className="w-4 h-4 shrink-0" />
          <span>{routes?.ctaButtonText || "Solicitar no WhatsApp"}</span>
        </a>
      </div>
    </SectionShell>
  );
}
