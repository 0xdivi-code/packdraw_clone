/**
 * Pure game and progression logic. Nothing here touches React or storage, so
 * these rules can move to a server or API service without changing the UI.
 */
import {
  type Battle,
  type Pack,
  type Product,
  products,
  random,
} from './data'

/* ------------------------------------------------------------------ packs */

export type Drop = { product: Product; odds: number }

/** Weighted loot table for a pack. Odds always total 100. */
export function lootTable(pack: Pack, pool: Product[] = products): Drop[] {
  const items = pack.items?.length
    ? pack.items
        .map((id) => pool.find((p) => p.id === id))
        .filter((p): p is Product => !!p)
    : pool
        .filter((p) =>
          pack.price > 500
            ? ['gold-coin', 'sneaker', 'phone', 'tourbillon', 'urus'].includes(
                p.id,
              )
            : ['watch-parts', 'apple', 'gold-coin', 'earbuds', 'graded-card'].includes(
                p.id,
              ),
        )
        .sort((a, b) => a.value - b.value)
  const list = items.length ? items : pool.slice(0, 5)
  const weights = list.map((_, i) => Math.pow(0.42, i))
  const sum = weights.reduce((a, b) => a + b, 0)
  let running = 0
  return list.map((product, i) => {
    const odds =
      i === list.length - 1
        ? Math.round((100 - running) * 100) / 100
        : Math.round((weights[i] / sum) * 10000) / 100
    running += odds
    return { product, odds }
  })
}

/** Draw one item from a loot table using the browser CSPRNG. */
export function rollPack(table: Drop[]): Drop {
  let pick = random() * 100
  const hit = table.find((d) => (pick -= d.odds) < 0)
  return hit || table[table.length - 1]
}

/* ------------------------------------------------------------------ deals */

export const DEAL_MIN_CHANCE = 0.1
export const DEAL_MAX_CHANCE = 90

/** Price you pay for a chance at `product`, at `percent` success chance. */
export const dealPrice = (product: Product | null, percent: number) =>
  product ? Math.round(((product.value * percent) / 100) * 100) / 100 : 0

/** Payout multiplier for a chance: lower chance pays more. */
export const dealMultiplier = (percent: number) =>
  percent > 0 ? Math.round((100 / percent) * 100) / 100 : 0

export const dealRoll = (percent: number) => random() * 100 < percent

/* ------------------------------------------------------------------- draw */

export type Difficulty = 'Easy' | 'Medium' | 'Hard'
export const HAZARDS: Record<Difficulty, number> = {
  Easy: 1,
  Medium: 2,
  Hard: 3,
}
export const DRAW_MIN = 1
export const DRAW_MAX = 10000
export const DRAW_MULTIPLIERS = [1, 1.5, 2, 3, 5, 10]
export const SAFE_TILES = (difficulty: Difficulty) => 9 - HAZARDS[difficulty]

/**
 * Score multiplier after `safe` reveals. The selected multiplier is the cashout
 * target at the start; every safe reveal compounds a hazard-scaled step.
 */
export function drawMultiplier(
  difficulty: Difficulty,
  safe: number,
  target = 1,
) {
  const step = 1 + HAZARDS[difficulty] * 0.14
  return (
    Math.round(Math.pow(step, safe) * Math.max(1, target / 2) ** 0.35 * 100) /
    100
  )
}

/** Prize if the player cashes out now. */
export const drawPayout = (amount: number, multiplier: number) =>
  Math.round(amount * multiplier * 100) / 100

export function drawBombs(difficulty: Difficulty) {
  const set = new Set<number>()
  const hazards = HAZARDS[difficulty]
  while (set.size < hazards) set.add(Math.floor(random() * 9))
  return [...set]
}

/* ---------------------------------------------------------------- battles */

export type BattleMode = 'Classic' | 'Jackpot' | 'Share'

/** Each player's simulated pull value after a round of `pack`. */
export function battleRoundValue(pack: Pack) {
  return Math.round(pack.price * (0.15 + random() * 1.8) * 100) / 100
}

