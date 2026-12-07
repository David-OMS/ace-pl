import type { FantasyRank } from "./fantasy-ranks";

export type { FantasyRank } from "./fantasy-ranks";
export { FANTASY_RANKS, rankFromPrice } from "./fantasy-ranks";

/** Fallback / default band prices when a row has no continuous price yet. */
export const FANTASY_RANK_PRICES: Record<FantasyRank, number> = {
  S: 12,
  A: 9,
  B: 7,
  C: 5,
};

/** Locked v1 squad size (1 GK + 6 starters + 2 bench). */
export const FANTASY_SQUAD_SIZE = 9;

/** Migration / new-tournament default; runtime budget lives on tournaments.fantasy_budget. */
export const FANTASY_DEFAULT_BUDGET = 68;

export const FANTASY_PRICE_FLOOR = 5;
export const FANTASY_PRICE_CEILING = 20;
/** Smallest price unit (admin edits and automatic changes). */
export const FANTASY_PRICE_STEP = 0.1;

/** Automatic price changes after each deadline, from that gameweek's transfers. */
/** +0.1m for every this-many managers transferring a player in. */
export const FANTASY_PRICE_TRANSFERS_IN_PER_RISE = 7;
/** −0.1m for every this-many managers transferring a player out. */
export const FANTASY_PRICE_TRANSFERS_OUT_PER_FALL = 5;
/** Cap on movement per gameweek, in steps (3 × 0.1 = ±0.3m). */
export const FANTASY_PRICE_MAX_STEPS_PER_GW = 3;

/** Free transfers granted each new gameweek; unused ones carry over. */
export const FANTASY_FREE_TRANSFERS_PER_GW = 1;
/** Most free transfers a manager can bank by carrying them over. */
export const FANTASY_MAX_BANKED_TRANSFERS = 5;
export const FANTASY_EXTRA_TRANSFER_HIT = 5;

/** Max players from one real club in a fantasy squad. */
export const FANTASY_MAX_PER_CLUB = 3;

/**
 * Unlimited squad edits until this gameweek's Thursday deadline
 * (1 = first GW only; 2 = through GW2 deadline for rule rebuilds).
 */
export const FANTASY_UNLIMITED_THROUGH_GAMEWEEK = 2;

/** DEF-MID-FWD; GK is always 1. */
export const FANTASY_FORMATIONS = ["2-2-2", "3-2-1", "2-3-1", "3-1-2"] as const;
export type FantasyFormation = (typeof FANTASY_FORMATIONS)[number];

/** Thursday 23:59 before the game day (Africa/Lagos). */
export const FANTASY_DEADLINE_WEEKDAY = 4;
export const FANTASY_DEADLINE_HOUR = 23;
export const FANTASY_DEADLINE_MINUTE = 59;

/** How many times an owner may rename their fantasy team after creating it. */
export const FANTASY_TEAM_NAME_MAX_CHANGES = 2;

export const FANTASY_TEAM_NAME_MAX_LENGTH = 40;

export const PLAYER_PHOTO_BUCKET = "player-photos";
