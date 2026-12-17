"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { primaryNavigationLinks } from "@/data/home";
import { ContactModal } from "@/components/contact-modal";
import { PlanTourModal } from "@/components/booking/plan-tour-modal";
import { useSiteContent } from "@/lib/use-site-content";
import type { SiteFeatures } from "@/lib/content-types";
import {
  CalendarIcon as CalendarPlusIcon,
  ChatIcon as ChatBubbleIcon,
  CloseIcon,
  WhatsAppIcon
} from "@/components/ui/icons";

function getFilteredNavLinks(features?: SiteFeatures) {
  return primaryNavigationLinks.filter((link) => {
    if (link.href === "/") return true;
    if (link.href === "#experiencia-360") return features?.experience360 !== false;
    if (link.href === "#sobre") return features?.about !== false;
    if (link.href === "#roteiros") return features?.routes !== false;
    if (link.href === "#galeria") return features?.gallery !== false;
    if (link.href === "#avaliacoes") return features?.testimonials !== false;
    if (link.href === "#instagram") return features?.instagram !== false;
    return true;
  });
}

function getSectionIdFromHref(href: string) {
  return href === "/" ? "inicio" : href.replace("#", "");
}

function BrandMark({
  scrolled,
  compact = false,
  onNavigate
}: {
  scrolled: boolean;
  compact?: boolean;
  onNavigate?: (href: string, event?: React.MouseEvent) => void;
}) {
  return (
    <Link
      href="/"
      onClick={(e) => onNavigate?.("/", e)}
      className="flex min-w-0 items-center gap-2.5 sm:gap-3"
    >
      <div
        className={[
          "relative shrink-0 overflow-hidden",
          compact ? "h-9 w-9" : "h-10 w-10 sm:h-11 sm:w-11"
        ].join(" ")}
      >
        <Image
          src="/images/logoeai.png"
          alt="Entre as Ilhas"
          fill
          sizes={compact ? "36px" : "44px"}
          className="object-contain"
        />
      </div>
      <span
        className={[
          compact
            ? "hidden whitespace-nowrap text-[1.45rem] font-semibold leading-none tracking-[-0.04em] transition-colors duration-300 xl:inline-block"
            : "inline-block whitespace-nowrap text-[1.05rem] sm:text-[1.35rem] md:text-[1.6rem] font-bold leading-none tracking-[-0.03em] transition-colors duration-300",
          scrolled ? "text-black" : "text-white"
        ].join(" ")}
      >
        Entre as Ilhas
      </span>
    </Link>
  );
}


