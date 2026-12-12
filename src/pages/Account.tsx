import { useState } from 'react'
import { Navigate, NavLink, useParams } from 'react-router-dom'
import {
  Check,
  ChevronDown,
  CircleHelp,
  FileClock,
  Fingerprint,
  LockKeyhole,
  Monitor,
  RefreshCw,
  Settings,
  Trophy,
  User,
  Wallet,
} from 'lucide-react'
import { accountSections, money, settingsSections, slug } from '../lib/data'
import { localId, useVault } from '../lib/store'
import { ticketNumber } from '../lib/gameLogic'
import {
  Avatar,
  CopyButton,
  DemoLabel,
  DemoNote,
  Empty,
  Workspace,
} from '../components/UI'
function Profile() {
  const { username, avatar, nextAvatar, setAvatar, profile, notify, open } =
    useVault()
  const [name, setName] = useState(username)
  const [error, setError] = useState('')
  const save = (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^[a-zA-Z0-9_-]{3,24}$/.test(name.trim())) {
      setError('Use 3–24 letters, numbers, underscores, or hyphens.')
      return
    }
    profile(name.trim())
    setError('')
    notify('Profile saved on this device')
  }
  return (
    <>
      <section className="account-panel panel">
        <h2>Basic info</h2>
        <div className="profile-row avatar-row">
          <label>
            Profile picture{' '}
            <CircleHelp size={14} aria-label="Your generated demo avatar" />
          </label>
          <Avatar index={avatar} size={62} />
          <div>
            <p>A profile picture helps personalize your account.</p>
            <button
              className="btn subtle small"
              onClick={() => {
                nextAvatar()
                notify('New avatar generated')
              }}
            >
              <RefreshCw size={13} />
              Generate Avatar
            </button>
            <div className="avatar-options" role="radiogroup" aria-label="Choose an avatar">
              {Array.from({ length: 8 }, (_, i) => (
                <button
                  key={i}
                  role="radio"
                  aria-checked={avatar === i}
                  aria-label={`Avatar ${i + 1}`}
                  className={avatar === i ? 'selected' : ''}
                  onClick={() => setAvatar(i)}
                >
                  <Avatar index={i} size={30} />
                </button>
              ))}
            </div>
          </div>
        </div>
        <form onSubmit={save}>
          <div className="profile-row">
            <label htmlFor="username">
              Username <CircleHelp size={14} />
            </label>
            <div className="profile-input">
              <input
                id="username"
                value={name}
                maxLength={24}
                onChange={(e) => setName(e.target.value)}
                autoComplete="off"
              />
              {error && <p className="field-error">{error}</p>}
            </div>
          </div>
          <div className="profile-save">
            <button className="btn subtle" type="submit">
              Save
            </button>
          </div>
        </form>
      </section>
      <section className="account-panel panel">
        <div className="row justify-between">
          <h2>Identity verification</h2>
          <span className="neutral-tag">Not verified</span>
        </div>
        <p>
          Identity verification is required for financial services. This demo
          never collects identity documents or personal information.
        </p>
        <button
          className="btn blue"
          onClick={() =>
            open({
              type: 'info',
              title: 'Identity verification is unavailable',
              text: 'LootVault is a demonstration, not a financial service. No identity provider is connected and no documents can be submitted. Your status will remain “Not verified”. Please do not share identity documents or personal information.',
            })
          }
        >
          Verify now
        </button>
      </section>
      <section className="account-panel panel">
        <h2>Personal info</h2>
        <p>
          Verified account details would appear here. Personal details are not
          collected in this demo.
        </p>
        <div className="muted-well">
          Your personal information will appear here once you’ve verified your
          identity.
        </div>
      </section>
    </>
  )
}
function History({ name }: { name: string }) {
  const { history, trophies, open } = useVault()
  const [page, setPage] = useState(0)
  const kind = name.replace(' History', '')
  const rows = history.filter((h) => h.kind === kind)
  const examples: Record<string, string[][]> = {
    Pack: [
      [
        'PK-88412',
        'Dec 10, 2026',
        'Sleigh Ride · winter collection',
        '$100.00',
        'Example',
      ],
      [
        'PK-88395',
        'Dec 8, 2026',
        'Stocking Stuffers · winter collection',
        '$5.00',
        'Example',
      ],
    ],
    Battle: [
      [
        'BT-1024',
        'Dec 10, 2026',
        'Jackpot · 3-pack demo replay',
        '$1,850.00',
        'Example',
      ],
      [
        'BT-1021',
        'Dec 6, 2026',
        'Classic · 2-pack demo replay',
        '$150.00',
        'Example',
      ],
    ],
    Deal: [
      [
        'DL-5521',
        'Dec 9, 2026',
        '25% chance · Gold Collector Coin',
        '$18.75',
        'Example',
      ],
      [
        'DL-5488',
        'Dec 7, 2026',
        '10% chance · AirPods Pro',
        '$24.90',
        'Example',
      ],
    ],
    Draw: [
      ['DR-3310', 'Dec 10, 2026', 'Hard · 3 gems revealed', '×2.68', 'Example'],
      [
        'DR-3287',
        'Dec 9, 2026',
        'Medium · hazard revealed',
        '×0.00',
        'Example',
      ],
    ],
  }
  const sample =
    name === 'Deposits'
      ? [
          [
            'DP-77102',
            'Dec 10, 2026',
            'Ethereum · illustrative record',
            '$250.00',
            'Example',
          ],
          [
            'DP-76844',
            'Dec 3, 2026',
            'Bitcoin · illustrative record',
            '$100.00',
            'Example',
          ],
        ]
      : name === 'Claims'
        ? trophies.map((t) => [
            t.uid.slice(0, 8),
            new Date(t.date).toLocaleDateString('en-US'),
            t.name,
            money(t.value),
            'Demo item',
          ])
        : [
            ...rows.map((h) => [
              h.id,
              new Date(h.date).toLocaleDateString('en-US'),
              h.detail,
              h.value,
              h.status,
            ]),
            ...(examples[kind] || []),
          ]
  const perPage = 8
  const pages = Math.max(1, Math.ceil(sample.length / perPage))
  const shownPage = Math.min(page, pages - 1)
  const visible = sample.slice(shownPage * perPage, shownPage * perPage + perPage)
  return (
    <>
      {name === 'Withdrawals' && (
        <section className="account-panel panel">
          <div className="row gap-3">
            <LockKeyhole className="gold" size={20} />
            <h2>Withdrawals are not available</h2>
          </div>
          <p>
            No funds are held in this demo. There is no withdrawal address,
            payment processor, or transaction to execute.
          </p>
        </section>
      )}
      <section className="account-panel panel">
        <div className="section-title">
          <h2>
            {name === 'Deposits'
              ? 'Deposit history'
              : name === 'Claims'
                ? 'Claimed collectibles'
                : name === 'Sales'
                  ? 'Item sales'
                  : name === 'Withdrawals'
                    ? 'Withdrawal history'
                    : name}
          </h2>
          <DemoLabel />
        </div>
        {sample.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {['Reference', 'Date', 'Description', 'Value', 'Status'].map(
                    (s) => (
                      <th key={s}>{s}</th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {visible.map((r, i) => (
                  <tr key={i}>
                    {r.map((c, j) => (
                      <td key={j}>
                        {j === 4 ? <span className="neutral-tag">{c}</span> : c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            title={
              name === 'Withdrawals' ? 'No withdrawals' : 'Nothing here yet'
            }
            icon={<FileClock size={28} />}
            text={
              name === 'Sales'
                ? 'Demo collectibles cannot be sold or redeemed for money.'
                : name === 'Withdrawals'
                  ? 'Withdrawals are disabled for this demonstration.'
                  : 'Your local demo activity will appear here.'
            }
          />
        )}
        {pages > 1 && (
          <div className="pagination">
            <span>
              Showing {shownPage * perPage + 1} –{' '}
              {Math.min((shownPage + 1) * perPage, sample.length)} of{' '}
              {sample.length}
            </span>
            <div>
              <button
                className="btn subtle small"
                disabled={shownPage === 0}
                onClick={() => setPage(shownPage - 1)}
              >
                Previous
              </button>
              <button
                className="btn subtle small"
                disabled={shownPage + 1 >= pages}
                onClick={() => setPage(shownPage + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}{' '}
        {name === 'Deposits' && (
          <button
            className="btn blue"
            onClick={() => open({ type: 'deposit' })}
          >
            <Wallet size={15} />
            Preview deposit options
          </button>
        )}
      </section>
      <DemoNote>
        {name === 'Deposits'
          ? 'The example entries above are sample data, not completed payments.'
          : 'Local activity is saved in this browser. Rows marked “Example” are illustrative records. No real transactions are processed.'}
      </DemoNote>
    </>
  )
}
function Privacy() {
  const { prefs, preference } = useVault()
  return (
    <section className="account-panel panel">
      <h2>Privacy controls</h2>
      {[
        {
          k: 'publicProfile' as const,
          t: 'Show me on leaderboards',
          d: 'Allow your demo username to appear in local session activity.',
        },
        {
          k: 'analytics' as const,
          t: 'Product analytics',
          d: 'Store your preference. No analytics service is connected.',
        },
        {
          k: 'emails' as const,
          t: 'Promotional emails',
          d: 'Preview your communication preference. No emails are sent.',
        },
      ].map(({ k, t, d }) => (
        <div className="setting-row" key={k}>
          <div>
            <h3>{t}</h3>
            <p>{d}</p>
          </div>
          <button
            role="switch"
            aria-checked={prefs[k]}
            aria-label={t}
            className={`toggle ${prefs[k] ? 'on' : ''}`}
            onClick={() => preference(k, !prefs[k])}
          >
            <i />
          </button>
        </div>
      ))}
      <DemoNote>Preferences are stored on this device only.</DemoNote>
    </section>
  )
}
function Fairness() {
  const [seed, setSeed] = useState(
    () =>
      sessionStorage.getItem('lv-fairness-seed') || 'lv-preview-82a1e4c77b09',
  )
  const [clientSeed, setClientSeed] = useState('my-client-seed')
  const [serverSeed, setServerSeed] = useState('demo-server-seed')
  const [nonce, setNonce] = useState(0)
  const ticket = ticketNumber(clientSeed || 'client', serverSeed || 'server', nonce)
  return (
    <>
      <section className="account-panel panel">
        <span className="feature-icon">
          <Fingerprint size={27} />
        </span>
        <h2>Fairness & transparency</h2>
        <p>
          Every pack preview lists its possible items and exact demo odds.
          Outcomes use your browser’s cryptographic random-number generator, not a
          blockchain or external gaming service.
        </p>
        <div className="muted-well">
          <h3>Local session reference</h3>
          <div className="row justify-between">
            <code>{seed}</code>
            <CopyButton text={seed} small />
          </div>
        </div>
        <button
          className="btn subtle"
          onClick={() => {
            const next = `lv-preview-${localId().slice(0, 12)}`
            setSeed(next)
            sessionStorage.setItem('lv-fairness-seed', next)
          }}
        >
          <RefreshCw size={14} />
          Rotate reference
        </button>
        <DemoNote>
          This reference identifies a session; it is not a cryptographic proof of
          a draw. No real wagers are accepted.
        </DemoNote>
      </section>
      <section className="account-panel panel">
        <span className="feature-icon">
          <Fingerprint size={27} />
        </span>
        <h2>Ticket-number demonstrator</h2>
        <p>
          PackDraw publishes how a draw becomes a ticket: SHA-512 of{' '}
          <code>clientSeed:serverSeed:nonce</code>, read as an integer, reduced
          modulo 1,000,000 and shifted into 1–1,000,000. Every item then owns a
          slice of that range. This reproduces that published arithmetic locally
          so you can inspect it.
        </p>
        <div className="fairness-form">
          <label>
            Client seed
            <input
              className="input full"
              value={clientSeed}
              maxLength={64}
              onChange={(e) => setClientSeed(e.target.value)}
            />
          </label>
          <label>
            Server seed
            <input
              className="input full"
              value={serverSeed}
              maxLength={64}
              onChange={(e) => setServerSeed(e.target.value)}
            />
          </label>
          <label>
            Nonce
            <div className="nonce-field">
              <button
                aria-label="Decrease nonce"
                disabled={nonce === 0}
                onClick={() => setNonce(Math.max(0, nonce - 1))}
              >
                −
              </button>
              <input
                type="number"
                min="0"
                value={nonce}
                onChange={(e) =>
                  setNonce(Math.max(0, Math.floor(Number(e.target.value) || 0)))
                }
                aria-label="Nonce"
              />
              <button aria-label="Increase nonce" onClick={() => setNonce(nonce + 1)}>
                +
              </button>
            </div>
          </label>
        </div>
        <div className="ticket-result" role="status" aria-live="polite">
          <small>Ticket number</small>
          <strong>{ticket.toString()}</strong>
          <span>Range 1 – 1,000,000</span>
        </div>
        <DemoNote>
          This demonstrates a published formula. It cannot prove that a server
          committed to a seed, because that needs a server-provided commitment we
          do not have. It is not evidence of fairness.
        </DemoNote>
      </section>
    </>
  )
}
function OtherSettings({ name }: { name: string }) {
  const { open, signedIn, prefs, preference, notify } = useVault()
  if (name === 'Privacy') return <Privacy />
  if (name === 'Fairness') return <Fairness />
  if (name === 'Affiliate')
    return (
      <section className="account-panel panel">
        <span className="feature-icon">
          <Trophy size={25} />
        </span>
        <h2>Your affiliate program</h2>
        <p>
          Explore the referral experience with your own demo invite. No
          commissions or referral payouts are generated.
        </p>
        <label className="field-label">Affiliate code</label>
        <div className="copy-field">
          <code>LOOTVAULT</code>
          <CopyButton text="LOOTVAULT" />
        </div>
        <label className="field-label">Referral link</label>
        <div className="copy-field">
          <span className="truncate">{location.origin}/?ref=LOOTVAULT</span>
          <CopyButton text={`${location.origin}/?ref=LOOTVAULT`} />
        </div>
        <DemoNote>Demo campaign · 0 referrals · $0.00 earnings</DemoNote>
      </section>
    )
  if (name === 'Theme')
    return (
      <section className="account-panel panel">
        <h2>Appearance</h2>
        <p>Choose the look of your vault. Changes are saved on this device.</p>
        <div className="theme-options">
          {['Midnight', 'Graphite'].map((t) => (
            <button
              className={prefs.theme === t ? 'selected' : ''}
              key={t}
              onClick={() => preference('theme', t)}
            >
              <span className={`theme-swatch ${slug(t)}`}>
                <i />
                <i />
                <i />
              </span>
              <b>
                {t}
                {prefs.theme === t && <Check size={15} />}
              </b>
            </button>
          ))}
        </div>
        <div className="setting-row">
          <div>
            <h3>Seasonal snowfall</h3>
            <p>Show decorative snow on the advent calendar.</p>
          </div>
          <button
            role="switch"
            aria-label="Seasonal snowfall"
            aria-checked={prefs.snow}
            className={`toggle ${prefs.snow ? 'on' : ''}`}
            onClick={() => preference('snow', !prefs.snow)}
          >
            <i />
          </button>
        </div>
      </section>
    )
  return (
    <>
      <section className="account-panel panel">
        <h2>Account security</h2>
        <div className="setting-row">
          <div>
            <h3>Password</h3>
            <p>This local demo does not store passwords.</p>
          </div>
          <button
            className="btn subtle small"
            onClick={() =>
              open({
                type: 'info',
                title: 'No password is required',
                text: 'This is a browser-local demo profile. No password is saved or transmitted. Do not enter a real account password.',
              })
            }
          >
            Details
          </button>
        </div>
        <div className="setting-row">
          <div>
            <h3>Two-factor authentication</h3>
            <p>Not connected in this demo environment.</p>
          </div>
          <span className="neutral-tag">Unavailable</span>
        </div>
      </section>
      <section className="account-panel panel">
        <h2>Active sessions</h2>
        <div className="setting-row">
          <Monitor size={22} />
          <div className="grow">
            <h3>This browser</h3>
            <p>
              {signedIn ? 'Local demo profile' : 'Guest preview'} · Current
              device
            </p>
          </div>
          <span className="green">Active</span>
        </div>
        <button
          className="btn subtle small"
          onClick={() =>
            notify(
              'Only this browser is connected. There are no other sessions.',
            )
          }
        >
          Review sessions
        </button>
      </section>
    </>
  )
}
export function Account() {
  const { accountId } = useVault()
  const { section = 'profile' } = useParams()
  const name = [...accountSections, ...settingsSections].find(
    (s) => slug(s) === section,
  )
  const [accountOpen, setAccountOpen] = useState(true)
  const [settingsOpen, setSettingsOpen] = useState(true)
  if (!name) return <Navigate to="/account/profile" replace />
  return (
    <Workspace rail={false} className="account-page">
      <div className="account-layout">
        <aside className="account-sidebar">
          {[
            {
              name: 'Account',
              icon: User,
              items: accountSections,
              expanded: accountOpen,
              set: setAccountOpen,
            },
            {
              name: 'Settings',
              icon: Settings,
              items: settingsSections,
              expanded: settingsOpen,
              set: setSettingsOpen,
            },
          ].map(({ name: g, icon: Icon, items, expanded, set }) => (
            <div key={g}>
              <button
                className="sidebar-group"
                onClick={() => set(!expanded)}
                aria-expanded={expanded}
              >
                <Icon size={16} />
                {g}
                <ChevronDown size={14} className={expanded ? 'up' : ''} />
              </button>
              {expanded && (
                <nav aria-label={`${g} sections`}>
                  {items.map((v) => (
                    <NavLink key={v} to={`/account/${slug(v)}`}>
                      {v}
                    </NavLink>
                  ))}
                </nav>
              )}
            </div>
          ))}
        </aside>
        <div className="account-content">
          <div className="account-title">
            <h1>{name}</h1>
            {name === 'Profile' && (
              <span className="row gap-2">
                <code>{accountId}</code>
                <CopyButton text={accountId} label="Copy account ID" small />
              </span>
            )}
          </div>
          {name === 'Profile' ? (
            <Profile />
          ) : settingsSections.includes(name) || name === 'Affiliate' ? (
            <OtherSettings name={name} />
          ) : (
            <History name={name} />
          )}
        </div>
      </div>
    </Workspace>
  )
}
