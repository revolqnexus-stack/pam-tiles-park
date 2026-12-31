import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { FloatingActions } from "@/components/enquiry/floating-actions";
import { SiteFooter } from "@/components/footer/site-footer";
import { CursorLabel } from "@/components/ui/cursor-label";
import { HeaderFallback } from "@/components/navigation/header-fallback";
import { SiteHeader } from "@/components/navigation/site-header";
import { Suspense } from "react";
import { Providers } from "@/components/providers";
import { business } from "@/data/business";
import { siteUrl } from "@/lib/format";
import "./globals.css";

// The Revolq type family: Playfair Display for display, Inter for reading,
// Space Grotesk for labels. Self hosted (Latin subset, variable weight) so
// builds never depend on reaching Google Fonts. All SIL Open Font License.
const playfair = localFont({
  src: [
    { path: "./fonts/PlayfairDisplay-Variable.woff2", weight: "400 700", style: "normal" },
    { path: "./fonts/PlayfairDisplay-Italic-Variable.woff2", weight: "400 700", style: "italic" },
  ],
  variable: "--font-playfair",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

const inter = localFont({
  src: "./fonts/Inter-Variable.woff2",
  weight: "200 700",
  variable: "--font-inter",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const grotesk = localFont({
  src: "./fonts/SpaceGrotesk-Variable.woff2",
  weight: "300 700",
  variable: "--font-grotesk",
  display: "swap",
  fallback: ["ui-monospace", "monospace"],
});

const description =
  "Tiles, sanitaryware and bath fittings in Kerala. Explore floor and wall tiles for living rooms, kitchens, bathrooms and outdoor spaces, then visit PAM Tiles Park in Kothamangalam, Cheruvattoor, Adimali or Mala, or PAM Elegante in Pala.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${business.name} · Tiles and sanitaryware in Kerala`,
    template: `%s · ${business.name}`,
  },
  description,
  applicationName: business.name,
  keywords: [
    "PAM Tiles Park",
    "PAM Elegante",
    "tiles Kothamangalam",
    "tiles showroom Kothamangalam",
    "tiles Pala",
    "tiles Adimali",
    "tiles Mala",
    "tiles Cheruvattoor",
    "sanitaryware Kerala",
    "floor tiles",
    "wall tiles",
    "bathroom tiles",
  ],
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
  themeColor: "#f3ece0",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${playfair.variable} ${inter.variable} ${grotesk.variable}`} data-scroll-behavior="smooth">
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
          <CursorLabel />
          <Suspense fallback={null}>
            <FloatingActions />
          </Suspense>
        </Providers>
      </body>
    </html>
  );
}
