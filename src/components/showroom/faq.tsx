import { Plus } from "lucide-react";

export type FaqItem = { q: string; a: string };

export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <ul className="border-t border-line">
      {items.map((item) => (
        <li key={item.q} className="border-b border-line">
          <details className="group">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 py-6 title-2 marker:hidden hover:text-olive [&::-webkit-details-marker]:hidden">
              {item.q}
              <Plus aria-hidden className="size-5 shrink-0 transition-transform duration-500 ease-soft group-open:rotate-45" strokeWidth={1.5} />
            </summary>
            <p className="body-3 max-w-2xl pb-6 text-ink-soft">{item.a}</p>
          </details>
        </li>
      ))}
    </ul>
  );
}
