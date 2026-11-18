import { buildLook, isoDay, sampleWeather, type Garment, type Occasion, type Plan, type Slot } from './data';

export interface StyleRequest {
  mode: 'occasion' | 'trip'; prompt: string; date: string; location: string;
  days: number; startId: string | null;
}

export function suggestPlans(request: StyleRequest, wardrobe: Garment[]): { plans: Plan[]; notices: string[] } {
  const items = wardrobe.filter(g => !g.tagging);
  const color = request.prompt.match(/\b(pink|red|blue|green|black|white|purple|yellow)\b/i)?.[1]?.toLowerCase();
  const colorItem = color ? items.find(g => g.name.toLowerCase().includes(color)) : undefined;
  const startId = items.find(g => g.id === request.startId)?.id ?? colorItem?.id ?? null;
  const notices: string[] = [];
  if (color && !colorItem && !request.startId) notices.push(`No ${color} piece is identified in your wardrobe. These are alternatives, not a ${color} match.`);
  if (!items.some(g => g.category === 'Shoes') || !(items.some(g => g.category === 'Dresses') || (items.some(g => g.category === 'Tops') && items.some(g => g.category === 'Bottoms')))) {
    notices.push('Some outfit pieces are missing from your wardrobe; only available items are shown.');
  }
  const occasion: Occasion = /dinner|evening/i.test(request.prompt) ? 'Dinner' : /work|office/i.test(request.prompt) ? 'Work' : /party|wedding|event/i.test(request.prompt) ? 'Event' : 'Day out';
  const count = request.mode === 'trip' ? Math.max(1, Math.min(14, Math.floor(request.days) || 7)) : 1;
  const plans = Array.from({ length: count }, (_, index): Plan => {
    const date = isoDay(index, new Date(`${request.date}T12:00:00`));
    const plan: Plan = { id: `suggestion-${index}`, date, location: request.location.trim(), occasion,
      startId, notes: request.prompt.trim(), stage: 'Planned', styled: true, swaps: {}, createdAt: 0 };
    if (request.mode === 'trip') {
      const look = buildLook(plan, items, sampleWeather(date, plan.location));
      for (const piece of look) {
        if (piece.garment.id === startId || !['Top', 'Bottom', 'Dress', 'Bag', 'Extra'].includes(piece.slot)) continue;
        const choice = piece.options[index % piece.options.length];
        if (choice) plan.swaps[piece.slot as Slot] = choice.id;
      }
    }
    return plan;
  });
  return { plans, notices };
}