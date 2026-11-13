import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const Input = z.object({
  mine: z.array(z.string().max(80)).min(1).max(10),
  occasion: z.string().max(40),
  weather: z.string().max(80),
  partnerLabel: z.string().max(30),
  partnerText: z.string().max(400),
  partnerImage: z.string().max(3_000_000).regex(/^data:image\/(jpeg|png|webp);base64,/).nullable(),
});

export type CoupleVerdict = { score: number; verdict: string; works: string[]; tweaks: string[] };

export const checkCoupleOutfit = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }): Promise<{ result?: CoupleVerdict; error?: string }> => {
    if (!data.partnerText.trim() && !data.partnerImage) return { error: "Add a photo or describe their outfit." };
    const { generateResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
    const prompt = `You are a warm, honest stylist. Judge how well two outfits look together for a ${data.occasion} (${data.weather}).
My outfit: ${data.mine.join(", ")}.
My ${data.partnerLabel}'s outfit: ${data.partnerText.trim() || "see photo"}.
Reply with JSON only: {"score": 1-10, "verdict": one short sentence, "works": up to 3 short points, "tweaks": up to 3 short suggestions using only pieces I listed or simple swaps}.`;
    const content: Array<{ type: "input_text"; text: string } | { type: "input_image"; image_url: string; detail: "low" }> = [{ type: "input_text", text: prompt }];
    if (data.partnerImage) content.push({ type: "input_image", image_url: data.partnerImage, detail: "low" });
    try {
      const res = await generateResponse({ model: "openai/gpt-6-astra", input: [{ role: "user", content }] });
      const text = (res.output ?? []).flatMap((o) => (o.type === "message" ? o.content : []))
        .map((c) => (c.type === "output_text" ? c.text : "")).join("");
      const json = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
      return { result: {
        score: Math.max(1, Math.min(10, Math.round(Number(json.score) || 5))),
        verdict: String(json.verdict ?? ""),
        works: (json.works ?? []).slice(0, 3).map(String),
        tweaks: (json.tweaks ?? []).slice(0, 3).map(String),
      } };
    } catch (e) {
      console.error("couple check failed", e);
      if (e instanceof GatewayError && e.httpStatus === 402) return { error: "AI credits have run out. Please top up and try again." };
      if (e instanceof GatewayError && e.httpStatus === 429) return { error: "Too many checks right now — try again in a minute." };
      return { error: "Couldn't check the outfits. Please try again." };
    }
  });