function DesktopTopHeader({
  isScrolled,
  activeSection,
  navLinks,
  showBookingButton = true,
  onNavigate,
  onOpenContactModal,
  onOpenPlanTourModal
}: {
  isScrolled: boolean;
  activeSection: string;
  navLinks: { href: string; label: string }[];
  showBookingButton?: boolean;
  onNavigate: (href: string, event?: React.MouseEvent) => void;
  onOpenContactModal: () => void;
  onOpenPlanTourModal: () => void;
}) {
  return (
    <div
      className={[
        "pointer-events-none absolute inset-x-0 top-0 hidden px-8 pt-4 transition-all duration-500 xl:block md:px-10 md:pt-5 xl:px-12 2xl:px-14",
        isScrolled
          ? "-translate-y-[120%] opacity-0 duration-300"
          : "translate-y-0 opacity-100 delay-150 duration-500"
      ].join(" ")}
      aria-hidden={isScrolled}
    >
      <div className="mx-auto flex w-full max-w-[116rem] items-center justify-between gap-4">
        <div className="top-header-shell pointer-events-auto flex min-h-[4.05rem] flex-1 items-center justify-between gap-6 rounded-[2.4rem] border border-transparent px-5 shadow-[0_24px_80px_rgba(6,28,57,0.32)] backdrop-blur-xl">
          <BrandMark scrolled={false} compact onNavigate={onNavigate} />
          <nav className="mr-2 flex items-center gap-6 2xl:gap-10" aria-label="Principal">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={(e) => onNavigate(link.href, e)}
                className={[
                  "text-[0.89rem] font-medium transition",
                  activeSection === getSectionIdFromHref(link.href)
                    ? "text-brand-sand"
                    : "text-white hover:text-brand-sand"
                ].join(" ")}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="top-header-shell pointer-events-auto flex min-h-[4.05rem] items-center gap-3.5 rounded-[2.4rem] border border-transparent px-5 shadow-[0_24px_80px_rgba(6,28,57,0.32)] backdrop-blur-xl">
          {showBookingButton && (
            <button
              type="button"
              onClick={onOpenPlanTourModal}
              className="inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#16c2c0,#1498d5)] px-6 py-2.5 text-[0.89rem] font-bold text-white transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-surf hover:brightness-105 hover:text-[#1249a1] cursor-pointer will-change-transform"
            >
              <CalendarPlusIcon className="h-4 w-4 shrink-0 transition-colors duration-200 ease-out" />
              <span className="transition-colors duration-200 ease-out">Planejar passeio</span>
            </button>
          )}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenContactModal}
              title="Fale conosco / Envie uma mensagem"
              aria-label="Fale conosco - Abrir formulário"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-brand-deep border border-slate-200 transition-all duration-200 ease-out hover:bg-brand-deep hover:text-white hover:scale-105 active:scale-95 cursor-pointer shadow-xs will-change-transform"
            >
              <ChatBubbleIcon className="h-4 w-4 transition-colors duration-200 ease-out" />
            </button>
            <a
              href="https://wa.me/5571992517302"
              target="_blank"
              rel="noopener noreferrer"
              title="Fale conosco no WhatsApp"
              aria-label="Fale conosco no WhatsApp"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xs transition-all duration-200 ease-out hover:bg-emerald-600 hover:scale-105 active:scale-95 will-change-transform"
            >
              <WhatsAppIcon className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function DesktopScrolledHeader({
  isScrolled,
  activeSection,
  navLinks,
  showBookingButton = true,
  onNavigate,
  onOpenContactModal,
  onOpenPlanTourModal
}: {
  isScrolled: boolean;
  activeSection: string;
  navLinks: { href: string; label: string }[];
  showBookingButton?: boolean;
  onNavigate: (href: string, event?: React.MouseEvent) => void;
  onOpenContactModal: () => void;
  onOpenPlanTourModal: () => void;
}) {
  return (
    <div
      className={[
        "pointer-events-none absolute inset-x-0 top-0 hidden transition-all xl:block",
        isScrolled
          ? "translate-y-0 opacity-100 delay-150 duration-500"
          : "-translate-y-[105%] opacity-0 duration-300"
      ].join(" ")}
      aria-hidden={!isScrolled}
    >
      <div className="pointer-events-auto border-b border-black/6 bg-white shadow-[0_14px_40px_rgba(10,40,79,0.10)]">
        <div className="mx-auto flex min-h-[3.95rem] w-full max-w-[116rem] items-center justify-between gap-4 px-6 xl:px-8 2xl:px-10">
          <BrandMark scrolled compact onNavigate={onNavigate} />

          <nav className="flex items-center gap-4 xl:gap-5 2xl:gap-7" aria-label="Principal fixo">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={(e) => onNavigate(link.href, e)}
                className={[
                  "text-[0.88rem] font-medium transition",
                  activeSection === getSectionIdFromHref(link.href)
                    ? "text-brand-sea"
                    : "text-brand-deep hover:text-brand-sea"
                ].join(" ")}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            {showBookingButton && (
              <button
                type="button"
                onClick={onOpenPlanTourModal}
                className="inline-flex items-center gap-1.5 rounded-full bg-[linear-gradient(135deg,#16c2c0,#1498d5)] px-5 py-2 text-[0.88rem] font-bold text-white transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-surf hover:brightness-105 hover:text-[#1249a1] cursor-pointer will-change-transform"
              >
                <CalendarPlusIcon className="h-4 w-4 shrink-0 transition-colors duration-200 ease-out" />
                <span className="transition-colors duration-200 ease-out">Planejar passeio</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenContactModal}
              title="Fale conosco / Envie uma mensagem"
              aria-label="Fale conosco - Abrir formulário"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-brand-deep border border-slate-200 transition-all duration-200 ease-out hover:bg-brand-deep hover:text-white hover:scale-105 active:scale-95 cursor-pointer shadow-xs will-change-transform"
            >
              <ChatBubbleIcon className="h-4 w-4 transition-colors duration-200 ease-out" />
            </button>
            <a
              href="https://wa.me/5571992517302"
              target="_blank"
              rel="noopener noreferrer"
              title="Fale conosco no WhatsApp"
              aria-label="Fale conosco no WhatsApp"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xs transition-all duration-200 ease-out hover:bg-emerald-600 hover:scale-105 active:scale-95 will-change-transform"
            >
              <WhatsAppIcon className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function getAdminBannerHeight() {
  if (typeof window === "undefined") return 0;
  const val = getComputedStyle(document.documentElement).getPropertyValue("--admin-banner-height");
  return parseFloat(val) || 0;
}

export function SiteHeader() {
  const { content } = useSiteContent();
  const features = content?.settings?.features;
  const navLinks = getFilteredNavLinks(features);
  const showBookingButton = features?.booking !== false;

  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isPlanTourModalOpen, setIsPlanTourModalOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("inicio");
  const pathname = usePathname();
  const router = useRouter();

  // Escuta evento global para abrir o modal de planejamento a partir de qualquer página/botão
  useEffect(() => {
    const handleOpen = () => setIsPlanTourModalOpen(true);
    window.addEventListener("entreasilhas:open-plan-tour-modal", handleOpen);
    return () => window.removeEventListener("entreasilhas:open-plan-tour-modal", handleOpen);
  }, []);

  function handleNavigate(href: string, event?: React.MouseEvent) {
    const isAnchor = href.startsWith("#") || href === "/";
    const isHome = pathname === "/";

    if (isHome && isAnchor) {
      if (event) {
        event.preventDefault();
      }

      window.dispatchEvent(new Event("cancelSmoothScroll"));

      const targetId = href === "/" ? "inicio" : href.replace(/^#/, "");

      if (targetId === "inicio") {
        window.scrollTo({
          top: 0,
          behavior: "smooth"
        });
        try {
          history.pushState(null, "", "/");
        } catch {
          // fallback
        }
        setActiveSection("inicio");
      } else {
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
          const bannerOffset = getAdminBannerHeight();
          const headerOffset = (window.innerWidth >= 1024 ? 80 : 70) + bannerOffset;
          const elementPosition = targetElement.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.scrollY - headerOffset;

          window.scrollTo({
            top: Math.max(0, offsetPosition),
            behavior: "smooth"
          });

          try {
            history.pushState(null, "", href);
          } catch {
            // fallback
          }
          setActiveSection(targetId);
        }
      }
    } else if (!isHome && href.startsWith("#")) {
      if (event) {
        event.preventDefault();
      }
      router.push(`/${href}`);
    }
  }

  useEffect(() => {
    if (typeof window === "undefined" || pathname !== "/") return;
    const hash = window.location.hash;
    if (hash && hash !== "#") {
      const targetId = decodeURIComponent(hash.slice(1));
      const targetElement = document.getElementById(targetId);
      if (targetElement) {
        const timer = setTimeout(() => {
          const bannerOffset = getAdminBannerHeight();
          const headerOffset = (window.innerWidth >= 1024 ? 80 : 70) + bannerOffset;
          const elementPosition = targetElement.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.scrollY - headerOffset;
          window.scrollTo({
            top: Math.max(0, offsetPosition),
            behavior: "smooth"
          });
          setActiveSection(targetId);
        }, 200);
        return () => clearTimeout(timer);
      }
    }
  }, [pathname]);

  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 44);
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const activeSectionIds = navLinks.map((link) =>
      link.href === "/" ? "inicio" : link.href.replace("#", "")
    );

    const sections = activeSectionIds
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);

    if (!sections.length) {
      return;
    }

    function syncActiveSection() {
      const viewportProbe = window.innerHeight * 0.42;
      let nextActiveSection = sections[0].id;

      for (const section of sections) {
        const rect = section.getBoundingClientRect();

        if (rect.top <= viewportProbe && rect.bottom >= viewportProbe) {
          nextActiveSection = section.id;
          break;
        }

        if (rect.top < viewportProbe) {
          nextActiveSection = section.id;
        }
      }

      setActiveSection(nextActiveSection);
    }

    syncActiveSection();
    window.addEventListener("scroll", syncActiveSection, { passive: true });
    window.addEventListener("resize", syncActiveSection);

    return () => {
      window.removeEventListener("scroll", syncActiveSection);
      window.removeEventListener("resize", syncActiveSection);
    };
  }, [navLinks]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  if (pathname?.startsWith("/admin-painel") || pathname?.startsWith("/agenda-painel")) {
    return null;
  }

  return (
    <>
      <header
        className="fixed inset-x-0 z-50 transition-[top] duration-150"
        style={{ top: "var(--admin-banner-height, 0px)" }}
      >
        <DesktopTopHeader
          isScrolled={isScrolled}
          activeSection={activeSection}
          navLinks={navLinks}
          showBookingButton={showBookingButton}
          onNavigate={handleNavigate}
          onOpenContactModal={() => setIsContactModalOpen(true)}
          onOpenPlanTourModal={() => setIsPlanTourModalOpen(true)}
        />
        <DesktopScrolledHeader
          isScrolled={isScrolled}
          activeSection={activeSection}
          navLinks={navLinks}
          showBookingButton={showBookingButton}
          onNavigate={handleNavigate}
          onOpenContactModal={() => setIsContactModalOpen(true)}
          onOpenPlanTourModal={() => setIsPlanTourModalOpen(true)}
        />

        <div className="px-3 sm:px-4 pt-3 sm:pt-4 xl:hidden">
          <div
            className={[
              "mx-auto flex items-center justify-between gap-3 sm:gap-4 rounded-[2rem] border px-4 sm:px-5 py-3 sm:py-3.5 transition-all duration-500",
              isScrolled
                ? "border-brand-deep/8 bg-white/96 shadow-[0_18px_45px_rgba(10,40,79,0.12)]"
                : "border-white/30 bg-[linear-gradient(135deg,rgba(10,40,79,0.78),rgba(20,72,117,0.68))] backdrop-blur-xl"
            ].join(" ")}
          >
            <BrandMark scrolled={isScrolled} onNavigate={handleNavigate} />

            <button
              type="button"
              onClick={() => setIsOpen((value) => !value)}
              className={[
                "inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border transition",
                isScrolled
                  ? "border-brand-deep/12 bg-brand-foam text-brand-deep"
                  : "border-white/30 bg-white/10 text-white"
              ].join(" ")}
              aria-label={isOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={isOpen}
            >
              {isOpen ? (
                <CloseIcon className="h-5 w-5" />
              ) : (
                <span className="space-y-1.5">
                  <span className="block h-0.5 w-5 bg-current rounded-full" />
                  <span className="block h-0.5 w-5 bg-current rounded-full" />
                  <span className="block h-0.5 w-5 bg-current rounded-full" />
                </span>
              )}
            </button>
          </div>

          {isOpen ? (
            <>
              <div
                className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs xl:hidden"
                onClick={() => setIsOpen(false)}
                aria-hidden="true"
              />
              <div className="relative z-50 mx-auto mt-2.5 sm:mt-3 rounded-[2rem] border border-slate-200/90 bg-white p-5 sm:p-6 shadow-[0_25px_60px_rgba(7,23,44,0.35)] animate-fadeIn">
                <nav className="flex flex-col gap-1.5" aria-label="Mobile">
                  {navLinks.map((link) => {
                    const isActive = activeSection === getSectionIdFromHref(link.href);
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={(e) => {
                          handleNavigate(link.href, e);
                          setIsOpen(false);
                        }}
                        className={[
                          "text-base sm:text-lg font-bold py-2.5 px-3.5 rounded-2xl transition flex items-center justify-between",
                          isActive
                            ? "bg-cyan-50/90 text-brand-deep font-extrabold border border-cyan-200/80"
                            : "text-slate-800 hover:bg-slate-100 hover:text-brand-deep"
                        ].join(" ")}
                      >
                        <span>{link.label}</span>
                        <span className="text-slate-400 text-sm font-semibold">→</span>
                      </Link>
                    );
                  })}
                  <div className="pt-3.5 mt-2 border-t border-slate-100 flex flex-col gap-2.5">
                    {showBookingButton && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsOpen(false);
                          setIsPlanTourModalOpen(true);
                        }}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#16c2c0,#1498d5)] hover:brightness-105 px-6 py-3 text-sm font-extrabold text-white transition-all duration-200 ease-out shadow-sm cursor-pointer"
                      >
                        <CalendarPlusIcon className="h-4 w-4 shrink-0" />
                        <span>Planejar passeio</span>
                      </button>
                    )}
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsOpen(false);
                          setIsContactModalOpen(true);
                        }}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 px-4 py-2.5 text-sm font-bold text-slate-800 shadow-sm transition cursor-pointer"
                      >
                        <ChatBubbleIcon className="h-4 w-4 text-brand-sea" />
                        <span>Mensagem</span>
                      </button>
                      <a
                        href="https://wa.me/5571992517302"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setIsOpen(false)}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-500 hover:bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition"
                      >
                        <WhatsAppIcon className="h-4 w-4 text-white" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </nav>
              </div>
            </>
          ) : null}
        </div>
      </header>

      {/* ========================================================
          BOTÕES FLUTUANTES MOBILE (Canto inferior direito)
          * Exibidos apenas em telas mobile/tablet (quando o menu do header vira os 3 traços: xl:hidden)
          * Fixos na tela mesmo com o scroll (fixed bottom-4 right-4 z-40)
          * Botão "Planejar passeio" no topo
          * Logo abaixo: "Mensagem" e "WhatsApp"
         ======================================================== */}
      <aside
        aria-label="Ações rápidas de contato e reserva"
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-2 xl:hidden pointer-events-auto select-none"
      >
        {/* 1. Botão Principal Flutuante: Planejar Passeio */}
        {showBookingButton && (
          <button
            type="button"
            onClick={() => setIsPlanTourModalOpen(true)}
            className="group inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#16c2c0,#1498d5)] px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-extrabold text-white shadow-[0_8px_24px_rgba(20,152,213,0.5)] hover:shadow-[0_12px_28px_rgba(20,152,213,0.65)] hover:brightness-105 active:scale-95 transition-all duration-200 ease-out border border-white/30 cursor-pointer"
          >
            <CalendarPlusIcon className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110" />
            <span>Planejar passeio</span>
          </button>
        )}

        {/* 2. Logo abaixo: Mensagem e WhatsApp (Apenas Ícones) */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsContactModalOpen(true)}
            className="flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-slate-200/90 bg-white/95 text-slate-800 shadow-[0_6px_18px_rgba(0,0,0,0.14)] hover:bg-slate-50 active:scale-95 transition cursor-pointer backdrop-blur-xs"
            aria-label="Enviar mensagem"
            title="Enviar mensagem"
          >
            <ChatBubbleIcon className="h-5 w-5 text-brand-sea shrink-0" />
          </button>

          <a
            href="https://wa.me/5571992517302"
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-emerald-500 hover:bg-emerald-600 text-white shadow-[0_6px_18px_rgba(16,185,129,0.45)] active:scale-95 transition cursor-pointer"
            aria-label="Falar no WhatsApp"
            title="Falar no WhatsApp"
          >
            <WhatsAppIcon className="h-5 w-5 text-white shrink-0" />
          </a>
        </div>
      </aside>

      <ContactModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
      />

      <PlanTourModal
        isOpen={isPlanTourModalOpen}
        onClose={() => setIsPlanTourModalOpen(false)}
      />
    </>
  );
}
