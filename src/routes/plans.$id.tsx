import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, MapPin } from "lucide-react";
import { Shell, WeatherIcon, fmtDate } from "@/components/ui-bits";
import { OutfitStrip } from "@/components/outfit";
import { useStore } from "@/lib/store";
import { STAGES, buildLook } from "@/lib/data";
import { useWeather } from "@/lib/weather";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/plans/$id")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Outfit plan — Drape" },
      { name: "description", content: "The weather and a full outfit for the day, with a reason for each piece." },
      { property: "og:title", content: "Outfit plan — Drape" },
      { property: "og:description", content: "The weather and a full outfit for the day, with a reason for each piece." },
    ],
  }),
  component: Detail,
});

const MESSAGES = ["Checking the weather...", "Looking through your wardrobe...", "Putting it together..."];

function Detail() {
  const { id } = Route.useParams();
  const { ready, plans, wardrobe, setStage, markStyled } = useStore();
  const plan = plans.find((x) => x.id === id);
  const [msg, setMsg] = useState(0);
  const sampleWeather = useWeather();

  useEffect(() => {
    if (!plan || plan.styled) return;
    const t = setInterval(() => setMsg((m) => Math.min(m + 1, MESSAGES.length - 1)), 900);
    const done = setTimeout(() => markStyled(plan.id), 2700);
    return () => { clearInterval(t); clearTimeout(done); };
  }, [plan?.id, plan?.styled]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready) return <Shell><div className="h-40" /></Shell>;
  if (!plan) return <Shell><p className="py-10">That plan doesn't exist. <Link to="/plans" className="text-primary underline">See all plans</Link></p></Shell>;
  const wx = sampleWeather(plan.date, plan.location);
  const start = wardrobe.find((g) => g.id === plan.startId);

  return (
    <Shell mood={wx.mood}>
      <Link to="/plans" className="inline-flex min-h-12 items-center gap-2 text-muted-foreground"><ArrowLeft className="size-4" /> All plans</Link>
      <div className="font-semibold text-primary">{fmtDate(plan.date, true)}</div>
      <h1 className="text-4xl font-bold">{plan.occasion}</h1>
      {start && <p className="text-muted-foreground">Built around your {start.name.toLowerCase()}</p>}

      <section className="mt-4 flex items-center justify-between rounded-3xl bg-sky-soft p-5">
        <div>
          <div className="flex items-center gap-1 text-sm font-medium text-accent-foreground"><MapPin className="size-4" />{plan.location}</div>
          <div className="font-display text-5xl font-bold">{wx.temp}°</div>
          <div>{wx.summary} · {wx.low}–{wx.high}°</div>
        </div>
        <WeatherIcon condition={wx.condition} className="size-16 text-primary" />
      </section>
      {plan.notes && <p className="mt-3 rounded-2xl bg-card p-4 shadow-soft"><b>Notes:</b> {plan.notes}</p>}

      <div className="mt-5">
        <span className="text-sm font-semibold">Status</span>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {STAGES.map((s) => (
            <button key={s} type="button" onClick={() => setStage(plan.id, s)} aria-pressed={plan.stage === s}
              className={cn("min-h-12 rounded-full border text-sm font-semibold", plan.stage === s ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3"><h2 className="text-2xl font-bold">The outfit</h2><Link to="/couple" search={{ plan: plan.id }} className="font-semibold text-primary">Check with partner →</Link></div>
      {!plan.styled ? (
        <div className="mt-4 flex flex-col items-center gap-4 rounded-3xl bg-card py-16 shadow-soft" aria-live="polite">
          <div className="size-12 animate-spin rounded-full border-4 border-muted border-t-primary" />
          <p className="text-lg font-medium">{MESSAGES[msg]}</p>
        </div>
      ) : (
        <div className="mt-4 animate-in fade-in duration-500">
          <OutfitStrip plan={plan} look={buildLook(plan, wardrobe, wx)} />
          <p className="mt-3 text-sm text-muted-foreground">Only pieces from your wardrobe. Tap Swap to try another one.</p>
        </div>
      )}
      <p className="mt-6 text-xs text-muted-foreground">{wx.live ? "Live forecast from Open-Meteo." : "Forecast not available for this date or place — showing an estimate."}</p>
    </Shell>
  );
}
