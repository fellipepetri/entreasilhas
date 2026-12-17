import { SectionShell } from "@/components/section-shell";
import { getSiteContent } from "@/lib/content-store";
import { defaultSiteContent } from "@/data/default-content";
import {
  ArrowUpRightIcon,
  InstagramIcon,
  MapPinIcon,
  WhatsAppIcon
} from "@/components/ui/icons";

export const dynamic = "force-dynamic";

export default async function ContatoPage() {
  const content = await getSiteContent().catch(() => defaultSiteContent);
  const contact = content.contact || defaultSiteContent.contact;

  return (
    <SectionShell
      eyebrow={contact.pageEyebrow || "Fale Conosco"}
      title={contact.pageTitle || "Canais de Atendimento"}
      description={
        contact.pageDescription ||
        "Entre em contato com a equipe Entre as Ilhas para tirar dúvidas, consultar disponibilidade de lanchas ou reservar o seu passeio."
      }
    >
      <div className="grid gap-10 lg:grid-cols-[1.3fr_0.9fr] border-t border-slate-200 pt-8">
        {/* Coluna Esquerda: Lista Editorial de Canais Diretos */}
        <div className="divide-y divide-slate-200">
          <a
            href={
              contact.whatsappCard?.link ||
              "https://wa.me/5571992517302?text=Ol%C3%A1!%20Gostaria%20de%20informa%C3%A7%C3%B5es%20sobre%20os%20passeios%20de%20lancha%20da%20Entre%20as%20Ilhas."
            }
            target="_blank"
            rel="noopener noreferrer"
            className="group py-6 first:pt-0 flex items-start justify-between gap-4 hover:bg-slate-50/70 px-3 -mx-3 rounded-2xl transition"
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                <WhatsAppIcon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                  {contact.whatsappCard?.badge || "Atendimento Rápido"}
                </p>
                <h2 className="text-xl font-bold text-brand-deep mt-1">
                  {contact.whatsappCard?.title || "WhatsApp"}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed max-w-md">
                  {contact.whatsappCard?.description ||
                    "Converse diretamente com nossos consultores para orçamentos e reservas."}
                </p>
                <p className="mt-3 font-bold text-emerald-700 text-sm inline-flex items-center gap-1.5 group-hover:underline">
                  <span>{contact.whatsappCard?.value || "+55 (71) 99251-7302"}</span>
                  <ArrowUpRightIcon className="w-4 h-4" />
                </p>
              </div>
            </div>
          </a>

          <a
            href={
              contact.instagramCard?.link ||
              "https://www.instagram.com/entreasilhas"
            }
            target="_blank"
            rel="noopener noreferrer"
            className="group py-6 flex items-start justify-between gap-4 hover:bg-slate-50/70 px-3 -mx-3 rounded-2xl transition"
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-brand-deep text-white flex items-center justify-center shrink-0 mt-0.5">
                <InstagramIcon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-sea">
                  {contact.instagramCard?.badge || "Rede Social Oficial"}
                </p>
                <h2 className="text-xl font-bold text-brand-deep mt-1">
                  {contact.instagramCard?.title || "Instagram"}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed max-w-md">
                  {contact.instagramCard?.description ||
                    "Acompanhe stories diários, saídas de barco, marés e paisagens da Baía."}
                </p>
                <p className="mt-3 font-bold text-brand-sea text-sm inline-flex items-center gap-1.5 group-hover:underline">
                  <span>{contact.instagramCard?.value || "@entreasilhas"}</span>
                  <ArrowUpRightIcon className="w-4 h-4" />
                </p>
              </div>
            </div>
          </a>
        </div>

        {/* Coluna Direita: Painel Institucional da Base da Operação */}
        <aside className="rounded-3xl bg-brand-deep text-white p-7 sm:p-8 flex flex-col justify-between h-fit">
          <div>
            <div className="inline-flex items-center gap-2 text-cyan-300 text-xs font-semibold uppercase tracking-[0.2em]">
              <MapPinIcon className="w-4 h-4 shrink-0" />
              <span>{contact.locationCard?.badge || "Base da Operação"}</span>
            </div>
            <h2 className="text-2xl font-bold text-white mt-3">
              {contact.locationCard?.title || "Baía de Todos-os-Santos"}
            </h2>
            <p className="mt-3 text-sm text-slate-200 leading-relaxed">
              {contact.locationCard?.description ||
                "Embarques programados nas principais marinas e pontos de apoio náutico de Salvador, Madre de Deus e região."}
            </p>
          </div>

          <div className="mt-8 pt-5 border-t border-white/15 space-y-2 text-xs text-slate-300">
            <p className="font-semibold text-white">
              {contact.locationCard?.note || "Atendimento mediante reserva prévia."}
            </p>
            <p>E-mail: entreasilhasturismo@gmail.com</p>
          </div>
        </aside>
      </div>
    </SectionShell>
  );
}
