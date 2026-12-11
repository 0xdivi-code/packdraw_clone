import { useEffect, useState, type ReactNode, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Copy,
  Gem,
  Info,
  Layers,
  PackageOpen,
  Radio,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Star,
} from 'lucide-react'
import {
  money,
  products,
  rarityColors,
  type Pack,
  type Product,
  ADVENT_DAY,
  SEASON,
} from '../lib/data'
import { copyText, useVault } from '../lib/store'
import { useActivityFeed } from '../lib/activity'
export function Mark({
  size = 29,
  mono = false,
}: {
  size?: number
  mono?: boolean
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
    >
      <path
        d="m14 6 13-3 6 23-13 4z"
        fill={mono ? 'currentColor' : '#76bcff'}
      />
      <path
        d="M8 9 22 5l7 25-14 4z"
        fill={mono ? 'currentColor' : '#2d81df'}
        stroke="var(--header)"
        strokeWidth="1.8"
      />
      <path
        d="M3 12.5 16.5 8l8 23-14 4z"
        fill={mono ? 'currentColor' : '#53adff'}
        stroke="var(--header)"
        strokeWidth="1.8"
      />
      <path
        d="m10 17 3.3-1.1 2.2 6.5 5.1-1.7 1 3.1-8.4 2.8z"
        fill={mono ? 'var(--header)' : '#fff'}
      />
    </svg>
  )
}
export function Brand({ small = false }: { small?: boolean }) {
  return (
    <span className={`brand ${small ? 'brand-small' : ''}`}>
      <Mark size={small ? 22 : 30} />
      <span>
        Loot<span className="brand-light">Vault</span>
      </span>
    </span>
  )
}
export function Avatar({
  index = 0,
  size = 32,
}: {
  index?: number
  size?: number
}) {
  const colors = [
    '#ffb631',
    '#a7a0fa',
    '#54cdb9',
    '#f799ac',
    '#7bb4ef',
    '#d6d771',
    '#f49768',
    '#c8a4e0',
  ]
  return (
    <span className="avatar" style={{ width: size, height: size }}>
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="24" fill="#e4eaf0" />
        <path
          d="M-1 34 14 7Q18 0 26 4l24 13 2 37H-1Z"
          fill={colors[index % colors.length]}
        />
        <ellipse cx="21" cy="25" rx="1.8" ry="2.1" fill="#20242b" />
        <ellipse cx="36" cy="27" rx="1.8" ry="2.1" fill="#20242b" />
        <path
          d={index % 2 ? 'M24 32q5 8 11 0' : 'M23 31q6 2 12 2-4 9-12-2'}
          fill="#20242b"
        />
      </svg>
    </span>
  )
}
export function DemoNote({
  children = 'Demo only. No real funds, payments, or physical prizes.',
}: {
  children?: ReactNode
}) {
  return (
    <div className="demo-note">
      <ShieldCheck size={15} />
      <span>{children}</span>
    </div>
  )
}
export function DemoLabel() {
  return (
    <span className="demo-label">
      <i />
      Demo
    </span>
  )
}
export function Empty({
  title,
  text,
  icon = <PackageOpen size={29} />,
  action,
}: {
  title: string
  text: string
  icon?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon">{icon}</span>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  )
}
export function SectionTitle({
  title,
  icon,
  action,
  overline,
}: {
  title: string
  icon?: ReactNode
  action?: ReactNode
  overline?: string
}) {
  return (
    <div className="section-title">
      <div>
        {overline && <span className="eyebrow">{overline}</span>}
        <h2>
          {icon}
          {title}
        </h2>
      </div>
      {action}
    </div>
  )
}
export function PackArt({
  pack,
  eager = false,
}: {
  pack: Pack
  eager?: boolean
}) {
  return (
    <div
      className={`pack-art ${pack.printed ? 'printed' : 'illustrated'}`}
      style={{ '--pack-hue': `${pack.hue || 0}deg` } as CSSProperties}
    >
      <img
        src={pack.image}
        alt={`${pack.name} collectible pack`}
        loading={eager ? 'eager' : 'lazy'}
        draggable={false}
      />
      {!pack.printed && (
        <>
          <div className="foil-top" />
          <svg
            className="pack-frost"
            viewBox="0 0 200 36"
            preserveAspectRatio="none"
            aria-hidden="true"
            style={{
              transform: pack.name.length % 2 ? 'scaleX(-1)' : undefined,
            }}
          >
            <path
              d="M0 0h102q-6 0-15 5T66 8q-8-1-11 3t-13 3q-9-4-15-1t-9 9q-4 5-6 2t-4 5q-1 6-6 5L0 31Z"
              fill="#c4ddf7"
            />
            <path
              d="M0 0h96q-7 1-16 5T61 6q-7-1-11 4t-12 1q-8-4-13 0t-11 9q-3 3-5 0t-4 5q-1 5-5 5Z"
              fill="#f9fcff"
            />
          </svg>
          <div className="pack-lettering">
            <span>LOOTVAULT ORIGINALS</span>
            <strong>{pack.name}</strong>
          </div>
          <span className="pack-edition">COLLECTOR EDITION</span>
          <div className="foil-bottom" />
        </>
      )}
    </div>
  )
}
export function PackTile({ pack }: { pack: Pack }) {
  const open = useVault((s) => s.open)
  const favourites = useVault((s) => s.favorites)
  const toggle = useVault((s) => s.toggleFavorite)
  const notify = useVault((s) => s.notify)
  const saved = favourites.includes(pack.id)
  return (
    <div className="pack-tile-wrap">
      <button
        onClick={() => open({ type: 'pack', id: pack.id })}
        className="pack-tile"
        aria-label={`View ${pack.name}, ${money(pack.price)}`}
      >
        <PackArt pack={pack} />
        <span className="pack-price">{money(pack.price)}</span>
      </button>
      <button
        className={`pack-favourite ${saved ? 'on' : ''}`}
        aria-label={
          saved ? `Remove ${pack.name} from favourites` : `Save ${pack.name} to favourites`
        }
        aria-pressed={saved}
        onClick={() => {
          toggle(pack.id)
          notify(saved ? 'Removed from favourites' : 'Saved to favourites')
        }}
      >
        <Star size={13} fill={saved ? 'currentColor' : 'none'} />
      </button>
    </div>
  )
}
export function FeedCard({
  product,
  index = 0,
}: {
  product: Product
  index?: number
}) {
  const open = useVault((s) => s.open)
  return (
    <button
      className="feed-card"
      onClick={() => open({ type: 'product', id: product.id })}
    >
      <span className="feed-avatar">
        <Avatar index={index} size={23} />
      </span>
      <span
        className="product-glow"
        style={{ '--glow': rarityColors[product.rarity] } as CSSProperties}
      >
        <img src={product.image} alt="" />
      </span>
      <span className="truncate">{product.name}</span>
      <strong>{money(product.value)}</strong>
    </button>
  )
}
export function OpensRail() {
  const feed = useActivityFeed()
  return (
    <aside className="opens-rail" aria-label="Featured demo opens">
      <h3>
        <Sparkles size={16} className="gold" />
        Top Opens
      </h3>
      {products.slice(0, 3).map((p, i) => (
        <FeedCard product={p} index={i + 1} key={p.id} />
      ))}
      <h3 className="rail-live">
        <i className="live-dot" />
        Live Opens
      </h3>
      {feed.slice(0, 2).map(({ product, key }, i) => (
        <FeedCard product={product} index={i + 4} key={key} />
      ))}
    </aside>
  )
}
export function Workspace({
  children,
  rail = true,
  className = '',
}: {
  children: ReactNode
  rail?: boolean
  className?: string
}) {
  return (
    <main
      className={`workspace container ${className} ${rail ? 'with-rail' : ''}`}
    >
      <div className="work-main">{children}</div>
      {rail && <OpensRail />}
    </main>
  )
}
export function WinterBanner({
  large = false,
  onGift,
}: {
  large?: boolean
  onGift?: () => void
}) {
  return (
    <div className={`winter-banner ${large ? 'large' : ''}`}>
      <div className="winter-banner-art" />
      <div className="banner-copy">
        <span className="eyebrow">
          <Snowflake size={13} />
          THE ADVENT COLLECTION
        </span>
        <h1>
          <em>$500,000</em> in prizes, a new gift every day.
        </h1>
        <p>
          A new gift unlocks every day from Dec 1 to Dec 25. Open it on its day,
          because missed days can’t be opened later.
        </p>
        {onGift ? (
          <button className="btn white" onClick={onGift}>
            Open today’s gift <ArrowRight size={15} />
          </button>
        ) : (
          <Link className="btn white" to="/advent">
            Open today’s gift <ArrowRight size={15} />
          </Link>
        )}
      </div>
      {large && (
        <div className="garland">
          {Array.from({ length: 24 }, (_, i) => (
            <i
              key={i}
              style={
                {
                  '--bulb': ['#f8c760', '#fb7fa3', '#65bdff', '#7ae0ae'][i % 4],
                  '--drop': `${(i % 3) * 5}px`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}
    </div>
  )
}
export function Countdown({ seconds = 33539 }: { seconds?: number }) {
  const [left, setLeft] = useState(seconds)
  useEffect(() => {
    const id = window.setInterval(
      () => setLeft((t) => Math.max(0, t - 1)),
      1000,
    )
    return () => clearInterval(id)
  }, [])
  return (
    <span className="numeric">
      {Math.floor(left / 3600)}H{' '}
      {String(Math.floor(left / 60) % 60).padStart(2, '0')}M{' '}
      {String(left % 60).padStart(2, '0')}S
    </span>
  )
}
export function CopyButton({
  text,
  label = 'Copy',
  small = false,
}: {
  text: string
  label?: string
  small?: boolean
}) {
  const [done, setDone] = useState(false)
  return (
    <button
      className={small ? 'icon-btn' : 'btn subtle small'}
      aria-label={label}
      onClick={async () => {
        if (await copyText(text)) {
          setDone(true)
          window.setTimeout(() => setDone(false), 1600)
        }
      }}
    >
      {done ? <Check size={15} /> : <Copy size={15} />}{' '}
      {!small && (done ? 'Copied' : label)}
    </button>
  )
}
export function LiveStrip() {
  const open = useVault((s) => s.open)
  const feed = useActivityFeed()
  return (
    <section className="live-section container">
      <div className="live-heading">
        <h2>
          <span className="live-signal">
            <Radio size={17} />
          </span>
          Live opens<span className="live-tag">LIVE</span>
        </h2>
        <button
          className="text-link"
          onClick={() => open({ type: 'activity' })}
        >
          View activity <ArrowUpRight size={14} />
        </button>
      </div>
      <div className="live-strip">
        {feed.slice(0, 5).map(({ product: p, handle, key }) => (
          <button
            key={key}
            className="live-item"
            onClick={() => open({ type: 'product', id: p.id })}
            style={{ '--rarity': rarityColors[p.rarity] } as CSSProperties}
          >
            <div className="live-image">
              <img src={p.image} alt="" />
            </div>
            <div>
              <span className="live-user">{handle}</span>
              <strong>{p.name.split(' · ')[0]}</strong>
              <b>{money(p.value)}</b>
            </div>
          </button>
        ))}
      </div>
    </section>
  )
}
export function InfoLine({ children }: { children: ReactNode }) {
  return (
    <p className="info-line">
      <Info size={15} />
      {children}
    </p>
  )
}
export function SeasonMark() {
  return (
    <span className="season-mark">
      <Snowflake size={12} />
      {SEASON.toUpperCase()}
      <i />
      DAY {ADVENT_DAY}
    </span>
  )
}
export function ProductBadge({ product }: { product: Product }) {
  return (
    <span
      className="rarity-badge"
      style={{ color: rarityColors[product.rarity] }}
    >
      <Gem size={12} />
      {product.rarity}
    </span>
  )
}
export function LevelArt({ level }: { level: number }) {
  return (
    <div className="level-art">
      <span className="level-foil" />
      <span className="level-mini">
        <Layers size={12} />
        LOOTVAULT
      </span>
      <div className="rank-symbol">
        {Array.from({ length: level < 10 ? 1 : level < 30 ? 2 : 3 }, (_, i) => (
          <b key={i} />
        ))}
        {level >= 20 && (
          <div className="rank-stars">
            {Array.from(
              { length: Math.min(3, Math.floor(level / 20)) },
              (_, i) => (
                <Star key={i} size={20} fill="currentColor" />
              ),
            )}
          </div>
        )}
      </div>
      <span className="level-edition">
        LEVEL {String(level).padStart(2, '0')}
      </span>
    </div>
  )
}
export function Footer() {
  const open = useVault((s) => s.open)
  return (
    <footer className="footer container">
      <div className="footer-top">
        <Link to="/" aria-label="LootVault home">
          <Brand small />
        </Link>
        <div>
          <Link to="/packs">Packs</Link>
          <Link to="/account/fairness">Fairness</Link>
          <button onClick={() => open({ type: 'help' })}>
            Help center <ChevronRight size={12} />
          </button>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 LootVault Studio</span>
        <span>
          Demo experience · All values are illustrative. No real-money
          transactions.
        </span>
      </div>
    </footer>
  )
}
