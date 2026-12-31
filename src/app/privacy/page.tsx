import type { Metadata } from "next";
import { LegalPage } from "@/components/ui/legal-page";
import { business } from "@/data/business";

export const metadata: Metadata = { title: "Privacy", alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  return (
    <LegalPage eyebrow="Privacy" title="How we handle your information" updated="January 2025">
      <p>
        This website is run by {business.name}, {business.address.line1}, {business.address.city}, {business.address.district},{" "}
        {business.address.state} {business.address.postalCode}. We
        collect as little information as possible.
      </p>
      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Enquiries.</strong> When you start an enquiry, the details you type (such as your name, phone number and the
          products you are interested in) are placed into a WhatsApp message. Nothing is sent until you press send in WhatsApp.
          A copy may be kept in our enquiry log so staff can follow up.
        </li>
        <li>
          <strong>Saved surfaces.</strong> Your shortlist is stored only in your browser on this device. We cannot see it.
        </li>
        <li>
          <strong>My Space photos.</strong> Room photos you upload to the visualiser are processed in your browser and are not
          uploaded to us or anyone else.
        </li>
      </ul>
      <h2>Third parties</h2>
      <p>
        WhatsApp (Meta) handles messages you send us. Google Maps is embedded on some pages and may set its own cookies. Images
        are served from Unsplash. Each has its own privacy policy.
      </p>
      <h2>Cookies</h2>
      <p>We do not use advertising or analytics cookies. Staff sign in uses a necessary session cookie.</p>
      <h2>Your choices</h2>
      <p>
        To ask what we hold about you, or to have an enquiry deleted, call or WhatsApp us on {business.phone.display}.
      </p>
    </LegalPage>
  );
}
