import Link from "next/link";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";

const tools = [
  {
    href: "/my-space",
    eyebrow: "My Space · Prototype",
    title: "See a surface in your own room.",
    body: "Upload a photo, mark the floor and try different tiles on it. Compare two side by side before you visit.",
    cta: "Try My Space",
    image: "commercialCorridor",
  },
  {
    href: "/tile-calculator",
    eyebrow: "Tile calculator",
    title: "Know how many tiles you need.",
    body: "Enter your room and tile sizes in feet, metres or millimetres. Get an estimate with a wastage allowance.",
    cta: "Calculate quantity",
    image: "bathDark",
  },
];

export function ToolsFeature() {
  return (
    <section aria-label="Planning tools" className="bg-chalk">
      <div className="mx-auto grid max-w-[90rem] gap-4 px-6 py-20 md:grid-cols-2 md:py-24 md:gap-6 lg:px-12">
        {tools.map((t, i) => (
          <Reveal key={t.href} delay={i * 0.1}>
            <Link href={t.href} className="group grid h-full grid-rows-[auto_1fr] border border-line bg-ivory transition-colors duration-500 ease-soft hover:border-taupe">
              <div className="relative aspect-[16/9] overflow-hidden bg-stone">
                <Photo name={t.image} sizes="(min-width: 768px) 45vw, 92vw" className="transition-transform duration-[1400ms] ease-soft group-hover:scale-[1.04]" />
              </div>
              <div className="flex flex-col gap-4 p-6 md:p-8">
                <p className="eyebrow text-olive">{t.eyebrow}</p>
                <h2 className="heading-3">{t.title}</h2>
                <p className="body-6 max-w-md text-ink-soft">{t.body}</p>
                <span className="mt-auto inline-flex items-center gap-2 pt-4 button-sm uppercase tracking-[0.14em]">
                  <span className="link-line group-hover:after:origin-left group-hover:after:scale-x-100">{t.cta}</span>
                  <span aria-hidden className="transition-transform duration-500 ease-soft group-hover:translate-x-1">→</span>
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
