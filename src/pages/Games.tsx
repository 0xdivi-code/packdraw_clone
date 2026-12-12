import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Bomb,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Flag,
  Gem,
  Info,
  Layers2,
  Minus,
  Play,
  Plus,
  RotateCcw,
  ShieldCheck,
  Swords,
  Users,
} from 'lucide-react'
import {
  BATTLE_MODES,
  battleCost,
  battleSeats,
  dealProducts,
  money,
  packs,
  sampleBattles,
  winterPacks,
  type Battle,
  type Product,
} from '../lib/data'
import {
  DRAW_MAX,
  DRAW_MIN,
  DRAW_MULTIPLIERS,
  HAZARDS,
  SAFE_TILES,
  dealMultiplier,
  dealPrice,
  dealRoll,
  drawBombs,
  drawMultiplier,
  drawPayout,
  type Difficulty,
} from '../lib/gameLogic'
import { localId, playChime, useVault } from '../lib/store'
import {
  Avatar,
  Brand,
  DemoNote,
  Empty,
  Mark,
  PackArt,
  SectionTitle,
  Workspace,
} from '../components/UI'
import { SearchBox, SelectField } from './Catalog'
export function Battles() {
  const { battles, joinedBattles } = useVault()
  const [filter, setFilter] = useState('All battles')
  const [sort, setSort] = useState('Newest first')
  const list = [...battles, ...sampleBattles]
    .filter((b) => filter === 'All battles' || b.status === filter)
    .sort((a, b) =>
      sort === 'Entry: high to low'
        ? b.cost - a.cost
        : sort === 'Entry: low to high'
          ? a.cost - b.cost
          : (b.createdAt || Number(b.id.replace(/\D/g, '')) || 0) -
            (a.createdAt || Number(a.id.replace(/\D/g, '')) || 0),
    )
  return (
    <Workspace>
      <SectionTitle
        overline="THE ARENA"
        title="Pack Battles"
        icon={<Swords size={23} />}
        action={
          <Link to="/battles/create" className="btn blue">
            <Plus size={17} />
            Create Battle
          </Link>
        }
      />
      <p className="page-intro">
        Watch packs open head-to-head. Join a room to play a demo round, or
        create one of your own.
      </p>
      <div className="battle-toolbar">
        <div className="segmented">
          {['All battles', 'Live', 'Open', 'Finished'].map((f) => (
            <button
              key={f}
              className={filter === f ? 'selected' : ''}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <SelectField
          label="Sort battles"
          value={sort}
          onChange={setSort}
          options={['Newest first', 'Entry: high to low', 'Entry: low to high']}
        />
      </div>
      <div className="battle-list">
        {list.map((b) => {
          const seats = battleSeats(b)
          const joined = !!b.joined || joinedBattles.includes(b.id)
          return (
            <button
              className="battle-row panel"
              key={b.id}
              onClick={() => useVault.getState().open({ type: 'battle', id: b.id })}
            >
              <div className="battle-row-head">
                <span className={`mode-chip ${b.mode.toLowerCase()}`}>
                  <Swords size={12} />
                  {b.mode}
                </span>
                <span className="battle-id">#{b.id}</span>
                {joined && (
                  <span className="neutral-tag joined-tag">Joined</span>
                )}
                <span className={`battle-status ${b.status.toLowerCase()}`}>
                  <i />
                  {b.status}
                </span>
              </div>
              <div className="battle-row-body">
                <div className="battle-mini-packs">
                  {b.packIds.map((id) => {
                    const p = packs.find((x) => x.id === id)
                    return p ? <img key={id} src={p.image} alt={p.name} /> : null
                  })}
                </div>
                <div className="battle-members">
                  <div>
                    {Array.from({ length: seats }, (_, i) => (
                      <Avatar
                        key={i}
                        index={i + Number(b.id.slice(-1))}
                        size={26}
                      />
                    ))}
                  </div>
                  <small>
                    {b.players}/{seats} collectors · {b.packIds.length} packs
                  </small>
                </div>
                <div className="battle-cost">
                  <small>Entry</small>
                  <strong>{money(b.cost / Math.max(1, seats))}</strong>
                </div>
                <span className="round-arrow">
                  <ArrowRight size={16} />
                </span>
              </div>
            </button>
          )
        })}
      </div>
      {!list.length && (
        <Empty
          title="No rooms in this view"
          text="Create a demo battle or choose another filter."
        />
      )}
      <DemoNote>
        All battles are simulations. No entry fees, deposits, or payouts.
      </DemoNote>
    </Workspace>
  )
}
export function BattleCreate() {
  const { addBattle, open, username, notify } = useVault()
  const [ids, setIds] = useState<string[]>(['stocking-stuffers'])
  const [players, setPlayers] = useState(2)
  const [mode, setMode] = useState<string>('Classic')
  const pool = [...winterPacks, ...packs.filter((p) => !p.printed).slice(0, 4)]
  const total = battleCost(ids, players, mode)
  const entry = total / players
  const create = () => {
    if (!ids.length) return
    const b: Battle = {
      id: `D${localId().slice(0, 7).toUpperCase()}`,
      mode,
      players: 1,
      maxPlayers: players,
      cost: total,
      packIds: ids,
      status: 'Open',
      host: username,
      local: true,
      joined: true,
    }
    addBattle(b)
    notify(`${mode} battle room created · ${players} seats`)
    open({ type: 'battle', id: b.id })
  }
  return (
    <Workspace>
      <Link to="/battles" className="text-link back-link">
        <ArrowLeft size={15} />
        Back to battles
      </Link>
      <SectionTitle title="Create Battle" overline="BUILD YOUR LINEUP" />
      <p className="page-intro">
        Choose up to five packs, your players, and a battle mode.
      </p>
      <section className="builder-section panel">
        <div className="section-title">
          <h3>
            <span className="step-number">01</span>Select packs
          </h3>
          <small>{ids.length} / 5 selected</small>
        </div>
        <div className="builder-packs">
          {pool.map((p) => (
            <button
              className={ids.includes(p.id) ? 'chosen' : ''}
              key={p.id}
              onClick={() => {
                if (!ids.includes(p.id) && ids.length >= 5)
                  return notify('Choose up to five packs per battle')
                setIds(
                  ids.includes(p.id)
                    ? ids.filter((id) => id !== p.id)
                    : [...ids, p.id],
                )
              }}
              aria-pressed={ids.includes(p.id)}
            >
              <PackArt pack={p} />
              {ids.includes(p.id) && (
                <span className="chosen-check">
                  <Check size={13} />
                </span>
              )}
              <strong>{money(p.price)}</strong>
            </button>
          ))}
        </div>
      </section>
      <div className="builder-settings">
        <section className="panel">
          <h3>
            <span className="step-number">02</span>Players
          </h3>
          <div className="stepper">
            <button
              aria-label="Fewer players"
              disabled={players <= 2}
              onClick={() => setPlayers(players - 1)}
            >
              <Minus size={16} />
            </button>
            <b>
              <Users size={16} />
              {players} players
            </b>
            <button
              aria-label="More players"
              disabled={players >= 6}
              onClick={() => setPlayers(players + 1)}
            >
              <Plus size={16} />
            </button>
          </div>
        </section>
        <section className="panel">
          <h3>
            <span className="step-number">03</span>Battle mode
          </h3>
          <div className="segmented">
            {BATTLE_MODES.map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                aria-pressed={mode === m}
                className={mode === m ? 'selected' : ''}
              >
                {m}
              </button>
            ))}
          </div>
        </section>
      </div>
      <div className="builder-summary panel">
        <div>
          <small>
            {mode === 'Jackpot'
              ? 'Pot per round (all seats combined)'
              : mode === 'Share'
                ? 'Shared pot, split between every seat'
                : 'Total prize pool (winner takes it)'}
          </small>
          <strong>{money(total)}</strong>
          <small className="builder-entry">
            Entry per player · {money(entry)}
          </small>
        </div>
        <button className="btn blue" disabled={!ids.length} onClick={create}>
          <Swords size={16} />
          Create demo battle
        </button>
      </div>
      <DemoNote>
        {mode === 'Classic'
          ? 'Highest collection value wins the demo round.'
          : mode === 'Share'
            ? 'All players share the demo result equally.'
            : 'A weighted draw chooses the round’s featured collector.'}{' '}
        No funds are used.
      </DemoNote>
    </Workspace>
  )
}
export function Deals() {
  const { open, log, notify } = useVault()
  const [product, setProduct] = useState<Product | null>(null)
  const [percent, setPercent] = useState(0)
  const [price, setPrice] = useState('')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('Price high to low')
  const [min, setMin] = useState('20')
  const [max, setMax] = useState('350000')
  const [page, setPage] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState('')
  const listRef = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )
  const list = dealProducts
    .filter(
      (p) =>
        p.name.toLowerCase().includes(query.toLowerCase()) &&
        p.value >= (Number(min) || 0) &&
        p.value <= (max === '' ? Infinity : Number(max)),
    )
    .sort((a, b) =>
      sort === 'Price high to low' ? b.value - a.value : a.value - b.value,
    )
  const perPage = 10
  const pages = Math.max(1, Math.ceil(list.length / perPage))
  const shownPage = Math.min(page, pages - 1)
  const setChance = (n: number, p = product) => {
    if (spinning) return
    const clamped = Math.max(0, Math.min(90, n))
    setPercent(clamped)
    setPrice(clamped && p ? dealPrice(p, clamped).toFixed(2) : '')
    setResult('')
  }
  const choose = (p: Product) => {
    if (spinning) return
    setProduct(p)
    setChance(10, p)
    setResult('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const roll = () => {
    if (!product || !percent || spinning) return
    setSpinning(true)
    setResult('')
    timer.current = setTimeout(() => {
      const hit = dealRoll(percent)
      setResult(
        `${hit ? 'Match found' : 'No match'} · ${money(dealPrice(product, percent))} demo stake · x${dealMultiplier(percent).toFixed(2)}`,
      )
      log(
        'Deal',
        `${product.name} · ${percent.toFixed(1)}% chance`,
        money(dealPrice(product, percent)),
        hit ? 'Demo match' : 'No match',
      )
      notify(hit ? 'Demo match! No funds moved.' : 'No match — try again for free')
      setSpinning(false)
      playChime()
    }, 1100)
  }
  const reset = () => {
    setProduct(null)
    setPercent(0)
    setPrice('')
    setResult('')
  }
  const multiplier = dealMultiplier(percent)
  return (
    <Workspace rail={false} className="deals-page">
      <h1 className="sr-only">Product Deals</h1>
      <div className="deal-workbench">
        <section className="deal-controls panel">
          <label className="field-label" htmlFor="deal-price">
            Price
          </label>
          <div className="money-input">
            <b>$</b>
            <input
              id="deal-price"
              type="number"
              min="0"
              disabled={!product || spinning}
              placeholder="0.00"
              value={price}
              onChange={(e) => {
                const raw = e.target.value
                const maxPrice = product ? dealPrice(product, 90) : 0
                const n = Math.max(0, Math.min(Number(raw), maxPrice))
                setPrice(raw === '' ? '' : String(Math.round(n * 100) / 100))
                setPercent(product ? Math.min(90, (n / product.value) * 100) : 0)
                setResult('')
              }}
            />
            <button
              disabled={!product || spinning}
              onClick={() => setChance(90)}
            >
              max
            </button>
          </div>
          <div className="outcome-label">
            <b>Outcome</b>
            <b>{percent.toFixed(2)}%</b>
          </div>
          <input
            className="chance-slider"
            type="range"
            min="0"
            max="90"
            step="0.1"
            value={percent}
            disabled={!product || spinning}
            aria-label="Outcome percentage"
            onChange={(e) => setChance(Number(e.target.value))}
          />
          <div className="chance-presets">
            {['min', '10%', '25%', '50%', 'max'].map((s, i) => (
              <button
                disabled={!product || spinning}
                key={s}
                aria-pressed={Math.abs(percent - [1, 10, 25, 50, 90][i]) < 0.05}
                onClick={() => setChance([1, 10, 25, 50, 90][i])}
              >
                {s}
              </button>
            ))}
          </div>
          <button
            className="btn subtle reset-deal"
            disabled={!product || spinning}
            onClick={reset}
          >
            Reset
          </button>
        </section>
        <section className="deal-wheel panel">
          <Brand small />
          <div
            className={`chance-ring ${spinning ? 'spinning' : ''}`}
            style={{ '--chance': `${percent}%` } as CSSProperties}
          >
            <span>
              {spinning ? (
                <RotateCcw className="spin" size={26} />
              ) : (
                `${percent.toFixed(2)}%`
              )}
            </span>
          </div>
          {result && (
            <strong className="deal-result" role="status">
              {result}
            </strong>
          )}
          <div className="row gap-2">
            <button
              className="btn mint"
              disabled={spinning}
              onClick={() => {
                listRef.current?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start',
                })
                listRef.current?.focus({ preventScroll: true })
              }}
            >
              {product ? 'Change product' : 'Select Product'}
            </button>
            <button
              className="btn subtle"
              disabled={!product || !percent || spinning}
              onClick={roll}
            >
              <RotateCcw size={14} />
              Demo
            </button>
          </div>
        </section>
        <section className="deal-target panel">
          <div className="deal-target-art">
            {product ? (
              <img src={product.image} alt={product.name} />
            ) : (
              <Mark size={140} mono />
            )}
          </div>
          <div>
            <h3>
              {product ? product.name : 'Select a product below to get started'}
            </h3>
            <div className="row justify-between">
              <b>{money(product?.value || 0)}</b>
              <b className="gold">x{multiplier ? multiplier.toFixed(2) : '0.00'}</b>
            </div>
          </div>
        </section>
      </div>
      <div ref={listRef} tabIndex={-1} className="deal-catalog">
        <div className="deal-filters">
          <SearchBox
            value={query}
            onChange={(v) => {
              setQuery(v)
              setPage(0)
            }}
            placeholder="Search products"
          />
          <SelectField
            value={sort}
            onChange={(v) => {
              setSort(v)
              setPage(0)
            }}
            label="Sort products"
            options={['Price high to low', 'Price low to high']}
          />
          {[
            [min, setMin, 'min'],
            [max, setMax, 'max'],
          ].map(([v, setter, label]) => {
            const set = setter as (s: string) => void
            return (
              <label className="price-filter" key={String(label)}>
                <b>{String(label)}</b>
                <span>$</span>
                <input
                  type="number"
                  aria-label={`${label} product value`}
                  min="0"
                  value={String(v)}
                  onChange={(e) => {
                    set(e.target.value)
                    setPage(0)
                  }}
                />
                <button
                  onClick={() => {
                    set(String(Math.max(0, Number(v) / 2)))
                    setPage(0)
                  }}
                >
                  ½x
                </button>
                <button
                  onClick={() => {
                    set(String(Math.max(1, Number(v) * 2)))
                    setPage(0)
                  }}
                >
                  2x
                </button>
              </label>
            )
          })}
        </div>
        <div className="pagination">
          <span>
            Showing {list.length ? shownPage * perPage + 1 : 0} –{' '}
            {Math.min((shownPage + 1) * perPage, list.length)} of {list.length}
          </span>
          <div>
            <button
              className="btn subtle small"
              disabled={shownPage === 0}
              onClick={() => setPage(shownPage - 1)}
            >
              <ChevronLeft size={12} />
              Previous
            </button>
            <button
              className="btn subtle small"
              disabled={shownPage + 1 >= pages}
              onClick={() => setPage(shownPage + 1)}
            >
              Next
              <ChevronRight size={12} />
            </button>
          </div>
        </div>
        <div className="product-grid">
          {list.slice(shownPage * perPage, shownPage * perPage + perPage).map((p) => (
            <div
              className={`product-tile panel ${product?.id === p.id ? 'chosen-product' : ''}`}
              key={p.id}
            >
              <button
                className="product-preview"
                aria-label={`Preview ${p.name}`}
                onClick={() => open({ type: 'product', id: p.id })}
              >
                <Eye size={15} />
              </button>
              <button
                disabled={spinning}
                onClick={() => choose(p)}
                className="product-select"
              >
                <img src={p.image} alt="" />
                <span className="truncate">{p.name}</span>
                <strong>{money(p.value)}</strong>
                <small className="product-price-at">
                  at 10% · {money(dealPrice(p, 10))}
                </small>
              </button>
            </div>
          ))}
        </div>
        {!list.length && (
          <Empty
            title="No matching products"
            text="Adjust the price range or your search."
            action={
              <button
                className="btn subtle"
                onClick={() => {
                  setQuery('')
                  setMin('0')
                  setMax('400000')
                  setPage(0)
                  notify('Product filters reset')
                }}
              >
                Clear filters
              </button>
            }
          />
        )}
      </div>
      <DemoNote>
        Outcome calculator and local demo rolls only. No stakes are deducted and
        no payouts are issued.
      </DemoNote>
    </Workspace>
  )
}
/** PackDraw publishes a $350,000 cumulative cap on a single Draw session. */
const DRAW_CAP = 350_000
export function Draw() {
  const { open, log, notify } = useVault()
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium')
  const [amount, setAmount] = useState('5')
  const [target, setTarget] = useState(1)
  const [state, setState] = useState<'idle' | 'playing' | 'bust' | 'saved'>(
    'idle',
  )
  const [revealed, setRevealed] = useState<number[]>([])
  const [bombs, setBombs] = useState<number[]>([])
  const [last, setLast] = useState<{ payout: number; multiplier: number } | null>(
    null,
  )
  const safeReveals = revealed.filter((i) => !bombs.includes(i)).length
  const multiplier = drawMultiplier(difficulty, safeReveals, target)
  const value = Number(amount) || 0
  const active = state === 'playing'
  const validAmount = value >= DRAW_MIN && value <= DRAW_MAX
  const start = () => {
    if (!validAmount) {
      notify(`Enter an amount between ${money(DRAW_MIN)} and ${money(DRAW_MAX)}`)
      return
    }
    setBombs(drawBombs(difficulty))
    setRevealed([])
    setLast(null)
    setState('playing')
  }
  const cashout = () => {
    const payout = Math.min(drawPayout(value, multiplier), DRAW_CAP)
    setLast({ payout, multiplier })
    setState('saved')
    log('Draw', `${difficulty} · ${safeReveals} gems revealed`, money(payout), 'Demo cashout')
    notify(`Demo cashout · ${money(payout)} (no funds moved)`)
    playChime()
  }
  const draw = (i: number) => {
    if (!active || revealed.includes(i)) return
    const next = [...revealed, i]
    setRevealed(next)
    if (bombs.includes(i)) {
      setState('bust')
      setLast({ payout: 0, multiplier: 0 })
      log('Draw', `${difficulty} · hazard revealed`, '×0.00', 'Round ended')
      return
    }
    playChime()
    if (next.length === SAFE_TILES(difficulty)) {
      const each = Math.min(
        drawPayout(value, drawMultiplier(difficulty, next.length, target)),
        DRAW_CAP,
      )
      setLast({ payout: each, multiplier: drawMultiplier(difficulty, next.length, target) })
      setState('saved')
      log('Draw', `${difficulty} · board cleared`, money(each), 'Demo cashout')
    }
  }
  return (
    <Workspace rail={false} className="draw-page">
      <div className="draw-heading">
        <span className="eyebrow">THE ARCADE</span>
        <h1>Vault Draw</h1>
        <p>Reveal the gems. Avoid the hazards.</p>
      </div>
      <section className="draw-panel panel">
        <div className="draw-multipliers">
          {DRAW_MULTIPLIERS.map((n) => (
            <button
              key={n}
              disabled={active}
              className={n === target ? 'selected' : ''}
              onClick={() => setTarget(n)}
              aria-pressed={n === target}
            >
              ×{n}
            </button>
          ))}
        </div>
        <div className="draw-inner">
          <div className="draw-grid">
            {Array.from({ length: 9 }, (_, i) => {
              const shown =
                revealed.includes(i) || (state === 'bust' && bombs.includes(i))
              return (
                <button
                  key={i}
                  className={`${shown ? (bombs.includes(i) ? 'hazard' : 'safe') : ''} ${active ? 'playable' : ''}`}
                  disabled={!active || revealed.includes(i)}
                  onClick={() => draw(i)}
                  aria-label={`Tile ${i + 1}: ${shown ? (bombs.includes(i) ? 'hazard' : 'gem') : 'unrevealed'}`}
                >
                  {shown ? (
                    bombs.includes(i) ? (
                      <Bomb size={30} />
                    ) : (
                      <Gem size={30} />
                    )
                  ) : (
                    <Mark size={34} mono />
                  )}
                </button>
              )
            })}
          </div>
          <div className="draw-status" aria-live="polite">
            {state === 'idle' ? (
              <>
                <Layers2 size={14} />
                Choose your settings to begin
              </>
            ) : state === 'bust' ? (
              <>
                <Bomb size={14} />
                Hazard revealed · you lost this demo round
              </>
            ) : state === 'saved' ? (
              <>
                <Check size={14} />
                Cashed out · {money(last?.payout || 0)} demo value at ×
                {last?.multiplier.toFixed(2)}
              </>
            ) : (
              <>
                <Gem size={14} />
                Pick a tile · {9 - bombs.length} safe · x{multiplier.toFixed(2)} ={' '}
                {money(drawPayout(value, multiplier))}
              </>
            )}
          </div>
          <div className="draw-fields">
            <label>
              Demo amount
              <div className="amount-field">
                <span>$</span>
                <input
                  value={amount}
                  type="number"
                  min={DRAW_MIN}
                  max={DRAW_MAX}
                  disabled={active}
                  onChange={(e) => setAmount(e.target.value)}
                  aria-label="Demo amount"
                  aria-invalid={!validAmount}
                />
              </div>
            </label>
            <label>
              Difficulty
              <SelectField
                label="Draw difficulty"
                options={active ? [difficulty] : ['Easy', 'Medium', 'Hard']}
                value={difficulty}
                onChange={(v) => setDifficulty(v as Difficulty)}
              />
            </label>
          </div>
          <div className={`draw-readout ${validAmount ? '' : 'invalid'}`}>
            <span>
              {HAZARDS[difficulty]} hazard{HAZARDS[difficulty] > 1 ? 's' : ''} ·{' '}
              {SAFE_TILES(difficulty)} gems
            </span>
            <span className="draw-cap">Session cap {money(DRAW_CAP)}</span>
            <span>
              Cashout now{' '}
              <b>{money(Math.min(drawPayout(value, multiplier), DRAW_CAP))}</b>
            </span>
          </div>
          {active ? (
            <button
              className="btn mint full"
              disabled={!revealed.length}
              onClick={cashout}
            >
              <Flag size={16} />
              Cash out · {money(Math.min(drawPayout(value, multiplier), DRAW_CAP))}{' '}
              demo value
            </button>
          ) : (
            <button
              className="btn blue full"
              disabled={!validAmount}
              onClick={start}
            >
              <Play size={15} />
              {state === 'idle' ? 'Start demo game' : 'Play another round'}
            </button>
          )}
          <div className="draw-links">
            <button
              onClick={() =>
                open({
                  type: 'info',
                  title: 'How to play Vault Draw',
                  text: `Choose a demo amount between ${money(DRAW_MIN)} and ${money(DRAW_MAX)}, a payout multiplier, and a difficulty. Easy hides 1 hazard, Medium hides 2, and Hard hides 3 among nine tiles. Every safe reveal increases your score; cash out to lock it in. Revealing a hazard ends the round. All values are illustrative and your score cannot be withdrawn.`,
                })
              }
            >
              <Info size={13} />
              How to play
            </button>
            <Link to="/account/fairness">
              <ShieldCheck size={13} />
              Fairness
            </Link>
          </div>
        </div>
      </section>
      <DemoNote>
        Free local game. Scores have no monetary value. The {money(DRAW_CAP)}{' '}
        session cap mirrors the figure PackDraw publishes for Draw.
      </DemoNote>
    </Workspace>
  )
}
