export const art = (name: string) => `/art/${name}.webp`
export const money = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
    value,
  )
export const compactMoney = (value: number) =>
  value >= 1000
    ? `$${(value / 1000).toLocaleString('en-US', { maximumFractionDigits: 1 })}K`
    : money(value)
export type Pack = {
  id: string
  name: string
  price: number
  image: string
  volatility: 'Low' | 'Medium' | 'High'
  series: string
  printed?: boolean
  hue?: number
  community?: boolean
  items?: string[]
}
export type Product = {
  id: string
  name: string
  value: number
  image: string
  category: string
  rarity: string
}
export const winterPacks: Pack[] = [
  ['coal-or-cars', 'Coal or Cars', 1000, 'High'],
  ['gift-giving', 'Gift Giving', 1, 'Low'],
  ['stocking-stuffers', 'Stocking Stuffers', 5, 'Low'],
  ['north-pole', 'North Pole', 750, 'High'],
  ['sleigh-ride', 'Sleigh Ride', 100, 'Medium'],
  ['christmas-morning', 'Christmas Morning', 50, 'Medium'],
].map(([id, name, price, volatility]) => ({
  id: String(id),
  name: String(name),
  price: Number(price),
  volatility: volatility as Pack['volatility'],
  image: art(String(id)),
  series: 'Winter collection',
  printed: true,
}))
export const luxuryPacks: Pack[] = [
  ['oil-baron', 'Oil Baron', 22965.23, 'High'],
  ['atlantis', 'Atlantis', 20052.85, 'High'],
  ['pharaoh', 'Pharaoh', 18719.39, 'Medium'],
  ['legacy', 'Legacy', 18472.74, 'High'],
  ['billionaire', 'Billionaire', 17439.57, 'Medium'],
  ['generational', 'Generational Wealth', 17424.28, 'High'],
  ['big-league', 'Big League', 15312.36, 'Medium'],
  ['desire', 'Desire', 15113.01, 'Medium'],
  ['bravery', 'Bravery', 14599.38, 'Low'],
  ['rolls-royce', 'Rolls Royce', 12968.46, 'Medium'],
].map(([id, name, price, volatility]) => ({
  id: String(id),
  name: String(name),
  price: Number(price),
  volatility: volatility as Pack['volatility'],
  image: art(String(id)),
  series: 'Vault originals',
}))
export const packs: Pack[] = [
  ...winterPacks,
  ...luxuryPacks,
  ...[
    ['rich', 'Rich', 9845.12, 0, 90],
    ['exquisite', 'Exquisite Taste', 7220.55, 2, -12],
    ['ascension', 'Ascension', 5480.9, 1, 48],
    ['chauffeur', 'Chauffeur', 3999, 8, 120],
    ['gold', 'Gold Reserve', 1500, 9, 25],
  ].map(([id, name, price, i, hue]) => ({
    ...luxuryPacks[Number(i)],
    id: String(id),
    name: String(name),
    price: Number(price),
    hue: Number(hue),
  })),
  {
    id: 'midnight-club',
    name: 'Midnight Club',
    price: 24,
    image: art('atlantis'),
    volatility: 'Medium',
    series: 'Community edition',
    community: true,
    hue: 68,
  },
]
export const products: Product[] = [
  ['royal-oak', 'Royal Oak Chronograph', 372000, 'Timepieces', 'Legendary'],
  ['urus', 'Lamborghini Urus SE', 350000, 'Automotive', 'Legendary'],
  ['tourbillon', 'Rose Gold Tourbillon', 300000, 'Timepieces', 'Legendary'],
  ['ferrari', 'Ferrari 296 GTB', 350000, 'Automotive', 'Legendary'],
  ['sneaker', 'Air Jordan 1 · Shattered Backboard', 1250, 'Sneakers', 'Epic'],
  ['graded-card', 'Charizard · PSA 10', 2800, 'Trading cards', 'Epic'],
  ['gold-coin', 'Gold Collector Coin', 75, 'Collectibles', 'Rare'],
  ['earbuds', 'AirPods Pro', 249, 'Technology', 'Rare'],
  ['phone', 'iPhone Pro · Midnight', 1199, 'Technology', 'Epic'],
  ['watch-parts', 'Swiss Watch Parts', 1, 'Collectibles', 'Common'],
  ['apple', 'Rainbow Apple Charm', 10, 'Collectibles', 'Common'],
  ['snow-globe', 'Winter Snow Globe', 25, 'Collectibles', 'Common'],
].map(([id, name, value, category, rarity]) => ({
  id: String(id),
  name: String(name),
  value: Number(value),
  image: art(String(id)),
  category: String(category),
  rarity: String(rarity),
}))
export const dealProducts: Product[] = [
  {
    id: 'gold-phone',
    name: 'The Great · Engraved Gold Edition',
    value: 350000,
    image: art('showcase-gold-phone'),
    category: 'Limited editions',
    rarity: 'Legendary',
  },
  products[3],
  {
    ...products[0],
    id: 'royal-oak-titanium',
    name: 'Audemars Piguet Royal Oak Titanium',
    value: 350000,
  },
  {
    id: 'aventador',
    name: 'Lamborghini Aventador Roadster',
    value: 350000,
    image: art('showcase-aventador'),
    category: 'Automotive',
    rarity: 'Legendary',
  },
  {
    ...products[2],
    id: 'rm72-01',
    name: 'Richard Mille RM 72-01',
    value: 350000,
  },
  ...products.filter((p) => p.id !== 'ferrari'),
  ...luxuryPacks.map((p) => ({
    id: `pack-${p.id}`,
    name: `${p.name} Collector Pack`,
    value: p.price,
    image: p.image,
    category: 'Collector packs',
    rarity: 'Epic',
  })),
  ...winterPacks.map((p) => ({
    id: `pack-${p.id}`,
    name: `${p.name} Winter Pack`,
    value: p.price,
    image: p.image,
    category: 'Winter packs',
    rarity: 'Rare',
  })),
]
export const handles = [
  'vaultfox',
  'orbit_99',
  'goldrush',
  'milo.exe',
  'rookie7',
  'nova_r',
  'cardkeeper',
  'frostbyte',
]
export const liveItems = [
  products[4],
  products[0],
  products[5],
  products[8],
  products[7],
  products[6],
  products[9],
  products[11],
]
export const rarityColors: Record<string, string> = {
  Common: '#a3adba',
  Rare: '#58aaff',
  Epic: '#b08bef',
  Legendary: '#e6b764',
}
export function contentsOf(pack: Pack) {
  if (pack.items?.length)
    return pack.items
      .map((id) => products.find((p) => p.id === id)!)
      .filter(Boolean)
  return pack.price > 500
    ? [products[6], products[4], products[8], products[2], products[1]]
    : [products[9], products[10], products[6], products[7], products[5]]
}
export const dropOdds = (count: number) =>
  count === 5
    ? [55, 28, 12, 4, 1]
    : Array.from(
        { length: count },
        (_, i) => Math.floor(100 / count) + (i === 0 ? 100 % count : 0),
      )
