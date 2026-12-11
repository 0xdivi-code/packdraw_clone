import { useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Eye,
  Gamepad2,
  Layers2,
  Package,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Star,
  Trophy,
  Users,
} from 'lucide-react'
import { luxuryPacks, money, products, winterPacks } from '../lib/data'
import { useVault } from '../lib/store'
import { LiveStrip, PackTile, SectionTitle } from '../components/UI'

/* ---------------------------------------------------------------- pack wheel */

/** One turn of the wheel in seconds; each 10° step therefore takes 2.5s. */
const WHEEL_CARDS = Array.from({ length: 54 }, (_, i) => ({
  pack: winterPacks[i % 6],
  tilt: i % 2 ? 4.5 : -4.5,
}))

/**
 * The hero banner: a shallow circular carousel. Each pack sits at the top of a
 * 1500px spoke around a centre below the fold, so only the small visible arc
 * shows and the packs appear to glide along a gentle curve as the rotor turns.
 */
function PackWheel() {
  const feed = useVault((s) => s.open)
  return (
    <div
      className="wheel-stage"
      aria-label="Winter pack carousel"
      aria-roledescription="carousel"
    >
      <div className="wheel-rotor">
        {WHEEL_CARDS.map(({ pack, tilt }, i) => (
          <div
            className="wheel-spoke"
            key={`${pack.id}-${i}`}
            style={{ '--angle': `${-180 + i * 6.8}deg` } as CSSProperties}
          >
            <button
              className="wheel-card"
              onClick={() => feed({ type: 'pack', id: pack.id })}
              aria-label={`Preview ${pack.name} pack`}
              tabIndex={i < 14 ? 0 : -1}
              style={{ '--tilt': `${tilt}deg` } as CSSProperties}
            >
              <img
                src={pack.image}
                alt=""
                loading={i < 14 ? 'eager' : 'lazy'}
                decoding="async"
                draggable={false}
              />
            </button>
          </div>
        ))}
      </div>
      <div className="wheel-fade wheel-fade-left" aria-hidden="true" />
      <div className="wheel-fade wheel-fade-right" aria-hidden="true" />
    </div>
  )
}

/* ------------------------------------------------------------- how it works */

