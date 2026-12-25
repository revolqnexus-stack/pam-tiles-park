import type { Metadata } from "next";
import { LegalPage } from "@/components/ui/legal-page";
import { business } from "@/data/business";

export const metadata: Metadata = { title: "Terms", alternates: { canonical: "/terms" } };

export default function TermsPage() {
  return (
    <LegalPage eyebrow="Terms" title="Using this website" updated="January 2025">
      <p>This website helps you explore surfaces and contact {business.name}. It is not an online shop and nothing can be bought on it.</p>
      <h2>Products and images</h2>
      <p>
        Products marked as samples are illustrative and may not be in stock. Photographs are for inspiration; colour, shade and
        texture vary between screens and production batches. Please see surfaces in the showroom before you decide.
      </p>
      <h2>Prices and availability</h2>
      <p>Prices are not shown online. Any quotation is confirmed by the showroom in writing and depends on quantity and availability at the time.</p>
      <h2>Tools</h2>
      <p>
        The tile calculator and the My Space visualiser give estimates and previews only. Actual quantities depend on layout,
        cutting, pattern, installation and site conditions. Confirm quantities with the showroom and your installer before
        ordering.
      </p>
      <h2>Brands</h2>
      <p>Brand names belong to their owners. Their appearance on this site does not imply an endorsement or an authorised dealership unless stated.</p>
    </LegalPage>
  );
}