export const random = () =>
  crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296
export type Battle = {
  id: string
  mode: string
  packIds: string[]
  /** Seats that are currently taken (including you once you join). */
  players: number
  /** Total seats in the room. */
  maxPlayers?: number
  cost: number
  status: 'Live' | 'Open' | 'Finished'
  host: string
  /** True when the room was created or joined on this device. */
  local?: boolean
  joined?: boolean
  createdAt?: number
}
export const BATTLE_MODES = ['Classic', 'Jackpot', 'Share'] as const
/** Entry cost for a room, derived from its packs and mode. */
export function battleCost(
  packIds: string[],
  players: number,
  mode: string,
  pool: Pack[] = packs,
) {
  const total = packIds.reduce(
    (v, id) => v + (pool.find((p) => p.id === id)?.price || 0),
    0,
  )
  if (mode === 'Jackpot') return Math.round(total * players * 100) / 100
  if (mode === 'Share') return Math.round(total * 100) / 100
  return Math.round(total * 100) / 100
}
export const battleSeats = (b: Battle) => b.maxPlayers || Math.max(2, b.players)
export const sampleBattles: Battle[] = [
  {
    id: '1024',
    mode: 'Jackpot',
    packIds: ['coal-or-cars', 'sleigh-ride', 'north-pole'],
    players: 3,
    maxPlayers: 4,
    cost: 1850,
    status: 'Live',
    host: 'goldrush',
  },
  {
    id: '1023',
    mode: 'Share',
    packIds: ['gift-giving', 'stocking-stuffers', 'christmas-morning'],
    players: 2,
    maxPlayers: 3,
    cost: 56,
    status: 'Open',
    host: 'nova_r',
  },
  {
    id: '1022',
    mode: 'Classic',
    packIds: ['oil-baron', 'pharaoh'],
    players: 1,
    maxPlayers: 2,
    cost: 41684.62,
    status: 'Live',
    host: 'orbit_99',
  },
  {
    id: '1021',
    mode: 'Classic',
    packIds: ['sleigh-ride', 'christmas-morning'],
    players: 1,
    maxPlayers: 2,
    cost: 150,
    status: 'Open',
    host: 'vaultfox',
  },
  {
    id: '1020',
    mode: 'Share',
    packIds: ['north-pole', 'gift-giving', 'stocking-stuffers'],
    players: 4,
    maxPlayers: 4,
    cost: 756,
    status: 'Finished',
    host: 'cardkeeper',
  },
]
export const currencies = [
  ['ETH', 'Ethereum', 'Ethereum mainnet', '#9da8f8', 'Ξ'],
  ['BTC', 'Bitcoin', 'Bitcoin', '#f3ac38', '₿'],
  ['SOL', 'Solana', 'Solana mainnet', '#a491f4', '≋'],
  ['USDT', 'Tether', 'Ethereum · ERC-20', '#46b493', '₮'],
  ['USDC', 'USD Coin', 'Ethereum · ERC-20', '#499bdd', '$'],
  ['XRP', 'XRP', 'XRP Ledger', '#9ca4b1', '×'],
  ['LTC', 'Litecoin', 'Litecoin', '#a7b5cc', 'Ł'],
  ['BNB', 'BNB', 'BNB Smart Chain', '#e9bc4d', '◇'],
]
export const accountSections = [
  'Profile',
  'Deposits',
  'Withdrawals',
  'Claims',
  'Sales',
  'Battle History',
  'Pack History',
  'Deal History',
  'Draw History',
  'Affiliate',
]
export const settingsSections = ['Fairness', 'Security', 'Privacy', 'Theme']
export const slug = (s: string) => s.toLowerCase().replaceAll(' ', '-')
export const SEASON = 'December 2026'

