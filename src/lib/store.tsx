import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { DEFAULT_PROFILE, SEED_WARDROBE, seedRequests, nextStage, type Garment, type OutfitRequest, type Profile } from "./data";

interface Store {
  ready: boolean; wardrobe: Garment[]; requests: OutfitRequest[]; profile: Profile;
  addRequest: (r: Omit<OutfitRequest, "id" | "stage" | "styled" | "createdAt">) => string;
  advance: (id: string) => void; markStyled: (id: string) => void;
  addGarments: (g: Garment[]) => void; updateGarment: (id: string, patch: Partial<Garment>) => void;
  saveProfile: (p: Profile) => void;
}
const Ctx = createContext<Store | null>(null);
const KEY = "drape-planner-v1";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [wardrobe, setWardrobe] = useState<Garment[]>(SEED_WARDROBE);
  const [requests, setRequests] = useState<OutfitRequest[]>([]);
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        setRequests(s.requests); setProfile(s.profile);
        setWardrobe([...SEED_WARDROBE, ...(s.extra ?? [])]);
      } else setRequests(seedRequests());
    } catch { setRequests(seedRequests()); }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const extra = wardrobe.filter((g) => !SEED_WARDROBE.some((s) => s.id === g.id) && !g.tagging);
    try { localStorage.setItem(KEY, JSON.stringify({ requests, profile, extra })); } catch { /* storage full (photos) */ }
  }, [ready, requests, profile, wardrobe]);

  const store: Store = {
    ready, wardrobe, requests, profile,
    addRequest: (r) => {
      const id = `r${Date.now()}`;
      setRequests((rs) => [...rs, { ...r, id, stage: "Idea", styled: false, createdAt: Date.now() }]);
      return id;
    },
    advance: (id) => setRequests((rs) => rs.map((r) => (r.id === id ? { ...r, stage: nextStage(r.stage) } : r))),
    markStyled: (id) => setRequests((rs) => rs.map((r) => (r.id === id ? { ...r, styled: true, stage: r.stage === "Idea" ? "Styling" : r.stage } : r))),
    addGarments: (g) => setWardrobe((w) => [...g, ...w]),
    updateGarment: (id, patch) => setWardrobe((w) => w.map((g) => (g.id === id ? { ...g, ...patch } : g))),
    saveProfile: (p) => setProfile({ ...p, done: true }),
  };
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export const useStore = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore outside provider");
  return c;
};
