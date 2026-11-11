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

export type Category = "Tops" | "Bottoms" | "Dresses" | "Shoes" | "Bags" | "Jewellery" | "Scarves";
export const CATEGORIES: Category[] = ["Tops", "Bottoms", "Dresses", "Shoes", "Bags", "Jewellery", "Scarves"];

export interface Garment { id: string; name: string; category: Category; image: string; tagging?: boolean }

export const SEED_WARDROBE: Garment[] = [
  { id: "g1", name: "Light blue linen shirt", category: "Tops", image: shirt },
  { id: "g2", name: "Cream chunky knit", category: "Tops", image: knit },
  { id: "g3", name: "Camel pleated maxi skirt", category: "Bottoms", image: skirt },
  { id: "g4", name: "Navy wide-leg trousers", category: "Bottoms", image: trousers },
  { id: "g5", name: "Black satin abaya dress", category: "Dresses", image: dress },
  { id: "g6", name: "Tan penny loafers", category: "Shoes", image: loafers },
  { id: "g7", name: "White leather trainers", category: "Shoes", image: sneakers },
  { id: "g8", name: "Terracotta shoulder bag", category: "Bags", image: bag },
  { id: "g9", name: "Black quilted clutch", category: "Bags", image: clutch },
  { id: "g10", name: "Gold chain & hoops", category: "Jewellery", image: gold },
  { id: "g11", name: "Beige chiffon hijab", category: "Scarves", image: scarf },
  { id: "g12", name: "Sage jersey hijab", category: "Scarves", image: sage },
];

export const OCCASIONS = ["Everyday", "University", "Work", "Day out", "Dinner", "Event"] as const;
export type Occasion = (typeof OCCASIONS)[number];
export const STAGES = ["Idea", "Styling", "Ready", "Worn"] as const;
export type Stage = (typeof STAGES)[number];
export const nextStage = (s: Stage): Stage => STAGES[(STAGES.indexOf(s) + 1) % STAGES.length] ?? "Idea";

export interface OutfitRequest {
  id: string; occasion: Occasion; date: string; startId: string;
  weather: string; notes: string; stage: Stage; styled: boolean; createdAt: number;
}

export interface Profile {
  done: boolean; coverHair: boolean; sleeve: string; neckline: string; hemline: string;
  opaqueOnly: boolean; bodyGoals: string; undertone: string; metal: string;
}
export const DEFAULT_PROFILE: Profile = {
  done: false, coverHair: true, sleeve: "Full length", neckline: "High / crew", hemline: "Ankle",
  opaqueOnly: true, bodyGoals: "", undertone: "Warm", metal: "Gold",
};

export const isoDay = (offset: number) => {
  const d = new Date(); d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};

export const seedRequests = (): OutfitRequest[] => [
  { id: "r1", occasion: "University", date: isoDay(0), startId: "g1", weather: "Mild, 16°C, light breeze", notes: "Comfortable for walking between lectures", stage: "Ready", styled: true, createdAt: 1 },
  { id: "r2", occasion: "Dinner", date: isoDay(1), startId: "g5", weather: "Evening, indoors", notes: "Gold jewellery, tummy-friendly", stage: "Styling", styled: true, createdAt: 2 },
  { id: "r3", occasion: "Work", date: isoDay(3), startId: "g4", weather: "Office, air-con", notes: "Must cover arms, smart but soft", stage: "Idea", styled: true, createdAt: 3 },
  { id: "r4", occasion: "Day out", date: isoDay(5), startId: "g3", weather: "Sunny, 20°C", notes: "Lots of walking", stage: "Idea", styled: true, createdAt: 4 },
  { id: "r5", occasion: "Event", date: isoDay(-2), startId: "g9", weather: "Wedding hall", notes: "Elegant, nothing sheer", stage: "Worn", styled: true, createdAt: 5 },
];

export type Slot = "Top" | "Bottom" | "Shoes" | "Bag" | "Jewellery" | "Scarf";
export interface LookPiece { slot: Slot; garment: Garment; reason: string }
export interface Look { score: number; pieces: LookPiece[]; why: string[]; changes: { impact: "High" | "Medium" | "Low"; text: string }[] }

const pick = (w: Garment[], cat: Category, prefer: string[], startId: string) => {
  const items = w.filter((g) => g.category === cat);
  return items.find((g) => g.id === startId) ?? items.find((g) => prefer.includes(g.id)) ?? items[0];
};

export function buildLook(req: OutfitRequest, w: Garment[], p: Profile): Look {
  const start = w.find((g) => g.id === req.startId);
  const formal = req.occasion === "Dinner" || req.occasion === "Event";
  const pieces: LookPiece[] = [];
  const add = (slot: Slot, g: Garment | undefined, reason: string) => g && pieces.push({ slot, garment: g, reason });
  if (start?.category === "Dresses" || (formal && !["Tops", "Bottoms"].includes(start?.category ?? ""))) {
    add("Top", pick(w, "Dresses", [], req.startId), `Full-length ${p.sleeve.toLowerCase()} sleeves and a flowing line meet your coverage rules.`);
  } else {
    add("Top", pick(w, "Tops", formal ? ["g2"] : ["g1"], req.startId), `${p.sleeve} sleeves and an opaque weave keep you covered.`);
    add("Bottom", pick(w, "Bottoms", req.occasion === "Work" ? ["g4"] : ["g3"], req.startId), `Hits ${p.hemline.toLowerCase()} length and skims rather than clings.`);
  }
  add("Shoes", pick(w, "Shoes", formal || req.occasion === "Work" ? ["g6"] : ["g7"], req.startId), formal ? "Polished leather lifts the look without a heel." : "Comfortable for a full day on your feet.");
  add("Bag", pick(w, "Bags", formal ? ["g9"] : ["g8"], req.startId), formal ? "A small clutch keeps the evening silhouette clean." : "The terracotta warms up neutrals and fits a laptop charger.");
  add("Jewellery", pick(w, "Jewellery", [], req.startId), `${p.metal === "Silver" ? "Silver would be your pick, but gold" : "Gold"} flatters your ${p.undertone.toLowerCase()} undertone.`);
  add("Scarf", pick(w, "Scarves", formal ? ["g11"] : ["g12"], req.startId), "Coordinates with the base colour and frames the face softly.");
  const seed = [...req.id].reduce((a, c) => a + c.charCodeAt(0), 0);
  const score = Math.round((7 + (seed % 25) / 10) * 10) / 10;
  return {
    score: Math.min(score, 9.6),
    pieces,
    why: [
      `Built around your ${start?.name.toLowerCase() ?? "chosen piece"}, as asked.`,
      `Formality matches a ${req.occasion.toLowerCase()} setting.`,
      `Works for "${req.weather || "your setting"}".`,
      `Respects your rules: ${p.coverHair ? "hair covered, " : ""}${p.sleeve.toLowerCase()} sleeves, ${p.hemline.toLowerCase()} hem${p.opaqueOnly ? ", opaque fabrics only" : ""}.`,
    ],
    changes: [
      { impact: "High", text: "Add a longline cardigan or blazer to lengthen the silhouette." },
      { impact: "Medium", text: "Swap to a tonal hijab one shade deeper than the top for more polish." },
      { impact: "Low", text: "A slim gold watch would tie the metals together." },
    ],
  };
}
