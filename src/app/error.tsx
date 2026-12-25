"use client";

import Link from "next/link";
import { useEffect } from "react";
import { buttonClass } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center px-6 py-32">
      <p className="eyebrow text-olive">Something went wrong</p>
      <h1 className="heading-1 mt-6">This page could not load.</h1>
      <p className="body-3 mt-6 text-ink-soft">
        It may be a connection problem. Try again, or come back in a moment. You can always reach the showroom on WhatsApp.
      </p>
      <div className="mt-12 flex gap-4">
        <button type="button" onClick={reset} className={buttonClass("solid")}>
          Try again
        </button>
        <Link href="/" className={buttonClass("outline")}>
          Back to home
        </Link>
      </div>
    </section>
  );
}
