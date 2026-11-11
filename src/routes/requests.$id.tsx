import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Shell, StageBadge, ScorePill, fmtDate } from "@/components/ui-bits";
import { useStore } from "@/lib/store";
import { buildLook } from "@/lib/data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/requests/$id")({
  head: () => ({
    meta: [
      { title: "Styled look — Drape" },
      { name: "description", content: "Your finished outfit with a score and the reason for each piece." },
      { property: "og:title", content: "Styled look — Drape" },
      { property: "og:description", content: "Your finished outfit with a score and the reason for each piece." },
    ],
  }),
  component: Detail,
});

const MESSAGES = ["Reading your wardrobe...", "Checking your style rules...", "Balancing colour and formality...", "Writing it up..."];
const impactCls = { High: "bg-primary text-primary-foreground", Medium: "bg-accent text-accent-foreground", Low: "bg-muted text-muted-foreground" };

function Detail() {
  const { id } = Route.useParams();
  const { ready, requests, wardrobe, profile, advance, markStyled } = useStore();
  const r = requests.find((x) => x.id === id);
  const [msg, setMsg] = useState(0);

  useEffect(() => {
    if (!r || r.styled) return;
    const t = setInterval(() => setMsg((m) => Math.min(m + 1, MESSAGES.length - 1)), 1000);
    const done = setTimeout(() => markStyled(r.id), 4000);
    return () => { clearInterval(t); clearTimeout(done); };
  }, [r?.id, r?.styled]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready) return <Shell><div className="h-40" /></Shell>;
  if (!r) return <Shell><p className="py-10">That plan doesn't exist. <Link to="/" className="text-primary underline">Back to plans</Link></p></Shell>;
  const start = wardrobe.find((g) => g.id === r.startId);

  return (
    <Shell>
      <Link to="/" className="inline-flex min-h-12 items-center gap-2 text-muted-foreground"><ArrowLeft className="size-4" /> All plans</Link>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-semibold text-primary">{fmtDate(r.date)}</div>
          <h1 className="text-4xl font-semibold">{r.occasion}</h1>
          <p className="mt-1 text-muted-foreground">Built around {start?.name.toLowerCase()}</p>
        </div>
        <StageBadge stage={r.stage} onAdvance={() => advance(r.id)} />
      </div>
      {(r.weather || r.notes) && (
        <div className="mt-4 rounded-2xl bg-card p-4 text-sm shadow-soft">
          {r.weather && <p><b>Setting:</b> {r.weather}</p>}
          {r.notes && <p className="mt-1"><b>Notes:</b> {r.notes}</p>}
        </div>
      )}

      {!r.styled ? (
        <div className="mt-8 flex flex-col items-center gap-4 rounded-3xl bg-card py-16 shadow-soft" aria-live="polite">
          <div className="size-12 animate-spin rounded-full border-4 border-muted border-t-primary" />
          <p className="font-display text-xl italic">{MESSAGES[msg]}</p>
        </div>
      ) : (
        <Look />
      )}
    </Shell>
  );

  function Look() {
    const look = buildLook(r!, wardrobe, profile);
    return (
      <div className="mt-8 animate-in fade-in duration-500">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">The look</h2>
          <ScorePill score={look.score} />
        </div>
        <div className="no-scrollbar -mx-5 mt-4 flex snap-x gap-3 overflow-x-auto px-5 pb-2">
          {look.pieces.map((p) => (
            <figure key={p.slot} className="w-44 shrink-0 snap-start overflow-hidden rounded-3xl bg-card shadow-soft">
              <img src={p.garment.image} alt={p.garment.name} loading="lazy" width={768} height={960} className="aspect-[4/5] w-full object-cover" />
              <figcaption className="p-3">
                <div className="text-xs font-semibold tracking-wide text-primary uppercase">{p.slot}</div>
                <div className="font-medium leading-tight">{p.garment.name}</div>
                <p className="mt-1 text-xs text-muted-foreground">{p.reason}</p>
              </figcaption>
            </figure>
          ))}
        </div>
        <h2 className="mt-8 text-2xl font-semibold">Why these</h2>
        <ul className="mt-3 space-y-2">
          {look.why.map((w) => <li key={w} className="flex gap-3 rounded-2xl bg-card p-4 shadow-soft"><span className="text-primary">✦</span>{w}</li>)}
        </ul>
        <h2 className="mt-8 text-2xl font-semibold">Changes that would raise the score</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {look.changes.map((c) => (
            <div key={c.text} className="rounded-2xl bg-card p-4 shadow-soft">
              <span className={cn("rounded-full px-3 py-1 text-xs font-semibold", impactCls[c.impact])}>{c.impact} impact</span>
              <p className="mt-3">{c.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-xs text-muted-foreground">Sample result for this demo — follows your saved style rules.</p>
      </div>
    );
  }
}
