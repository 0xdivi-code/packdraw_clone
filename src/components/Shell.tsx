import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import {
  NavLink,
  Link,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import {
  Check,
  ChevronDown,
  CircleDot,
  Gift,
  Layers2,
  LogOut,
  Menu,
  PanelsTopLeft,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  Snowflake,
  Swords,
  Trophy,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { Avatar, Brand, DemoLabel, Footer, Mark } from './UI'
import { useVault, playChime } from '../lib/store'
const Dialogs = lazy(() =>
  import('./Dialogs').then((module) => ({ default: module.Dialogs })),
)
const links = [
  { name: 'Packs', path: '/packs', icon: Layers2 },
  { name: 'Battles', path: '/battles', icon: Swords },
  { name: 'Deals', path: '/deals', icon: CircleDot },
  { name: 'Draw', path: '/draw', icon: PanelsTopLeft },
  { name: 'Events', path: '/events', icon: Trophy },
  { name: 'Rewards', path: '/rewards', icon: Gift },
]
function Header() {
  const {
    signedIn,
    open,
    username,
    avatar,
    cart,
    prefs,
    preference,
    logout,
    notify,
  } = useVault()
  const loc = useLocation()
  const navigate = useNavigate()
  const [menu, setMenu] = useState(false)
  const [mobile, setMobile] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const inside = signedIn || loc.pathname !== '/'
  const count = Object.values(cart).reduce((a, b) => a + b, 0)
  useEffect(() => {
    if (!menu) return
    const listener = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setMenu(false)
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenu(false)
    }
    document.addEventListener('mousedown', listener)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('mousedown', listener)
      document.removeEventListener('keydown', key)
    }
  }, [menu])
  return (
    <header className="site-header">
      <div className="header-inner container">
        <Link to={signedIn ? '/dashboard' : '/'} aria-label="LootVault home">
          <Brand />
        </Link>
        <span className="nav-divider" />
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={16} />
              {name}
            </NavLink>
          ))}
          <NavLink to="/advent" className="advent-link">
            <Snowflake size={18} />
            <span>
              <b>$500K</b>
              <small>ADVENT</small>
            </span>
          </NavLink>
        </nav>
        <div className="nav-actions">
          <button
            className="sound-button icon-btn"
            aria-label={prefs.sound ? 'Mute sound' : 'Enable sound'}
            title={prefs.sound ? 'Mute sound' : 'Enable sound'}
            onClick={() => {
              preference('sound', !prefs.sound)
              if (!prefs.sound) playChime()
              notify(prefs.sound ? 'Sound muted' : 'Sound enabled')
            }}
          >
            {prefs.sound ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>
          <span className="action-divider" />
          {inside ? (
            <>
              <button
                className="btn subtle nav-cart"
                aria-label={`Your cart, ${count} ${count === 1 ? 'pack' : 'packs'}`}
                onClick={() => open({ type: 'cart' })}
              >
                <ShoppingBag size={15} />
                <span>Cart</span>
                {count > 0 && <b className="count">{count}</b>}
              </button>
              <button
                className="btn blue nav-deposit"
                onClick={() => open({ type: 'deposit' })}
              >
                Deposit
              </button>
              <div className="profile-wrap" ref={ref}>
                <button
                  className="profile-button"
                  aria-label="Account menu"
                  aria-expanded={menu}
                  onClick={() => setMenu(!menu)}
                >
                  <Avatar index={avatar} />
                  <ChevronDown size={12} />
                </button>
                {menu && (
                  <div className="profile-menu">
                    <div className="profile-menu-intro">
                      <Avatar index={avatar} />
                      <div>
                        <strong>{username}</strong>
                        <small>
                          {signedIn
                            ? 'Local demo account'
                            : 'Guest demo profile'}
                        </small>
                      </div>
                    </div>
                    <Link to="/dashboard">
                      <PanelsTopLeft size={15} />
                      Dashboard
                    </Link>
                    <Link to="/account/profile">
                      <User size={15} />
                      Profile
                    </Link>
                    <button
                      onClick={() => {
                        setMenu(false)
                        open({ type: 'trophies' })
                      }}
                    >
                      <Trophy size={15} />
                      Trophy case
                    </button>
                    <Link to="/account/privacy">
                      <Settings2 size={15} />
                      Settings
                    </Link>
                    <button
                      onClick={() => {
                        setMenu(false)
                        if (signedIn) {
                          logout()
                          navigate('/')
                          notify('Signed out of the local demo')
                        } else open({ type: 'auth', mode: 'register' })
                      }}
                    >
                      <LogOut size={15} />
                      {signedIn ? 'Sign out' : 'Create demo account'}
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <button
                className="btn subtle signin-btn"
                onClick={() => open({ type: 'auth', mode: 'signin' })}
              >
                Sign in
              </button>
              <button
                className="btn blue register-btn"
                onClick={() => open({ type: 'auth', mode: 'register' })}
              >
                Register <span className="register-arrow">↗</span>
              </button>
            </>
          )}
          <button
            className="mobile-toggle icon-btn"
            aria-label={mobile ? 'Close navigation' : 'Open navigation'}
            aria-expanded={mobile}
            onClick={() => setMobile(!mobile)}
          >
            {mobile ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {mobile && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {links.map(({ name, path, icon: Icon }) => (
            <NavLink key={path} to={path}>
              <Icon size={18} />
              {name}
            </NavLink>
          ))}
          <NavLink to="/advent">
            <Snowflake size={18} />
            $500K Advent
          </NavLink>
          <NavLink to="/account/profile">
            <User size={18} />
            Account
          </NavLink>
        </nav>
      )}
    </header>
  )
}
export function Shell() {
  const { pathname, search } = useLocation()
  const { toast, toastKey, notify, open, prefs, modal } = useVault()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    const name = pathname.split('/').filter(Boolean).at(-1)
    document.title = `${name ? name.replace(/(^|-)\w/g, (v) => v.replace('-', ' ').toUpperCase()) : 'Virtual Packs. Real Prizes.'} — LootVault`
  }, [pathname])
  useEffect(() => {
    const q = new URLSearchParams(search)
    const m = q.get('modal')
    if (m === 'cart' || m === 'deposit')
      open({
        type: m,
        mode: q.get('step') || undefined,
        id: q.get('currency') || undefined,
      })
    else if (m === 'pack' && q.get('id'))
      open({ type: 'pack', id: q.get('id') || undefined })
    else if (m === 'product' && q.get('id'))
      open({ type: 'product', id: q.get('id') || undefined })
    else if (m === 'battle' && q.get('id'))
      open({ type: 'battle', id: q.get('id') || undefined })
  }, [search, open])
  useEffect(() => {
    if (!toastKey || !toast) return
    const timer = setTimeout(() => notify(''), 3200)
    return () => clearTimeout(timer)
  }, [toastKey, toast, notify])
  return (
    <div
      className={`app-shell ${prefs.theme === 'Graphite' ? 'graphite' : ''} ${pathname === '/' ? 'landing-shell' : 'interior-shell'}`}
    >
      <a className="skip-link" href="#page-content">
        Skip to content
      </a>
      <Header key={pathname} />
      <div id="page-content" tabIndex={-1}>
        <Outlet />
      </div>
      <Footer />
      <button
        className="help-fab"
        onClick={() => open({ type: 'help' })}
        aria-label="Open help center"
      >
        <Mark mono size={27} />
      </button>
      {modal && (
        <Suspense fallback={null}>
          <Dialogs />
        </Suspense>
      )}
      {toast && (
        <div className="toast" role="status">
          <span>
            <Check size={15} />
          </span>
          {toast}
          <button aria-label="Dismiss notification" onClick={() => notify('')}>
            <X size={14} />
          </button>
        </div>
      )}
      <span className="sr-only">
        <ShieldCheck />
        All financial features are non-transactional demo previews.
        <DemoLabel />
      </span>
    </div>
  )
}
