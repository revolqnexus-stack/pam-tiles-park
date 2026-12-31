import type { Metadata } from "next";
import { LegalPage } from "@/components/ui/legal-page";
import { photoCredits } from "@/data/credits";

export const metadata: Metadata = { title: "Photo credits", alternates: { canonical: "/credits" } };

export default function CreditsPage() {
  return (
    <LegalPage eyebrow="Credits" title="Photo credits" updated="December 2026">
      <p>
        The photographs on this website are illustrative. They show homes and rooms we admire, not projects completed by PAM
        Tiles Park or PAM Elegante, and not PAM products.
      </p>
      <h2>Kerala and Chettinad heritage homes</h2>
      <p>
        These photographs are from Wikimedia Commons and are used under the Creative Commons licence named beside each one.
        They have been resized and converted to WebP; those marked as cropped were also cropped.
      </p>
      <ul>
        {photoCredits.map((c) => (
          <li key={c.key}>
            <a href={c.source} target="_blank" rel="noopener noreferrer">
              {c.title}
            </a>{" "}
            by {c.author},{" "}
            <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer">
              {c.license}
            </a>
            {c.cropped ? ", cropped" : ""}.
          </li>
        ))}
      </ul>
      <h2>Other photography</h2>
      <p>
        All other photographs are from{" "}
        <a href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer">
          Unsplash
        </a>{" "}
        and are used under the Unsplash License.
      </p>
    </LegalPage>
  );
}
