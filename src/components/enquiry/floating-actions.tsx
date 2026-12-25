import { getProducts } from "@/lib/catalogue";
import { productLine } from "@/lib/whatsapp";
import { FloatingWhatsApp } from "./floating-whatsapp";

/** Server wrapper: hands the enquiry tray a light catalogue index. */
export async function FloatingActions() {
  const products = await getProducts();
  const catalogue = products.map((p) => ({ ...productLine(p), slug: p.slug, image: p.image }));
  return <FloatingWhatsApp catalogue={catalogue} />;
}
