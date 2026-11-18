import { AccountButton } from "@/components/account-button";
import { Link, useLocation } from "@tanstack/react-router";
import { CalendarDays, Cloud, CloudRain, Shirt, Snowflake, Sun, ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { Condition, Mood, Stage } from "@/lib/data";

const stageCls: Record<Stage, string> = {
  Planned: "bg-stage-planned", Ready: "bg-stage-ready", Worn: "bg-stage-worn text-muted-foreground", Skipped: "bg-stage-skipped",
};
export function StageBadge({ stage, onAdvance }: { stage: Stage; onAdvance?: () => void }) {
  const cls = cn("inline-flex min-h-10 items-center gap-1 rounded-full px-4 text-sm font-semibold text-foreground", stageCls[stage]);
  if (!onAdvance) return <span className={cls}>{stage}</span>;
  return (
    <button type="button" aria-label={`Status ${stage}, tap to change`} className={cn(cls, "transition active:scale-95")}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); onAdvance(); }}>
      {stage} <span aria-hidden className="opacity-60">→</span>
    </button>
  );
}

export function WeatherIcon({ condition, className }: { condition: Condition; className?: string }) {
  const I = { Sunny: Sun, Cloudy: Cloud, Rain: CloudRain, Cold: Snowflake }[condition];
  return <I className={className} aria-hidden />;
}

export function Chip({ active, children, onClick }: { active: boolean; children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={cn("min-h-11 shrink-0 rounded-full border px-4 text-sm font-medium transition",
        active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground")}>
      {children}
    </button>
  );
}

const nav = [
  { to: "/", label: "Today", icon: Sun },
  { to: "/plans", label: "Plans", icon: CalendarDays },
  { to: "/wardrobe", label: "Wardrobe", icon: Shirt },
] as const;

export function Shell({ children, mood = "mild" }: { children: ReactNode; mood?: Mood | undefined }) {
  const { pathname } = useLocation();
  return (
    <div data-weather={mood} className="min-h-screen bg-background bg-blush pb-28">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 pt-6">
        <Link to="/" className="font-display text-3xl font-semibold italic tracking-tight">Drape<span className="text-primary">♡</span></Link>
        <AccountButton />
      </header>
      <main className="mx-auto max-w-3xl px-5 pt-3">{children}</main>
      <footer className="mx-auto mt-8 flex max-w-3xl justify-center px-5">
        <a href="https://www.instagram.com/mitgeeks/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-xs text-muted-foreground transition-colors hover:text-primary">Made by mitgeeks</a>
      </footer>
      <nav aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto grid max-w-3xl grid-cols-3">
          {nav.map(({ to, label, icon: Icon }) => {
            const active = to === "/" ? pathname === "/" : to === "/plans" ? pathname.startsWith(to) || pathname === "/new" || pathname === "/stylist" : pathname.startsWith(to);
            return (
              <Link key={to} to={to} aria-current={active ? "page" : undefined}
                className={cn("flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium", active ? "text-primary" : "text-muted-foreground")}>
                <Icon className="size-5" />{label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export function BackToPlans() {
  return <Link to="/plans" className="mb-3 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted-foreground"><ArrowLeft className="size-4" /> Back to plans</Link>;
}

export const fmtDate = (iso: string, long = false) => {
  const d = new Date(iso + "T12:00:00");
  const today = new Date(); today.setHours(12, 0, 0, 0);
  const diff = Math.round((d.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  return d.toLocaleDateString(undefined, long ? { weekday: "long", day: "numeric", month: "long" } : { weekday: "short", day: "numeric", month: "short" });
};
export const weekday = (iso: string) => new Date(iso + "T12:00:00").toLocaleDateString(undefined, { weekday: "short" });
