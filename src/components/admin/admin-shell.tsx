import { LogOut } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { signOut } from "@/app/admin/actions";

const nav = [
  { href: "/admin", label: "Overview", key: "overview" },
  { href: "/admin/products", label: "Tiles", key: "products" },
  { href: "/admin/sanitaryware", label: "Sanitaryware", key: "sanitaryware" },
  { href: "/admin/enquiries", label: "Enquiries", key: "enquiries" },
] as const;

type Props = {
  active: (typeof nav)[number]["key"];
  title: string;
  description?: string;
  staffName?: string;
  demo?: boolean;
  actions?: ReactNode;
  children: ReactNode;
};

export function AdminShell({ active, title, description, staffName, demo, actions, children }: Props) {
  return (
    <div className="mx-auto max-w-[90rem] px-6 pt-24 pb-24 md:pt-32 lg:px-12">
      <div className="flex flex-col gap-6 border-b border-line pb-6 md:flex-row md:items-center md:justify-between">
        <nav aria-label="Admin">
          <ul className="flex flex-wrap gap-1">
            {nav.map((n) => (
              <li key={n.key}>
                <Link
                  href={n.href}
                  aria-current={active === n.key ? "page" : undefined}
                  className="inline-flex min-h-11 items-center px-4 title-4 transition-colors duration-300 ease-soft hover:bg-stone/50 aria-[current=page]:bg-graphite aria-[current=page]:text-chalk"
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-4">
          {demo ? (
            <span className="bg-bronze/20 px-3 py-1 caption-3 uppercase tracking-[0.14em] text-graphite">Demo mode · read only</span>
          ) : (
            <>
              <span className="body-6 text-ink-soft">Signed in as {staffName}</span>
              <form action={signOut}>
                <button type="submit" className="inline-flex min-h-11 items-center gap-2 border border-line px-4 button-sm hover:border-graphite">
                  <LogOut aria-hidden className="size-4" strokeWidth={1.5} /> Sign out
                </button>
              </form>
            </>
          )}
        </div>
      </div>
      <header className="flex flex-col gap-6 py-12 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow text-olive">Staff area</p>
          <h1 className="heading-2 mt-4">{title}</h1>
          {description && <p className="body-6 mt-4 max-w-xl text-ink-soft">{description}</p>}
        </div>
        {actions}
      </header>
      {children}
    </div>
  );
}

export function AdminSkeleton() {
  return (
    <div aria-hidden className="mx-auto max-w-[90rem] px-6 pt-32 pb-24 lg:px-12">
      <div className="h-11 w-80 animate-pulse bg-stone/60" />
      <div className="mt-12 h-12 w-96 animate-pulse bg-stone/60" />
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-32 animate-pulse bg-stone/40" />
        ))}
      </div>
    </div>
  );
}
