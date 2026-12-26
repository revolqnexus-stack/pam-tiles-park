import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminShell, AdminSkeleton } from "@/components/admin/admin-shell";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { emptyFitting, FittingForm, type FittingFormValues } from "@/components/admin/fitting-form";
import { getStaff } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { deleteFitting } from "../../actions";

type Props = { params: Promise<{ id: string }> };

export default function EditFittingPage({ params }: Props) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Editor params={params} />
    </Suspense>
  );
}

async function Editor({ params }: Props) {
  if (!isSupabaseConfigured()) redirect("/admin/sanitaryware");
  const staff = await getStaff();
  if (!staff) redirect("/admin/login");

  const { id } = await params;
  const isNew = id === "new";
  if (!isNew && !/^[0-9a-f-]{36}$/i.test(id)) notFound();

  let initial: FittingFormValues = emptyFitting;
  if (!isNew) {
    const { data } = await staff.supabase.from("fittings").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    initial = {
      id: data.id,
      name: data.name,
      slug: data.slug,
      brand: data.brand,
      category: data.category,
      series: data.series ?? "",
      code: data.code,
      also_available: (data.also_available ?? []).join(", "),
      description: data.description ?? "",
      specs: (data.specs ?? []).map((s: { label: string; value: string }) => `${s.label}: ${s.value}`).join("\n"),
      images: data.images ?? [],
      trending: data.trending,
      published: data.published,
      sort_order: String(data.sort_order ?? 0),
    };
  }

  return (
    <AdminShell
      active="sanitaryware"
      title={isNew ? "Add sanitaryware" : initial.name}
      staffName={staff.displayName}
      actions={
        <div className="flex items-center gap-4">
          <Link href="/admin/sanitaryware" className="link-line button-sm">
            Back to sanitaryware
          </Link>
          {!isNew && initial.id && <ConfirmDelete action={deleteFitting} id={initial.id} />}
        </div>
      }
    >
      <FittingForm key={initial.id ?? "new"} initial={initial} />
    </AdminShell>
  );
}
