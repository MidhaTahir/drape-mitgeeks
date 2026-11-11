import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { DEFAULT_LOCATION, SEED_WARDROBE, seedPlans, nextStage, isoDay, type Garment, type Plan, type Slot, type Stage } from "./data";

type NewPlan = Pick<Plan, "date" | "location" | "occasion" | "startId" | "notes">;
interface Store {
  ready: boolean; wardrobe: Garment[]; plans: Plan[]; location: string;
  addPlan: (p: NewPlan, styled?: boolean) => string;
  saveSuggestions: (suggestions: Plan[]) => string[];
  advance: (id: string) => void; setStage: (id: string, s: Stage) => void; markStyled: (id: string) => void;
  swap: (id: string, slot: Slot, garmentId: string) => void;
  addGarments: (g: Garment[]) => void; updateGarment: (id: string, patch: Partial<Garment>) => void;
}
const Ctx = createContext<Store | null>(null);
const KEY = "closet-planner-v2";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [wardrobe, setWardrobe] = useState<Garment[]>(SEED_WARDROBE);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [location, setLocation] = useState(DEFAULT_LOCATION);

  useEffect(() => {
    let loaded: Plan[] = seedPlans();
    let loc = DEFAULT_LOCATION;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        loaded = s.plans; loc = s.location ?? loc;
        setWardrobe([...SEED_WARDROBE, ...(s.extra ?? [])]);
      }
    } catch { /* fall back to samples */ }
    // Always have something for today so the home screen is instant.
    const today = isoDay(0);
    if (!loaded.some((p) => p.date === today)) {
      loaded = [...loaded, { id: `p${Date.now()}`, date: today, location: loc, occasion: "Everyday", startId: null, notes: "", stage: "Planned", styled: true, swaps: {}, createdAt: Date.now() }];
    }
    setPlans(loaded); setLocation(loc); setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const extra = wardrobe.filter((g) => !SEED_WARDROBE.some((s) => s.id === g.id) && !g.tagging && !g.image.startsWith("blob:"));
    try { localStorage.setItem(KEY, JSON.stringify({ plans, location, extra })); } catch { /* storage full */ }
  }, [ready, plans, location, wardrobe]);

  const patch = (id: string, fn: (p: Plan) => Plan) => setPlans((ps) => ps.map((p) => (p.id === id ? fn(p) : p)));
  const store: Store = {
    ready, wardrobe, plans, location,
    saveSuggestions: (suggestions) => {
      const now = Date.now();
      const saved = suggestions.map((p, index) => ({ ...p, id: `p${now}-${index}`, createdAt: now + index }));
      setPlans(ps => [...ps, ...saved]);
      const first = saved[0];
      if (first) setLocation(first.location);
      return saved.map(p => p.id);
    },
    addPlan: (p, styled = false) => {
      const id = `p${Date.now()}`;
      setLocation(p.location || location);
      setPlans((ps) => [...ps, { ...p, id, stage: "Planned", styled, swaps: {}, createdAt: Date.now() }]);
      return id;
    },
    advance: (id) => patch(id, (p) => ({ ...p, stage: nextStage(p.stage) })),
    setStage: (id, stage) => patch(id, (p) => ({ ...p, stage })),
    markStyled: (id) => patch(id, (p) => ({ ...p, styled: true })),
    swap: (id, slot, gid) => patch(id, (p) => ({ ...p, swaps: { ...p.swaps, [slot]: gid } })),
    addGarments: (g) => setWardrobe((w) => [...g, ...w]),
    updateGarment: (id, ch) => setWardrobe((w) => w.map((g) => (g.id === id ? { ...g, ...ch } : g))),
  };
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export const useStore = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore outside provider");
  return c;
};
