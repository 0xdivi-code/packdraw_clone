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

/* --------------------------------------------------------------- fairness */

/**
 * The ticket-number construction PackDraw publishes on its fairness page:
 * sha512("<clientSeed>:<serverSeed>:<nonce>") read as a big integer, reduced
 * modulo 1,000,000 and shifted to the range 1..1,000,000.
 *
 * This reimplements the *published* formula only. Running it locally proves the
 * arithmetic is reproducible; it cannot prove that any server committed to a
 * seed, because that requires a server we do not have.
 */
export function ticketNumber(
  clientSeed: string,
  serverSeed: string,
  nonce: number,
): bigint {
  const digest = sha512(`${clientSeed}:${serverSeed}:${nonce}`)
  return (BigInt('0x' + digest) % 1_000_000n) + 1n
}

/** Minimal synchronous SHA-512 for the demonstrator (UTF-8 input, hex out). */
export function sha512(message: string): string {
  const K = [
    '428a2f98d728ae22', '7137449123ef65cd', 'b5c0fbcfec4d3b2f', 'e9b5dba58189dbbc',
    '3956c25bf348b538', '59f111f1b605d019', '923f82a4af194f9b', 'ab1c5ed5da6d8118',
    'd807aa98a3030242', '12835b0145706fbe', '243185be4ee4b28c', '550c7dc3d5ffb4e2',
    '72be5d74f27b896f', '80deb1fe3b1696b1', '9bdc06a725c71235', 'c19bf174cf692694',
    'e49b69c19ef14ad2', 'efbe4786384f25e3', '0fc19dc68b8cd5b5', '240ca1cc77ac9c65',
    '2de92c6f592b0275', '4a7484aa6ea6e483', '5cb0a9dcbd41fbd4', '76f988da831153b5',
    '983e5152ee66dfab', 'a831c66d2db43210', 'b00327c898fb213f', 'bf597fc7beef0ee4',
    'c6e00bf33da88fc2', 'd5a79147930aa725', '06ca6351e003826f', '142929670a0e6e70',
    '27b70a8546d22ffc', '2e1b21385c26c926', '4d2c6dfc5ac42aed', '53380d139d95b3df',
    '650a73548baf63de', '766a0abb3c77b2a8', '81c2c92e47edaee6', '92722c851482353b',
    'a2bfe8a14cf10364', 'a81a664bbc423001', 'c24b8b70d0f89791', 'c76c51a30654be30',
    'd192e819d6ef5218', 'd69906245565a910', 'f40e35855771202a', '106aa07032bbd1b8',
    '19a4c116b8d2d0c8', '1e376c085141ab53', '2748774cdf8eeb99', '34b0bcb5e19b48a8',
    '391c0cb3c5c95a63', '4ed8aa4ae3418acb', '5b9cca4f7763e373', '682e6ff3d6b2b8a3',
    '748f82ee5defb2fc', '78a5636f43172f60', '84c87814a1f0ab72', '8cc702081a6439ec',
    '90befffa23631e28', 'a4506cebde82bde9', 'bef9a3f7b2c67915', 'c67178f2e372532b',
    'ca273eceea26619c', 'd186b8c721c0c207', 'eada7dd6cde0eb1e', 'f57d4f7fee6ed178',
    '06f067aa72176fba', '0a637dc5a2c898a6', '113f9804bef90dae', '1b710b35131c471b',
    '28db77f523047d84', '32caab7b40c72493', '3c9ebe0a15c9bebc', '431d67c49c100d4c',
    '4cc5d4becb3e42b6', '597f299cfc657e2a', '5fcb6fab3ad6faec', '6c44198c4a475817',
  ].map((h) => BigInt('0x' + h))
  const H = [
    '6a09e667f3bcc908', 'bb67ae8584caa73b', '3c6ef372fe94f82b', 'a54ff53a5f1d36f1',
    '510e527fade682d1', '9b05688c2b3e6c1f', '1f83d9abfb41bd6b', '5be0cd19137e2179',
  ].map((h) => BigInt('0x' + h))
  const bytes = new TextEncoder().encode(message)
  const bitLen = BigInt(bytes.length) * 8n
  const padded: number[] = Array.from(bytes)
  padded.push(0x80)
  while (padded.length % 128 !== 112) padded.push(0)
  for (let i = 15; i >= 0; i--) {
    padded.push(Number((bitLen >> BigInt(i * 8)) & 0xffn))
  }
  const mask = (1n << 64n) - 1n
  const rotr = (x: bigint, n: bigint) => ((x >> n) | (x << (64n - n))) & mask
  const S = {
    S0: (x: bigint) => rotr(x, 28n) ^ rotr(x, 34n) ^ rotr(x, 39n),
    S1: (x: bigint) => rotr(x, 14n) ^ rotr(x, 18n) ^ rotr(x, 41n),
    s0: (x: bigint) => rotr(x, 1n) ^ rotr(x, 8n) ^ (x >> 7n),
    s1: (x: bigint) => rotr(x, 19n) ^ rotr(x, 61n) ^ (x >> 6n),
  }
  for (let off = 0; off < padded.length; off += 128) {
    const w: bigint[] = []
    for (let i = 0; i < 16; i++) {
      let v = 0n
      for (let j = 0; j < 8; j++) v = (v << 8n) | BigInt(padded[off + i * 8 + j])
      w.push(v)
    }
    for (let i = 16; i < 80; i++) {
      w.push(
        (S.s1(w[i - 2]) + w[i - 7] + S.s0(w[i - 15]) + w[i - 16]) & mask,
      )
    }
    let [a, b, c, d, e, f, g, h] = H
    for (let i = 0; i < 80; i++) {
      const t1 = (h + S.S1(e) + ((e & f) ^ (~e & g) & mask) + K[i] + w[i]) & mask
      const t2 = (S.S0(a) + ((a & b) ^ (a & c) ^ (b & c)) & mask) & mask
      h = g; g = f; f = e
      e = (d + t1) & mask
      d = c; c = b; b = a
      a = (t1 + t2) & mask
    }
    const next = [a, b, c, d, e, f, g, h]
    for (let i = 0; i < 8; i++) H[i] = (H[i] + next[i]) & mask
  }
  return H.map((v) => v.toString(16).padStart(16, '0')).join('')
}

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

/**
 * Thursday-to-midnight countdown used by the advent calendar: the reference
 * shows "Opens in 16:47:50" on the next locked door, i.e. time to local
 * midnight. Returns milliseconds.
 */
export function untilNextMidnight(from = new Date()) {
  const next = new Date(from)
  next.setHours(24, 0, 0, 0)
  return Math.max(0, next.getTime() - from.getTime())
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
