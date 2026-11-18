import { useState } from "react";
import { LocateFixed, PenLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CURRENT, detectLocation } from "@/lib/weather";

/** Lets the user pick between their current position and a typed place. */
export function LocationField({ label, value, onChange, className }: { label: string; value: string; onChange: (v: string) => void; className: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const current = value === CURRENT;
  const useCurrent = async () => {
    setBusy(true); setErr("");
    try { await detectLocation(); onChange(CURRENT); } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  };
  return (
    <div>
      <span className="font-semibold">{label}</span>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={`${label} source`}>
        <Button type="button" size="sm" variant={current ? "default" : "outline"} aria-pressed={current} disabled={busy} onClick={useCurrent}><LocateFixed />{busy ? "Finding you…" : "My current location"}</Button>
        <Button type="button" size="sm" variant={!current ? "default" : "outline"} aria-pressed={!current} onClick={() => current && onChange("")}><PenLine /> Type a place</Button>
      </div>
      {!current && <input aria-label={label} required value={value} onChange={(e) => onChange(e.target.value)} maxLength={60} placeholder="e.g. Manchester" className={className} />}
      {err && <p role="alert" className="mt-2 text-sm text-destructive">{err}</p>}
    </div>
  );
}
