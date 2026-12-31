import { Hero } from "@/components/hero/hero";
import { BrandSection } from "@/components/home/brand-section";
import { CalculatorBanner } from "@/components/home/calculator-banner";
import { ExploreCategories } from "@/components/home/explore-categories";
import { FeaturedCollections } from "@/components/home/featured-collections";
import { InspirationPreview } from "@/components/home/inspiration-preview";
import { PlannerSection } from "@/components/home/planner-section";
import { QuickCalculator } from "@/components/home/quick-calculator";
import { ReelsCarousel } from "@/components/home/reels-carousel";
import { GoogleReviews } from "@/components/home/google-reviews";
import { MeetGautam } from "@/components/home/meet-gautam";
import { HeroFilm } from "@/components/home/hero-film";
import { KeralaChapters } from "@/components/home/kerala-chapters";
import { VisualiserTeaser } from "@/components/home/visualiser-teaser";
import { ShopByDesign } from "@/components/home/shop-by-design";
import { ShopByColour } from "@/components/home/shop-by-colour";
import { ShowroomSection } from "@/components/home/showroom-section";
import { SpaceExplorer } from "@/components/home/space-explorer";
import { StudioIntro } from "@/components/home/studio-intro";
import { TaglineReveal } from "@/components/home/tagline-reveal";
import { TextureMoment } from "@/components/home/texture-moment";
import { TrendingProducts } from "@/components/home/trending-products";
import { WhyUs } from "@/components/home/why-us";
import { SectionSeam } from "@/components/ui/section-seam";
import { business, visibleBranches } from "@/data/business";
import { reviews } from "@/data/reviews";
import { getProducts } from "@/lib/catalogue";
import { getGalleryItems } from "@/lib/inspiration";
import { siteUrl } from "@/lib/format";

const HOME_GALLERY = ["h01", "h02", "h03", "h04", "h05", "h06"];

export default async function HomePage() {
  const [products, gallery] = await Promise.all([getProducts(), getGalleryItems()]);
  const galleryItems = HOME_GALLERY.map((id) => gallery.find((g) => g.id === id)).filter((g) => g !== undefined);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HomeGoodsStore",
    name: business.name,
    url: siteUrl(),
    telephone: business.phone.tel,
    ...(business.email ? { email: business.email } : {}),
    legalName: business.legalName,
    taxID: business.gstin,
    address: {
      "@type": "PostalAddress",
      streetAddress: business.address.line1,
      addressLocality: business.address.city,
      addressRegion: business.address.state,
      postalCode: business.address.postalCode,
      addressCountry: "IN",
    },
    geo: { "@type": "GeoCoordinates", latitude: business.location.lat, longitude: business.location.lng },
    hasMap: business.location.mapsUrl,
    // Opening hours are left out until PAM confirms them (business.hours)
    department: visibleBranches.map((b) => ({
      "@type": "HomeGoodsStore",
      name: `${b.name}, ${b.place}`,
      address: { "@type": "PostalAddress", streetAddress: b.address, addressLocality: b.place, addressRegion: business.address.state, addressCountry: "IN" },
      ...(b.phone ? { telephone: b.phone.tel } : {}),
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="home-sections">
        <Hero />
        <HeroFilm />
        <VisualiserTeaser />
        {/* Order agreed with the client. Seams mark only the big tonal shifts. */}
        <SectionSeam tone="dark" />
        <ExploreCategories />
        <KeralaChapters />
        <SpaceExplorer />
        <ShopByDesign />
        <ShopByColour />
        <TaglineReveal />
        <FeaturedCollections products={products} eyebrow="Trending now" />
        <ReelsCarousel />
        <PlannerSection products={products} />
        <CalculatorBanner />
        <TrendingProducts products={products} />
        <TextureMoment />
        <WhyUs />
        <BrandSection />
        <SectionSeam tone="dark" />
        <ShowroomSection />
        <StudioIntro />
        <MeetGautam />
        {reviews.length > 0 && <GoogleReviews />}
        <InspirationPreview items={galleryItems} />
        <QuickCalculator />
      </div>
    </>
  );
}
