import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Coins,
  CreditCard,
  Gift,
  HelpCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Snowflake,
  Sparkles,
  Star,
  Swords,
  Trash2,
  Trophy,
  Wallet,
  X,
} from 'lucide-react'
import {
  adventDay,
  adventGift,
  adventState,
  art,
  battleSeats,
  currencies,
  dealProducts,
  handles,
  luxuryPacks,
  money,
  packs,
  products,
  sampleBattles,
  type Battle,
  type Pack,
  type Product,
} from '../lib/data'
import {
  battleRoundValue,
  lootTable,
  rollPack,
  settleBattle,
} from '../lib/gameLogic'
import {
  type Dialog,
  type Trophy as SavedTrophy,
  useVault,
  playChime,
} from '../lib/store'
import {
  Avatar,
  CopyButton,
  DemoLabel,
  DemoNote,
  Empty,
  LevelArt,
  Mark,
  PackArt,
  ProductBadge,
} from './UI'
import { SearchBox } from '../pages/Catalog'
import { useActivityFeed } from '../lib/activity'
function Modal({
  title,
  children,
  wide = false,
  className = '',
}: {
  title: string
  children: ReactNode
  wide?: boolean
  className?: string
}) {
  const close = useVault((s) => s.close)
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()
  useEffect(() => {
    const last = document.activeElement as HTMLElement | null
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const node = ref.current
    node?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'Tab' && node) {
        const els = Array.from(
          node.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea, [tabindex="0"]',
          ),
        ).filter((el) => el.offsetParent !== null)
        const first = els[0],
          end = els.at(-1)
        if (!first) {
          e.preventDefault()
          return
        }
        if (
          e.shiftKey &&
          (document.activeElement === first || document.activeElement === node)
        ) {
          e.preventDefault()
          end?.focus()
        } else if (!e.shiftKey && document.activeElement === end) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', key)
    return () => {
      document.body.style.overflow = old
      document.removeEventListener('keydown', key)
      last?.focus({ preventScroll: true })
    }
  }, [close])
  return createPortal(
    <div
      className="overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`modal ${wide ? 'wide-modal' : ''} ${className}`}
        ref={ref}
      >
        <div className="modal-head">
          <h2 id={titleId}>{title}</h2>
          <button
            className="icon-btn"
            aria-label="Close dialog"
            onClick={close}
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}
function AuthDialog({ mode }: { mode?: string }) {
  const { username, login, logout, notify, open, accountId, profile: profileName } =
    useVault()
  const [name, setName] = useState(mode === 'signin' ? username : '')
  const [err, setErr] = useState('')
  const [step, setStep] = useState<'form' | 'done'>('form')
  const nav = useNavigate()
  const register = mode !== 'signin'
  const startOver = () => {
    logout()
    open({ type: 'auth', mode: 'register' })
  }
  return (
    <Modal
      title={step === 'done' ? 'Demo profile ready' : register ? 'Create your free account' : 'Welcome back'}
      className="auth-modal"
    >
      <div className="modal-body">
        <div className="auth-visual">
          <img src={art('christmas-morning')} alt="" />
          <Mark size={45} />
          <img src={art('gift-giving')} alt="" />
        </div>
        {step === 'done' ? (
          <>
            <span className="eyebrow">YOUR PERSONAL VAULT</span>
            <h3>Welcome, {username}.</h3>
            <p>
              Your demo profile is stored in this browser only. It has account
              reference <b>{accountId}</b>, and no password, email, or payment
              method was collected.
            </p>
            <button
              className="btn blue full"
              onClick={() => {
                login(username)
                nav('/dashboard')
              }}
            >
              Enter your vault <ArrowRight size={16} />
            </button>
            <button className="auth-switch" onClick={startOver}>
              Use a different username
            </button>
            <DemoNote>
              Browser-local profile. Clearing site data removes it.
            </DemoNote>
          </>
        ) : (
          <>
            <span className="eyebrow">YOUR PERSONAL VAULT</span>
            <h3>
              {register
                ? 'A new collection starts here.'
                : 'Step back into your vault.'}
            </h3>
            <p>
              Choose a username to {register ? 'create' : 'open'} a local demo
              profile. No password or payment details needed.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!/^[\w-]{3,24}$/.test(name.trim()))
                  return setErr(
                    'Choose a username with 3–24 letters, numbers, underscores, or hyphens.',
                  )
                if (register) {
                  if (name.trim() === username) {
                    setErr('That name is already taken by this demo profile.')
                    return
                  }
                  profileName(name.trim())
                  setErr('')
                  setStep('done')
                  return
                }
                login(name.trim())
                notify('Welcome back to your demo vault')
                nav('/dashboard')
              }}
            >
              <label className="field-label" htmlFor="demo-name">
                Username
              </label>
              <input
                id="demo-name"
                className="input full"
                placeholder="e.g. winter_collector"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  setErr('')
                }}
                maxLength={24}
                autoComplete="nickname"
                aria-invalid={!!err}
                aria-describedby={err ? 'demo-name-error' : undefined}
              />
              {err && (
                <p className="field-error" id="demo-name-error" role="alert">
                  {err}
                </p>
              )}
              <button className="btn blue full" type="submit">
                {register ? 'Create demo account' : 'Enter demo vault'}
                <ArrowRight size={16} />
              </button>
            </form>
            <button
              className="auth-switch"
              onClick={() =>
                open({ type: 'auth', mode: register ? 'signin' : 'register' })
              }
            >
              {register
                ? 'Already have a local profile? Sign in'
                : 'New to LootVault? Create an account'}
            </button>
            <DemoNote>
              Browser-local profile. No real authentication or financial
              services.
            </DemoNote>
          </>
        )}
      </div>
    </Modal>
  )
}
function CartDialog() {
  const { cart, setQty, customPacks, close, open, clearCart, notify } =
    useVault()
  const all = [...customPacks, ...packs]
  const entries = Object.entries(cart)
    .map(([id, n]) => ({ pack: all.find((p) => p.id === id), n }))
    .filter((a): a is { pack: Pack; n: number } => !!a.pack)
  const total = entries.reduce((v, item) => v + item.pack.price * item.n, 0)
  return (
    <Modal wide title="Your Cart">
      <div className="modal-body cart-body">
        {!entries.length ? (
          <div className="cart-empty">
            <ShoppingBag size={26} />
            <h3>Your Cart is Empty</h3>
            <p>Explore packs and save a few favorites to your cart.</p>
            <Link to="/packs" onClick={close} className="text-link">
              Browse packs <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <>
            {entries.map(({ pack, n }) => (
              <div className="cart-row" key={pack.id}>
                <img src={pack.image} alt="" />
                <div className="grow">
                  <small>{pack.series}</small>
                  <h3>{pack.name}</h3>
                  <p>{money(pack.price)} each</p>
                </div>
                <div className="mini-stepper">
                  <button
                    aria-label={`Remove one ${pack.name}`}
                    onClick={() => setQty(pack.id, n - 1)}
                  >
                    <Minus size={13} />
                  </button>
                  <b>{n}</b>
                  <button
                    aria-label={`Add one ${pack.name}`}
                    disabled={n >= 99}
                    onClick={() => setQty(pack.id, n + 1)}
                  >
                    <Plus size={13} />
                  </button>
                </div>
                <b>{money(pack.price * n)}</b>
                <button
                  aria-label={`Remove ${pack.name} from cart`}
                  className="icon-btn"
                  onClick={() => setQty(pack.id, 0)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
            <div className="cart-total">
              <span>
                {entries.reduce((v, e) => v + e.n, 0)} packs · illustrative
                total
              </span>
              <strong>{money(total)}</strong>
            </div>
            <div className="dialog-actions">
              <button
                className="btn subtle"
                onClick={() => {
                  clearCart()
                  notify('Cart cleared')
                }}
              >
                <Trash2 size={14} />
                Clear
              </button>
              <button
                className="btn subtle"
                onClick={() => open({ type: 'pack', id: entries[0].pack.id })}
              >
                Preview pack
              </button>
              <button
                className="btn blue"
                onClick={() =>
                  open({
                    type: 'info',
                    title: 'Checkout is a demo preview',
                    text: `Your cart holds ${entries.reduce((v, e) => v + e.n, 0)} pack(s) worth ${money(total)}. No payment provider is connected and nothing will be charged. Open any pack for a free demo reveal instead.`,
                  })
                }
              >
                <ShoppingBag size={14} />
                Checkout
              </button>
            </div>
            <DemoNote>
              No payment is taken. Every pack has a free demo opening.
            </DemoNote>
          </>
        )}
      </div>
    </Modal>
  )
}
function DepositDialog({ modal }: { modal: Dialog }) {
  const initial =
    modal.mode === 'address'
      ? 'address'
      : modal.mode === 'crypto'
        ? 'currencies'
        : 'methods'
  const [step, setStep] = useState(initial)
  const [ticker, setTicker] = useState(modal.id || 'ETH')
  const [search, setSearch] = useState('')
  const [code, setCode] = useState('')
  const [coupon, setCoupon] = useState('')
  const [method, setMethod] = useState('Card')
  const currency = currencies.find((c) => c[0] === ticker) || currencies[0]
  const reference = `DEMO_ONLY_${currency[0]}_NOT_A_PAYMENT_ADDRESS`
  const back = () => setStep(step === 'address' ? 'currencies' : 'methods')
  return (
    <Modal title="Make Your First Deposit" className="deposit-modal">
      <div className="modal-body">
        {step !== 'methods' && (
          <div className="deposit-back">
            <button className="text-link" onClick={back}>
              <ArrowLeft size={15} />
              Back
            </button>
            <span className="neutral-tag">
              {step === 'unavailable' ? method : 'Crypto'}
            </span>
          </div>
        )}
        {step === 'methods' ? (
          <>
            <div className="deposit-promo">
              <span className="eyebrow">
                <Gift size={13} />
                WELCOME OFFER PREVIEW
              </span>
              <h3>
                Your first deposit, <em>+5% extra.</em>
              </h3>
              <p>
                Preview the welcome bonus with code <b>LOOTVAULT</b>. No funds
                are accepted.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  setCoupon(
                    ['LOOTVAULT', 'WINTER26'].includes(
                      code.trim().toUpperCase(),
                    )
                      ? 'Demo code recognized. No bonus has been credited.'
                      : 'This code is not recognized. Try LOOTVAULT.',
                  )
                }}
              >
                <input
                  aria-label="Affiliate code"
                  placeholder="Enter an affiliate code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
                <button className="btn subtle small">Apply</button>
              </form>
              {coupon && (
                <p className="coupon-response" role="status">
                  {coupon}
                </p>
              )}
            </div>
            <h3 className="subhead">Choose a deposit method</h3>
            <button
              className="method-row"
              onClick={() => setStep('currencies')}
            >
              <span className="method-icon crypto">
                <Coins size={24} />
              </span>
              <span>
                <strong>Cryptocurrency</strong>
                <small>Explore {currencies.length} currencies</small>
              </span>
              <div className="coin-trio">
                <b>₿</b>
                <b>Ξ</b>
                <b>₮</b>
              </div>
              <ChevronRight size={17} />
            </button>
            {['Credit or debit card', 'Apple Pay', 'Google Pay'].map((m, i) => (
              <button
                className="method-row"
                key={m}
                onClick={() => {
                  setMethod(m)
                  setStep('unavailable')
                }}
              >
                <span className="method-icon">
                  {i === 0 ? (
                    <CreditCard size={23} />
                  ) : i === 1 ? (
                    <Wallet size={23} />
                  ) : (
                    <b>G</b>
                  )}
                </span>
                <span>
                  <strong>{m}</strong>
                  <small>
                    {i === 0 ? 'Visa, Mastercard' : 'Digital wallet'}
                  </small>
                </span>
                <ChevronRight className="ml-auto" size={17} />
              </button>
            ))}
            <DemoNote>
              Demo-only financial interface. No payment accounts are connected.
            </DemoNote>
          </>
        ) : step === 'currencies' ? (
          <>
            <h3 className="subhead">Select currency</h3>
            <SearchBox
              value={search}
              onChange={setSearch}
              placeholder="Search currencies"
            />
            <div className="currency-list">
              {currencies
                .filter((c) =>
                  `${c[0]} ${c[1]}`
                    .toLowerCase()
                    .includes(search.toLowerCase()),
                )
                .map((c) => (
                  <button
                    key={c[0]}
                    onClick={() => {
                      setTicker(c[0])
                      setStep('address')
                    }}
                  >
                    <span
                      className="currency-symbol"
                      style={{ background: c[3] }}
                    >
                      {c[4]}
                    </span>
                    <div>
                      <strong>{c[1]}</strong>
                      <small>{c[2]}</small>
                    </div>
                    <b>{c[0]}</b>
                    <ChevronRight size={15} />
                  </button>
                ))}
              {!currencies.some((c) =>
                `${c[0]} ${c[1]}`.toLowerCase().includes(search.toLowerCase()),
              ) && (
                <p className="empty-copy">No currencies match your search.</p>
              )}
            </div>
            <DemoNote>
              Choose a currency to preview its non-payable reference.
            </DemoNote>
          </>
        ) : step === 'address' ? (
          <>
            <button
              className="selected-currency"
              onClick={() => setStep('currencies')}
            >
              {currency[1]} <span>({currency[0]})</span>
              <ChevronDown size={15} />
            </button>
            <div className="wallet-preview">
              <div className="qr-wrap">
                <QRCodeSVG
                  value={`LootVault demonstration. ${reference}. Do not transfer funds.`}
                  size={98}
                  level="M"
                  marginSize={1}
                  bgColor="#ffffff"
                  fgColor="#1d2025"
                />
              </div>
              <div>
                <small>Your demo reference</small>
                <code>{reference}</code>
                <CopyButton text={reference} label="Copy reference" />
              </div>
            </div>
            <div className="warning-box">
              <strong>
                <AlertTriangle size={15} />
                Demo only — do not send {currency[0]}
              </strong>
              <p>
                This is not a wallet address. The QR code contains demonstration
                text and cannot receive a transaction.
              </p>
            </div>
            <h3 className="subhead">Deposit information</h3>
            <ol className="instruction-list">
              <li>
                Selected asset: {currency[1]} ({currency[0]}).
              </li>
              <li>
                Network preview: {currency[2]}. No network connection is made.
              </li>
              <li>The reference and QR code are intentionally non-payable.</li>
              <li>No transfers are detected, confirmed, or credited.</li>
              <li>
                Explore the platform using free demo pack openings instead.
              </li>
            </ol>
            <DemoNote>Balances never change through this preview.</DemoNote>
          </>
        ) : (
          <Empty
            title={`${method} is unavailable in this demo`}
            text="No payment provider is connected. No card details are collected, and no payment has been created or processed."
            icon={<ShieldCheck size={30} />}
            action={
              <button className="btn subtle" onClick={() => setStep('methods')}>
                Back to methods
              </button>
            }
          />
        )}
      </div>
    </Modal>
  )
}
function PackDialog({ id }: { id?: string }) {
  const reducedMotion = useReducedMotion()
  const {
    customPacks,
    addCart,
    collect,
    log,
    notify,
    open,
    favorites,
    toggleFavorite,
  } = useVault()
  const pack = [...customPacks, ...packs].find((p) => p.id === id) || packs[0]
  const [result, setResult] = useState<Product | null>(null)
  const [opening, setOpening] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const [tab, setTab] = useState<'contents' | 'odds'>('contents')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )
  const table = lootTable(pack)
  const favoured = favorites.includes(pack.id)
  const reveal = () => {
    setOpening(true)
    setResult(null)
    timer.current = setTimeout(() => {
      const { product: item } = rollPack(table)
      collect(item, pack.name)
      log('Pack', `${pack.name} → ${item.name}`, money(item.value), 'Demo open')
      setResult(item)
      setOpening(false)
      playChime()
    }, 850)
  }
  return (
    <Modal
      title={result ? 'Your pack reveal' : 'Pack preview'}
      wide
      className="pack-dialog"
    >
      <div className="pack-detail">
        <div className={`detail-art ${opening ? 'opening' : ''}`}>
          <PackArt pack={pack} eager />
        </div>
        <div className="detail-copy">
          <span className="eyebrow">{pack.series}</span>
          <h2>{pack.name}</h2>
          <div className="row gap-2">
            <span className="neutral-tag">{pack.volatility} volatility</span>
            <DemoLabel />
            <button
              className={`icon-btn favourite-toggle ${favoured ? 'on' : ''}`}
              aria-label={
                favoured ? 'Remove from favourites' : 'Save to favourites'
              }
              aria-pressed={favoured}
              onClick={() => {
                toggleFavorite(pack.id)
                notify(
                  favoured ? 'Removed from favourites' : 'Saved to favourites',
                )
              }}
            >
              <Star size={15} fill={favoured ? 'currentColor' : 'none'} />
            </button>
          </div>
          {result ? (
            <>
              <motion.div
                className="reveal-result"
                initial={{ opacity: 0.5, y: reducedMotion ? 0 : 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.25 }}
              >
                <img src={result.image} alt={result.name} />
                <ProductBadge product={result} />
                <h3>{result.name}</h3>
                <b>
                  {money(result.value)} <small>demo value</small>
                </b>
                <p>
                  <Check size={13} />
                  Saved to your trophy case
                </p>
              </motion.div>
              <div className="reveal-actions">
                <button className="btn blue full" onClick={reveal}>
                  <Sparkles size={15} />
                  Open another
                </button>
                <button
                  className="btn subtle full"
                  onClick={() => open({ type: 'trophies' })}
                >
                  <Trophy size={15} />
                  Trophy case
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="detail-intro">
                A curated selection of{' '}
                {pack.series === 'Winter collection'
                  ? 'seasonal favorites'
                  : 'vault collectibles'}
                . Take a look inside, then try a free demo opening.
              </p>
              <div className="detail-value">
                <span>Pack value</span>
                <strong>{money(pack.price)}</strong>
              </div>
              <div className="segmented detail-tabs">
                <button
                  className={tab === 'contents' ? 'selected' : ''}
                  onClick={() => setTab('contents')}
                >
                  Possible contents
                </button>
                <button
                  className={tab === 'odds' ? 'selected' : ''}
                  onClick={() => setTab('odds')}
                >
                  Drop odds
                </button>
              </div>
              <div className="loot-table">
                <div className="loot-header">
                  <span>Possible contents</span>
                  <span>Odds</span>
                </div>
                {table.map(({ product: p, odds }) => (
                  <div key={p.id}>
                    <img src={p.image} alt="" />
                    <span>{p.name}</span>
                    <b>
                      {tab === 'odds'
                        ? `${odds.toFixed(2)}% · 1 in ${(100 / odds).toFixed(0)}`
                        : `${odds}%`}
                    </b>
                  </div>
                ))}
              </div>
              <div className="qty-row">
                <span>Quantity</span>
                <div className="mini-stepper">
                  <button
                    aria-label="Decrease quantity"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity(quantity - 1)}
                  >
                    <Minus size={13} />
                  </button>
                  <b>{quantity}</b>
                  <button
                    aria-label="Increase quantity"
                    disabled={quantity >= 99}
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus size={13} />
                  </button>
                </div>
                <small>{money(pack.price * quantity)}</small>
              </div>
              <button className="btn blue full" disabled={opening} onClick={reveal}>
                {opening ? (
                  <>
                    <span className="spinner" />
                    Opening pack…
                  </>
                ) : (
                  <>
                    <Sparkles size={16} />
                    Open demo pack
                  </>
                )}
              </button>
              <button
                className="btn subtle full"
                disabled={opening}
                onClick={() => {
                  addCart(pack.id, quantity)
                  notify(
                    `${pack.name}${quantity > 1 ? ` ×${quantity}` : ''} added to your cart`,
                  )
                }}
              >
                <ShoppingBag size={15} /> Add {quantity} to Cart
              </button>
            </>
          )}
        </div>
      </div>
      <div className="detail-foot">
        <DemoNote>
          Free simulation. No purchase, real prize, or cash value.
        </DemoNote>
      </div>
    </Modal>
  )
}
function ProductDialog({ id }: { id?: string }) {
  const p = dealProducts.find((x) => x.id === id) || products[0]
  const { close } = useVault()
  return (
    <Modal title="Collectible details" className="product-dialog">
      <div className="modal-body">
        <div className="product-spotlight">
          <img src={p.image} alt={p.name} />
        </div>
        <ProductBadge product={p} />
        <h2>{p.name}</h2>
        <p>{p.category} · Vault collection</p>
        <div className="detail-value">
          <span>Illustrative value</span>
          <strong>{money(p.value)}</strong>
        </div>
        <DemoNote>
          Showcase item with a sample valuation. It is not listed for sale.
        </DemoNote>
        <Link className="btn blue full" to="/deals" onClick={close}>
          Explore products <ArrowRight size={15} />
        </Link>
      </div>
    </Modal>
  )
}
function CreatePack() {
  const { addPack, open, notify } = useVault()
  const [name, setName] = useState('')
  const [cover, setCover] = useState(0)
  const [items, setItems] = useState<string[]>(['gold-coin', 'earbuds'])
  const [vol, setVol] = useState<Pack['volatility']>('Medium')
  const [err, setErr] = useState('')
  const selected = products.filter((p) => items.includes(p.id))
  const price = selected.length
    ? Math.round(
        (selected.reduce((a, p) => a + p.value, 0) / selected.length) * 100,
      ) / 100
    : 0
  return (
    <Modal title="Create a community pack">
      <form
        className="modal-body"
        onSubmit={(e) => {
          e.preventDefault()
          if (name.trim().length < 3)
            return setErr('Give your pack a name of at least 3 characters.')
          if (items.length < 2)
            return setErr('Choose at least two collectibles.')
          const p: Pack = {
            id: `community-${Date.now()}`,
            name: name.trim(),
            price,
            image: luxuryPacks[cover].image,
            volatility: vol,
            series: 'Community edition',
            items,
            community: true,
          }
          addPack(p)
          notify('Community pack saved locally')
          open({ type: 'pack', id: p.id })
        }}
      >
        <p className="muted">
          Curate a local demo pack with your own name, artwork, and
          collectibles.
        </p>
        <label className="field-label" htmlFor="pack-name">
          Pack name
        </label>
        <input
          className="input full"
          id="pack-name"
          placeholder="Name your collection"
          maxLength={28}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <label className="field-label">Cover artwork</label>
        <div className="cover-options">
          {luxuryPacks.slice(0, 5).map((p, i) => (
            <button
              type="button"
              key={p.id}
              aria-label={`Use ${p.name} artwork`}
              aria-pressed={cover === i}
              className={cover === i ? 'selected' : ''}
              onClick={() => setCover(i)}
            >
              <img src={p.image} alt="" />
            </button>
          ))}
        </div>
        <label className="field-label">Collectibles · choose 2–5</label>
        <div className="item-options">
          {products.slice(4).map((p) => (
            <label key={p.id}>
              <input
                type="checkbox"
                checked={items.includes(p.id)}
                disabled={!items.includes(p.id) && items.length >= 5}
                onChange={() =>
                  setItems(
                    items.includes(p.id)
                      ? items.filter((i) => i !== p.id)
                      : [...items, p.id],
                  )
                }
              />
              <img src={p.image} alt="" />
              {p.name}
              <small>{money(p.value)}</small>
            </label>
          ))}
        </div>
        <label className="field-label" htmlFor="pack-volatility">
          Volatility label
        </label>
        <select
          id="pack-volatility"
          className="input full"
          value={vol}
          onChange={(e) => setVol(e.target.value as Pack['volatility'])}
        >
          {['Low', 'Medium', 'High'].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <div className="detail-value">
          <span>Illustrative pack value</span>
          <b>{money(price)}</b>
        </div>
        {err && <p className="field-error">{err}</p>}
        <button className="btn blue full" type="submit">
          <Plus size={16} />
          Create demo pack
        </button>
        <DemoNote>
          Saved to the Community collection on this device. No listing fees.
        </DemoNote>
      </form>
    </Modal>
  )
}
function BattleDialog({ id }: { id?: string }) {
  const {
    battles,
    username,
    avatar,
    log,
    finishBattle,
    joinBattle,
    leaveBattle,
    notify,
  } = useVault()
  const source =
    [...battles, ...sampleBattles].find((x) => x.id === id) || sampleBattles[0]
  const b: Battle =
    [...battles].find((x) => x.id === id) || source
  const seats = battleSeats(b)
  const joined = !!b.joined
  const [round, setRound] = useState(-1)
  const [scores, setScores] = useState<number[]>(Array(seats).fill(0))
  const [winner, setWinner] = useState(-1)
  const [winnings, setWinnings] = useState<number[]>([])
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)
  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current)
    },
    [],
  )
  const finished = b.status === 'Finished'
  const run = () => {
    if (timer.current || finished) return
    let r = 0
    let values: number[] = Array(seats).fill(0)
    setRound(0)
    setWinner(-1)
    setWinnings([])
    setScores(values)
    timer.current = setInterval(() => {
      const pack = packs.find((p) => p.id === b.packIds[r]) || packs[0]
      r++
      values = values.map((v) => v + battleRoundValue(pack))
      setScores([...values])
      setRound(r)
      playChime()
      if (r >= b.packIds.length) {
        clearInterval(timer.current!)
        timer.current = null
        const outcome = settleBattle(b.mode, values)
        setWinner(outcome.winner)
        setWinnings(outcome.winnings)
        log(
          'Battle',
          `${b.mode} battle #${b.id} · ${r} packs`,
          money(outcome.winnings[0] || 0),
          'Demo replay',
        )
        if (b.local) finishBattle(b.id)
      }
    }, 700)
  }
  const status = () =>
    winner !== -1
      ? winner === -2
        ? 'Demo battle complete · pot shared equally'
        : `Demo battle complete · ${winner === 0 && joined ? username : handles[winner]} takes the pot`
      : round >= 0
        ? `Opening pack ${Math.min(round + 1, b.packIds.length)} of ${b.packIds.length}…`
        : `${b.players}/${seats} collectors · ${b.packIds.length} packs · ${money(b.cost / seats)} entry`
  return (
    <Modal title={`Battle #${b.id}`} wide>
      <div className="modal-body">
        <div className="battle-modal-heading">
          <span className={`mode-chip ${b.mode.toLowerCase()}`}>
            <Swords size={13} />
            {b.mode} battle
          </span>
          <span className="row gap-2">
            <span className={`battle-status ${b.status.toLowerCase()}`}>
              <i />
              {b.status}
            </span>
            <DemoLabel />
          </span>
        </div>
        <div className="battle-lineup">
          {b.packIds.map((pid, i) => {
            const p = packs.find((x) => x.id === pid) || packs[0]
            return (
              <div key={pid} className={round === i + 1 ? 'current' : ''}>
                <PackArt pack={p} />
                <small>{p.name}</small>
              </div>
            )
          })}
        </div>
        <div className="battle-scoreboard">
          {scores.map((score, i) => (
            <div
              key={i}
              className={winner === i || winner === -2 ? 'winner' : ''}
            >
              <Avatar
                index={joined && i === 0 ? avatar : i + 1}
                size={34}
              />
              <strong>
                {joined && i === 0 ? username : handles[i % handles.length]}
              </strong>
              <b>{money(score)}</b>
              {winnings[i] > 0 && (
                <span>
                  <Trophy size={12} />
                  {money(winnings[i])}
                </span>
              )}
            </div>
          ))}
        </div>
        <div className="battle-cost-line">
          <span>Pot {money(b.cost)}</span>
          <span>Entry {money(b.cost / seats)}</span>
          <span>{seats} seats</span>
        </div>
        <div className="battle-play-status" aria-live="polite">
          {status()}
        </div>
        <div className="dialog-actions">
          {!joined && !finished ? (
            <button
              className="btn blue"
              disabled={b.players >= seats}
              onClick={() => {
                joinBattle(b.id, source)
                notify(`Joined battle #${b.id} · demo entry, no fee`)
              }}
            >
              <Plus size={15} />
              {b.players >= seats ? 'Room is full' : 'Join demo battle'}
            </button>
          ) : (
            joined &&
            !b.local && (
              <button
                className="btn subtle"
                onClick={() => {
                  leaveBattle(b.id)
                  notify('Left the demo battle')
                }}
              >
                Leave battle
              </button>
            )
          )}
          <button
            className="btn blue"
            disabled={(round >= 0 && winner === -1) || finished}
            onClick={run}
          >
            <Swords size={16} />
            {finished && winner === -1
              ? 'Battle finished'
              : winner !== -1
                ? 'Replay demo battle'
                : round >= 0
                  ? 'Battle in progress…'
                  : 'Start demo replay'}
          </button>
        </div>
        <DemoNote>
          Local simulation with demo collectors. No fees or payouts.
        </DemoNote>
      </div>
    </Modal>
  )
}
function GiftDialog({ day }: { day: number }) {
  const { claimedDays, claimDay, collect, log, open, notify } = useVault()
  const today = adventDay()
  const state = adventState(day, claimedDays, today)
  const p = adventGift(day)
  const [revealed, setRevealed] = useState(state === 'Collected')
  const claim = () => {
    if (state !== 'Open today') {
      notify(
        state === 'Locked'
          ? `December ${day} unlocks on its own day`
          : `The December ${day} gift can no longer be opened`,
      )
      return
    }
    if (!revealed) {
      setRevealed(true)
      playChime()
      return
    }
    claimDay(day)
    collect(p, `Advent · Dec ${day}`)
    log('Claim', `Advent day ${day}: ${p.name}`, money(p.value), 'Demo item')
    notify(`Collected ${p.name} · saved to your trophy case`)
  }
  const title =
    state === 'Missed'
      ? 'This gift has passed'
      : state === 'Locked'
        ? 'A surprise is waiting'
        : state === 'Collected'
          ? 'In your trophy case'
          : revealed
            ? p.name
            : 'Your daily gift is ready'
  return (
    <Modal title={`Advent gift · December ${day}`}>
      <div className="modal-body gift-modal">
        <span className="eyebrow">
          <Snowflake size={12} />
          LOOTVAULT ADVENT 2026
        </span>
        <div className="gift-globe">
          <img
            src={revealed || state === 'Collected' ? p.image : art('snow-globe')}
            alt={revealed || state === 'Collected' ? p.name : 'Winter snow globe'}
          />
          {!revealed && <b>{day}</b>}
        </div>
        <h2>{title}</h2>
        <p>
          {state === 'Missed'
            ? `The December ${day} gift could only be opened on its day, December ${day}. Doors do not reopen.`
            : state === 'Locked'
              ? `This gift is scheduled to unlock on December ${day}. Until then the door stays sealed.`
              : state === 'Collected'
                ? `You collected the ${p.name}, worth ${money(p.value)} in demo value, on December ${day}.`
                : revealed
                  ? `December ${day} holds the ${p.name}, an illustrative ${money(p.value)} collectible.`
                  : `Unwrap your December ${day} collectible and save it to your trophy case.`}
        </p>
        {state === 'Open today' && !claimedDays.includes(day) ? (
          <button className="btn blue" onClick={claim}>
            <Gift size={16} />
            {revealed ? 'Save demo collectible' : 'Open today’s gift'}
          </button>
        ) : state === 'Collected' ? (
          <button
            className="btn subtle"
            onClick={() => open({ type: 'trophies' })}
          >
            <Trophy size={15} />
            View trophy case
          </button>
        ) : today > 0 ? (
          <button
            className="btn subtle"
            onClick={() => open({ type: 'gift', id: String(today) })}
          >
            View today’s gift <ArrowRight size={14} />
          </button>
        ) : (
          <button className="btn subtle" onClick={() => open({ type: 'help' })}>
            <HelpCircle size={15} />
            How the calendar works
          </button>
        )}
        <DemoNote>
          Seasonal demo collectible, not a physical or monetary reward.
        </DemoNote>
      </div>
    </Modal>
  )
}
function Trophies() {
  const { trophies, close, sellTrophy, splitTrophy, notify } = useVault()
  const [confirm, setConfirm] = useState<string | null>(null)
  const item = trophies.find((t) => t.uid === confirm)
  return (
    <Modal title="Your Trophy Case" wide>
      <div className="modal-body">
        {trophies.length ? (
          <>
            <p className="muted">
              {trophies.length} demo collectible
              {trophies.length !== 1 ? 's' : ''} saved in your vault. Sell for
              demo balance or split into two equal vouchers.
            </p>
            <div className="trophy-grid">
              {trophies.map((t: SavedTrophy) => (
                <div key={t.uid}>
                  <img src={t.image} alt="" />
                  <ProductBadge product={t} />
                  <strong>{t.name}</strong>
                  <b>{money(t.value)}</b>
                  <small>{t.source}</small>
                  <div className="trophy-actions">
                    <button
                      className="btn subtle small"
                      onClick={() => setConfirm(t.uid)}
                    >
                      Sell
                    </button>
                    <button
                      className="btn subtle small"
                      disabled={t.value < 2}
                      onClick={() => {
                        splitTrophy(t.uid)
                        notify('Split into two equal vouchers')
                      }}
                    >
                      Split
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <Empty
            title="Your next discovery belongs here"
            text="Open a demo pack or collect today’s advent gift to start your trophy case."
            icon={<Trophy size={30} />}
            action={
              <Link to="/packs" className="btn blue" onClick={close}>
                Explore packs <ArrowRight size={14} />
              </Link>
            }
          />
        )}
        {item && (
          <div className="sell-confirm" role="alertdialog" aria-label="Confirm sale">
            <div>
              <strong>Sell {item.name}?</strong>
              <p>
                Selling is final — the collectible cannot be recovered. You
                receive {money(item.value)} in demo balance.
              </p>
            </div>
            <div className="sell-confirm-actions">
              <button className="btn subtle small" onClick={() => setConfirm(null)}>
                Cancel
              </button>
              <button
                className="btn blue small"
                onClick={() => {
                  sellTrophy(item.uid)
                  setConfirm(null)
                  notify(`Sold ${item.name} for ${money(item.value)}`)
                }}
              >
                Sell for {money(item.value)}
              </button>
            </div>
          </div>
        )}
        <DemoNote>
          Collectibles are stored on this device. Selling and splitting only
          change local demo records — nothing ships and nothing pays out.
        </DemoNote>
      </div>
    </Modal>
  )
}
function Help() {
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState<number | null>(0)
  const faqs = [
    [
      'How do demo packs work?',
      'Choose a pack, inspect its contents and odds, then select Open demo pack. Your collectible is saved to the trophy case in this browser. No purchase is necessary.',
    ],
    [
      'Can I deposit or withdraw money?',
      'No. LootVault is an interactive demonstration. All payment methods are offline, QR codes contain demo text, and wallet references cannot accept funds.',
    ],
    [
      'Where are my collectibles saved?',
      'Your trophy case, cart, and progress are saved in this browser’s local storage. Clearing site data removes the local collection.',
    ],
    [
      'How does the advent calendar work?',
      'The calendar is a December 11, 2026 season preview. Earlier gifts are missed, later gifts are locked, and the day 11 gift can be collected once.',
    ],
    [
      'Are my details verified?',
      'No. Identity verification is unavailable. Do not share documents, passwords, payment details, or personal identifiers.',
    ],
  ]
  return (
    <Modal title="LootVault Help Center">
      <div className="modal-body">
        <div className="help-intro">
          <span className="feature-icon">
            <HelpCircle size={25} />
          </span>
          <div>
            <h3>How can we help?</h3>
            <p>A quick guide to your demo vault.</p>
          </div>
        </div>
        <SearchBox
          value={search}
          onChange={setSearch}
          placeholder="Search help topics"
        />
        <div className="faq-list">
          {faqs.map(
            ([q, a], i) =>
              `${q} ${a}`.toLowerCase().includes(search.toLowerCase()) && (
                <div key={q}>
                  <button
                    onClick={() => setExpanded(expanded === i ? null : i)}
                    aria-expanded={expanded === i}
                  >
                    {q}
                    <ChevronDown size={15} />
                  </button>
                  {expanded === i && <p>{a}</p>}
                </div>
              ),
          )}
          {!faqs.some((f) =>
            f.join(' ').toLowerCase().includes(search.toLowerCase()),
          ) && <p>No matching topics. Try “packs” or “deposit”.</p>}
        </div>
        <DemoNote>
          Self-service demo help. No live agent or external support service is
          connected.
        </DemoNote>
      </div>
    </Modal>
  )
}
export function Dialogs() {
  const { modal, close, xp, open } = useVault()
  const feed = useActivityFeed()
  if (!modal) return null
  const key = `${modal.type}-${modal.id}-${modal.mode}`
  switch (modal.type) {
    case 'auth':
      return <AuthDialog key={key} mode={modal.mode} />
    case 'cart':
      return <CartDialog />
    case 'deposit':
      return <DepositDialog key={key} modal={modal} />
    case 'pack':
      return <PackDialog key={key} id={modal.id} />
    case 'product':
      return <ProductDialog id={modal.id} />
    case 'create-pack':
      return <CreatePack />
    case 'battle':
      return <BattleDialog key={key} id={modal.id} />
    case 'gift':
      return <GiftDialog key={key} day={Number(modal.id)} />
    case 'trophies':
      return <Trophies />
    case 'help':
      return <Help />
    case 'level': {
      const level = Number(modal.id)
      const canOpen = Math.floor(xp / 100) >= level
      return (
        <Modal title={`Level ${level} reward pack`}>
          <div className="modal-body level-modal">
            <LevelArt level={level} />
            <h2>
              {canOpen
                ? 'Your level pack is unlocked'
                : `Unlocks at Level ${level}`}
            </h2>
            <p>
              You are Level {Math.floor(xp / 100)} with {xp} demo XP. Each demo
              pack opening adds 25 XP.
            </p>
            <button
              className="btn blue"
              onClick={() =>
                open({
                  type: 'pack',
                  id: canOpen ? 'north-pole' : 'gift-giving',
                })
              }
            >
              {canOpen ? 'Preview unlocked pack' : 'Try a demo opening'}
              <ArrowRight size={15} />
            </button>
          </div>
        </Modal>
      )
    }
    case 'activity':
      return (
        <Modal title="Live opens" wide>
          <div className="modal-body">
            <div className="section-title">
              <p className="muted">A snapshot of recent vault discoveries.</p>
              <DemoLabel />
            </div>
            <div className="activity-list">
              {feed.map(({ product: p, handle, key }) => (
                <button
                  key={key}
                  onClick={() => open({ type: 'product', id: p.id })}
                >
                  <img src={p.image} alt="" />
                  <span>
                    <small>{handle}</small>
                    <strong>{p.name}</strong>
                  </span>
                  <b>{money(p.value)}</b>
                  <ChevronRight size={15} />
                </button>
              ))}
            </div>
            <DemoNote>
              Illustrative activity feed, not real-time transactions.
            </DemoNote>
          </div>
        </Modal>
      )
    default:
      return (
        <Modal title={modal.title || 'About this demo'}>
          <div className="modal-body info-modal">
            <span className="feature-icon">
              <ShieldCheck size={25} />
            </span>
            <p>{modal.text}</p>
            <button className="btn subtle full" onClick={close}>
              Got it
            </button>
          </div>
        </Modal>
      )
  }
}
