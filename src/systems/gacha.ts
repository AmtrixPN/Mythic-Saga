import type { ContentDB } from '../data/content';
import type { BannerDef, Element, ItemStack, TierNumber } from '../data/types';
import { pick, pickWeighted, type Rng } from '../core/rng';
import { makeUid, type OwnedHero, type PlayerState } from './player';

export interface SummonResult {
  heroId: string;
  tier: TierNumber;
  featured: boolean;
  /** new: first copy. upgrade: raised an owned copy to a higher tier. duplicate: converted to materials. */
  outcome: 'new' | 'upgrade' | 'duplicate';
  converted: ItemStack[];
  pityTriggered: boolean;
}

/**
 * The banner as it stands at `now`: on a rotating banner, this period's featured hero and name, and when
 * the feature ends. The banner id does not change, so progress towards the guarantee carries over.
 */
export function activeBanner(banner: BannerDef, now: number): { banner: BannerDef; endsAt: number | null } {
  const r = banner.rotation;
  if (!r) return { banner, endsAt: null };
  const start = Date.parse(r.start), span = r.days * 86_400_000;
  const turn = Math.floor((now - start) / span);
  const f = r.features[((turn % r.features.length) + r.features.length) % r.features.length];
  return { banner: { ...banner, name: f.name, featured: [f.hero] }, endsAt: start + (turn + 1) * span };
}

/** Materials granted when a duplicate hero is summoned. */
export function duplicateMaterials(element: Element, tier: number): ItemStack[] {
  const out: ItemStack[] = [{ itemId: `sigil_${element}`, qty: tier * 3 }];
  if (tier >= 2) out.push({ itemId: 'saga_crystal', qty: tier - 1 });
  return out;
}

/** Rolls one hero from a banner. Pure: does not touch player state. */
export function rollBanner(banner: BannerDef, rng: Rng, pityCount: number): { heroId: string; tier: TierNumber; featured: boolean; pityTriggered: boolean } {
  const tiers = Object.keys(banner.tierRates).map(Number).sort((a, b) => a - b) as TierNumber[];
  const topTier = tiers[tiers.length - 1];
  if (banner.featured.length && pityCount + 1 >= banner.pity) {
    return { heroId: pick(rng, banner.featured), tier: topTier, featured: true, pityTriggered: true };
  }
  const tier = pickWeighted(rng, tiers.map((t) => [t, banner.tierRates[`${t}`] ?? 0] as [TierNumber, number]));
  const nonFeatured = banner.pool.filter((h) => !banner.featured.includes(h));
  const featured = banner.featured.length > 0 && (nonFeatured.length === 0 || rng() < banner.featuredShare);
  const heroId = pick(rng, featured ? banner.featured : nonFeatured);
  return { heroId, tier, featured, pityTriggered: false };
}

export type SummonError = 'not_enough_gems' | 'unknown_banner';

/** Spends gems and performs `count` summons, applying the results to the player. `now` picks the limited-time feature. */
export function summon(db: ContentDB, player: PlayerState, bannerId: string, count: 1 | 10, rng: Rng, now?: number): SummonResult[] | SummonError {
  const def = db.banners.get(bannerId);
  if (!def) return 'unknown_banner';
  const banner = now === undefined ? def : activeBanner(def, now).banner;
  const cost = count === 1 ? banner.costSingle : banner.costMulti;
  if (player.currencies.gems < cost) return 'not_enough_gems';
  player.currencies.gems -= cost;

  const results: SummonResult[] = [];
  for (let i = 0; i < (count === 1 ? 1 : banner.multiCount); i++) {
    const pity = player.summon.pity[banner.id] ?? 0;
    const roll = rollBanner(banner, rng, pity);
    player.summon.pity[banner.id] = roll.featured ? 0 : pity + 1;
    player.summon.totalPulls++;
    results.push(applySummon(db, player, roll.heroId, roll.tier, roll.featured, roll.pityTriggered));
  }
  return results;
}

function applySummon(db: ContentDB, player: PlayerState, heroId: string, tier: TierNumber, featured: boolean, pityTriggered: boolean): SummonResult {
  const owned = player.heroes.find((h) => h.heroId === heroId);
  const base = { heroId, tier, featured, pityTriggered };
  if (!owned) {
    const hero: OwnedHero = { uid: makeUid(), heroId, tier, level: 1, xp: 0, obtainedAt: Date.now() };
    player.heroes.push(hero);
    return { ...base, outcome: 'new', converted: [] };
  }
  if (tier > owned.tier) {
    owned.tier = tier;
    owned.level = 1;
    owned.xp = 0;
    return { ...base, outcome: 'upgrade', converted: [] };
  }
  const converted = duplicateMaterials(db.hero(heroId).element, tier);
  for (const m of converted) player.inventory[m.itemId] = (player.inventory[m.itemId] ?? 0) + m.qty;
  return { ...base, outcome: 'duplicate', converted };
}
