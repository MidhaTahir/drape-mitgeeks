import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { Shell, Chip } from "@/components/ui-bits";
import { useStore } from "@/lib/store";
import { OCCASIONS, isoDay, type Occasion } from "@/lib/data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/new")({
  head: () => ({
    meta: [
      { title: "Plan an outfit — Drape" },
      { name: "description", content: "Pick an occasion, a date and the piece you want to build around." },
      { property: "og:title", content: "Plan an outfit — Drape" },
      { property: "og:description", content: "Pick an occasion, a date and the piece you want to build around." },
    ],
  }),
  component: NewRequest,
});

const field = "mt-2 min-h-12 w-full rounded-2xl border border-input bg-card px-4 text-base outline-none focus:ring-2 focus:ring-ring";

function NewRequest() {
  const { wardrobe, addRequest, ready } = useStore();
  const nav = useNavigate();
  const [occasion, setOccasion] = useState<Occasion>("University");
  const [date, setDate] = useState(isoDay(1));
  const [startId, setStartId] = useState("");
  const [weather, setWeather] = useState("");
  const [notes, setNotes] = useState("");
  const [err, setErr] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startId) return setErr("Pick the piece you want to build around.");
    if (!date) return setErr("Choose a date.");
    const id = addRequest({ occasion, date, startId, weather: weather.trim(), notes: notes.trim() });
    toast.success("Outfit request saved", { description: "We're styling it now." });
    nav({ to: "/requests/$id", params: { id } });
  };

  return (
    <Shell>
      <h1 className="text-4xl font-semibold">Plan an outfit</h1>
      <form onSubmit={submit} className="mt-6 space-y-7">
        <div>
          <span className="font-semibold">Occasion</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {OCCASIONS.map((o) => <Chip key={o} active={occasion === o} onClick={() => setOccasion(o)}>{o}</Chip>)}
          </div>
        </div>
        <label className="block"><span className="font-semibold">Date</span>
          <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={field} />
        </label>
        <div>
          <span className="font-semibold">Starting piece</span>
          <p className="text-sm text-muted-foreground">The item you want to build the look around.</p>
          <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
            {ready && wardrobe.filter((g) => !g.tagging).map((g) => (
              <button type="button" key={g.id} onClick={() => { setStartId(g.id); setErr(""); }} aria-pressed={startId === g.id}
                className={cn("relative overflow-hidden rounded-2xl border-2 bg-card text-left transition", startId === g.id ? "border-primary" : "border-transparent")}>
                <img src={g.image} alt="" loading="lazy" width={768} height={960} className="aspect-[4/5] w-full object-cover" />
                <span className="block p-2 text-xs leading-tight">{g.name}</span>
                {startId === g.id && <span className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="size-4" /></span>}
              </button>
            ))}
          </div>
        </div>
        <label className="block"><span className="font-semibold">Weather or setting</span>
          <input value={weather} onChange={(e) => setWeather(e.target.value)} maxLength={120} placeholder="e.g. Rainy, 12°C, mostly indoors" className={field} />
        </label>
        <label className="block"><span className="font-semibold">Notes</span>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={400} rows={3} placeholder="e.g. must cover arms, tummy-friendly, gold jewellery" className={cn(field, "py-3")} />
        </label>
        {err && <p role="alert" className="font-medium text-destructive">{err}</p>}
        <button type="submit" className="min-h-14 w-full rounded-full bg-primary text-lg font-semibold text-primary-foreground shadow-soft">Save & style it</button>
      </form>
    </Shell>
  );
}