/**
 * Decide the outcome of a finished battle.
 *  - Classic: highest collected value wins
 *  - Jackpot: value-weighted draw for the whole pot
 *  - Share: every player receives an equal split
 */
export function settleBattle(
  mode: string,
  scores: number[],
): { winner: number; winnings: number[] } {
  const pot = scores.reduce((a, b) => a + b, 0)
  if (mode === 'Share') {
    const each = Math.round((pot / scores.length) * 100) / 100
    return { winner: -2, winnings: scores.map(() => each) }
  }
  if (mode === 'Jackpot') {
    let t = random() * pot
    const winner = Math.max(
      0,
      scores.findIndex((v) => (t -= v) <= 0),
    )
    return {
      winner,
      winnings: scores.map((_, i) => (i === winner ? pot : 0)),
    }
  }
  const winner = scores.indexOf(Math.max(...scores))
  return { winner, winnings: scores.map((_, i) => (i === winner ? pot : 0)) }
}

/* --------------------------------------------------------------- rewards */

/** Claim windows, in hours, for each reward cadence. */
export const REWARD_WINDOWS = { Daily: 24, Weekly: 168, Monthly: 720 } as const
export type RewardCadence = keyof typeof REWARD_WINDOWS
export const REWARD_XP: Record<RewardCadence, number> = {
  Daily: 15,
  Weekly: 60,
  Monthly: 150,
}
export const LEVEL_XP = 100
export const XP_PER_OPEN = 25

export const levelOf = (xp: number) => Math.floor(xp / LEVEL_XP) + 1
export const levelProgress = (xp: number) => xp % LEVEL_XP

/** Hours left until a reward can be claimed again. */
export function rewardReadyAt(
  lastClaimed: string | undefined,
  cadence: RewardCadence,
) {
  if (!lastClaimed) return 0
  const next =
    new Date(lastClaimed).getTime() + REWARD_WINDOWS[cadence] * 3_600_000
  return Math.max(0, next - Date.now())
}

export function rewardStatus(
  lastClaimed: string | undefined,
  cadence: RewardCadence,
): 'Claim now' | 'Ready soon' | 'Locked' {
  if (!lastClaimed) return 'Claim now'
  const left = rewardReadyAt(lastClaimed, cadence)
  if (left === 0) return 'Claim now'
  return left < 3_600_000 * 8 ? 'Ready soon' : 'Locked'
}

/** Free pack unlocks tied to collector levels. */
export const LEVEL_PACKS = [2, 5, 10, 20, 30, 40, 50, 60, 75, 100]
export const levelPackUnlocked = (level: number, xp: number) =>
  levelOf(xp) >= level

/** Human countdown like "2d 04h" / "04:12:33". */
export function formatDuration(ms: number) {
  if (ms <= 0) return '00:00:00'
  const total = Math.floor(ms / 1000)
  const d = Math.floor(total / 86400)
  const h = Math.floor((total % 86400) / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return d > 0 ? `${d}d ${pad(h)}h ${pad(m)}m` : `${pad(h)}:${pad(m)}:${pad(s)}`
}

/** Time remaining until a fixed future date (used by events). */
export function until(date: Date) {
  return Math.max(0, date.getTime() - Date.now())
}

/** Next occurrence of an hour-of-day in the local timezone. */
export function nextAt(hour: number, from = new Date()) {
  const d = new Date(from)
  d.setHours(hour, 0, 0, 0)
  if (d.getTime() <= from.getTime()) d.setDate(d.getDate() + 1)
  return d
}

/** End of the current week (Sunday 23:59 local). */
export function endOfWeek(from = new Date()) {
  const d = new Date(from)
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7))
  d.setHours(23, 59, 59, 0)
  if (d.getTime() <= from.getTime()) d.setDate(d.getDate() + 7)
  return d
}

/** Start of next month, local time. */
export function startOfNextMonth(from = new Date()) {
  return new Date(from.getFullYear(), from.getMonth() + 1, 1, 0, 0, 0, 0)
}

export type { Battle }
