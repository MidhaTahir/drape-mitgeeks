import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MapPin, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell, StageBadge, WeatherIcon, weekday } from "@/components/ui-bits";
import { OutfitStrip } from "@/components/outfit";
import { useStore } from "@/lib/store";
import { buildLook, isoDay } from "@/lib/data";
import { cn } from "@/lib/utils";
import { useWeather } from "@/lib/weather";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Today's outfit — Drape" },
      { name: "description", content: "Today's weather and a full outfit from clothes you already own." },
      { property: "og:title", content: "Today's outfit — Drape" },
      { property: "og:description", content: "Today's weather and a full outfit from clothes you already own." },
    ],
  }),
  component: Today,
});

function Today() {
  const { ready, plans, wardrobe, location, advance } = useStore();
  const sampleWeather = useWeather();
  if (!ready) return <Shell><div className="h-96 animate-pulse rounded-3xl bg-muted" /></Shell>;

  const today = isoDay(0);
  const plan = plans.find((p) => p.date === today);
  if (!plan) return <Shell><h1 className="text-3xl font-bold">Today's outfit</h1><Button asChild className="mt-4"><Link to="/new" search={{ date: today }}>Plan today <ArrowRight /></Link></Button></Shell>;
  const wx = sampleWeather(today, plan.location);
  const look = buildLook(plan, wardrobe, wx);
  const week = Array.from({ length: 7 }, (_, i) => isoDay(i));

  return (
    <Shell mood={wx.mood}>
      <section className="rounded-3xl bg-sky-soft p-5">
        <div className="flex items-center gap-1 text-sm font-medium text-accent-foreground"><MapPin className="size-4" />{plan.location} · Today</div>
        <div className="mt-2 flex items-center justify-between">
          <div>
            <div className="font-display text-6xl font-bold">{wx.temp}°</div>
            <div className="text-lg font-medium">{wx.summary}</div>
            <div className="text-sm text-muted-foreground">High {wx.high}° · Low {wx.low}°</div>
          </div>
          <WeatherIcon condition={wx.condition} className="size-20 text-primary" />
        </div>
      </section>

      <div className="mt-6 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Today's outfit</h1>
          <p className="text-muted-foreground">{plan.occasion}{plan.notes ? ` · ${plan.notes}` : ""}</p>
        </div>
        <StageBadge stage={plan.stage} onAdvance={() => advance(plan.id)} />
      </div>
      <div className="mt-4"><OutfitStrip plan={plan} look={look} /></div>
      <div className="mt-2 flex flex-wrap gap-x-6"><Link to="/plans/$id" params={{ id: plan.id }} className="inline-flex min-h-12 items-center font-semibold text-primary">Open full plan →</Link><Link to="/couple" search={{ plan: plan.id }} className="inline-flex min-h-12 items-center font-semibold text-primary">Check with partner →</Link></div>

      <div className="mt-5 border-y border-border py-4">
        <Button asChild className="h-12 w-full rounded-full text-base"><Link to="/stylist"><Sparkles /> Plan an occasion or trip <ArrowRight className="ml-auto" /></Link></Button>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3"><h2 className="text-2xl font-bold">Next 7 days</h2><Button asChild variant="link" className="px-0"><Link to="/plans">All plans <ArrowRight /></Link></Button></div>
      <div className="no-scrollbar -mx-5 mt-3 flex gap-3 overflow-x-auto px-5 pb-2">
        {week.map((d) => {
          const p = plans.find((x) => x.date === d);
          const w = sampleWeather(d, p?.location ?? location);
          const first = p ? buildLook(p, wardrobe, w)[0] : undefined;
          const inner = (
            <>
              <div className="flex items-center justify-between px-3 pt-3">
                <span className="font-semibold">{d === today ? "Today" : weekday(d)}</span>
                <span className="flex items-center gap-1 text-sm"><WeatherIcon condition={w.condition} className="size-4 text-primary" />{w.temp}°</span>
              </div>
              {first ? (
                <img src={first.garment.image} alt="" loading="lazy" width={768} height={960} className="mt-2 aspect-square w-full object-cover" />
              ) : (
                <div className="mt-2 grid aspect-square place-items-center bg-muted text-sm font-semibold text-primary">+ Plan</div>
              )}
              <div className="p-3 text-sm">{p ? <><div className="font-medium">{p.occasion}</div><div className="text-muted-foreground">{p.stage}</div></> : <span className="text-muted-foreground">Nothing yet</span>}</div>
            </>
          );
          const cls = cn("w-32 shrink-0 overflow-hidden rounded-3xl bg-card shadow-soft", d === today && "ring-2 ring-primary");
          return p
            ? <Link key={d} to="/plans/$id" params={{ id: p.id }} className={cls}>{inner}</Link>
            : <Link key={d} to="/new" search={{ date: d }} className={cls}>{inner}</Link>;
        })}
      </div>
      <p className="mt-6 text-xs text-muted-foreground">{wx.live ? "Live forecast from Open-Meteo." : "Live forecast unavailable for this place — showing an estimate."}</p>
    </Shell>
  );
}
