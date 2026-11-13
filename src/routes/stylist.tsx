import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { ArrowRight, Check, Luggage, ShoppingBag, Sparkles } from 'lucide-react';
import { BackToPlans, Shell, fmtDate } from '@/components/ui-bits';
import { Button } from '@/components/ui/button';
import { buildLook, isoDay, type Plan } from '@/lib/data';
import { useWeather } from '@/lib/weather';
import { LocationField } from '@/components/location-field';
import { suggestPlans, type StyleRequest } from '@/lib/stylist';
import { useStore } from '@/lib/store';

export const Route = createFileRoute('/stylist')({
  head: () => ({ meta: [
    { title: 'Outfit requests — Drape' },
    { name: 'description', content: 'Plan an occasion or a trip using pieces in your wardrobe.' },
    { property: 'og:title', content: 'Outfit requests — Drape' },
    { property: 'og:description', content: 'Plan an occasion or a trip using pieces in your wardrobe.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }), component: Stylist,
});

const field = 'mt-2 w-full min-h-12 rounded-xl border border-input bg-card px-3 text-base';

function Stylist() {
  const { wardrobe, location, ready, saveSuggestions } = useStore();
  const sampleWeather = useWeather();
  const [request, setRequest] = useState<StyleRequest>({ mode: 'occasion', prompt: '', date: isoDay(1), location, days: 7, startId: null });
  const [result, setResult] = useState<{ plans: Plan[]; notices: string[] } | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const update = (patch: Partial<StyleRequest>) => { setRequest(r => ({ ...r, ...patch })); setResult(null); setSaved([]); };
  const preset = (trip: boolean) => update(trip
    ? { mode: 'trip', prompt: 'I am going to Spain for 7 days. Plan my outfits for sightseeing, shopping and dinner.', location: 'Spain', days: 7 }
    : { mode: 'occasion', prompt: 'I am going shopping with friends tomorrow. Everyone is wearing pink. What can I pair with it?', date: isoDay(1) });
  const packing = result ? [...new Map(result.plans.flatMap(p => buildLook(p, wardrobe, sampleWeather(p.date, p.location))).map(p => [p.garment.id, p.garment])).values()] : [];

  return <Shell>
    <BackToPlans />
    <h1 className="mt-2 text-4xl font-bold">What are you dressing for?</h1>
    <p className="mt-2 text-xs text-muted-foreground">Sample suggestions using the live forecast · not connected to AI yet</p>
    <div className="mt-6 grid gap-3 sm:grid-cols-2">
      <Button variant="outline" onClick={() => preset(false)} className="h-auto justify-start whitespace-normal rounded-2xl p-4 text-left"><ShoppingBag /><span>Shopping with friends<br /><span className="font-normal text-muted-foreground">Tomorrow, with a touch of pink</span></span><ArrowRight className="ml-auto" /></Button>
      <Button variant="outline" onClick={() => preset(true)} className="h-auto justify-start whitespace-normal rounded-2xl p-4 text-left"><Luggage /><span>Seven days in Spain<br /><span className="font-normal text-muted-foreground">A suitcase full of outfits</span></span><ArrowRight className="ml-auto" /></Button>
    </div>
    <form className="mt-6 space-y-5" onSubmit={e => { e.preventDefault(); setResult(suggestPlans(request, wardrobe)); setSaved([]); }}>
      <div className="flex gap-2" role="group" aria-label="Request type">
        <Button type="button" variant={request.mode === 'occasion' ? 'default' : 'outline'} aria-pressed={request.mode === 'occasion'} onClick={() => update({ mode: 'occasion' })}><ShoppingBag /> An occasion</Button>
        <Button type="button" variant={request.mode === 'trip' ? 'default' : 'outline'} aria-pressed={request.mode === 'trip'} onClick={() => update({ mode: 'trip' })}><Luggage /> A trip</Button>
      </div>
      <label className="block font-semibold">Your plans<textarea required maxLength={600} rows={3} className={`${field} py-3 font-normal`} placeholder="Where are you going? Any colours, activities or pieces in mind?" value={request.prompt} onChange={e => update({ prompt: e.target.value })} /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="font-semibold">{request.mode === 'trip' ? 'Departure date' : 'Date'}<input type="date" required min={isoDay(0)} className={field} value={request.date} onChange={e => update({ date: e.target.value })} /></label>
        <LocationField label={request.mode === 'trip' ? 'Destination' : 'Location'} className={field} value={request.location} onChange={v => update({ location: v })} />
      </div>
      {request.mode === 'trip' && <label className="block font-semibold">Days away<input type="number" required min={1} max={14} className={field} value={request.days} onChange={e => update({ days: Number(e.target.value) })} /></label>}
      <details><summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold text-muted-foreground">Start with a favourite piece (optional)</summary><label className="block font-semibold">Pair with a piece<select className={field} value={request.startId ?? ''} onChange={e => update({ startId: e.target.value || null })}><option value="">Choose for me</option>{wardrobe.filter(g => !g.tagging).map(g => <option value={g.id} key={g.id}>{g.name}</option>)}</select></label></details>
      <Button disabled={!ready || !wardrobe.some(g => !g.tagging)} className="h-12 w-full rounded-full text-base" type="submit"><Sparkles />{request.mode === 'trip' ? 'Suggest my trip outfits' : 'Suggest an outfit'}</Button>
    </form>
    {result && <section className="mt-8" aria-live="polite">
      <h2 className="text-3xl font-bold">{request.mode === 'trip' ? 'Your trip wardrobe' : 'Your suggested outfit'}</h2>
      {result.notices.map(n => <p key={n} className="mt-3 border-l-2 border-primary pl-3 text-sm text-muted-foreground">{n}</p>)}
      <div className="mt-5 grid gap-5 sm:grid-cols-2">{result.plans.map((p, index) => {
        const wx = sampleWeather(p.date, p.location), look = buildLook(p, wardrobe, wx);
        return <article key={p.id} className="overflow-hidden rounded-2xl bg-card shadow-soft">
          <div className="flex justify-between px-4 py-3"><h3 className="font-semibold">{request.mode === 'trip' ? `Day ${index + 1} · ` : ''}{fmtDate(p.date)}</h3><span className="text-sm text-primary">{wx.temp}°</span></div>
          <div className="grid grid-cols-3">{look.slice(0, 3).map(piece => <img key={piece.slot} src={piece.garment.image} alt={piece.garment.name} className="aspect-[4/5] w-full object-cover" />)}</div>
          <ul className="space-y-3 p-4">{look.map(piece => <li key={piece.slot} className="text-sm"><span className="font-semibold">{piece.garment.name}</span><p className="text-muted-foreground">{piece.reason}</p></li>)}</ul>
          {saved[index] && <Button variant="link" asChild className="mb-3"><Link to="/plans/$id" params={{ id: saved[index] }}>Open outfit & swap pieces <ArrowRight /></Link></Button>}
        </article>;
      })}</div>
      {request.mode === 'trip' && <div className="mt-6"><h2 className="text-2xl font-bold">Pack these {packing.length} pieces</h2><div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-5">{packing.map(g => <div key={g.id}><img src={g.image} alt="" className="aspect-[4/5] w-full rounded-xl object-cover" /><p className="mt-1 text-xs">{g.name}</p></div>)}</div></div>}
      <Button disabled={saved.length > 0} onClick={() => setSaved(saveSuggestions(result.plans))} className="mt-6 h-12 w-full rounded-full">{saved.length ? <Check /> : <PlusIcon />}{saved.length ? 'Saved to your plans' : request.mode === 'trip' ? 'Save all trip outfits' : 'Save outfit'}</Button>
      {saved.length > 0 && <Button asChild variant="outline" className="mt-3 h-12 w-full rounded-full"><Link to="/plans">View my plans <ArrowRight /></Link></Button>}
    </section>}
  </Shell>;
}

function PlusIcon() { return <Sparkles />; }