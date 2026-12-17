import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { SectionShell } from "@/components/section-shell";
import { fetchTourBySlug } from "@/lib/get-tour-by-slug";
import { getSiteContent } from "@/lib/content-store";
import { CheckIcon, WhatsAppIcon } from "@/components/ui/icons";

export const dynamic = "force-dynamic";

type PasseioSlugPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

const INCLUDED_ITEMS = [
  "Marinheiro habilitado",
  "Combustível do roteiro",
  "Cooler térmico com gelo",
  "Som Bluetooth de alta qualidade",
  "Churrasqueira a bordo",
  "Coletes salva-vidas homologados"
];

export default async function PasseioSlugPage({
  params
}: PasseioSlugPageProps) {
  const content = await getSiteContent().catch(() => null);
  if (content?.settings?.features?.routes === false) {
    redirect("/");
  }

  const { slug } = await params;
  const tour = await fetchTourBySlug(slug);

  if (!tour) {
    notFound();
  }

  const whatsappMsg = `Olá! Tenho interesse no roteiro "${tour.name}" da Entre as Ilhas. Poderiam me passar datas disponíveis e valores?`;
  const whatsappUrl = `https://wa.me/5571992517302?text=${encodeURIComponent(whatsappMsg)}`;

  return (
    <SectionShell
      eyebrow="Roteiro Náutico"
      title={tour.name}
      description={tour.summary}
    >
      <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] border-t border-slate-200 pt-8">
        <div className="space-y-8">
          <div>
            <h2 className="text-xl font-bold text-brand-deep">Sobre o Roteiro</h2>
            <p className="mt-2.5 text-base text-slate-600 leading-relaxed">
              Navegue com tranquilidade a bordo de lanchas confortáveis pela Baía de Todos-os-Santos.
              Paradas estratégicas para banho de mar, contemplação da natureza e gastronomia local.
            </p>
          </div>

          <div className="border-t border-slate-200 pt-6">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-brand-sea mb-4">
              O que está incluso na lancha
            </h3>
            <ul className="grid sm:grid-cols-2 gap-3 text-sm text-slate-700">
              {INCLUDED_ITEMS.map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <CheckIcon className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Painel Lateral de Reserva */}
        <aside className="rounded-3xl bg-brand-deep text-white p-7 sm:p-8 flex flex-col justify-between h-fit">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
              Reserva & Orçamento
            </p>
            <h3 className="text-2xl font-bold text-white mt-2">
              Pronto para navegar?
            </h3>
            <p className="mt-2.5 text-sm text-slate-200 leading-relaxed">
              Consulte datas disponíveis, valores para o seu grupo e tire todas as suas dúvidas diretamente pelo WhatsApp oficial.
            </p>
          </div>

          <div className="mt-8 space-y-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-3.5 text-sm transition"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              <span>Reservar pelo WhatsApp</span>
            </a>

            <Link
              href="/passeios"
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-white/10 hover:bg-white/15 text-white font-semibold px-6 py-3 text-sm transition border border-white/20"
            >
              <span>Voltar aos passeios</span>
            </Link>
          </div>
        </aside>
      </div>
    </SectionShell>
  );
}
