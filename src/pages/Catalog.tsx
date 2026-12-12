import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Coins,
  Flag,
  Flame,
  Gift,
  Heart,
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
  art,
  handles,
  money,
  packs,
  winterPacks,
  products,
  adventDay,
  adventGift,
  adventState,
} from '../lib/data'
import {
  REWARD_XP,
  formatDuration,
  levelOf,
  levelPackUnlocked,
  rewardReadyAt,
  rewardStatus,
  until,
  untilNextMidnight,
  nextAt,
  endOfWeek,
  startOfNextMonth,
} from '../lib/gameLogic'
import { useVault } from '../lib/store'
import {
  Avatar,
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
  const { customPacks, open, favorites } = useVault()
  const [query, setQuery] = useState('')
  const [type, setType] = useState('Official')
  const [sort, setSort] = useState('Price high to low')
  const [vol, setVol] = useState('Volatility')
  const [range, setRange] = useState('Price range')
  const [onlyFavourites, setOnlyFavourites] = useState(false)
  const [limit, setLimit] = useState(15)
  const [loading, setLoading] = useState(true)
  // Simulated catalog fetch so the loading state is real, not decorative.
  useEffect(() => {
    const id = window.setTimeout(() => setLoading(false), 320)
    return () => clearTimeout(id)
  }, [])
  const reset = () => {
    setQuery('')
    setType('Official')
    setSort('Price high to low')
    setVol('Volatility')
    setRange('Price range')
    setOnlyFavourites(false)
    setLimit(15)
  }
  const found = useMemo(
    () =>
      [...customPacks, ...packs]
        .filter(
          (p) =>
            p.name.toLowerCase().includes(query.toLowerCase()) &&
            (!onlyFavourites || favorites.includes(p.id)) &&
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
    [query, type, sort, vol, range, customPacks, onlyFavourites, favorites],
  )
  const shown = found.slice(0, limit)
  return (
    <Workspace>
      <div className="catalog-top">
        <SearchBox
          value={query}
          onChange={(v) => {
            setQuery(v)
            setLimit(15)
          }}
          placeholder="Search packs"
          reset={reset}
        />
        <button
          className={`btn ${onlyFavourites ? 'blue' : 'subtle'}`}
          aria-pressed={onlyFavourites}
          onClick={() => setOnlyFavourites(!onlyFavourites)}
        >
          <Heart size={15} fill={onlyFavourites ? 'currentColor' : 'none'} />
          Favourites{favorites.length ? ` · ${favorites.length}` : ''}
        </button>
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
      {loading ? (
        <div className="pack-grid catalog-grid" aria-busy="true" aria-label="Loading packs">
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} className="pack-skeleton" />
          ))}
        </div>
      ) : shown.length ? (
        <>
          <div className="pack-grid catalog-grid">
            {shown.map((p) => (
              <PackTile key={p.id} pack={p} />
            ))}
          </div>
          {found.length > shown.length && (
            <button
              className="btn subtle full load-more"
              onClick={() => setLimit(limit + 15)}
            >
              Load more packs
              <span className="muted">
                {shown.length} of {found.length}
              </span>
            </button>
          )}
        </>
      ) : (
        <Empty
          title={onlyFavourites ? 'No favourites yet' : 'No packs found'}
          text={
            onlyFavourites
              ? 'Hover a pack and tap the heart to keep it here.'
              : 'Try a different search or clear your filters.'
          }
          action={
            <button className="btn subtle" onClick={reset}>
              <RotateCcw size={15} />
              Reset filters
            </button>
          }
        />
      )}
      <div className="catalog-count">
        {shown.length} of {found.length} packs in this collection <DemoLabel />
      </div>
    </Workspace>
  )
}
export function Rewards() {
  const {
    username,
    avatar,
    xp,
    open,
    rewardClaims,
    claimReward,
    notify,
    signedIn,
  } = useVault()
  const level = levelOf(xp)
  const [, setTick] = useState(0)
  // Re-render once a second so reward availability stays accurate.
  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <Workspace>
      <h1 className="sr-only">Rewards</h1>
      <div className="rewards-top">
        {(['Daily', 'Weekly', 'Monthly'] as const).map((v, i) => {
          const status = rewardStatus(rewardClaims[v], v)
          const left = rewardReadyAt(rewardClaims[v], v)
          return (
            <div className="reward-box panel" key={v}>
              <div className={`reward-coin coin-${i}`}>
                <Coins size={34 + i * 3} strokeWidth={1.4} />
              </div>
              <h3>{v} Rewards</h3>
              <p>
                Claim your bonus for playing in the last{' '}
                {['day', '7 days', '30 days'][i]}.
              </p>
              {status === 'Claim now' ? (
                // The reference gates claims behind a signed-in account
                // ("Login to Claim"); mirror that with the demo profile.
                <button
                  className="btn blue"
                  onClick={() => {
                    if (!signedIn) {
                      open({ type: 'auth', mode: 'signin' })
                      return
                    }
                    claimReward(v)
                    notify(`${v} reward claimed · +${REWARD_XP[v]} XP`)
                  }}
                >
                  <Gift size={14} />
                  {signedIn ? 'Claim now' : 'Login to Claim'}
                </button>
              ) : (
                <button className="btn subtle" disabled>
                  {status === 'Ready soon'
                    ? `Ready in ${formatDuration(left)}`
                    : `Claimed · ${formatDuration(left)}`}
                </button>
              )}
            </div>
          )
        })}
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
        {[2, 10, 20, 30, 40, 50, 60, 75, 90, 100].map((n) => {
          const locked = !levelPackUnlocked(n, xp)
          return (
            <button
              key={n}
              className="pack-tile"
              aria-label={`${locked ? 'Locked' : 'Unlocked'} free pack at level ${n}`}
              onClick={() => open({ type: 'level', id: String(n) })}
            >
              <LevelArt level={n} />
              <span className="pack-price">
                {locked ? <LockKeyhole size={14} /> : <Gift size={14} />}
                {locked ? 'Locked · ' : 'Unlocked · '}Level {n}
              </span>
            </button>
          )
        })}
      </div>
    </Workspace>
  )
}
export function Events() {
  const [tab, setTab] = useState('Raffle')
  const [page, setPage] = useState(0)
  const [, setTick] = useState(0)
  const { username, avatar, open, history, trophies, notify } = useVault()
  const raffle = tab === 'Raffle'
  const monthly = tab === 'Monthly Race'
  const perPage = 10
  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 1000)
    return () => clearInterval(id)
  }, [])
  // Deadlines are real clock targets, so countdowns survive refresh.
  const deadline = raffle
    ? nextAt(20)
    : monthly
      ? startOfNextMonth()
      : endOfWeek()
  const ms = until(deadline)
  const openings = history.filter((h) => h.kind === 'Pack').length
  const tickets = openings + (raffle ? trophies.length : 0)
  const rows = Array.from({ length: raffle ? 20 : 8 }, (_, i) => i + 1)
  const pages = Math.ceil(rows.length / perPage)
  const visible = rows.slice(page * perPage, page * perPage + perPage)
  return (
    <Workspace>
      <h1 className="sr-only">Events and leaderboards</h1>
      <div className="segmented event-tabs">
        {['Raffle', 'Weekly Race', 'Monthly Race'].map((t) => (
          <button
            key={t}
            className={tab === t ? 'selected' : ''}
            onClick={() => {
              setTab(t)
              setPage(0)
            }}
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
              <span className="numeric">{formatDuration(ms)}</span>
            </div>
          </div>
        </div>
        <div className="raffle-user">
          <span className="row gap-3">
            <Avatar index={avatar} />
            <strong className="truncate">{username}</strong>
          </span>
          <span className="muted">
            {raffle ? 'Tickets' : 'Demo opens'} <b>{tickets}</b>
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
              ? `Every demo pack opening adds a ticket to your collection. Today you hold ${tickets} tickets in the draw, and a new winner is picked at 20:00 local time. This is a preview event; prizes have no cash value.`
              : `Explore the most active collectors in this ${monthly ? 'monthly' : 'weekly'} demo race. The leaderboard closes ${monthly ? 'at the start of next month' : 'on Sunday night'} and rankings are illustrative — no real rewards are distributed.`}
          </p>
          {raffle ? (
            <button
              className="text-link"
              onClick={() =>
                notify(
                  'Earn tickets automatically by opening any demo pack.',
                )
              }
            >
              How to earn tickets <ArrowUpRight size={14} />
            </button>
          ) : (
            <Link className="text-link" to="/packs">
              Climb the ranking <ArrowUpRight size={14} />
            </Link>
          )}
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
            {visible.map((n) => {
              const i = n - 1
              const you = i === 0
              return (
                <tr key={n}>
                  <td>{n}</td>
                  <td>
                    <span className="row gap-2">
                      <Avatar index={you ? avatar : i + 1} size={24} />
                      <b>
                        {you
                          ? username
                          : i < 8
                            ? handles[(i + (monthly ? 2 : 0)) % 8]
                            : `collector_${104 + i}`}
                      </b>
                    </span>
                  </td>
                  <td>
                    {you
                      ? tickets
                      : (monthly ? 15320 : raffle ? 1191 : 4820) -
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
              )
            })}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="pagination">
          <span>
            Showing {page * perPage + 1} –{' '}
            {Math.min((page + 1) * perPage, rows.length)} of {rows.length}
          </span>
          <div>
            <button
              className="btn subtle small"
              disabled={page === 0}
              onClick={() => setPage(page - 1)}
            >
              <ChevronLeft size={12} />
              Previous
            </button>
            <button
              className="btn subtle small"
              disabled={page + 1 >= pages}
              onClick={() => setPage(page + 1)}
            >
              Next
              <ChevronRight size={12} />
            </button>
          </div>
        </div>
      )}
      <DemoNote>
        Illustrative leaderboard. No entry fees or monetary prizes.
      </DemoNote>
    </Workspace>
  )
}
export function Advent() {
  const { open, claimedDays, prefs, notify } = useVault()
  const [, setTick] = useState(0)
  // The next door opens at local midnight; show a live countdown like the
  // reference's "Opens in" line on the next locked day.
  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 1000)
    return () => clearInterval(id)
  }, [])
  const today = adventDay()
  const midnight = formatDuration(untilNextMidnight())
  const openToday = () => {
    if (today === 0) {
      notify('The advent season opens on December 1, 2026')
      return
    }
    open({ type: 'gift', id: String(today) })
  }
  const remaining = 25 - claimedDays.length
  return (
    <Workspace rail={false} className="advent-page">
      <WinterBanner large onGift={openToday} />
      <div className="advent-caption">
        <SeasonMark />
        <span>25 days. 25 discoveries.</span>
      </div>
      <div className="advent-grid">
        {Array.from({ length: 25 }, (_, i) => i + 1).map((day, i) => {
          const state = adventState(day, claimedDays, today)
          const gift = adventGift(day)
          const isToday = state === 'Open today' || (day === today && !claimedDays.includes(day))
          return (
            <button
              className={`advent-pack ${isToday ? 'today' : ''} ${day < today ? 'past' : ''}`}
              key={day}
              onClick={() => open({ type: 'gift', id: String(day) })}
              aria-label={`December ${day}, ${state}, ${gift.name}`}
            >
              <span className="advent-top-seal" />
              <span className="advent-status">
                {state === 'Locked' && <LockKeyhole size={10} />}{' '}
                {state === 'Collected' && <Check size={10} />} {state} · DEC{' '}
                {day}
              </span>
              <img src={gift.image} alt="" />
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
              {day === today + 1 && today > 0 && today < 25 && (
                <span className="advent-countdown">Opens in {midnight}</span>
              )}
              {isToday && (
                <span className="open-day">
                  <Gift size={13} /> Reveal your gift
                </span>
              )}
              {state === 'Collected' && (
                <span className="open-day">
                  <Check size={13} /> Collected
                </span>
              )}
            </button>
          )
        })}
      </div>
      <div className="advent-summary">
        <span>
          {claimedDays.length} of 25 gifts collected
          {remaining === 0 ? ' · calendar complete' : ''}
        </span>
        {today > 0 && (
          <button className="text-link" onClick={openToday}>
            Open December {today} <ArrowUpRight size={14} />
          </button>
        )}
      </div>
      <DemoNote>
        {today === 0
          ? 'The December 2026 season begins on the 1st. Every door is locked until then.'
          : `Date-aware preview: December ${today} is open. Earlier unopened days are missed and later days stay locked.`}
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
