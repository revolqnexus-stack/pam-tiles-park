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
import { business } from "@/data/business";
import { getProducts } from "@/lib/catalogue";
import { getGalleryItems } from "@/lib/inspiration";
import { siteUrl } from "@/lib/format";

const HOME_GALLERY = ["i01", "i02", "i03", "i04", "i05", "i06"];

export default async function HomePage() {
  const [products, gallery] = await Promise.all([getProducts(), getGalleryItems()]);
  const galleryItems = HOME_GALLERY.map((id) => gallery.find((g) => g.id === id)).filter((g) => g !== undefined);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HomeGoodsStore",
    name: business.name,
    url: siteUrl(),
    telephone: business.phone.tel,
    email: business.email,
    legalName: business.name,
    address: {
      "@type": "PostalAddress",
      streetAddress: business.address.line1,
      addressLocality: business.address.city,
      addressRegion: business.address.state,
      addressCountry: "IN",
    },
    geo: { "@type": "GeoCoordinates", latitude: business.location.lat, longitude: business.location.lng },
    hasMap: business.location.mapsUrl,
    // Owner confirmed: Monday to Saturday 9 AM to 7:30 PM, Sunday 9 AM to 12:30 PM
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: "09:00",
        closes: "19:30",
      },
      { "@type": "OpeningHoursSpecification", dayOfWeek: "Sunday", opens: "09:00", closes: "12:30" },
    ],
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
        <GoogleReviews />
        <InspirationPreview items={galleryItems} />
        <QuickCalculator />
      </div>
    </>
  );
}
