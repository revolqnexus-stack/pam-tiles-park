import { Reveal } from "@/components/ui/reveal";
import { TextLink } from "@/components/ui/button";
import { BathroomPlanner } from "@/components/visualizer/bathroom-planner";
import type { Product } from "@/types/product";

export function PlannerSection({ products }: { products: Product[] }) {
  return (
    <section id="planner" aria-labelledby="planner-title" className="scroll-mt-32 bg-ivory">
      <div className="mx-auto max-w-[90rem] px-6 py-20 md:py-24 lg:px-12">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow section-no text-olive">The visualiser</p>
            <h2 id="planner-title" className="heading-2 mt-4 max-w-2xl text-balance">
              Plan the whole bathroom. <em>Then send it to us.</em>
            </h2>
          </div>
          <div className="flex max-w-sm flex-col gap-2">
            <p className="body-6 text-ink-soft">
              Real sized tiles on the floor and walls, bathroom fittings in place and a tile count for your room. Want your own room? Upload a photo in My Space.
            </p>
            <TextLink href="/my-space">Try My Space with a photo</TextLink>
          </div>
        </Reveal>
        <div className="mt-12 md:mt-16">
          <BathroomPlanner products={products} />
        </div>
      </div>
    </section>
  );
}
