import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "solid" | "outline" | "light" | "outline-light" | "olive";

const base =
  "group/btn inline-flex min-h-11 items-center justify-center gap-3 rounded-full px-6 py-3 button-sm uppercase tracking-[0.14em] transition-[background-color,color,border-color,transform] duration-300 ease-soft active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 select-none";

const variants: Record<Variant, string> = {
  solid: "bg-graphite text-chalk border border-graphite hover:bg-olive hover:border-olive",
  olive: "bg-olive text-chalk border border-olive hover:bg-graphite hover:border-graphite",
  outline: "border border-graphite/40 text-graphite hover:border-graphite hover:bg-graphite hover:text-chalk",
  light: "bg-chalk text-graphite border border-chalk hover:bg-stone hover:border-stone",
  "outline-light": "border border-chalk/50 text-chalk hover:border-chalk hover:bg-chalk hover:text-graphite",
};

export function buttonClass(variant: Variant = "solid", className = "") {
  return `${base} ${variants[variant]} ${className}`;
}

type CommonProps = { variant?: Variant; icon?: ReactNode; className?: string; children: ReactNode };

export function ButtonLink({
  href,
  variant = "solid",
  icon,
  className = "",
  children,
  ...rest
}: CommonProps & Omit<ComponentProps<typeof Link>, "className" | "children">) {
  const external = typeof href === "string" && /^(https?:|tel:|mailto:)/.test(href);
  if (external) {
    return (
      <a
        href={href as string}
        className={buttonClass(variant, className)}
        {...(href.toString().startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...(rest as ComponentProps<"a">)}
      >
        {children}
        {icon}
      </a>
    );
  }
  return (
    <Link href={href} className={buttonClass(variant, className)} {...rest}>
      {children}
      {icon}
    </Link>
  );
}

export function Button({
  variant = "solid",
  icon,
  className = "",
  children,
  type = "button",
  ...rest
}: CommonProps & Omit<ComponentProps<"button">, "className" | "children">) {
  return (
    <button type={type} className={buttonClass(variant, className)} {...rest}>
      {children}
      {icon}
    </button>
  );
}

/** Understated text link with an arrow and animated underline */
export function TextLink({
  href,
  children,
  className = "",
  ...rest
}: { href: string; children: ReactNode; className?: string } & Omit<ComponentProps<typeof Link>, "href" | "className" | "children">) {
  return (
    <Link
      href={href}
      className={`group/tl inline-flex min-h-11 items-center gap-2 button-sm uppercase tracking-[0.14em] ${className}`}
      {...rest}
    >
      <span className="link-line">{children}</span>
      <span aria-hidden className="transition-transform duration-500 ease-soft group-hover/tl:translate-x-1">
        →
      </span>
    </Link>
  );
}
