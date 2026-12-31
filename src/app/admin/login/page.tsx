import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  const configured = isSupabaseConfigured();
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-32">
      <p className="eyebrow text-olive">Staff area</p>
      <h1 className="heading-2 mt-4">Sign in</h1>
      {configured ? (
        <>
          <p className="body-6 mt-4 text-ink-soft">For showroom staff. Accounts are created by PAM management; there is no public sign up.</p>
          <div className="mt-12">
            <LoginForm />
          </div>
        </>
      ) : (
        <div className="mt-6 flex flex-col gap-6">
          <p className="body-6 text-ink-soft">
            Staff sign in is switched off until a Supabase project is connected. You can look around the read only demo in the
            meantime.
          </p>
          <Link href="/admin" className="link-line w-fit button-sm uppercase tracking-[0.14em]">
            Open the demo
          </Link>
        </div>
      )}
    </div>
  );
}
