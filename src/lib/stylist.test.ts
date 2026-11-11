import { describe, expect, it } from 'vitest';
import { SEED_WARDROBE, buildLook, sampleWeather } from './data';
import { suggestPlans, type StyleRequest } from './stylist';

const request: StyleRequest = { mode: 'occasion', prompt: 'Shopping with friends tomorrow. Everyone is wearing pink.', date: '2026-11-12', location: 'London', days: 7, startId: null };
describe('wardrobe requests', () => {
  it('plans shopping tomorrow as a single day out', () => {
    const { plans } = suggestPlans(request, SEED_WARDROBE);
    expect(plans).toHaveLength(1);
    expect(plans[0]?.date).toBe('2026-11-12');
    expect(plans[0]?.occasion).toBe('Day out');
  });
  it('uses an owned pink piece for the pink request', () => {
    const pink = { ...SEED_WARDROBE[0], id: 'pink', name: 'Pink cotton tee', category: 'Tops' as const, image: 'pink.jpg' };
    expect(suggestPlans(request, [...SEED_WARDROBE, pink]).plans[0]?.startId).toBe('pink');
  });
  it('does not invent a pink item when none is owned', () => {
    const result = suggestPlans(request, SEED_WARDROBE);
    expect(result.plans[0]?.startId).toBeNull();
    expect(result.notices).toHaveLength(1);
  });
  it('makes seven consecutive Spain trip outfits only from the wardrobe', () => {
    const { plans } = suggestPlans({ ...request, mode: 'trip', prompt: 'Spain trip for 7 days', location: 'Spain' }, SEED_WARDROBE);
    expect(plans).toHaveLength(7);
    expect(plans.map(p => p.date)).toEqual(['2026-11-12','2026-11-13','2026-11-14','2026-11-15','2026-11-16','2026-11-17','2026-11-18']);
    for (const plan of plans) {
      expect(plan.location).toBe('Spain');
      for (const piece of buildLook(plan, SEED_WARDROBE, sampleWeather(plan.date, plan.location))) {
        expect(SEED_WARDROBE.map(g => g.id)).toContain(piece.garment.id);
      }
    }
  });
});