/**
 * Advent availability is date-driven. The season covers December 2026; before
 * it starts no door is open (0), after it ends the calendar is complete (25).
 */
export function adventDay(date = new Date()) {
  const y = date.getFullYear()
  const m = date.getMonth()
  if (y < 2026 || (y === 2026 && m < 11)) return 0
  if (y > 2026) return 25
  return Math.min(25, date.getDate())
}
export const ADVENT_DAY = adventDay()

/** A curated 25-door calendar: small finds early, grails at the end. */
const adventGifts = [
  'snow-globe', 'apple', 'watch-parts', 'gold-coin', 'earbuds',
  'snow-globe', 'apple', 'watch-parts', 'gold-coin', 'earbuds',
  'gold-coin', 'graded-card', 'sneaker', 'phone', 'apple',
  'gold-coin', 'earbuds', 'graded-card', 'sneaker', 'watch-parts',
  'phone', 'gold-coin', 'graded-card', 'royal-oak', 'tourbillon',
]
export function adventGift(day: number): Product {
  const id = adventGifts[Math.min(24, Math.max(0, day - 1))]
  return products.find((p) => p.id === id) || products[0]
}
export type AdventState = 'Missed' | 'Locked' | 'Open today' | 'Collected'
export function adventState(
  day: number,
  claimed: number[],
  today = ADVENT_DAY,
): AdventState {
  if (day < today) return claimed.includes(day) ? 'Collected' : 'Missed'
  if (day > today) return 'Locked'
  return claimed.includes(day) ? 'Collected' : 'Open today'
}
