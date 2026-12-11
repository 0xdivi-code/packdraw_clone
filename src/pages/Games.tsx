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
  dealProducts,
  money,
  packs,
  random,
  sampleBattles,
  winterPacks,
  type Battle,
  type Product,
} from '../lib/data'
import { playChime, useVault } from '../lib/store'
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
  const { battles, open } = useVault()
  const [filter, setFilter] = useState('All battles')
  const [sort, setSort] = useState('Newest first')
  const list = [...battles, ...sampleBattles]
    .filter((b) => filter === 'All battles' || b.status === filter)
    .sort((a, b) =>
      sort === 'Entry: high to low'
        ? b.cost - a.cost
        : sort === 'Entry: low to high'
          ? a.cost - b.cost
          : 0,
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
        Watch packs open head-to-head. Pick a room to explore a demo battle.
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
        {list.map((b) => (
          <button
            className="battle-row panel"
            key={b.id}
            onClick={() => open({ type: 'battle', id: b.id })}
          >
            <div className="battle-row-head">
              <span className={`mode-chip ${b.mode.toLowerCase()}`}>
                <Swords size={12} />
                {b.mode}
              </span>
              <span className="battle-id">#{b.id}</span>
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
                  {Array.from({ length: b.players }, (_, i) => (
                    <Avatar
                      key={i}
                      index={i + Number(b.id.slice(-1))}
                      size={26}
                    />
                  ))}
                </div>
                <small>
                  {b.players} collectors · {b.packIds.length} packs
                </small>
              </div>
              <div className="battle-cost">
                <small>Pack value</small>
                <strong>{money(b.cost)}</strong>
              </div>
              <span className="round-arrow">
                <ArrowRight size={16} />
              </span>
            </div>
          </button>
        ))}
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
  const [mode, setMode] = useState('Classic')
  const total = ids.reduce(
    (v, id) => v + (packs.find((p) => p.id === id)?.price || 0),
    0,
  )
  const create = () => {
    if (!ids.length) return
    const b: Battle = {
      id: `D${crypto.getRandomValues(new Uint32Array(1))[0]}`,
      mode,
      players,
      cost: total,
      packIds: ids,
      status: 'Open',
      host: username,
    }
    addBattle(b)
    notify('Demo battle room created')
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
          {[...winterPacks, ...packs.filter((p) => !p.printed).slice(0, 4)].map(
            (p) => (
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
            ),
          )}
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
            {['Classic', 'Jackpot', 'Share'].map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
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
          <small>Total pack value per player</small>
          <strong>{money(total)}</strong>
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
  const shownPage = Math.min(page, Math.max(0, Math.ceil(list.length / 10) - 1))
  const setChance = (n: number, p = product) => {
    if (spinning) return
    setPercent(n)
    setPrice(p ? ((p.value * n) / 100).toFixed(2) : '')
    setResult('')
  }
  const choose = (p: Product) => {
    if (spinning) return
    setProduct(p)
    setChance(10, p)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const roll = () => {
    if (!product || !percent || spinning) return
    setSpinning(true)
    setResult('')
    timer.current = setTimeout(() => {
      const hit = random() * 100 < percent
      const text = hit ? 'Match found' : 'No match'
      setResult(`${text} · demo result`)
      log(
        'Deal',
        `${product.name} · ${percent.toFixed(1)}% chance`,
        money(Number(price)),
        hit ? 'Demo match' : 'No match',
      )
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
                const n = Math.max(
                  0,
                  Math.min(Number(e.target.value), (product?.value || 0) * 0.9),
                )
                setPrice(e.target.value === '' ? '' : String(n))
                setPercent(product ? (n / product.value) * 100 : 0)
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
              <b className="gold">
                x{percent ? (100 / percent).toFixed(2) : '0.00'}
              </b>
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
            Showing {list.length ? shownPage * 10 + 1 : 0} –{' '}
            {Math.min((shownPage + 1) * 10, list.length)} of {list.length}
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
              disabled={(shownPage + 1) * 10 >= list.length}
              onClick={() => setPage(shownPage + 1)}
            >
              Next
              <ChevronRight size={12} />
            </button>
          </div>
        </div>
        <div className="product-grid">
          {list.slice(shownPage * 10, shownPage * 10 + 10).map((p) => (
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
export function Draw() {
  const { open, log } = useVault()
  const [difficulty, setDifficulty] = useState('Medium')
  const [amount, setAmount] = useState('5')
  const [target, setTarget] = useState(3)
  const [state, setState] = useState<'idle' | 'playing' | 'bust' | 'saved'>(
    'idle',
  )
  const [revealed, setRevealed] = useState<number[]>([])
  const [bombs, setBombs] = useState<number[]>([])
  const hazard = { Easy: 1, Medium: 2, Hard: 3 }[difficulty] || 2
  const multiplier = Number(
    Math.pow(
      1.12 + hazard * 0.09 + target * 0.025,
      revealed.filter((i) => !bombs.includes(i)).length,
    ).toFixed(2),
  )
  const active = state === 'playing'
  const start = () => {
    const set = new Set<number>()
    while (set.size < hazard) set.add(Math.floor(random() * 9))
    setBombs([...set])
    setRevealed([])
    setState('playing')
  }
  const end = (m = multiplier) => {
    setState('saved')
    log(
      'Draw',
      `${difficulty} · completed round`,
      `×${m.toFixed(2)}`,
      'Demo result',
    )
    playChime()
  }
  const draw = (i: number) => {
    if (!active || revealed.includes(i)) return
    setRevealed([...revealed, i])
    if (bombs.includes(i)) {
      setState('bust')
      log('Draw', `${difficulty} · hazard revealed`, '×0.00', 'Round ended')
    } else {
      playChime()
      if (revealed.length + 1 === 9 - hazard)
        end(
          Math.pow(1.12 + hazard * 0.09 + target * 0.025, revealed.length + 1),
        )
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
          {[1, 1.5, 2, 3, 5, 10].map((n) => (
            <button
              key={n}
              disabled={active}
              className={n === target ? 'selected' : ''}
              onClick={() => setTarget(n)}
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
                Hazard revealed. Try another demo round.
              </>
            ) : state === 'saved' ? (
              <>
                <Check size={14} />
                Round saved · ×{multiplier.toFixed(2)} demo score
              </>
            ) : (
              <>
                <Gem size={14} />
                Pick a tile · current score ×{multiplier.toFixed(2)}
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
                  min="1"
                  max="10000"
                  disabled={active}
                  onChange={(e) => setAmount(e.target.value)}
                  aria-label="Demo amount"
                />
              </div>
            </label>
            <label>
              Difficulty
              <SelectField
                label="Draw difficulty"
                options={active ? [difficulty] : ['Easy', 'Medium', 'Hard']}
                value={difficulty}
                onChange={setDifficulty}
              />
            </label>
          </div>
          {active ? (
            <button
              className="btn mint full"
              disabled={!revealed.length}
              onClick={() => end()}
            >
              <Flag size={16} />
              Finish round · {money(Number(amount) * multiplier)} demo value
            </button>
          ) : (
            <button
              className="btn blue full"
              disabled={Number(amount) < 1 || Number(amount) > 10000 || !amount}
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
                  text: 'Choose a demo amount, a score multiplier, and a difficulty. Easy hides 1 hazard, Medium hides 2, and Hard hides 3 among nine tiles. Reveal safe gems to grow your score. Finish the round before revealing a hazard. All values are illustrative; your score cannot be withdrawn.',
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
      <DemoNote>Free local game. Scores have no monetary value.</DemoNote>
    </Workspace>
  )
}
