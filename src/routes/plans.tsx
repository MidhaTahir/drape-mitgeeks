import { createFileRoute, Link, Outlet, useMatchRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Sparkles, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell, StageBadge, Chip, WeatherIcon, fmtDate } from "@/components/ui-bits";
import { useStore } from "@/lib/store";
import { OCCASIONS, STAGES, buildLook, isoDay } from "@/lib/data";
import { useWeather } from "@/lib/weather";

export const Route = createFileRoute("/plans")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "All plans — Drape" },
      { name: "description", content: "Every planned outfit, its status, and what's coming up." },
      { property: "og:title", content: "All plans — Drape" },
      { property: "og:description", content: "Every planned outfit, its status, and what's coming up." },
    ],
  }),
  component: PlansLayout,
});

function PlansLayout() {
  const match = useMatchRoute();
  return match({ to: "/plans/$id" }) ? <Outlet /> : <Plans />;
}

function Plans() {
  const { ready, plans, wardrobe, advance } = useStore();
  const sampleWeather = useWeather();
  const [stage, setStage] = useState("All");
  const [occ, setOcc] = useState("All");
  if (!ready) return <Shell><div className="h-40" /></Shell>;
  const today = isoDay(0), tomorrow = isoDay(1);
  const upcoming = plans.filter((p) => p.date >= today && (p.stage === "Planned" || p.stage === "Ready"));
  const list = [...plans]
    .filter((p) => (stage === "All" || p.stage === stage) && (occ === "All" || p.occasion === occ))
    .sort((a, b) => (a.date < today ? 1 : 0) - (b.date < today ? 1 : 0) || a.date.localeCompare(b.date));

  return (
    <Shell>
      <h1 className="text-4xl font-bold">Plans</h1>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button asChild className="h-12 rounded-full"><Link to="/stylist"><Sparkles /> Plan an occasion or trip</Link></Button>
        <Button asChild variant="outline" className="h-12 rounded-full"><Link to="/new"><Plus /> Plan a day</Link></Button>
      </div>
      <section className="mt-4 grid grid-cols-3 gap-3">
        <Stat label="Coming up" value={upcoming.length} />
        <Stat label="Today" value={upcoming.filter((p) => p.date === today).length} highlight />
        <Stat label="Tomorrow" value={upcoming.filter((p) => p.date === tomorrow).length} />
      </section>
      <details className="mt-6">
        <summary className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-muted-foreground"><SlidersHorizontal className="size-4" /> Filter plans{stage !== "All" || occ !== "All" ? " · Active" : ""}</summary>
      <div className="no-scrollbar -mx-5 mt-2 flex gap-2 overflow-x-auto px-5">
        {["All", ...STAGES].map((s) => <Chip key={s} active={stage === s} onClick={() => setStage(s)}>{s}</Chip>)}
      </div>
      <div className="no-scrollbar -mx-5 mt-2 flex gap-2 overflow-x-auto px-5">
        {["All", ...OCCASIONS].map((s) => <Chip key={s} active={occ === s} onClick={() => setOcc(s)}>{s === "All" ? "Any occasion" : s}</Chip>)}
      </div>
      </details>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {list.map((p) => {
          const wx = sampleWeather(p.date, p.location);
          const look = buildLook(p, wardrobe, wx);
          return (
            <Link key={p.id} to="/plans/$id" params={{ id: p.id }} className="overflow-hidden rounded-3xl bg-card shadow-soft">
              <div className="flex">
                {look.slice(0, 3).map((l) => <img key={l.slot} src={l.garment.image} alt={l.garment.name} loading="lazy" width={768} height={960} className="aspect-[4/5] w-1/3 object-cover" />)}
              </div>
              <div className="flex items-center justify-between gap-2 p-4">
                <div>
                  <div className="font-semibold text-primary">{fmtDate(p.date)}</div>
                  <div className="text-xl font-bold">{p.occasion}</div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground"><WeatherIcon condition={wx.condition} className="size-4" />{wx.temp}° · {p.location}</div>
                </div>
                <StageBadge stage={p.stage} onAdvance={() => advance(p.id)} />
              </div>
            </Link>
          );
        })}
        {list.length === 0 && <p className="py-10 text-center text-muted-foreground sm:col-span-2">No plans match.</p>}
      </div>
    </Shell>
  );
}

function Stat({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className={highlight ? "rounded-3xl bg-primary p-4 text-primary-foreground" : "rounded-3xl bg-card p-4 shadow-soft"}>
      <div className="text-sm opacity-80">{label}</div>
      <div className="font-display text-4xl font-bold">{value}</div>
    </div>
  );
}
