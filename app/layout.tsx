import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { CursorTrails } from "@/components/cursor-trails";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SitePreloader } from "@/components/site-preloader";
import { SmoothScroll } from "@/components/smooth-scroll";
import { PwaRegister } from "@/components/pwa-register";
import { MaintenanceGuard } from "@/components/maintenance-guard";
import { getSiteContent } from "@/lib/content-store";
import { isServerAuthenticated } from "@/lib/admin-auth";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"]
});

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const viewport: Viewport = {
  themeColor: "#0b1a2e",
  width: "device-width",
  initialScale: 1
};

export const metadata: Metadata = {
  metadataBase: new URL("https://entreasilhas.com.br"),
  title: "Entre as Ilhas",
  description:
    "Agência de turismo com experiências tropicais, travessias e roteiros entre mar, praias e ilhas.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "EAI Agenda"
  },
  icons: {
    icon: [
      { url: "/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" }
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }
    ]
  }
};

type RootLayoutProps = Readonly<{
  children: React.ReactNode;
}>;

export default async function RootLayout({ children }: RootLayoutProps) {
  const [content, isAdmin] = await Promise.all([
    getSiteContent().catch(() => null),
    isServerAuthenticated().catch(() => false)
  ]);

  return (
    <html lang="pt-BR">
      <body className={`${plusJakartaSans.className} min-h-screen bg-brand-foam text-slate-900 antialiased`}>
        <SitePreloader />
        <PwaRegister />
        <SmoothScroll />
        <CursorTrails />
        <MaintenanceGuard
          maintenance={content?.settings?.maintenance}
          initialIsAdmin={isAdmin}
        >
          {/* Link de acessibilidade para pular navegação (WCAG 2.2 AA) */}
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2.5 focus:bg-brand-sea focus:text-white focus:font-bold focus:rounded-xl focus:shadow-2xl focus:outline-none focus:ring-2 focus:ring-white"
          >
            Pular para o conteúdo principal
          </a>
          <div className="relative isolate flex min-h-screen flex-col">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[38rem] bg-[radial-gradient(circle_at_top,_rgba(20,152,213,0.20),_transparent_58%)]"
            />
            <SiteHeader />
            <main id="main-content" className="flex-1">{children}</main>
            <SiteFooter />
          </div>
        </MaintenanceGuard>
      </body>
    </html>
  );
}

