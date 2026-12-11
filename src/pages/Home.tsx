import { type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  ChevronRight,
  Gamepad2,
  Layers2,
  Package,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react'
import { art, winterPacks } from '../lib/data'
import { useVault } from '../lib/store'
import { LiveStrip, PackTile, SectionTitle } from '../components/UI'
export function Home() {
  const { open, signedIn, history } = useVault()
  const names = [
    'sleigh-ride',
    'christmas-morning',
    'coal-or-cars',
    'gift-giving',
    'stocking-stuffers',
    'north-pole',
  ]
  return (
    <main className="home">
      <section className="hero">
        <div className="hero-sky" aria-hidden="true" />
        <div
          className="pack-fan"
          aria-label="Explore the winter pack collection"
        >
          {names.map((name, i) => (
            <button
              key={name}
              className={`fan-card fan-${i}`}
              style={
                {
                  '--rotate': `${[-21, -13, -5, 5, 13, 21][i]}deg`,
                  '--x': `${[8, 24.5, 41.4, 58.6, 75.5, 92][i]}%`,
                  '--y': `${[80, 28, 0, 0, 28, 80][i]}px`,
                } as CSSProperties
              }
              aria-label={`Preview ${winterPacks.find((p) => p.id === name)?.name} pack`}
              onClick={() => open({ type: 'pack', id: name })}
            >
              <img
                alt={`${name.replaceAll('-', ' ')} winter mystery pack`}
                src={art(name)}
                fetchPriority={i === 2 ? 'high' : 'auto'}
                draggable={false}
              />
            </button>
          ))}
        </div>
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
      <section className="how-section container">
        <SectionTitle
          overline="A LOOK INSIDE"
          title="From pack to collection"
        />
        <div className="how-grid">
          {[
            {
              icon: Box,
              title: 'Choose your pack',
              text: 'Explore limited collections and preview every possible collectible.',
            },
            {
              icon: Sparkles,
              title: 'Reveal the surprise',
              text: 'Try a free demo opening. Every item and probability is shown up front.',
            },
            {
              icon: Gamepad2,
              title: 'Build your vault',
              text: 'Save your favorite finds, join a demo battle, and discover seasonal rewards.',
            },
          ].map(({ icon: Icon, title, text }, i) => (
            <div key={title}>
              <span className="how-num">0{i + 1}</span>
              <Icon size={25} />
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
        <Link to="/packs" className="text-link">
          Browse the vault <ChevronRight size={15} />
        </Link>
      </section>
    </main>
  )
}
