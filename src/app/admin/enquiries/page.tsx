import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminShell, AdminSkeleton } from "@/components/admin/admin-shell";
import { SetupGuide } from "@/components/admin/setup-guide";
import { getStaff } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { updateEnquiryStatus } from "../actions";

const STATUSES = ["new", "contacted", "quoted", "won", "closed"] as const;
const KIND_LABEL: Record<string, string> = {
  general: "General",
  product: "Product",
  visit: "Showroom visit",
  bulk: "Bulk or commercial",
  quotation: "Quotation",
};

export default function AdminEnquiriesPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Enquiries />
    </Suspense>
  );
}

async function Enquiries() {
  if (!isSupabaseConfigured()) {
    return (
      <AdminShell active="enquiries" title="Enquiries" description="Every enquiry currently opens WhatsApp directly with the showroom. Connect a database to also keep a log here." demo>
        <div className="border border-line px-6 py-16 md:px-12">
          <p className="heading-3">No enquiry log in demo mode.</p>
          <p className="body-6 mt-4 max-w-xl text-ink-soft">
            Visitors can send five kinds of enquiry: general, product, showroom visit, bulk or commercial, and tile quantity
            quotation. Each arrives on WhatsApp with the details filled in. Once Supabase is connected, a copy of each one is
            listed here with a status you can update.
          </p>
        </div>
        <div className="mt-12">
          <SetupGuide />
        </div>
      </AdminShell>
    );
  }

  const staff = await getStaff();
  if (!staff) redirect("/admin/login");
  const { data, error } = await staff.supabase
    .from("enquiries")
    .select("id, kind, name, phone, locality, product_slug, summary, status, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <AdminShell
      active="enquiries"
      title="Enquiries"
      staffName={staff.displayName}
      description="A log of enquiries started from the website. The conversation itself happens on WhatsApp, so a visitor may have opened WhatsApp without sending."
    >
      {error ? (
        <p role="alert" className="body-6 text-[#9a3b2f]">
          Could not load enquiries: {error.message}
        </p>
      ) : data && data.length > 0 ? (
        <ul className="border-t border-line">
          {data.map((e) => (
            <li key={e.id} className="grid gap-4 border-b border-line py-6 lg:grid-cols-[12rem_1fr_14rem]">
              <div>
                <p className="caption-4 uppercase tracking-[0.14em] text-olive">{KIND_LABEL[e.kind] ?? e.kind}</p>
                <p className="caption-5 mt-1 text-ink-soft">
                  {new Date(e.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                </p>
              </div>
              <div>
                <p className="title-3">
                  {e.name}
                  {e.phone && (
                    <a href={`tel:${e.phone}`} className="link-line ml-2 body-6 text-ink-soft">
                      {e.phone}
                    </a>
                  )}
                  {e.locality && <span className="body-6 text-ink-soft"> · {e.locality}</span>}
                </p>
                <pre className="mt-2 whitespace-pre-wrap font-sans body-6 text-ink-soft">{e.summary}</pre>
              </div>
              <form action={updateEnquiryStatus} className="flex items-start gap-2">
                <input type="hidden" name="id" value={e.id} />
                <label className="sr-only" htmlFor={`status-${e.id}`}>
                  Status
                </label>
                <select id={`status-${e.id}`} name="status" defaultValue={e.status} className="min-h-11 flex-1 border border-line bg-chalk px-3 body-6">
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s[0].toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </select>
                <button type="submit" className="min-h-11 border border-line px-3 button-sm hover:border-graphite">
                  Update
                </button>
              </form>
            </li>
          ))}
        </ul>
      ) : (
        <div className="border border-line px-6 py-16 md:px-12">
          <p className="heading-3">No enquiries yet.</p>
          <p className="body-6 mt-4 max-w-md text-ink-soft">They appear here when visitors open WhatsApp from the website.</p>
        </div>
      )}
    </AdminShell>
  );
}
