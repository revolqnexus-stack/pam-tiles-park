import { Hero } from "@/components/hero/hero";
import { BrandSection } from "@/components/home/brand-section";
import { FeaturedCollections } from "@/components/home/featured-collections";
import { InspirationPreview } from "@/components/home/inspiration-preview";
import { ReviewsSection } from "@/components/home/reviews-section";
import { ShowroomSection } from "@/components/home/showroom-section";
import { SpaceExplorer } from "@/components/home/space-explorer";
import { StudioIntro } from "@/components/home/studio-intro";
import { TextureMoment } from "@/components/home/texture-moment";
import { TaglineReveal } from "@/components/home/tagline-reveal";
import { ToolsFeature } from "@/components/home/tools-feature";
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
    address: {
      "@type": "PostalAddress",
      streetAddress: business.address.line1,
      addressLocality: business.address.city,
      addressRegion: business.address.state,
      addressCountry: "IN",
    },
    geo: { "@type": "GeoCoordinates", latitude: business.location.lat, longitude: business.location.lng },
    hasMap: business.location.mapsUrl,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero />
      {/* Seams mark only the big tonal shifts: out of the hero, into the
          showroom and (in the footer) into the closing band. */}
      <SectionSeam tone="dark" />
      <StudioIntro />
      <SpaceExplorer />
      <TaglineReveal />
      <FeaturedCollections products={products} />
      <TextureMoment />
      <ToolsFeature />
      <InspirationPreview items={galleryItems} />
      <BrandSection />
      <ReviewsSection />
      <SectionSeam tone="dark" />
      <ShowroomSection />
    </>
  );
}
