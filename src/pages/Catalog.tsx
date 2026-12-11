import { useMemo, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Coins,
  Flag,
  Flame,
  Gift,
  Layers2,
  LockKeyhole,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Ticket,
  TrendingUp,
  Trophy,
  X,
} from 'lucide-react'
import {
  ADVENT_DAY,
  art,
  handles,
  money,
  packs,
  winterPacks,
  products,
} from '../lib/data'
import { useVault } from '../lib/store'
import {
  Avatar,
  Countdown,
  DemoLabel,
  DemoNote,
  Empty,
  LevelArt,
  PackTile,
  SectionTitle,
  SeasonMark,
  WinterBanner,
  Workspace,
} from '../components/UI'
export function Dashboard() {
  const { open } = useVault()
  return (
    <Workspace>
      <WinterBanner />
      <div className="dashboard-shortcuts">
        {[
          {
            name: 'Your best battle',
            label: 'Enter the arena',
            icon: Swords,
            image: 'gold-coin',
            path: '/battles',
          },
          {
            name: 'Your first pack',
            label: 'Discover a collectible',
            icon: Layers2,
            image: 'gift-giving',
            path: '/packs',
          },
          {
            name: 'Your best deal',
            label: 'Explore the vault',
            icon: TrendingUp,
            image: 'royal-oak',
            path: '/deals',
          },
        ].map(({ name, label, icon: Icon, image, path }) => (
          <Link to={path} key={name}>
            <Icon size={20} />
            <span>{name}</span>
            <strong>
              {label} <ArrowUpRight size={13} />
            </strong>
            <img src={art(image)} alt="" />
          </Link>
        ))}
      </div>
      <SectionTitle
        title="New Packs"
        icon={<Layers2 size={19} />}
        action={
          <Link to="/packs" className="text-link">
            View all <ArrowRight size={14} />
          </Link>
        }
      />
      <div className="pack-grid">
        {winterPacks.slice(0, 5).map((p) => (
          <PackTile key={p.id} pack={p} />
        ))}
      </div>
      <div className="dashboard-bottom">
        <div>
          <span className="eyebrow">YOUR COLLECTION</span>
          <h2>Every great vault starts somewhere.</h2>
          <p>Open a demo pack and save your first collectible.</p>
        </div>
        <button
          className="btn subtle"
          onClick={() => open({ type: 'trophies' })}
        >
          <Trophy size={16} />
          Trophy case
        </button>
      </div>
    </Workspace>
  )
}
export function SelectField({
  value,
  onChange,
  options,
  label,
  icon,
}: {
  value: string
  onChange: (s: string) => void
  options: string[]
  label: string
  icon?: React.ReactNode
}) {
  return (
    <label className="select-field">
      {icon}
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <ChevronDown size={14} />
    </label>
  )
}
export function SearchBox({
  value,
  onChange,
  placeholder = 'Search',
  reset,
}: {
  value: string
  onChange: (s: string) => void
  placeholder?: string
  reset?: () => void
}) {
  return (
    <label className="search-box">
      <Search size={17} />
      <input
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {reset ? (
        <button onClick={reset} type="button">
          Reset
        </button>
      ) : (
        value && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => onChange('')}
          >
            <X size={14} />
          </button>
        )
      )}
    </label>
  )
}
export function Packs() {
  const { customPacks, open } = useVault()
  const [query, setQuery] = useState('')
  const [type, setType] = useState('Official')
  const [sort, setSort] = useState('Price high to low')
  const [vol, setVol] = useState('Volatility')
  const [range, setRange] = useState('Price range')
  const reset = () => {
    setQuery('')
    setType('Official')
    setSort('Price high to low')
    setVol('Volatility')
    setRange('Price range')
  }
  const found = useMemo(
    () =>
      [...customPacks, ...packs]
        .filter(
          (p) =>
            p.name.toLowerCase().includes(query.toLowerCase()) &&
            (type === 'All packs' ||
              (type === 'Community'
                ? p.community
                : type === 'Winter collection'
                  ? p.printed
                  : !p.community)) &&
            (vol === 'Volatility' || p.volatility === vol) &&
            (range === 'Price range' ||
              (range === 'Under $100'
                ? p.price < 100
                : range === '$100 – $1,000'
                  ? p.price >= 100 && p.price <= 1000
                  : p.price > 1000)),
        )
        .sort((a, b) =>
          sort === 'Name A–Z'
            ? a.name.localeCompare(b.name)
            : sort === 'Price high to low'
              ? b.price - a.price
              : a.price - b.price,
        ),
    [query, type, sort, vol, range, customPacks],
  )
  return (
    <Workspace>
      <div className="catalog-top">
        <SearchBox
          value={query}
          onChange={setQuery}
          placeholder="Search packs"
          reset={reset}
        />
        <button
          className="btn blue"
          onClick={() => open({ type: 'create-pack' })}
        >
          <Plus size={18} />
          Create Pack
        </button>
      </div>
      <div className="catalog-filters">
        <SelectField
          label="Pack collection"
          value={type}
          onChange={setType}
          options={['Official', 'All packs', 'Winter collection', 'Community']}
          icon={<Layers2 size={15} />}
        />
        <SelectField
          label="Sort packs"
          value={sort}
          onChange={setSort}
          options={['Price high to low', 'Price low to high', 'Name A–Z']}
          icon={<SlidersHorizontal size={15} />}
        />
        <SelectField
          label="Volatility"
          value={vol}
          onChange={setVol}
          options={['Volatility', 'Low', 'Medium', 'High']}
          icon={<Flame size={15} />}
        />
        <SelectField
          label="Price range"
          value={range}
          onChange={setRange}
          options={[
            'Price range',
            'Under $100',
            '$100 – $1,000',
            'Over $1,000',
          ]}
          icon={<TrendingUp size={15} />}
        />
      </div>
      <h1 className="sr-only">Pack catalog</h1>
      {found.length ? (
        <div className="pack-grid catalog-grid">
          {found.map((p) => (
            <PackTile key={p.id} pack={p} />
          ))}
        </div>
      ) : (
        <Empty
          title="No packs found"
          text="Try a different search or clear your filters."
          action={
            <button className="btn subtle" onClick={reset}>
              <RotateCcw size={15} />
              Reset filters
            </button>
          }
        />
      )}
      <div className="catalog-count">
        {found.length} packs in this collection <DemoLabel />
      </div>
    </Workspace>
  )
}
export function Rewards() {
  const { username, avatar, xp, open } = useVault()
  const level = Math.floor(xp / 100)
  return (
    <Workspace>
      <h1 className="sr-only">Rewards</h1>
      <div className="rewards-top">
        {['Daily', 'Weekly', 'Monthly'].map((v, i) => (
          <div className="reward-box panel" key={v}>
            <div className={`reward-coin coin-${i}`}>
              <Coins size={34 + i * 3} strokeWidth={1.4} />
            </div>
            <h3>{v} Rewards</h3>
            <p>
              Claim your bonus for playing in the last{' '}
              {['day', '7 days', '30 days'][i]}.
            </p>
            <button className="btn subtle" disabled>
              Nothing to Claim
            </button>
          </div>
        ))}
      </div>
      <div className="level-progress">
        <div className="row gap-3">
          <Avatar index={avatar} size={46} />
          <div>
            <strong>{username}</strong>
            <p>
              Level {level} <span className="muted">· {xp} demo XP</span>
            </p>
          </div>
        </div>
        <div className="progress-track">
          <i style={{ width: `${xp % 100}%` }} />
        </div>
        <small>
          {100 - (xp % 100)}% away to Level {level + 1}
        </small>
      </div>
      <SectionTitle title="Free Packs" icon={<Layers2 size={18} />} />
      <div className="pack-grid">
        {[2, 10, 20, 30, 40, 50, 60, 75, 90, 100].map((n) => (
          <button
            key={n}
            className="pack-tile"
            aria-label={`Free Level ${n}`}
            onClick={() => open({ type: 'level', id: String(n) })}
          >
            <LevelArt level={n} />
            <span className="pack-price">
              {level < n ? <LockKeyhole size={14} /> : <Gift size={14} />}Free
              Level {n}
            </span>
          </button>
        ))}
      </div>
    </Workspace>
  )
}
export function Events() {
  const [tab, setTab] = useState('Raffle')
  const { username, avatar, open, history } = useVault()
  const raffle = tab === 'Raffle'
  const monthly = tab === 'Monthly Race'
  return (
    <Workspace>
      <h1 className="sr-only">Events and leaderboards</h1>
      <div className="segmented event-tabs">
        {['Raffle', 'Weekly Race', 'Monthly Race'].map((t) => (
          <button
            key={t}
            className={tab === t ? 'selected' : ''}
            onClick={() => setTab(t)}
          >
            {t === 'Raffle' ? <Ticket size={16} /> : <Flag size={16} />} {t}
          </button>
        ))}
      </div>
      <section className="raffle-panel panel">
        <div className="raffle-ticket">
          <div>
            <span className="eyebrow">
              {raffle ? 'DAILY VAULT EVENT' : 'COLLECTOR LEADERBOARD'}
            </span>
            <h2>
              {raffle ? 'Daily Raffle #647' : tab}{' '}
              <em>{raffle ? '$2,500' : monthly ? '$25,000' : '$10,000'}</em>
            </h2>
            <div className="countdown-box">
              {raffle ? 'Raffle draws in' : 'Race ends in'}{' '}
              <Countdown
                key={tab}
                seconds={monthly ? 679702 : raffle ? 33539 : 149381}
              />
            </div>
          </div>
        </div>
        <div className="raffle-user">
          <span className="row gap-3">
            <Avatar index={avatar} />
            <strong className="truncate">{username}</strong>
          </span>
          <span className="muted">
            {raffle ? 'Tickets' : 'Demo opens'}{' '}
            <b>{history.filter((h) => h.kind === 'Pack').length}</b>
          </span>
          <button
            className="btn subtle"
            onClick={() => open({ type: 'trophies' })}
          >
            Trophy case
          </button>
        </div>
      </section>
      <section className="about-raffle panel">
        <div className="about-copy">
          <h3>About the {raffle ? 'Daily Raffle' : tab}</h3>
          <p>
            {raffle
              ? 'Every demo pack opening adds a ticket to your collection. Explore the daily draw and its twenty featured winners. This is a preview event; prizes have no cash value.'
              : `Explore the most active collectors in this ${monthly ? 'monthly' : 'weekly'} demo race. Rankings are illustrative, and no real rewards are distributed.`}
          </p>
        </div>
        <div className="event-illustrations">
          <div>
            <img src={art('raffle-tickets')} alt="Golden raffle tickets" />
            <span>
              Open packs daily
              <br />
              for a chance to win!
            </span>
          </div>
          <div>
            <img src={art('alarm-clock')} alt="Blue alarm clock" />
            <span>
              Time is running out —<br />
              don’t miss your chance!
            </span>
          </div>
        </div>
      </section>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>{raffle ? 'Raffle #646 winners' : `${tab} collectors`}</th>
              <th>{raffle ? 'Tickets' : 'Packs opened'}</th>
              <th>Demo reward</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: raffle ? 20 : 8 }, (_, i) => (
              <tr key={i}>
                <td>{i + 1}</td>
                <td>
                  <span className="row gap-2">
                    <Avatar index={i + 1} size={24} />
                    <b>
                      {i < 8
                        ? handles[(i + (monthly ? 2 : 0)) % 8]
                        : `collector_${104 + i}`}
                    </b>
                  </span>
                </td>
                <td>
                  {(monthly ? 15320 : raffle ? 1191 : 4820) -
                    i * (raffle ? 53 : 287)}
                </td>
                <td className="green">
                  {money(
                    (raffle
                      ? [1000, 500, 250, 120, 120, 60, 60, 30]
                      : [2500, 1500, 1000, 500, 250, 150, 100, 50])[i] ||
                      (i < 14 ? 15 : 10),
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <DemoNote>
        Illustrative leaderboard. No entry fees or monetary prizes.
      </DemoNote>
    </Workspace>
  )
}
export function Advent() {
  const { open, claimedDays, prefs } = useVault()
  const openToday = () => open({ type: 'gift', id: String(ADVENT_DAY) })
  return (
    <Workspace rail={false} className="advent-page">
      <WinterBanner large onGift={openToday} />
      <div className="advent-caption">
        <SeasonMark />
        <span>25 days. 25 discoveries.</span>
      </div>
      <div className="advent-grid">
        {Array.from({ length: 25 }, (_, i) => i + 1).map((day, i) => {
          const state =
            day < ADVENT_DAY
              ? 'Missed'
              : day > ADVENT_DAY
                ? 'Locked'
                : claimedDays.includes(day)
                  ? 'Collected'
                  : 'Open today'
          return (
            <button
              className={`advent-pack ${day === ADVENT_DAY ? 'today' : ''} ${day < ADVENT_DAY ? 'past' : ''}`}
              key={day}
              onClick={() => open({ type: 'gift', id: String(day) })}
              aria-label={`December ${day}, ${state}`}
            >
              <span className="advent-top-seal" />
              <span className="advent-status">
                {state === 'Locked' && <LockKeyhole size={10} />} {state} · DEC{' '}
                {day}
              </span>
              <img src={art('snow-globe')} alt="" />
              <b
                style={
                  {
                    '--digit-color': [
                      '#6cc571',
                      '#e2bd51',
                      '#ce6ddf',
                      '#7595e9',
                      '#d47681',
                    ][i % 5],
                  } as CSSProperties
                }
              >
                {day}
              </b>
              <span className="advent-logo">
                LOOTVAULT <span>ADVENT</span>
              </span>
              {day === ADVENT_DAY && (
                <span className="open-day">
                  {claimedDays.includes(day) ? (
                    <Check size={13} />
                  ) : (
                    <Gift size={13} />
                  )}{' '}
                  {claimedDays.includes(day) ? 'Collected' : 'Reveal your gift'}
                </span>
              )}
            </button>
          )
        })}
      </div>
      <DemoNote>
        December 2026 advent preview. Only the December 11 gift is available in
        this demo.
      </DemoNote>
      {prefs.snow && <div className="snow-dust" aria-hidden="true" />}
    </Workspace>
  )
}
export function ActivityPage() {
  return (
    <Workspace rail={false}>
      <SectionTitle
        overline="THE VAULT FEED"
        title="Recent discoveries"
        icon={<Sparkles size={21} />}
      />
      <DemoNote>
        Sample collection activity, presented for demonstration.
      </DemoNote>
      <div className="activity-cards">
        {products.map((p) => (
          <div key={p.id} className="panel">
            <img src={p.image} alt={p.name} />
            <span>{p.category}</span>
            <h3>{p.name}</h3>
            <b>{money(p.value)}</b>
          </div>
        ))}
      </div>
    </Workspace>
  )
}
