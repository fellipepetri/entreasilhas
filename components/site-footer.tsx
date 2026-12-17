"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSiteContent } from "@/lib/use-site-content";

export function SiteFooter() {
  const pathname = usePathname();
  const { content } = useSiteContent();
  const features = content?.settings?.features;
  const footer = content?.footer;
  const is360Page = pathname?.startsWith("/experiencia-360");
  const isAdmin = pathname?.startsWith("/admin-painel") || pathname?.startsWith("/agenda-painel");

  if (is360Page || isAdmin) {
    return null;
  }

  return (
    <footer className="relative overflow-hidden bg-brand-deep text-white">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(20,152,213,0.26),_transparent_30%),linear-gradient(180deg,_rgba(9,39,77,0.88),_rgba(7,25,52,0.96))]"
      />
      <div aria-hidden="true" className="absolute inset-x-0 top-[-1px] overflow-hidden pointer-events-none">
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="block h-14 sm:h-18 md:h-22 lg:h-28 w-full rotate-180"
        >
          {/* Onda mobile equilibrada e orgânica (sem aspecto esticado ou distorcido) */}
          <path
            fill="#ffffff"
            className="sm:hidden"
            d="M0 68C30 58 60 48 90 48C120 48 150 58 180 68C210 78 240 88 270 88C300 88 330 78 360 68C390 58 420 48 450 48C480 48 510 58 540 68C570 78 600 88 630 88C660 88 690 78 720 68C750 58 780 48 810 48C840 48 870 58 900 68C930 78 960 88 990 88C1020 88 1050 78 1080 68C1110 58 1140 48 1170 48C1200 48 1230 58 1260 68C1290 78 1320 88 1350 88C1380 88 1410 78 1440 68V160H0Z"
          />
          {/* Onda padrão mais detalhada para telas a partir de tablet/desktop */}
          <path
            fill="#ffffff"
            className="hidden sm:block"
            d="M0 68C24 58 48 48 72 48C96 48 120 58 144 68C168 78 192 88 216 88C240 88 264 78 288 68C312 58 336 48 360 48C384 48 408 58 432 68C456 78 480 88 504 88C528 88 552 78 576 68C600 58 624 48 648 48C672 48 696 58 720 68C744 78 768 88 792 88C816 88 840 78 864 68C888 58 912 48 936 48C960 48 984 58 1008 68C1032 78 1056 88 1080 88C1104 88 1128 78 1152 68C1176 58 1200 48 1224 48C1248 48 1272 58 1296 68C1320 78 1344 88 1368 88C1392 88 1416 78 1440 68V160H0Z"
          />
        </svg>
      </div>
      <div className="relative mx-auto w-full max-w-6xl px-4 sm:px-6 pb-10 pt-32 sm:pt-36 md:pt-40 lg:pt-44">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-4 sm:gap-6 border-b border-white/12 pb-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-display text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white">
                {footer?.title || "Vamos navegar"}
              </p>
              <p className="mt-2 sm:mt-4 max-w-2xl text-sm sm:text-base text-slate-200">
                {footer?.description ||
                  "Experiências náuticas, águas mornas e os melhores roteiros de lancha na Baía de Todos-os-Santos."}
              </p>
            </div>
            <a
              href={footer?.phoneLink || "https://wa.me/5571992517302"}
              target="_blank"
              rel="noopener noreferrer"
              className="text-lg sm:text-xl md:text-2xl font-bold text-white hover:text-cyan-300 transition flex items-center gap-2"
            >
              <span>{footer?.phoneFormatted || "+55 (71) 99251-7302"}</span>
              <span>↗</span>
            </a>
          </div>

          <div className="rounded-[1.6rem] sm:rounded-[2rem] border border-white/14 bg-white/8 p-5 sm:p-8 backdrop-blur-sm">
            <div className="grid gap-8 md:grid-cols-3">
              <div>
                <p className="text-lg sm:text-xl font-semibold text-white">Links úteis</p>
                <div className="mt-4 sm:mt-5 flex flex-col gap-2.5 sm:gap-3 text-sm sm:text-base text-white">
                  <Link href="/" className="hover:text-cyan-300 transition">Início</Link>
                  {features?.experience360 !== false && (
                    <Link href="/experiencia-360" className="text-cyan-300 font-medium hover:underline">Entre as Ilhas 360º</Link>
                  )}
                  {features?.routes !== false && (
                    <Link href="/passeios" className="hover:text-cyan-300 transition">Passeios</Link>
                  )}
                  {features?.about !== false && (
                    <Link href="/sobre" className="hover:text-cyan-300 transition">Sobre</Link>
                  )}
                  <Link href="/contato" className="hover:text-cyan-300 transition">Contato</Link>
                </div>
              </div>
              <div>
                <p className="text-xl font-semibold text-white">
                  {footer?.baseTitle || "Base da operação"}
                </p>
                <div className="mt-5 space-y-3 text-white">
                  <p className="text-white">
                    {footer?.baseLocation || "Baía de Todos-os-Santos, Bahia"}
                  </p>
                  <p className="text-white">
                    {footer?.baseSchedule || "Atendimento por reserva e planejamento prévio"}
                  </p>
                  <p className="text-white">
                    {footer?.baseEmail || "entreasilhasturismo@gmail.com"}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-xl font-semibold text-white">
                  {footer?.newsletterTitle || "Receber novidades"}
                </p>
                <div className="mt-5 flex flex-col overflow-hidden rounded-[1.6rem] border border-white/18 bg-white/10 sm:flex-row sm:items-center sm:rounded-full">
                  <input
                    id="newsletter-email"
                    type="email"
                    aria-label="Seu melhor e-mail para receber novidades"
                    placeholder={footer?.newsletterPlaceholder || "Seu melhor e-mail"}
                    className="w-full bg-transparent px-5 py-4 text-sm text-white placeholder:text-white focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Cadastrar e-mail para novidades"
                    className="mx-2 mb-2 rounded-full bg-[linear-gradient(135deg,#16c2c0,#1498d5)] px-5 py-3 text-sm font-semibold text-white sm:mb-0 cursor-pointer hover:brightness-105 transition"
                  >
                    {footer?.newsletterButton || "Enviar"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center gap-1.5 text-center text-[11px] sm:text-xs uppercase tracking-[0.25em] text-white/90">
            <p className="text-white">
              {footer?.copyright || "Entre as Ilhas • 2026 • Todos os direitos reservados"}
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
          </div>
        </div>
      </div>
    </footer>
  );
}
