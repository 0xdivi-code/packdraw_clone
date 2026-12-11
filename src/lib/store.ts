import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { type Pack, type Product, type Battle } from './data'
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
type Vault = {
  signedIn: boolean
  username: string
  avatar: number
  xp: number
  cart: Record<string, number>
  trophies: Trophy[]
  history: Activity[]
  customPacks: Pack[]
  battles: Battle[]
  claimedDays: number[]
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
  nextAvatar: () => void
  addCart: (id: string, n?: number) => void
  setQty: (id: string, n: number) => void
  collect: (p: Product, source: string) => void
  log: (kind: string, detail: string, value: string, status: string) => void
  addPack: (p: Pack) => void
  addBattle: (b: Battle) => void
  finishBattle: (id: string) => void
  claimDay: (day: number) => void
  preference: <K extends keyof Prefs>(key: K, value: Prefs[K]) => void
}
export const useVault = create<Vault>()(
  persist(
    (set, get) => ({
      signedIn: false,
      username: 'fancy_albatross810',
      avatar: 0,
      xp: 0,
      cart: {},
      trophies: [],
      history: [],
      customPacks: [],
      battles: [],
      claimedDays: [],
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
      collect: (p, source) =>
        set((s) => ({
          trophies: [
            {
              ...p,
              uid: localId(),
              source,
              date: new Date().toISOString(),
            },
            ...s.trophies,
          ].slice(0, 250),
          xp: s.xp + 25,
        })),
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
      addBattle: (b) => set((s) => ({ battles: [b, ...s.battles] })),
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
      preference: (key, value) =>
        set((s) => ({ prefs: { ...s.prefs, [key]: value } })),
    }),
    {
      name: 'lootvault-studio-v1',
      partialize: (s) => ({
        signedIn: s.signedIn,
        username: s.username,
        avatar: s.avatar,
        xp: s.xp,
        cart: s.cart,
        trophies: s.trophies,
        history: s.history,
        customPacks: s.customPacks,
        battles: s.battles,
        claimedDays: s.claimedDays,
        prefs: s.prefs,
      }),
    },
  ),
)
export async function copyText(text: string, message = 'Copied to clipboard') {
  try {
    await navigator.clipboard.writeText(text)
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
