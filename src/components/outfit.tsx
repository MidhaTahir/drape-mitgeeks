import { RefreshCw } from "lucide-react";
import type { LookPiece, Plan } from "@/lib/data";
import { useStore } from "@/lib/store";

const SLOT_LABEL = { Top: "Top", Bottom: "Bottom", Dress: "Dress", Layer: "Layer", Shoes: "Shoes", Bag: "Bag", Extra: "Finishing touch" } as const;

export function OutfitStrip({ plan, look }: { plan: Plan; look: LookPiece[] }) {
  const { swap } = useStore();
  return (
    <div className="no-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2">
      {look.map((p) => {
        const i = p.options.findIndex((g) => g.id === p.garment.id);
        const next = p.options[(i + 1) % p.options.length];
        return (
          <figure key={p.slot} className="w-44 shrink-0 snap-start overflow-hidden rounded-3xl bg-card shadow-soft sm:w-48">
            <img src={p.garment.image} alt={p.garment.name} width={768} height={960} className="aspect-[4/5] w-full object-cover" />
            <figcaption className="flex flex-col gap-1 p-3">
              <div className="text-xs font-semibold tracking-wide text-primary uppercase">{SLOT_LABEL[p.slot]}</div>
              <div className="font-semibold leading-tight">{p.garment.name}</div>
              <p className="text-sm text-muted-foreground">{p.reason}</p>
              {p.options.length > 1 && next && (
                <button type="button" onClick={() => swap(plan.id, p.slot, next.id)}
                  className="mt-2 flex min-h-11 items-center justify-center gap-2 rounded-full bg-accent text-sm font-semibold text-accent-foreground active:scale-95">
                  <RefreshCw className="size-4" /> Swap
                </button>
              )}
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}
