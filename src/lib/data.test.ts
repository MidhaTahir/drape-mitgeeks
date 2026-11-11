import { describe, expect, it } from "vitest";
import { buildLook, SEED_WARDROBE, type Plan, type Weather } from "./data";

const plan = (p: Partial<Plan> = {}): Plan => ({ id: "t", date: "2026-01-01", location: "X", occasion: "Everyday", startId: null, notes: "", stage: "Planned", styled: true, swaps: {}, createdAt: 0, ...p });
const wx = (mood: Weather["mood"], temp: number): Weather => ({ temp, high: temp, low: temp, condition: mood === "rain" ? "Rain" : "Sunny", mood, summary: "" });
const slot = (l: ReturnType<typeof buildLook>, s: string) => l.find((p) => p.slot === s);

describe("outfit builder", () => {
  it("adds a rainproof layer and shoes when it rains", () => {
    const l = buildLook(plan(), SEED_WARDROBE, wx("rain", 14));
    expect(slot(l, "Layer")?.garment.rainproof).toBe(true);
    expect(slot(l, "Shoes")?.garment.rainproof).toBe(true);
  });
  it("skips the outer layer on hot days and picks a light top", () => {
    const l = buildLook(plan(), SEED_WARDROBE, wx("hot", 27));
    expect(slot(l, "Layer")).toBeUndefined();
    expect(slot(l, "Top")?.garment.warmth).toBe("light");
  });
  it("builds around the chosen starting piece", () => {
    const l = buildLook(plan({ startId: "g5" }), SEED_WARDROBE, wx("mild", 16));
    expect(slot(l, "Dress")?.garment.id).toBe("g5");
  });
  it("uses a swapped piece instead of the default", () => {
    const l = buildLook(plan({ swaps: { Shoes: "g6" } }), SEED_WARDROBE, wx("mild", 16));
    expect(slot(l, "Shoes")?.garment.id).toBe("g6");
  });
  it("only uses pieces from the wardrobe", () => {
    const ids = new Set(SEED_WARDROBE.map((g) => g.id));
    for (const p of buildLook(plan(), SEED_WARDROBE, wx("cold", 5))) expect(ids.has(p.garment.id)).toBe(true);
  });
});
