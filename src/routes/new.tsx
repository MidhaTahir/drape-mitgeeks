import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { Shell, Chip, WeatherIcon } from "@/components/ui-bits";
import { useStore } from "@/lib/store";
import { OCCASIONS, isoDay, sampleWeather, type Occasion } from "@/lib/data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/new")({
  validateSearch: (s: Record<string, unknown>): { date?: string } =>
    typeof s['date'] === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s['date']) ? { date: s['date'] } : {},
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Plan a day — Drape" },
      { name: "description", content: "Pick a date, place and occasion and get an outfit from your own wardrobe." },
      { property: "og:title", content: "Plan a day — Drape" },
      { property: "og:description", content: "Pick a date, place and occasion and get an outfit from your own wardrobe." },
    ],
  }),
  component: NewPlan,
});

const field = "mt-2 min-h-12 w-full rounded-2xl border border-input bg-card px-4 text-base outline-none focus:ring-2 focus:ring-ring";

function NewPlan() {
  const search = Route.useSearch();
  const { wardrobe, addPlan, ready, location: lastLoc } = useStore();
  const nav = useNavigate();
  const [date, setDate] = useState(search.date ?? isoDay(1));
  const [location, setLocation] = useState("");
  const [occasion, setOccasion] = useState<Occasion>("Everyday");
  const [startId, setStartId] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [err, setErr] = useState("");
  useEffect(() => { if (ready && !location) setLocation(lastLoc); }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const wx = location.trim() && date ? sampleWeather(date, location) : null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) return setErr("Choose a date.");
    if (!location.trim()) return setErr("Add a location so we can check the weather.");
    const id = addPlan({ date, location: location.trim(), occasion, startId, notes: notes.trim() });
    toast.success("Day planned", { description: "Building your outfit now." });
    nav({ to: "/plans/$id", params: { id } });
  };

  return (
    <Shell mood={wx?.mood}>
      <h1 className="text-4xl font-bold">Plan a day</h1>
      <form onSubmit={submit} className="mt-6 space-y-7">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block"><span className="font-semibold">Date</span>
            <input type="date" required value={date} min={isoDay(0)} onChange={(e) => setDate(e.target.value)} className={field} />
          </label>
          <label className="block"><span className="font-semibold">Location</span>
            <input value={location} onChange={(e) => setLocation(e.target.value)} maxLength={60} placeholder="e.g. Manchester" className={field} />
          </label>
        </div>
        {wx && (
          <div className="flex items-center gap-3 rounded-2xl bg-sky-soft p-4">
            <WeatherIcon condition={wx.condition} className="size-8 text-primary" />
            <span><b>{wx.temp}°C</b> · {wx.summary}</span>
          </div>
        )}
        <div>
          <span className="font-semibold">Occasion</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {OCCASIONS.map((o) => <Chip key={o} active={occasion === o} onClick={() => setOccasion(o)}>{o}</Chip>)}
          </div>
        </div>
        <div>
          <span className="font-semibold">Start from a piece <span className="font-normal text-muted-foreground">(optional)</span></span>
          <p className="text-sm text-muted-foreground">Something you really want to wear. Tap again to clear.</p>
          <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
            {ready && wardrobe.filter((g) => !g.tagging).map((g) => (
              <button type="button" key={g.id} onClick={() => setStartId(startId === g.id ? null : g.id)} aria-pressed={startId === g.id}
                className={cn("relative overflow-hidden rounded-2xl border-2 bg-card text-left transition", startId === g.id ? "border-primary" : "border-transparent")}>
                <img src={g.image} alt="" loading="lazy" width={768} height={960} className="aspect-[4/5] w-full object-cover" />
                <span className="block p-2 text-xs leading-tight">{g.name}</span>
                {startId === g.id && <span className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="size-4" /></span>}
              </button>
            ))}
          </div>
        </div>
        <label className="block"><span className="font-semibold">Notes</span>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={300} rows={3} placeholder="e.g. walking a lot, meeting friends after" className={cn(field, "py-3")} />
        </label>
        {err && <p role="alert" className="font-medium text-destructive">{err}</p>}
        <button type="submit" className="min-h-14 w-full rounded-full bg-primary text-lg font-semibold text-primary-foreground shadow-soft">Build my outfit</button>
      </form>
    </Shell>
  );
}
