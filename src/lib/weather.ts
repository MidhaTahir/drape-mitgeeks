import { useEffect, useReducer } from "react";
import { sampleWeather, type Condition, type Mood, type Weather } from "./data";

/** Location value meaning "use the device's current position". */
export const CURRENT = "Current location";
export type LiveWeather = Weather & { live: boolean };
type Daily = Record<string, Weather>;

const COORDS_KEY = "drape-coords";
const cache = new Map<string, Daily | "loading" | "error">();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function getCoords(): { lat: number; lon: number } | null {
  try { return JSON.parse(localStorage.getItem(COORDS_KEY) ?? "null"); } catch { return null; }
}

/** Ask the browser for the current position and remember it. */
export function detectLocation(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("Location isn't available on this device."));
    navigator.geolocation.getCurrentPosition(
      (p) => {
        localStorage.setItem(COORDS_KEY, JSON.stringify({ lat: p.coords.latitude, lon: p.coords.longitude }));
        cache.delete(CURRENT); emit(); resolve();
      },
      () => reject(new Error("Location permission was denied. Type a place instead.")),
      { timeout: 10000, maximumAge: 600000 },
    );
  });
}

// WMO weather codes → Drape conditions
export function toWeather(code: number, high: number, low: number): Weather {
  const temp = Math.round((high + low) / 2);
  const wet = (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95;
  const snow = (code >= 71 && code <= 77) || code === 85 || code === 86;
  const condition: Condition = wet ? "Rain" : snow || temp <= 9 ? "Cold" : code <= 1 ? "Sunny" : "Cloudy";
  const mood: Mood = condition === "Rain" ? "rain" : temp >= 22 ? "hot" : temp <= 10 ? "cold" : "mild";
  const summary = snow ? "Snow likely" : { Sunny: "Bright and dry", Cloudy: "Grey but dry", Rain: "Showers likely", Cold: "Crisp and chilly" }[condition];
  return { temp, high: Math.round(high), low: Math.round(low), condition, mood, summary };
}

async function load(location: string) {
  cache.set(location, "loading");
  try {
    let lat: number, lon: number;
    if (location === CURRENT) {
      const c = getCoords(); if (!c) throw new Error("no coords");
      ({ lat, lon } = c);
    } else {
      const g = await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(location)}`).then((r) => r.json());
      const hit = g.results?.[0]; if (!hit) throw new Error("not found");
      lat = hit.latitude; lon = hit.longitude;
    }
    const f = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=16`).then((r) => r.json());
    const daily: Daily = {};
    (f.daily?.time ?? []).forEach((d: string, i: number) => {
      daily[d] = toWeather(f.daily.weather_code[i], f.daily.temperature_2m_max[i], f.daily.temperature_2m_min[i]);
    });
    cache.set(location, daily);
  } catch { cache.set(location, "error"); }
  emit();
}

/** Returns a lookup that gives the live forecast when available, sample weather otherwise. */
export function useWeather() {
  const [, tick] = useReducer((n: number) => n + 1, 0);
  useEffect(() => { listeners.add(tick); return () => { listeners.delete(tick); }; }, []);
  return (date: string, location: string): LiveWeather => {
    const loc = location.trim();
    if (typeof window !== "undefined" && loc && !cache.has(loc)) queueMicrotask(() => { if (!cache.has(loc)) void load(loc); });
    const c = cache.get(loc);
    const live = c && typeof c === "object" ? c[date] : undefined;
    return live ? { ...live, live: true } : { ...sampleWeather(date, loc), live: false };
  };
}
