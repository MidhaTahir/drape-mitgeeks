import { Link, useLocation } from "@tanstack/react-router";
import { Home, Plus, Shirt, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { Stage } from "@/lib/data";

const stageCls: Record<Stage, string> = {
  Idea: "bg-stage-idea", Styling: "bg-stage-styling", Ready: "bg-stage-ready", Worn: "bg-stage-worn text-muted-foreground",
};
export function StageBadge({ stage, onAdvance }: { stage: Stage; onAdvance?: () => void }) {
  const cls = cn("inline-flex min-h-9 items-center gap-1 rounded-full px-3.5 text-sm font-semibold text-foreground", stageCls[stage]);
  if (!onAdvance) return <span className={cls}>{stage}</span>;
  return (
    <button type="button" aria-label={`Status ${stage}, tap to move on`} className={cn(cls, "transition active:scale-95")}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); onAdvance(); }}>
      {stage} <span aria-hidden className="opacity-60">→</span>
    </button>
  );
}

export function ScorePill({ score }: { score: number }) {
  const cls = score >= 9 ? "bg-success text-success-foreground" : score >= 7.5 ? "bg-warning text-warning-foreground" : "bg-muted text-muted-foreground";
  return <span className={cn("inline-flex items-baseline gap-0.5 rounded-full px-4 py-1.5 font-display text-2xl font-semibold", cls)}>{score.toFixed(1)}<span className="text-sm opacity-75">/10</span></span>;
}

export function Chip({ active, children, onClick }: { active: boolean; children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick}
      className={cn("min-h-10 shrink-0 rounded-full border px-4 text-sm font-medium transition",
        active ? "border-foreground bg-foreground text-background" : "border-border bg-card text-foreground")}>
      {children}
    </button>
  );
}

const nav = [
  { to: "/", label: "Plans", icon: Home },
  { to: "/new", label: "New", icon: Plus },
  { to: "/wardrobe", label: "Wardrobe", icon: Shirt },
  { to: "/profile", label: "Profile", icon: UserRound },
] as const;

export function Shell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <div className="min-h-screen pb-28">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 pt-6">
        <Link to="/" className="font-display text-2xl font-semibold italic">Drape<span className="text-primary">.</span></Link>
        <span className="text-sm text-muted-foreground">Owner view</span>
      </header>
      <main className="mx-auto max-w-3xl px-5 pt-4">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 backdrop-blur">
        <div className="mx-auto grid max-w-3xl grid-cols-4">
          {nav.map(({ to, label, icon: Icon }) => {
            const active = to === "/" ? pathname === "/" || pathname.startsWith("/requests") : pathname.startsWith(to);
            return (
              <Link key={to} to={to} className={cn("flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium", active ? "text-primary" : "text-muted-foreground")}>
                <Icon className="size-5" />{label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export const fmtDate = (iso: string) => {
  const d = new Date(iso + "T12:00:00");
  const today = new Date(); today.setHours(12, 0, 0, 0);
  const diff = Math.round((d.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  return d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
};