function HowItWorks() {
  const open = useVault((s) => s.open)
  const pick = ['coal-or-cars', 'gift-giving', 'stocking-stuffers'].map(
    (id) => winterPacks.find((p) => p.id === id)!,
  )
  const marquee = [...products.slice(0, 7), ...products.slice(0, 7)]
  const ship = products.find((p) => p.id === 'royal-oak') ?? products[0]
  return (
    <section className="howit container" id="how-it-works">
      <div className="howit-head">
        <div>
          <h2>How it works</h2>
          <p>
            Pick a pack, reveal a collectible, then keep it in your vault or
            study its odds.
          </p>
        </div>
        <Link to="/packs" className="btn blue">
          Start opening
        </Link>
      </div>
      <div className="howit-grid">
        <article className="howit-card howit-pick">
          <div className="howit-copy">
            <h3>Pick a pack</h3>
            <p>
              Browse packs by theme and price. Every pack shows exactly what’s
              inside and the odds for each item.
            </p>
          </div>
          <div className="pick-fan" aria-hidden="true">
            {pick.map((pack, i) => (
              <button
                key={pack.id}
                className={`pick-fan-card pick-${i}`}
                onClick={() => open({ type: 'pack', id: pack.id })}
                tabIndex={-1}
              >
                <img src={pack.image} alt="" loading="lazy" draggable={false} />
              </button>
            ))}
          </div>
        </article>
        <article className="howit-card howit-unbox">
          <div className="howit-copy">
            <h3>Unbox an item</h3>
            <p>
              Open it and watch the reveal. Every pull is a labelled demo
              collectible with its own illustrated odds.
            </p>
          </div>
          <div className="unbox-marquee">
            <div className="unbox-track">
              {marquee.map((p, i) => (
                <span className="unbox-chip" key={`${p.id}-${i}`}>
                  <img src={p.image} alt="" loading="lazy" draggable={false} />
                </span>
              ))}
            </div>
          </div>
        </article>
        <article className="howit-card howit-ship">
          <div className="howit-copy">
            <h3>Save it or study it</h3>
            <p>
              Keep your finds in the trophy case, compare what you pulled with
              the listed odds, and try another pack whenever you like.
            </p>
          </div>
          <button
            className="ship-row"
            onClick={() => open({ type: 'product', id: ship.id })}
          >
            <img src={ship.image} alt="" loading="lazy" draggable={false} />
            <span>
              <strong>{ship.name}</strong>
              <small>Demo collectible · saved to your vault</small>
            </span>
            <b>{money(ship.value)}</b>
          </button>
        </article>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ new packs */

function NewPacks() {
  const { addCart, open, notify } = useVault()
  return (
    <section className="new-packs container">
      <div className="new-packs-head">
        <h2>New packs</h2>
        <Link to="/packs" className="btn subtle small">
          View all
        </Link>
      </div>
      <div className="new-packs-grid">
        {luxuryPacks.slice(0, 5).map((pack) => (
          <div className="new-pack" key={pack.id}>
            <div className="new-pack-actions">
              <button
                className="new-pack-action"
                aria-label={`Add ${pack.name} to cart`}
                onClick={() => {
                  addCart(pack.id, 1)
                  notify(`${pack.name} added to your cart`)
                }}
              >
                <Star size={14} />
              </button>
              <button
                className="new-pack-action"
                aria-label={`View ${pack.name} details`}
                onClick={() => open({ type: 'pack', id: pack.id })}
              >
                <Eye size={15} />
              </button>
            </div>
            <PackTile pack={pack} />
          </div>
        ))}
      </div>
    </section>
  )
}

/* --------------------------------------------------------------- home banner */

function HomeBanner() {
  const open = useVault((s) => s.open)
  return (
    <section className="home-banner container">
      <div className="home-banner-art" aria-hidden="true" />
      <div className="home-banner-copy">
        <h2>Make your first open count</h2>
        <p>
          Create your local profile, open a demo pack in under a minute, and
          keep every find in your vault.
        </p>
        <button
          className="btn blue"
          onClick={() => open({ type: 'auth', mode: 'register' })}
        >
          Create free account
        </button>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------- faq */

const FAQS: [string, string][] = [
  [
    'What is LootVault Studio?',
    'A browser-local demonstration of a mystery-pack storefront. Every pack, price, probability, and counter is illustrative, and progress lives in this browser.',
  ],
  [
    'Is it safe and fair?',
    'Nothing real is purchased or shipped. Each pack lists its contents and odds up front, and a free demo opening is available for every pack.',
  ],
  [
    'Can I deposit or withdraw money?',
    'No. No payment provider, wallet, blockchain, or identity service is connected. Deposit screens are visual examples only and cannot move funds.',
  ],
  [
    'How do I open a pack?',
    'Open the Packs tab, choose a pack, review its contents and odds, then select Open demo pack. The revealed collectible is saved to your local trophy case.',
  ],
  [
    'What are battles?',
    'Battles are a demo game mode where lineups compete on pack pulls. Rooms, replays, and results are simulated locally and have no monetary value.',
  ],
  [
    'How do I get support?',
    'Use the help center in the header for a searchable guide to packs, storage, and the advent calendar. No live agent or external service is connected.',
  ],
]

function HomeFaq() {
  const [openItem, setOpenItem] = useState<number | null>(0)
  return (
    <section className="home-faq container">
      <h2>Frequently asked questions</h2>
      <div className="home-faq-grid">
        {[0, 1].map((column) => (
          <div className="home-faq-col" key={column}>
            {FAQS.slice(column * 3, column * 3 + 3).map(([question, answer]) => {
              const index = FAQS.findIndex(([q]) => q === question)
              const expanded = openItem === index
              return (
                <div className="faq-item" key={question}>
                  <button
                    onClick={() => setOpenItem(expanded ? null : index)}
                    aria-expanded={expanded}
                  >
                    {question}
                    <ChevronDown size={16} />
                  </button>
                  {expanded && <p>{answer}</p>}
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------- page */

export function Home() {
  const { open, signedIn, history } = useVault()
  return (
    <main className="home">
      <section className="hero">
        <div className="hero-sky" aria-hidden="true" />
        <PackWheel />
        <div className="hero-copy">
          <span className="collection-kicker">
            <i />
            <Snowflake size={13} />
            WINTER COLLECTION
            <span className="kicker-divider" />
            VOL. 01
            <i />
          </span>
          <h1>
            Virtual packs. <span>Real prizes.</span>
          </h1>
          <p>
            Luxury watches, rare cards, and iconic collectibles.
            <br className="mobile-break" /> Discover what’s inside.
          </p>
          <div className="hero-ctas">
            {signedIn ? (
              <Link to="/dashboard" className="btn blue hero-primary">
                Enter your vault <ArrowRight size={17} />
              </Link>
            ) : (
              <button
                className="btn blue hero-primary"
                onClick={() => open({ type: 'auth', mode: 'register' })}
              >
                Create free account <ArrowRight size={17} />
              </button>
            )}
            <Link to="/packs" className="btn hero-secondary">
              <Layers2 size={16} />
              Explore packs
            </Link>
          </div>
          <span className="hero-trust">
            <ShieldCheck size={12} />
            Demo experience
            <span />
            No purchase necessary
          </span>
        </div>
      </section>
      <LiveStrip />
      <section
        className="stats-bar container"
        aria-label="Illustrative platform statistics"
      >
        {[
          { icon: Trophy, value: '$500M+', label: 'Prize value discovered' },
          { icon: Package, value: '7K+', label: 'Collectibles in the vault' },
          {
            icon: Layers2,
            value: (
              83429153 + history.filter((h) => h.kind === 'Pack').length
            ).toLocaleString('en-US'),
            label: 'Packs opened',
          },
          { icon: Users, value: '260K+', label: 'Collectors & counting' },
        ].map(({ icon: Icon, value, label }, i) => (
          <div className="stat" key={label}>
            <span className="stat-icon">
              <Icon size={22} strokeWidth={1.6} />
            </span>
            <div>
              <strong>{value}</strong>
              <span>
                {i === 2 && <i className="tiny-live" />}
                {label}
              </span>
            </div>
          </div>
        ))}
      </section>
      <p className="stats-promo">
        New here? Get +5% on your first deposit. Use code{' '}
        <span>PACKDRAW</span>
      </p>
      <HowItWorks />
      <section className="home-collection container">
        <SectionTitle
          overline="CURATED FOR THE SEASON"
          title="The winter collection"
          icon={<Snowflake size={22} />}
          action={
            <Link className="text-link" to="/packs">
              View all packs <ArrowUpRight size={15} />
            </Link>
          }
        />
        <div className="featured-grid">
          {winterPacks.map((p) => (
            <PackTile key={p.id} pack={p} />
          ))}
        </div>
      </section>
      <NewPacks />
      <HomeBanner />
      <HomeFaq />
      <div className="home-faq-note">
        <Sparkles size={14} />
        Questions about the demo? Open the help center from the header.
        <Gamepad2 size={14} />
      </div>
    </main>
  )
}
