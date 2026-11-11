import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Shell, Chip } from "@/components/ui-bits";
import { Switch } from "@/components/ui/switch";
import { useStore } from "@/lib/store";
import type { Profile } from "@/lib/data";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Your style rules — Drape" },
      { name: "description", content: "Set your modesty and colour preferences once." },
      { property: "og:title", content: "Your style rules — Drape" },
      { property: "og:description", content: "Set your modesty and colour preferences once." },
    ],
  }),
  component: ProfilePage,
});

function Pick({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div><span className="font-semibold">{label}</span>
      <div className="mt-2 flex flex-wrap gap-2">{options.map((o) => <Chip key={o} active={value === o} onClick={() => onChange(o)}>{o}</Chip>)}</div>
    </div>
  );
}
function Toggle({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-14 items-center justify-between gap-4 rounded-2xl bg-card p-4 shadow-soft">
      <span><span className="block font-semibold">{label}</span><span className="text-sm text-muted-foreground">{hint}</span></span>
      <Switch checked={checked} onCheckedChange={onChange} />
    </label>
  );
}

function ProfilePage() {
  const { profile, saveProfile, ready } = useStore();
  const nav = useNavigate();
  const [p, setP] = useState<Profile>(profile);
  useEffect(() => { if (ready) setP(profile); }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = <K extends keyof Profile>(k: K) => (v: Profile[K]) => setP((s) => ({ ...s, [k]: v }));

  return (
    <Shell>
      <h1 className="text-4xl font-semibold">Your style rules</h1>
      <p className="mt-2 text-muted-foreground">Set these once. Every styled look follows them.</p>
      <div className="mt-6 space-y-6">
        <Toggle label="Cover hair" hint="Always include a hijab" checked={p.coverHair} onChange={set("coverHair")} />
        <Toggle label="Opaque fabrics only" hint="Skip anything sheer" checked={p.opaqueOnly} onChange={set("opaqueOnly")} />
        <Pick label="Minimum sleeve length" options={["Elbow", "Three-quarter", "Full length"]} value={p.sleeve} onChange={set("sleeve")} />
        <Pick label="Neckline" options={["High / crew", "Modest V", "Any with layer"]} value={p.neckline} onChange={set("neckline")} />
        <Pick label="Minimum hemline" options={["Knee (with trousers)", "Midi", "Ankle"]} value={p.hemline} onChange={set("hemline")} />
        <label className="block"><span className="font-semibold">Body goals</span>
          <textarea rows={3} maxLength={300} value={p.bodyGoals} onChange={(e) => set("bodyGoals")(e.target.value)} placeholder="e.g. tummy-friendly, look taller"
            className="mt-2 w-full rounded-2xl border border-input bg-card px-4 py-3 text-base outline-none focus:ring-2 focus:ring-ring" />
        </label>
        <Pick label="Undertone" options={["Warm", "Cool", "Neutral", "Not sure"]} value={p.undertone} onChange={set("undertone")} />
        <Pick label="Metal preference" options={["Gold", "Silver", "Either"]} value={p.metal} onChange={set("metal")} />
        <button onClick={() => { saveProfile(p); toast.success("Style rules saved"); nav({ to: "/" }); }}
          className="min-h-14 w-full rounded-full bg-primary text-lg font-semibold text-primary-foreground shadow-soft">Save my rules</button>
      </div>
    </Shell>
  );
}
