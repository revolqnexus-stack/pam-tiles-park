"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Field, inputClass } from "@/components/forms/field";
import { buttonClass } from "@/components/ui/button";
import { createBrowserSupabase } from "@/lib/supabase/browser";

const schema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(8, "Passwords are at least 8 characters."),
});
type Values = z.infer<typeof schema>;

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<Values>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: Values) => {
    setError(null);
    const supabase = createBrowserSupabase();
    if (!supabase) return setError("Sign in is not configured yet.");
    const { error: authError } = await supabase.auth.signInWithPassword(values);
    if (authError) {
      // Same message for unknown email and wrong password
      return setError("That email and password do not match a staff account.");
    }
    router.replace("/admin");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
      <Field label="Email" error={formState.errors.email?.message}>
        {(id, d) => <input id={id} aria-describedby={d} type="email" autoComplete="username" className={inputClass(!!formState.errors.email)} {...register("email")} />}
      </Field>
      <Field label="Password" error={formState.errors.password?.message}>
        {(id, d) => <input id={id} aria-describedby={d} type="password" autoComplete="current-password" className={inputClass(!!formState.errors.password)} {...register("password")} />}
      </Field>
      {error && (
        <p role="alert" className="body-6 text-[#9a3b2f]">
          {error}
        </p>
      )}
      <button type="submit" disabled={formState.isSubmitting} className={buttonClass("solid", "w-full")}>
        {formState.isSubmitting ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
