import { handles, liveItems } from './data'
import { useVault } from './store'

/** Real local reveals lead the illustrative public feed. Nothing is transmitted. */
export function useActivityFeed() {
  const trophies = useVault((s) => s.trophies)
  const username = useVault((s) => s.username)
  const publicName = useVault((s) => s.prefs.publicProfile)
  return [
    ...trophies
      .slice(0, 8)
      .map((item) => ({
        product: item,
        key: item.uid,
        handle: publicName ? username : 'Your vault',
      })),
    ...liveItems.map((product, i) => ({
      product,
      key: `sample-${product.id}`,
      handle: handles[i],
    })),
  ].slice(0, 12)
}
