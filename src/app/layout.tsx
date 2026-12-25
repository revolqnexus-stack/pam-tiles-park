import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { FloatingWhatsApp } from "@/components/enquiry/floating-whatsapp";
import { SiteFooter } from "@/components/footer/site-footer";
import { HeaderFallback } from "@/components/navigation/header-fallback";
import { SiteHeader } from "@/components/navigation/site-header";
import { Suspense } from "react";
import { Providers } from "@/components/providers";
import { business } from "@/data/business";
import { siteUrl } from "@/lib/format";
import "./globals.css";

// Self hosted (Latin subset, variable weight) so builds never depend on
// reaching Google Fonts. Both fonts are under the SIL Open Font License.
const cormorant = localFont({
  src: "./fonts/CormorantGaramond-Variable.woff2",
  weight: "300 700",
  variable: "--font-cormorant",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

const manrope = localFont({
  src: "./fonts/Manrope-Variable.woff2",
  weight: "200 800",
  variable: "--font-manrope",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const description =
  "Tiles and architectural surfaces in Proddatur. Explore marble, stone, wood and concrete look tiles for living rooms, kitchens, bathrooms and outdoor spaces, then visit the showroom in Srinivasa Nagar.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${business.name} · Tiles and surfaces in Proddatur`,
    template: `%s · ${business.name}`,
  },
  description,
  applicationName: business.name,
  keywords: ["tiles Proddatur", "tiles showroom Proddatur", "floor tiles", "wall tiles", "bathroom tiles", "Sri Sudhakar Tiles Studio"],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: business.name,
    title: `${business.name} · Surfaces that shape the way you live`,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: business.name,
    description,
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#f4f1ea",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${cormorant.variable} ${manrope.variable}`} data-scroll-behavior="smooth">
      <body className="min-h-dvh bg-ivory font-sans text-graphite">
        <a
          href="#main"
          className="fixed top-2 left-2 z-[60] -translate-y-24 bg-graphite px-4 py-3 button-sm text-chalk transition-transform duration-300 ease-soft focus:translate-y-0"
        >
          Skip to content
        </a>
        <Providers>
          <Suspense fallback={<HeaderFallback />}>
            <SiteHeader />
          </Suspense>
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <SiteFooter />
          <Suspense fallback={null}>
            <FloatingWhatsApp />
          </Suspense>
        </Providers>
      </body>
    </html>
  );
}
