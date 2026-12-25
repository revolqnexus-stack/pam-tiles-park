import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminShell, AdminSkeleton } from "@/components/admin/admin-shell";
import { SetupGuide } from "@/components/admin/setup-guide";
import { Photo } from "@/components/ui/photo";
import { buttonClass } from "@/components/ui/button";
import { collectionName, finishName } from "@/data/categories";
import { demoProducts } from "@/data/demo-products";
import { getStaff } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { toggleProductPublished } from "../actions";
import type { CollectionId, FinishId } from "@/types/product";

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Products />
    </Suspense>
  );
}

type Row = {
  id: string;
  slug: string;
  name: string;
  category_id: string;
  finish: string;
  length_mm: number | null;
  width_mm: number | null;
  image_url: string;
  published: boolean;
  is_demo: boolean;
};

function Table({ rows, editable }: { rows: Row[]; editable: boolean }) {
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full min-w-[44rem] border-t border-line text-left">
        <thead>
          <tr className="caption-4 uppercase tracking-[0.14em] text-ink-soft">
            <th scope="col" className="py-4 pr-4 font-medium">Product</th>
            <th scope="col" className="py-4 pr-4 font-medium">Collection</th>
            <th scope="col" className="py-4 pr-4 font-medium">Finish</th>
            <th scope="col" className="py-4 pr-4 font-medium">Size</th>
            <th scope="col" className="py-4 pr-4 font-medium">Status</th>
            <th scope="col" className="py-4 font-medium"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t border-line body-6">
              <td className="py-3 pr-4">
                <div className="flex items-center gap-4">
                  <span className="relative block size-12 shrink-0 bg-stone">
                    <Photo name={r.image_url} alt="" sizes="48px" />
                  </span>
                  <span className="title-4">{r.name}</span>
                </div>
              </td>
              <td className="py-3 pr-4">{collectionName(r.category_id as CollectionId)}</td>
              <td className="py-3 pr-4">{finishName(r.finish as FinishId)}</td>
              <td className="py-3 pr-4">{r.length_mm && r.width_mm ? `${r.length_mm} × ${r.width_mm} mm` : "—"}</td>
              <td className="py-3 pr-4">
                {r.is_demo ? (
                  <span className="bg-bronze/20 px-2 py-1 caption-4">Sample</span>
                ) : r.published ? (
                  <span className="bg-olive/15 px-2 py-1 caption-4 text-olive">Published</span>
                ) : (
                  <span className="bg-stone px-2 py-1 caption-4">Draft</span>
                )}
              </td>
              <td className="py-3 text-right">
                {editable ? (
                  <div className="flex justify-end gap-2">
                    <form action={toggleProductPublished}>
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="published" value={String(!r.published)} />
                      <button type="submit" className="min-h-11 px-3 button-sm hover:text-olive">
                        {r.published ? "Unpublish" : "Publish"}
                      </button>
                    </form>
                    <Link href={`/admin/products/${r.id}`} className="inline-flex min-h-11 items-center border border-line px-3 button-sm hover:border-graphite">
                      Edit
                    </Link>
                  </div>
                ) : (
                  <Link href={`/collections/${r.slug}`} className="link-line inline-flex min-h-11 items-center button-sm">
                    View
                  </Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

async function Products() {
  if (!isSupabaseConfigured()) {
    const rows: Row[] = demoProducts.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      category_id: p.category,
      finish: p.finish,
      length_mm: p.size?.lengthMm ?? null,
      width_mm: p.size?.widthMm ?? null,
      image_url: p.image,
      published: true,
      is_demo: true,
    }));
    return (
      <AdminShell active="products" title="Products" description="The sample catalogue currently shown on the website. Editing is enabled once a database is connected." demo>
        <Table rows={rows} editable={false} />
        <div className="mt-12">
          <SetupGuide />
        </div>
      </AdminShell>
    );
  }

  const staff = await getStaff();
  if (!staff) redirect("/admin/login");
  const { data, error } = await staff.supabase
    .from("products")
    .select("id, slug, name, category_id, finish, length_mm, width_mm, image_url, published, is_demo")
    .order("sort_order")
    .order("created_at", { ascending: false });

  return (
    <AdminShell
      active="products"
      title="Products"
      staffName={staff.displayName}
      actions={
        <Link href="/admin/products/new" className={buttonClass("solid")}>
          Add product
        </Link>
      }
    >
      {error ? (
        <p role="alert" className="body-6 text-[#9a3b2f]">
          Could not load products: {error.message}. Check that the migration has been applied.
        </p>
      ) : data && data.length > 0 ? (
        <Table rows={data as Row[]} editable />
      ) : (
        <div className="flex flex-col items-start gap-6 border border-line px-6 py-16 md:px-12">
          <p className="heading-3">No products yet.</p>
          <p className="body-6 max-w-md text-ink-soft">Add the first surface from the showroom. Products stay as drafts until you publish them.</p>
          <Link href="/admin/products/new" className={buttonClass("solid")}>
            Add product
          </Link>
        </div>
      )}
    </AdminShell>
  );
}
