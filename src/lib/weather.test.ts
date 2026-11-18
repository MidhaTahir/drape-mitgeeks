import { describe, expect, it } from "vitest";
import { toWeather } from "./weather";
describe("live forecast mapping", () => {
  it("treats drizzle/rain codes as rain", () => expect(toWeather(61, 15, 9).mood).toBe("rain"));
  it("treats a 28/20 clear day as hot", () => expect(toWeather(0, 28, 20).mood).toBe("hot"));
});
