import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Plus } from "lucide-react";
import { Shell, Chip } from "@/components/ui-bits";
import { useStore } from "@/lib/store";
import { CATEGORIES, type Category } from "@/lib/data";

export const Route = createFileRoute("/wardrobe")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Wardrobe — Drape" },
      { name: "description", content: "Everything you own, sorted by category." },
      { property: "og:title", content: "Wardrobe — Drape" },
      { property: "og:description", content: "Everything you own, sorted by category." },
    ],
  }),
  component: Wardrobe,
});

const FAKE_TAGS: { name: string; category: Category; warmth?: "light" | "mid" | "warm" }[] = [
  { name: "Light blue linen shirt", category: "Tops", warmth: "light" },
  { name: "Olive chinos", category: "Bottoms", warmth: "mid" },
  { name: "Grey wool jumper", category: "Tops", warmth: "warm" },
  { name: "Brown leather tote", category: "Bags" },
];

function Wardrobe() {
  const { wardrobe, addGarments, updateGarment, ready } = useStore();
  const [cat, setCat] = useState<string>("All");
  const input = useRef<HTMLInputElement>(null);

  const onFiles = (files: FileList | null) => {
    if (!files?.length) return;
    const items = Array.from(files).slice(0, 6).map((f, i) => ({
      id: `u${Date.now()}${i}`, name: "Tagging...", category: "Tops" as Category, image: URL.createObjectURL(f), tagging: true,
    }));
    addGarments(items);
    items.forEach((it, i) => setTimeout(() => updateGarment(it.id, { ...FAKE_TAGS[i % FAKE_TAGS.length], tagging: false }), 2200 + i * 700));
  };

  const list = wardrobe.filter((g) => cat === "All" || g.category === cat || g.tagging);
  return (
    <Shell>
      <div className="flex items-end justify-between">
        <h1 className="text-4xl font-bold">Wardrobe</h1>
        <button onClick={() => input.current?.click()} className="flex min-h-12 items-center gap-2 rounded-full bg-primary px-5 font-semibold text-primary-foreground">
          <Plus className="size-5" /> Add items
        </button>
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
      </div>
      <p className="mt-2 text-sm text-muted-foreground">Demo only — added photos stay on this device and aren't uploaded.</p>
      <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5">
        {["All", ...CATEGORIES].map((c) => <Chip key={c} active={cat === c} onClick={() => setCat(c)}>{c}</Chip>)}
      </div>
      <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {ready && list.map((g) => (
          <div key={g.id} className="overflow-hidden rounded-3xl bg-card shadow-soft">
            <img src={g.image} alt={g.name} loading="lazy" width={768} height={960} className={g.tagging ? "aspect-[4/5] w-full object-cover opacity-60" : "aspect-[4/5] w-full object-cover"} />
            <div className="p-3">
              {g.tagging ? <span className="animate-pulse font-medium text-primary">Tagging...</span> : (
                <><div className="text-xs font-semibold tracking-wide text-primary uppercase">{g.category}</div><div className="font-medium">{g.name}</div></>
              )}
            </div>
          </div>
        ))}
      </div>
    </Shell>
  );
}
