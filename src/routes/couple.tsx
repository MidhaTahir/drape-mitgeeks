import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Camera, HeartHandshake, X } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { BackToPlans, Chip, Shell, fmtDate } from "@/components/ui-bits";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { buildLook, isoDay } from "@/lib/data";
import { useWeather } from "@/lib/weather";
import { checkCoupleOutfit, type CoupleVerdict } from "@/lib/couple.functions";

export const Route = createFileRoute("/couple")({
  validateSearch: (s: Record<string, unknown>): { plan?: string } => (typeof s["plan"] === "string" ? { plan: s["plan"] } : {}),
  head: () => ({ meta: [
    { title: "Couple outfit check — Drape" },
    { name: "description", content: "See how your outfit looks next to your partner's or friend's, with an AI stylist's verdict." },
    { property: "og:title", content: "Couple outfit check — Drape" },
    { property: "og:description", content: "See how your outfit looks next to your partner's or friend's, with an AI stylist's verdict." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Couple,
});

const field = "mt-2 w-full rounded-2xl border border-input bg-card px-4 py-3 text-base";

/** Shrinks a photo to a small JPEG so it uploads quickly. */
async function shrink(file: File): Promise<string> {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 900 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.8);
}

function Couple() {
  const search = Route.useSearch();
  const { ready, plans, wardrobe } = useStore();
  const weather = useWeather();
  const check = useServerFn(checkCoupleOutfit);
  const upcoming = plans.filter((p) => p.date >= isoDay(0)).sort((a, b) => a.date.localeCompare(b.date));
  const [planId, setPlanId] = useState<string | null>(search.plan ?? null);
  const [who, setWho] = useState("Partner");
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [result, setResult] = useState<CoupleVerdict | null>(null);

  if (!ready) return <Shell><div className="h-96 animate-pulse rounded-3xl bg-muted" /></Shell>;
  const plan = upcoming.find((p) => p.id === planId) ?? upcoming[0];
  const wx = plan ? weather(plan.date, plan.location) : null;
  const look = plan && wx ? buildLook(plan, wardrobe, wx) : [];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plan || !wx) return;
    if (!text.trim() && !photo) return setErr("Add a photo or describe their outfit.");
    setBusy(true); setErr(""); setResult(null);
    try {
      const r = await check({ data: { mine: look.map((l) => l.garment.name), occasion: plan.occasion, weather: `${wx.temp}°C, ${wx.summary}`, partnerLabel: who.toLowerCase(), partnerText: text, partnerImage: photo } });
      if (r.error) setErr(r.error); else setResult(r.result ?? null);
    } catch { setErr("Couldn't check the outfits. Please try again."); }
    setBusy(false);
  };

  return (
    <Shell mood={wx?.mood}>
      <BackToPlans />
      <h1 className="text-4xl font-bold">Couple outfit check</h1>
      <p className="mt-2 text-muted-foreground">See if your outfit goes with your partner's or friend's.</p>
      {!plan ? <p className="mt-6">Plan an outfit first, then come back to check it.</p> : (
        <form onSubmit={submit} className="mt-6 space-y-6">
          <div>
            <span className="font-semibold">Your outfit</span>
            <select className={field} value={plan.id} onChange={(e) => { setPlanId(e.target.value); setResult(null); }}>
              {upcoming.map((p) => <option key={p.id} value={p.id}>{fmtDate(p.date)} · {p.occasion}</option>)}
            </select>
            <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
              {look.map((l) => <img key={l.slot} src={l.garment.image} alt={l.garment.name} width={768} height={960} className="aspect-[4/5] w-20 shrink-0 rounded-2xl object-cover" />)}
            </div>
          </div>
          <div>
            <span className="font-semibold">Who are you matching with?</span>
            <div className="mt-2 flex gap-2">{["Partner", "Friend"].map((w) => <Chip key={w} active={who === w} onClick={() => setWho(w)}>{w}</Chip>)}</div>
          </div>
          <div>
            <span className="font-semibold">Their outfit</span>
            {photo ? (
              <div className="relative mt-2 w-40"><img src={photo} alt={`${who}'s outfit`} className="rounded-2xl" />
                <Button type="button" size="icon" variant="secondary" aria-label="Remove photo" onClick={() => setPhoto(null)} className="absolute top-2 right-2 rounded-full"><X /></Button></div>
            ) : (
              <label className="mt-2 flex min-h-24 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-input bg-card font-medium text-primary">
                <Camera className="size-5" /> Add a photo of their outfit
                <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setPhoto(await shrink(f)); }} />
              </label>
            )}
            <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={400} rows={2} placeholder="Or describe it, e.g. navy blazer, white shirt, tan chinos" className={field} />
          </div>
          {err && <p role="alert" className="font-medium text-destructive">{err}</p>}
          <Button type="submit" disabled={busy} className="min-h-14 w-full rounded-full text-lg"><HeartHandshake />{busy ? "Checking…" : "Check our outfits"}</Button>
        </form>
      )}
      {result && (
        <section aria-live="polite" className="mt-8 rounded-3xl bg-card p-5 shadow-soft">
          <div className="flex items-baseline gap-3"><span className="font-display text-5xl font-bold text-primary">{result.score}/10</span><span className="text-lg font-medium">{result.verdict}</span></div>
          {result.works.length > 0 && <><h2 className="mt-4 text-lg font-bold">What works</h2><ul className="mt-1 list-disc pl-5">{result.works.map((w) => <li key={w}>{w}</li>)}</ul></>}
          {result.tweaks.length > 0 && <><h2 className="mt-4 text-lg font-bold">Try this</h2><ul className="mt-1 list-disc pl-5">{result.tweaks.map((w) => <li key={w}>{w}</li>)}</ul></>}
          <p className="mt-4 text-xs text-muted-foreground">AI suggestion · photos are not saved.</p>
        </section>
      )}
    </Shell>
  );
}
