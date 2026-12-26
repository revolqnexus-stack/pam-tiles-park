import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminShell, AdminSkeleton } from "@/components/admin/admin-shell";
import { buttonClass } from "@/components/ui/button";
import { fittingCategories, fittingCategoryName, staticFittings, type FittingCategoryId, type FittingImage } from "@/lib/sanitaryware";
import { getStaff } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { toggleFittingFlag } from "../actions";

type Props = { searchParams: Promise<{ q?: string; category?: string }> };

export default function AdminSanitarywarePage(props: Props) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <List {...props} />
    </Suspense>
  );
}

type Row = {
  id: string;
  slug: string;
  name: string;
  series: string | null;
  code: string;
  category: FittingCategoryId;
  images: FittingImage[];
  trending: boolean;
  published: boolean;
};

function Flag({ row, field, on, label }: { row: Row; field: "published" | "trending"; on: boolean; label: [string, string] }) {
  return (
    <form action={toggleFittingFlag}>
      <input type="hidden" name="id" value={row.id} />
      <input type="hidden" name="field" value={field} />
      <input type="hidden" name="value" value={String(!on)} />
      <button
        type="submit"
        className={`min-h-9 px-2 caption-4 ${on ? (field === "published" ? "bg-olive/15 text-olive" : "bg-bronze/20 text-graphite") : "bg-stone/60 text-ink-soft"} hover:ring-1 hover:ring-graphite`}
        aria-label={`${on ? label[0] : label[1]}. Click to change.`}
      >
        {on ? label[0] : label[1]}
      </button>
    </form>
  );
}

async function List({ searchParams }: Props) {
  if (!isSupabaseConfigured()) {
    return (
      <AdminShell active="sanitaryware" title="Sanitaryware" description={`${staticFittings.length} products from the bundled Jaquar import. Editing is enabled once a database is connected.`} demo>
        <p className="body-6 text-ink-soft">Connect Supabase, run the sanitaryware migration and seed, then sign in.</p>
      </AdminShell>
    );
  }
  const staff = await getStaff();
  if (!staff) redirect("/admin/login");

  const { q = "", category = "" } = await searchParams;
  let query = staff.supabase
    .from("fittings")
    .select("id, slug, name, series, code, category, images, trending, published")
    .order("sort_order")
    .order("created_at", { ascending: false })
    .limit(500);
  if (fittingCategories.some((c) => c.id === category)) query = query.eq("category", category);
  const term = q.trim().replace(/[%,()]/g, "");
  if (term) query = query.or(`name.ilike.%${term}%,code.ilike.%${term}%,series.ilike.%${term}%`);
  const { data, error } = await query;
  const rows = (data ?? []) as Row[];

  return (
    <AdminShell
      active="sanitaryware"
      title="Sanitaryware"
      staffName={staff.displayName}
      description="Changes appear on the website as soon as you save. Untick Published to hide an item without deleting it."
      actions={
        <Link href="/admin/sanitaryware/new" className={buttonClass("solid")}>
          Add sanitaryware
        </Link>
      }
    >
      <form className="mb-8 flex flex-col gap-3 sm:flex-row" role="search">
        <input name="q" defaultValue={q} placeholder="Search name or code" className="min-h-11 flex-1 border border-line bg-chalk px-4 body-6" />
        <select name="category" defaultValue={category} className="min-h-11 border border-line bg-chalk px-4 body-6">
          <option value="">All categories</option>
          {fittingCategories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button type="submit" className={buttonClass("outline")}>
          Filter
        </button>
      </form>

      {error ? (
        <p role="alert" className="body-6 text-[#9a3b2f]">
          Could not load sanitaryware: {error.message}. Run supabase/migrations/20250102000000_sanitaryware.sql, then supabase/seed-sanitaryware.sql.
        </p>
      ) : rows.length === 0 ? (
        <div className="flex flex-col items-start gap-6 border border-line px-6 py-16 md:px-12">
          <p className="heading-3">{q || category ? "Nothing matches." : "No sanitaryware yet."}</p>
          <p className="body-6 max-w-md text-ink-soft">
            {q || category
              ? "Try another code or clear the filter."
              : "Paste supabase/seed-sanitaryware.sql into the Supabase SQL editor to load the 168 Jaquar products, or add one by hand."}
          </p>
        </div>
      ) : (
        <div className="relative overflow-x-auto">
          <p className="caption-5 mb-3 text-ink-soft">{rows.length} shown</p>
          <table className="w-full min-w-[46rem] border-t border-line text-left">
            <thead>
              <tr className="caption-4 uppercase tracking-[0.14em] text-ink-soft">
                <th scope="col" className="py-4 pr-4 font-medium">Product</th>
                <th scope="col" className="py-4 pr-4 font-medium">Code</th>
                <th scope="col" className="py-4 pr-4 font-medium">Category</th>
                <th scope="col" className="py-4 pr-4 font-medium">Status</th>
                <th scope="col" className="py-4 font-medium"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const img = r.images?.[0];
                return (
                  <tr key={r.id} className="border-t border-line body-6">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-4">
                        <span className="relative block size-12 shrink-0 overflow-hidden bg-white ring-1 ring-line">
                          {img && <Image src={img.src} alt="" width={img.w} height={img.h} sizes="48px" className="size-full object-contain" />}
                        </span>
                        <span>
                          {r.series && <span className="caption-5 block text-ink-soft">{r.series}</span>}
                          <span className="title-4">{r.name}</span>
                        </span>
                      </div>
                    </td>
                    <td className="py-3 pr-4 font-mono caption-4">{r.code}</td>
                    <td className="py-3 pr-4">{fittingCategoryName(r.category)}</td>
                    <td className="py-3 pr-4">
                      <div className="flex gap-1">
                        <Flag row={r} field="published" on={r.published} label={["Published", "Hidden"]} />
                        <Flag row={r} field="trending" on={r.trending} label={["Trending", "Not trending"]} />
                      </div>
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <Link href={`/sanitaryware/${r.slug}`} className="inline-flex min-h-11 items-center px-3 button-sm hover:text-olive">
                          View
                        </Link>
                        <Link href={`/admin/sanitaryware/${r.id}`} className="inline-flex min-h-11 items-center border border-line px-3 button-sm hover:border-graphite">
                          Edit
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}
