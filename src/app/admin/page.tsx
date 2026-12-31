import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminShell, AdminSkeleton } from "@/components/admin/admin-shell";
import { SetupGuide } from "@/components/admin/setup-guide";
import { brands } from "@/data/brands";
import { branches, business } from "@/data/business";
import { demoProducts } from "@/data/demo-products";
import { inspiration } from "@/data/inspiration";
import { reviews } from "@/data/reviews";
import { getStaff } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Overview />
    </Suspense>
  );
}

function Stat({ label, value, href, note }: { label: string; value: string | number; href?: string; note?: string }) {
  const body = (
    <>
      <p className="caption-4 uppercase tracking-[0.14em] text-ink-soft">{label}</p>
      <p className="mt-4 font-serif text-5xl leading-none font-light">{value}</p>
      {note && <p className="caption-5 mt-4 text-ink-soft">{note}</p>}
    </>
  );
  return href ? (
    <Link href={href} className="block border border-line bg-chalk p-6 transition-colors duration-300 ease-soft hover:border-graphite">
      {body}
    </Link>
  ) : (
    <div className="border border-line bg-chalk p-6">{body}</div>
  );
}

/** Content readiness for the owner review. */
function ContentChecklist() {
  const items = [
    { label: "Phone number confirmed for calls and WhatsApp", done: business.phone.verified },
    { label: "Opening hours confirmed", done: business.hours.verified },
    { label: "Address confirmed", done: business.address.verified },
    { label: "Branch list and addresses confirmed", done: branches.every((b) => b.verified) },
    { label: "PAM Elegante relationship and branding confirmed", done: branches.some((b) => b.id === "pala" && b.verified) },
    { label: "PAM logo supplied (placeholder mark in use)", done: !business.logoIsPlaceholder },
    { label: "Brand relationships confirmed", done: brands.every((b) => b.relationship !== "listed") },
    { label: "Showroom photographs supplied", done: business.showroomPhotos.length > 0 },
    { label: "Real product catalogue added", done: !demoProducts.every((p) => p.isDemo) },
    { label: "Google reviews added", done: reviews.length > 0 },
    { label: "Social accounts provided (optional)", done: Boolean(business.social.instagram || business.social.facebook || business.social.youtube) },
  ];
  return (
    <section aria-labelledby="checklist-title" className="border border-line p-6 md:p-8">
      <h2 id="checklist-title" className="heading-4">
        Before publishing
      </h2>
      <p className="body-6 mt-2 text-ink-soft">Details still to confirm with PAM. Update them in src/data.</p>
      <ul className="mt-6 grid gap-2 md:grid-cols-2">
        {items.map((i) => (
          <li key={i.label} className="flex items-start gap-3 body-6">
            <span aria-hidden className={`mt-1.5 size-2 shrink-0 ${i.done ? "bg-olive" : "bg-bronze"}`} />
            <span>
              {i.label}
              <span className="sr-only">{i.done ? ", done" : ", to do"}</span>
              {!i.done && <span className="text-ink-soft"> · to do</span>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

async function Overview() {
  if (!isSupabaseConfigured()) {
    return (
      <AdminShell active="overview" title="Showroom overview" description="A preview of the staff area. Connect a database to manage products and enquiries." demo>
        <div className="grid gap-4 md:grid-cols-4">
          <Stat label="Sample products" value={demoProducts.length} href="/admin/products" note="Illustrative demo content" />
          <Stat label="Enquiries stored" value={0} href="/admin/enquiries" note="Currently sent straight to WhatsApp" />
          <Stat label="Inspiration images" value={inspiration.length} note="Illustrative photography" />
          <Stat label="Brands listed" value={brands.length} note="Pending confirmation" />
        </div>
        <div className="mt-12 flex flex-col gap-12">
          <SetupGuide />
          <ContentChecklist />
        </div>
      </AdminShell>
    );
  }

  const staff = await getStaff();
  if (!staff) redirect("/admin/login");

  const [products, published, newEnquiries, recent] = await Promise.all([
    staff.supabase.from("products").select("id", { count: "exact", head: true }),
    staff.supabase.from("products").select("id", { count: "exact", head: true }).eq("published", true),
    staff.supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    staff.supabase.from("enquiries").select("id, kind, name, summary, created_at, status").order("created_at", { ascending: false }).limit(5),
  ]);

  return (
    <AdminShell active="overview" title={`Welcome, ${staff.displayName}`} staffName={staff.displayName}>
      <div className="grid gap-4 md:grid-cols-3">
        <Stat label="Products" value={products.count ?? 0} href="/admin/products" note={`${published.count ?? 0} published`} />
        <Stat label="New enquiries" value={newEnquiries.count ?? 0} href="/admin/enquiries" />
        <Stat label="Catalogue source" value={process.env.CATALOGUE_SOURCE === "supabase" ? "Live" : "Demo"} note="Set CATALOGUE_SOURCE=supabase to go live" />
      </div>
      <section aria-labelledby="recent-title" className="mt-12">
        <h2 id="recent-title" className="heading-4">
          Recent enquiries
        </h2>
        {recent.data && recent.data.length > 0 ? (
          <ul className="mt-6 border-t border-line">
            {recent.data.map((e) => (
              <li key={e.id} className="grid gap-2 border-b border-line py-4 md:grid-cols-[10rem_1fr_8rem]">
                <span className="caption-4 uppercase tracking-[0.14em] text-ink-soft">{e.kind}</span>
                <span className="body-5">
                  {e.name} <span className="body-6 text-ink-soft">· {e.summary.split("\n")[1] ?? ""}</span>
                </span>
                <span className="caption-5 text-ink-soft">{new Date(e.created_at).toLocaleDateString("en-IN")}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="body-6 mt-4 text-ink-soft">No enquiries yet. They appear here when visitors open WhatsApp from the website.</p>
        )}
      </section>
      <div className="mt-12">
        <ContentChecklist />
      </div>
    </AdminShell>
  );
}
