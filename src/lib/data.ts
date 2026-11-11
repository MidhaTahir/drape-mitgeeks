import shirt from "@/assets/g-shirt.jpg";
import skirt from "@/assets/g-skirt.jpg";
import loafers from "@/assets/g-loafers.jpg";
import bag from "@/assets/g-bag.jpg";
import gold from "@/assets/g-gold.jpg";
import scarf from "@/assets/g-scarf.jpg";
import dress from "@/assets/g-dress.jpg";
import knit from "@/assets/g-knit.jpg";
import trousers from "@/assets/g-trousers.jpg";
import sneakers from "@/assets/g-sneakers.jpg";
import clutch from "@/assets/g-clutch.jpg";
import sage from "@/assets/g-sage.jpg";
import trench from "@/assets/g-trench.jpg";
import tee from "@/assets/g-tee.jpg";
import boots from "@/assets/g-boots.jpg";
import jeans from "@/assets/g-jeans.jpg";

export type Category = "Tops" | "Bottoms" | "Dresses" | "Outerwear" | "Shoes" | "Bags" | "Accessories";
export const CATEGORIES: Category[] = ["Tops", "Bottoms", "Dresses", "Outerwear", "Shoes", "Bags", "Accessories"];

export type Warmth = "light" | "mid" | "warm";
export interface Garment {
  id: string; name: string; category: Category; image: string;
  warmth?: Warmth; dressy?: boolean; rainproof?: boolean; tagging?: boolean;
}

export const SEED_WARDROBE: Garment[] = [
  { id: "g13", name: "White cotton tee", category: "Tops", image: tee, warmth: "light" },
  { id: "g1", name: "Light blue linen shirt", category: "Tops", image: shirt, warmth: "light" },
  { id: "g2", name: "Cream chunky knit", category: "Tops", image: knit, warmth: "warm" },
  { id: "g16", name: "Mid-blue straight jeans", category: "Bottoms", image: jeans, warmth: "mid" },
  { id: "g3", name: "Camel pleated midi skirt", category: "Bottoms", image: skirt, warmth: "light", dressy: true },
  { id: "g4", name: "Navy wide-leg trousers", category: "Bottoms", image: trousers, warmth: "mid", dressy: true },
  { id: "g5", name: "Black satin maxi dress", category: "Dresses", image: dress, warmth: "mid", dressy: true },
  { id: "g14", name: "Beige trench coat", category: "Outerwear", image: trench, warmth: "mid", rainproof: true },
  { id: "g6", name: "Tan penny loafers", category: "Shoes", image: loafers, dressy: true },
  { id: "g7", name: "White leather trainers", category: "Shoes", image: sneakers },
  { id: "g15", name: "Black chelsea boots", category: "Shoes", image: boots, rainproof: true, warmth: "warm" },
  { id: "g8", name: "Terracotta shoulder bag", category: "Bags", image: bag },
  { id: "g9", name: "Black quilted clutch", category: "Bags", image: clutch, dressy: true },
  { id: "g10", name: "Gold chain & hoops", category: "Accessories", image: gold, dressy: true },
  { id: "g11", name: "Beige chiffon scarf", category: "Accessories", image: scarf, warmth: "light" },
  { id: "g12", name: "Sage wool scarf", category: "Accessories", image: sage, warmth: "warm" },
];

export const OCCASIONS = ["Everyday", "Work", "Day out", "Dinner", "Event"] as const;
export type Occasion = (typeof OCCASIONS)[number];
export const STAGES = ["Planned", "Ready", "Worn", "Skipped"] as const;
export type Stage = (typeof STAGES)[number];
export const nextStage = (s: Stage): Stage => STAGES[(STAGES.indexOf(s) + 1) % STAGES.length] ?? "Planned";

export type Slot = "Top" | "Bottom" | "Dress" | "Layer" | "Shoes" | "Bag" | "Extra";
export interface Plan {
  id: string; date: string; location: string; occasion: Occasion; startId: string | null;
  notes: string; stage: Stage; styled: boolean; swaps: Partial<Record<Slot, string>>; createdAt: number;
}

// ---------- Sample weather ----------
export type Condition = "Sunny" | "Cloudy" | "Rain" | "Cold";
export type Mood = "hot" | "mild" | "cold" | "rain";
export interface Weather { temp: number; high: number; low: number; condition: Condition; mood: Mood; summary: string }

const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

export function sampleWeather(date: string, location: string): Weather {
  const h = hash(date + location.trim().toLowerCase());
  const temp = 4 + (h % 25); // 4–28°C
  const wet = temp < 22 && (h >> 5) % 4 === 0;
  const condition: Condition = wet ? "Rain" : temp <= 9 ? "Cold" : (h >> 3) % 2 ? "Sunny" : "Cloudy";
  const mood: Mood = condition === "Rain" ? "rain" : temp >= 22 ? "hot" : temp <= 10 ? "cold" : "mild";
  const summary = { Sunny: "Bright and dry", Cloudy: "Grey but dry", Rain: "Showers likely", Cold: "Crisp and chilly" }[condition];
  return { temp, high: temp + 3, low: temp - 4, condition, mood, summary };
}

