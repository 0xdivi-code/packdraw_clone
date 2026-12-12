import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { type Pack, type Product, type Battle } from './data'
import {
  LEVEL_XP,
  REWARD_XP,
  type RewardCadence,
  levelOf,
  XP_PER_OPEN,
} from './gameLogic'

export const localId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) =>
    n.toString(16).padStart(2, '0'),
  ).join('')
export type Dialog = {
  type:
    | 'auth'
    | 'cart'
    | 'deposit'
    | 'pack'
    | 'product'
    | 'create-pack'
    | 'battle'
    | 'help'
    | 'info'
    | 'gift'
    | 'trophies'
    | 'level'
    | 'activity'
  id?: string
  title?: string
  text?: string
  mode?: string
}
export type Activity = {
  id: string
  kind: string
  detail: string
  date: string
  value: string
  status: string
}
export type Trophy = Product & { uid: string; source: string; date: string }
type Prefs = {
  sound: boolean
  snow: boolean
  publicProfile: boolean
  analytics: boolean
  emails: boolean
  theme: string
}
export type Rewards = Partial<Record<RewardCadence, string>>
type Vault = {
  signedIn: boolean
  username: string
  /** Stable demo account reference, generated once per profile. */
  accountId: string
  avatar: number
  xp: number
  cart: Record<string, number>
  favorites: string[]
  trophies: Trophy[]
  history: Activity[]
  customPacks: Pack[]
  battles: Battle[]
  joinedBattles: string[]
  claimedDays: number[]
  rewardClaims: Rewards
  prefs: Prefs
  modal: Dialog | null
  toast: string
  toastKey: number
  open: (modal: Dialog) => void
  close: () => void
  notify: (s: string) => void
  login: (name: string) => void
  logout: () => void
  profile: (name: string) => void
  setAvatar: (index: number) => void
  nextAvatar: () => void
  addCart: (id: string, n?: number) => void
  setQty: (id: string, n: number) => void
  clearCart: () => void
  toggleFavorite: (id: string) => void
  addXp: (n: number) => void
  collect: (p: Product, source: string) => void
  sellTrophy: (uid: string) => void
  splitTrophy: (uid: string) => void
  log: (kind: string, detail: string, value: string, status: string) => void
  addPack: (p: Pack) => void
  addBattle: (b: Battle) => void
  joinBattle: (id: string, seed?: Battle) => void
  leaveBattle: (id: string) => void
  finishBattle: (id: string) => void
  claimDay: (day: number) => void
  claimReward: (cadence: RewardCadence) => void
  preference: <K extends keyof Prefs>(key: K, value: Prefs[K]) => void
  resetProgress: () => void
}
const startingAccountId = () => `lv_demo_${localId().slice(0, 12)}`
export const useVault = create<Vault>()(
  persist(
    (set, get) => ({
      signedIn: false,
      username: 'fancy_albatross810',
      accountId: startingAccountId(),
      avatar: 0,
      xp: 0,
      cart: {},
      favorites: [],
      trophies: [],
      history: [],
      customPacks: [],
      battles: [],
      joinedBattles: [],
      claimedDays: [],
      rewardClaims: {},
      prefs: {
        sound: false,
        snow: true,
        publicProfile: false,
        analytics: false,
        emails: false,
        theme: 'Midnight',
      },
      modal: null,
      toast: '',
      toastKey: 0,
      open: (modal) => set({ modal }),
      close: () => set({ modal: null }),
      notify: (toast) => set((s) => ({ toast, toastKey: s.toastKey + 1 })),
      login: (username) =>
        set({
          signedIn: true,
          username: username.trim() || get().username,
          modal: null,
        }),
      logout: () => set({ signedIn: false, modal: null }),
      profile: (username) => set({ username }),
      setAvatar: (avatar) => set({ avatar: ((avatar % 8) + 8) % 8 }),
      nextAvatar: () => set((s) => ({ avatar: (s.avatar + 1) % 8 })),
      addCart: (id, n = 1) =>
        set((s) => ({
          cart: { ...s.cart, [id]: Math.min(99, (s.cart[id] || 0) + n) },
        })),
      setQty: (id, n) =>
        set((s) => {
          const cart = { ...s.cart }
          if (n <= 0) delete cart[id]
          else cart[id] = Math.min(99, n)
          return { cart }
        }),
      clearCart: () => set({ cart: {} }),
      toggleFavorite: (id) =>
        set((s) => ({
          favorites: s.favorites.includes(id)
            ? s.favorites.filter((f) => f !== id)
            : [...s.favorites, id],
        })),
      addXp: (n) =>
        set((s) => {
          const before = levelOf(s.xp)
          const xp = s.xp + n
          const after = levelOf(xp)
          if (after > before) {
            setTimeout(
              () =>
                get().notify(
                  `Level ${after} unlocked${after % 5 === 0 ? ' · new free pack available' : ''}`,
                ),
              250,
            )
          }
          return { xp }
        }),
      collect: (p, source) =>
        set((s) => ({
          trophies: [
            { ...p, uid: localId(), source, date: new Date().toISOString() },
            ...s.trophies,
          ].slice(0, 250),
          xp: s.xp + XP_PER_OPEN,
        })),
      sellTrophy: (uid) =>
        set((s) => {
          const item = s.trophies.find((t) => t.uid === uid)
          if (!item) return s
          return {
            trophies: s.trophies.filter((t) => t.uid !== uid),
            history: [
              {
                id: localId().slice(0, 8).toUpperCase(),
                kind: 'Sale',
                detail: `${item.name} sold to vault balance`,
                value: `$${item.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                status: 'Demo sale',
                date: new Date().toISOString(),
              },
              ...s.history,
            ].slice(0, 300),
          }
        }),
      splitTrophy: (uid) =>
        set((s) => {
          const item = s.trophies.find((t) => t.uid === uid)
          if (!item || item.value < 2) return s
          const half = Math.round((item.value / 2) * 100) / 100
          const voucher = (n: number): Trophy => ({
            ...item,
            uid: localId(),
            name: `${item.name} · voucher ${n}/2`,
            value: half,
            date: new Date().toISOString(),
          })
          return {
            trophies: [
              voucher(1),
              voucher(2),
              ...s.trophies.filter((t) => t.uid !== uid),
            ].slice(0, 250),
            history: [
              {
                id: localId().slice(0, 8).toUpperCase(),
                kind: 'Sale',
                detail: `${item.name} split into two vouchers`,
                value: `$${half.toFixed(2)} × 2`,
                status: 'Demo split',
                date: new Date().toISOString(),
              },
              ...s.history,
            ].slice(0, 300),
          }
        }),
      log: (kind, detail, value, status) =>
        set((s) => ({
          history: [
            {
              id: localId().slice(0, 8).toUpperCase(),
              kind,
              detail,
              value,
              status,
              date: new Date().toISOString(),
            },
            ...s.history,
          ].slice(0, 300),
        })),
      addPack: (p) => set((s) => ({ customPacks: [p, ...s.customPacks] })),
      addBattle: (b) =>
        set((s) => ({
          battles: [b, ...s.battles],
          joinedBattles: Array.from(new Set([...s.joinedBattles, b.id])),
        })),
      joinBattle: (id, seed) =>
        set((s) => {
          if (s.joinedBattles.includes(id)) return s
          const existing = s.battles.find((b) => b.id === id)
          return {
            joinedBattles: [...s.joinedBattles, id],
            // Built-in rooms are copied in the first time they are joined so the
            // extra seat survives a refresh.
            battles: existing
              ? s.battles.map((b) =>
                  b.id === id
                    ? {
                        ...b,
                        players: Math.min(b.maxPlayers || 4, b.players + 1),
                        joined: true,
                      }
                    : b,
                )
              : [
                  ...(seed
                    ? [
                        {
                          ...seed,
                          players: Math.min(seed.maxPlayers || 4, seed.players + 1),
                          joined: true,
                        },
                      ]
                    : []),
                  ...s.battles,
                ],
          }
        }),
      leaveBattle: (id) =>
        set((s) => ({
          joinedBattles: s.joinedBattles.filter((j) => j !== id),
          battles: s.battles.map((b) =>
            b.id === id
              ? {
                  ...b,
                  players: Math.max(1, b.players - (b.joined ? 1 : 0)),
                  joined: false,
                }
              : b,
          ),
        })),
      finishBattle: (id) =>
        set((s) => ({
          battles: s.battles.map((b) =>
            b.id === id ? { ...b, status: 'Finished' } : b,
          ),
        })),
      claimDay: (day) =>
        set((s) => ({
          claimedDays: Array.from(new Set([...s.claimedDays, day])),
        })),
      claimReward: (cadence) =>
        set((s) => ({
          rewardClaims: {
            ...s.rewardClaims,
            [cadence]: new Date().toISOString(),
          },
          xp: s.xp + REWARD_XP[cadence],
          history: [
            {
              id: localId().slice(0, 8).toUpperCase(),
              kind: 'Reward',
              detail: `${cadence} reward claimed`,
              value: `${REWARD_XP[cadence]} XP`,
              status: 'Demo bonus',
              date: new Date().toISOString(),
            },
            ...s.history,
          ].slice(0, 300),
        })),
      preference: (key, value) => set((s) => ({ prefs: { ...s.prefs, [key]: value } })),
      resetProgress: () =>
        set({
          xp: 0,
          trophies: [],
          history: [],
          claimedDays: [],
          rewardClaims: {},
          joinedBattles: [],
          cart: {},
          favorites: [],
        }),
    }),
    {
      name: 'lootvault-studio-v1',
      version: 2,
      migrate: (persisted: unknown) => {
        const s = (persisted || {}) as Partial<Vault>
        return {
          ...s,
          accountId: s.accountId || startingAccountId(),
          favorites: s.favorites || [],
          joinedBattles: s.joinedBattles || [],
          rewardClaims: s.rewardClaims || {},
        } as Vault
      },
      partialize: (s) => ({
        signedIn: s.signedIn,
        username: s.username,
        accountId: s.accountId,
        avatar: s.avatar,
        xp: s.xp,
        cart: s.cart,
        favorites: s.favorites,
        trophies: s.trophies,
        history: s.history,
        customPacks: s.customPacks,
        battles: s.battles,
        joinedBattles: s.joinedBattles,
        claimedDays: s.claimedDays,
        rewardClaims: s.rewardClaims,
        prefs: s.prefs,
      }),
    },
  ),
)
/** XP needed to reach the next collector level. */
export const xpToNext = (xp: number) => LEVEL_XP - (xp % LEVEL_XP)
export function copyTextInner(text: string) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text)
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  const ok = document.execCommand('copy')
  document.body.removeChild(area)
  return ok ? Promise.resolve() : Promise.reject(new Error('copy failed'))
}
export async function copyText(text: string, message = 'Copied to clipboard') {
  try {
    await copyTextInner(text)
    useVault.getState().notify(message)
    return true
  } catch {
    useVault
      .getState()
      .open({ type: 'info', title: 'Copy this reference', text })
    return false
  }
}
export function playChime() {
  if (!useVault.getState().prefs.sound) return
  try {
    const ctx = new AudioContext()
    const gain = ctx.createGain()
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(620, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(950, ctx.currentTime + 0.12)
    gain.gain.setValueAtTime(0.055, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.26)
    osc.onended = () => {
      void ctx.close()
    }
  } catch {
    /* Sound is optional when browser audio is unavailable. */
  }
}
