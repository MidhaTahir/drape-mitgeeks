import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Plus } from "lucide-react";
import { Shell, StageBadge, Chip, fmtDate } from "@/components/ui-bits";
import { useStore } from "@/lib/store";
import { OCCASIONS, STAGES, isoDay, type OutfitRequest } from "@/lib/data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Your outfit plans — Drape" },
      { name: "description", content: "Every upcoming outfit, its stage, and what's due today or tomorrow." },
      { property: "og:title", content: "Your outfit plans — Drape" },
      { property: "og:description", content: "Every upcoming outfit, its stage, and what's due today or tomorrow." },
    ],
  }),
  component: Index,
});

function Index() {
  const { ready, requests, wardrobe, advance, profile } = useStore();
  const [stage, setStage] = useState<string>("All");
  const [occ, setOcc] = useState<string>("All");
  if (!ready) return <Shell><div className="h-40" /></Shell>;

  const today = isoDay(0), tomorrow = isoDay(1);
  const open = requests.filter((r) => r.stage !== "Worn");
  const dueToday = open.filter((r) => r.date === today).length;
  const dueTomorrow = open.filter((r) => r.date === tomorrow).length;
  const list = [...requests]
    .filter((r) => (stage === "All" || r.stage === stage) && (occ === "All" || r.occasion === occ))
    .sort((a, b) => (a.stage === "Worn" ? 1 : 0) - (b.stage === "Worn" ? 1 : 0) || a.date.localeCompare(b.date));

  return (
    <Shell>
      <h1 className="text-4xl font-semibold">Your plans</h1>
      {!profile.done && (
        <Link to="/profile" className="mt-4 block rounded-2xl bg-accent p-4 text-accent-foreground">
          <b>Set your style rules once</b> — sleeves, hemline, metals. Every look will follow them →
        </Link>
      )}
      <section className="mt-5 grid grid-cols-3 gap-3">
        <Stat label="Open" value={open.length} sub={STAGES.slice(0, 3).map((s) => `${requests.filter((r) => r.stage === s).length} ${s}`).join(" · ")} />
        <Stat label="Due today" value={dueToday} highlight />
        <Stat label="Tomorrow" value={dueTomorrow} />
      </section>

      <div className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5">
        {["All", ...STAGES].map((s) => <Chip key={s} active={stage === s} onClick={() => setStage(s)}>{s}</Chip>)}
      </div>
      <div className="no-scrollbar -mx-5 mt-2 flex gap-2 overflow-x-auto px-5">
        {["All", ...OCCASIONS].map((s) => <Chip key={s} active={occ === s} onClick={() => setOcc(s)}>{s === "All" ? "Any occasion" : s}</Chip>)}
      </div>

      <p className="mt-4 text-sm text-muted-foreground">Tap a status to move it on, or swipe a card left.</p>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {list.map((r) => <RequestCard key={r.id} r={r} img={wardrobe.find((g) => g.id === r.startId)} onAdvance={() => advance(r.id)} />)}
        {list.length === 0 && <p className="py-10 text-center text-muted-foreground sm:col-span-2">Nothing here yet.</p>}
      </div>

      <Link to="/new" className="fixed right-5 bottom-24 z-30 flex h-14 items-center gap-2 rounded-full bg-primary px-6 font-semibold text-primary-foreground shadow-soft">
        <Plus className="size-5" /> Plan an outfit
      </Link>
    </Shell>
  );
}

function Stat({ label, value, sub, highlight }: { label: string; value: number; sub?: string; highlight?: boolean }) {
  return (
    <div className={highlight ? "rounded-2xl bg-primary p-4 text-primary-foreground" : "rounded-2xl bg-card p-4 shadow-soft"}>
      <div className="text-sm opacity-80">{label}</div>
      <div className="font-display text-4xl font-semibold">{value}</div>
      {sub && <div className="mt-1 text-xs opacity-70">{sub}</div>}
    </div>
  );
}

function RequestCard({ r, img, onAdvance }: { r: OutfitRequest; img: { image: string; name: string } | undefined; onAdvance: () => void }) {
  const startX = useRef<number | null>(null);
  const [dx, setDx] = useState(0);
  return (
    <div
      onTouchStart={(e) => (startX.current = e.touches[0]!.clientX)}
      onTouchMove={(e) => startX.current !== null && setDx(Math.min(0, e.touches[0]!.clientX - startX.current))}
      onTouchEnd={() => { if (dx < -80) onAdvance(); setDx(0); startX.current = null; }}
      style={{ transform: `translateX(${dx}px)` }}
      className="transition-transform"
    >
      <Link to="/requests/$id" params={{ id: r.id }} className="flex overflow-hidden rounded-3xl bg-card shadow-soft">
        {img && <img src={img.image} alt={img.name} loading="lazy" width={768} height={960} className="aspect-[4/5] w-32 shrink-0 object-cover" />}
        <div className="flex flex-1 flex-col justify-between p-4">
          <div>
            <div className="text-sm font-semibold text-primary">{fmtDate(r.date)}</div>
            <h3 className="text-2xl font-semibold">{r.occasion}</h3>
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{img?.name}</p>
          </div>
          <div className="mt-3"><StageBadge stage={r.stage} onAdvance={onAdvance} /></div>
        </div>
      </Link>
    </div>
  );
}