// ---------- Dates ----------
export const isoDay = (offset: number, from = new Date()) => {
  const d = new Date(from); d.setDate(d.getDate() + offset);
  const m = String(d.getMonth() + 1).padStart(2, "0"), day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
};

export const DEFAULT_LOCATION = "London";
export const seedPlans = (loc = DEFAULT_LOCATION): Plan[] => {
  const base = { location: loc, notes: "", styled: true, swaps: {}, startId: null };
  return [
    { ...base, id: "p1", date: isoDay(0), occasion: "Work", notes: "Walking a lot between meetings", stage: "Ready", createdAt: 1 },
    { ...base, id: "p2", date: isoDay(1), occasion: "Everyday", stage: "Planned", createdAt: 2 },
    { ...base, id: "p3", date: isoDay(2), occasion: "Dinner", startId: "g5", notes: "Meeting friends after", stage: "Planned", createdAt: 3 },
    { ...base, id: "p4", date: isoDay(4), occasion: "Day out", startId: "g16", stage: "Planned", createdAt: 4 },
    { ...base, id: "p5", date: isoDay(-1), occasion: "Work", stage: "Worn", createdAt: 5 },
  ];
};

// ---------- Outfit builder (sample logic, mirrors what a real stylist would return) ----------
export interface LookPiece { slot: Slot; garment: Garment; reason: string; options: Garment[] }

const warmthScore = { light: 0, mid: 1, warm: 2 } as const;

export function buildLook(plan: Plan, w: Garment[], weather: Weather): LookPiece[] {
  const items = w.filter((g) => !g.tagging);
  const dressy = plan.occasion === "Dinner" || plan.occasion === "Event" || plan.occasion === "Work";
  const want: Warmth = weather.mood === "hot" ? "light" : weather.mood === "cold" ? "warm" : "mid";
  const start = items.find((g) => g.id === plan.startId);

  const rank = (g: Garment) => {
    let s = 0;
    if (g.warmth) s -= Math.abs(warmthScore[g.warmth] - warmthScore[want]) * 2;
    if (dressy && g.dressy) s += 2;
    if (!dressy && g.dressy) s -= 1;
    if (weather.mood === "rain" && g.rainproof) s += 3;
    return s;
  };
  const options = (cats: Category[]) => items.filter((g) => cats.includes(g.category)).sort((a, b) => rank(b) - rank(a));
  const choose = (slot: Slot, cats: Category[]): [Garment | undefined, Garment[]] => {
    const opts = options(cats);
    const swapped = opts.find((g) => g.id === plan.swaps[slot]);
    const fromStart = start && cats.includes(start.category) ? start : undefined;
    return [swapped ?? fromStart ?? opts[0], opts];
  };

  const out: LookPiece[] = [];
  const push = (slot: Slot, cats: Category[], why: (g: Garment) => string) => {
    const [g, opts] = choose(slot, cats);
    if (g) out.push({ slot, garment: g, reason: why(g), options: opts });
  };
  const tempWord = `${weather.temp}°C`;
  const useDress = start?.category === "Dresses" || (plan.swaps.Dress !== undefined);

  if (useDress) {
    push("Dress", ["Dresses"], () => `One easy piece that suits ${plan.occasion.toLowerCase()} plans.`);
  } else {
    push("Top", ["Tops"], (g) => g.warmth === "warm" ? `Keeps you warm at ${tempWord}.` : g.warmth === "light" ? `Breathable for ${tempWord}.` : "Easy middle-weight layer.");
    push("Bottom", ["Bottoms"], (g) => g.dressy && dressy ? `Smart enough for ${plan.occasion.toLowerCase()}.` : "Comfortable and goes with the top.");
  }
  if (weather.mood === "rain" || weather.mood === "cold") {
    push("Layer", ["Outerwear"], (g) => g.rainproof && weather.mood === "rain" ? "Keeps the showers off." : `You'll want a layer at ${tempWord}.`);
  }
  push("Shoes", ["Shoes"], (g) =>
    weather.mood === "rain" && g.rainproof ? "Won't soak through in the rain." :
    /walk/i.test(plan.notes) && g.id === "g7" ? "Comfy for all that walking." :
    g.dressy && dressy ? "Polished without being fussy." : "Comfortable all day.");
  push("Bag", ["Bags"], (g) => g.dressy ? "Small and neat for the evening." : "Fits your everyday things.");
  push("Extra", ["Accessories"], (g) =>
    g.warmth === "warm" ? "Extra warmth around your neck." : g.dressy ? "A little shine lifts the look." : "A soft finishing touch.");
  return out;
}
