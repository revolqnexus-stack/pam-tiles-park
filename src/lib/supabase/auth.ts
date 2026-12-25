import "server-only";
import { redirect } from "next/navigation";
import { createSessionClient } from "./server";

export type StaffSession = {
  userId: string;
  email: string | undefined;
  displayName: string;
  role: "owner" | "editor";
  supabase: NonNullable<Awaited<ReturnType<typeof createSessionClient>>>;
};

/**
 * Returns the signed in staff member, or null. Uses getUser(), which
 * validates the token with Supabase, rather than trusting the cookie alone.
 */
export async function getStaff(): Promise<StaffSession | null> {
  const supabase = await createSessionClient();
  if (!supabase) return null;

  const { data: userData, error } = await supabase.auth.getUser();
  if (error || !userData.user) return null;

  const { data: staff } = await supabase
    .from("staff")
    .select("display_name, role")
    .eq("user_id", userData.user.id)
    .maybeSingle();
  if (!staff) return null;

  return {
    userId: userData.user.id,
    email: userData.user.email,
    displayName: staff.display_name,
    role: staff.role,
    supabase,
  };
}

/** For Server Actions and admin pages: redirects to sign in when not staff. */
export async function requireStaff(): Promise<StaffSession> {
  const staff = await getStaff();
  if (!staff) redirect("/admin/login");
  return staff;
}
