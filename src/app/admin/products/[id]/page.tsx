import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminShell, AdminSkeleton } from "@/components/admin/admin-shell";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { emptyProduct, ProductForm, type ProductFormValues } from "@/components/admin/product-form";
import { getStaff } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { deleteProduct } from "../../actions";

type Props = { params: Promise<{ id: string }> };

export default function EditProductPage({ params }: Props) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Editor params={params} />
    </Suspense>
  );
}

async function Editor({ params }: Props) {
  if (!isSupabaseConfigured()) redirect("/admin/products");
  const staff = await getStaff();
  if (!staff) redirect("/admin/login");

  const { id } = await params;
  const isNew = id === "new";
  if (!isNew && !/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const { data: brandRows } = await staff.supabase.from("brands").select("id, name").order("sort_order");
  let initial: ProductFormValues = emptyProduct;

  if (!isNew) {
    const { data } = await staff.supabase.from("products").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    initial = {
      id: data.id,
      name: data.name,
      slug: data.slug,
      category_id: data.category_id,
      collections: data.collections ?? [],
      appearance: data.appearance ?? "",
      finish: data.finish,
      length_mm: data.length_mm ? String(data.length_mm) : "",
      width_mm: data.width_mm ? String(data.width_mm) : "",
      brand_id: data.brand_id ?? "",
      reference_code: data.reference_code ?? "",
      spaces: data.spaces ?? [],
      usage: data.usage ?? "",
      description: data.description ?? "",
      specifications: (data.specifications ?? []).map((s: { label: string; value: string }) => `${s.label}: ${s.value}`).join("\n"),
      image_url: data.image_url,
      room_image_url: data.room_image_url ?? "",
      featured: data.featured,
      trending: Boolean(data.trending),
      published: data.published,
      sort_order: String(data.sort_order ?? 0),
    };
  }

  return (
    <AdminShell
      active="products"
      title={isNew ? "Add product" : initial.name}
      staffName={staff.displayName}
      actions={
        <div className="flex items-center gap-4">
          <Link href="/admin/products" className="link-line button-sm">
            Back to products
          </Link>
          {!isNew && initial.id && <ConfirmDelete action={deleteProduct} id={initial.id} />}
        </div>
      }
    >
      <ProductForm key={initial.id ?? "new"} initial={initial} brandOptions={brandRows ?? []} />
    </AdminShell>
  );
}
