import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import { Shell } from './components/Shell'
import { Home } from './pages/Home'
import {
  ActivityPage,
  Advent,
  Dashboard,
  Events,
  Packs,
  Rewards,
} from './pages/Catalog'
import { BattleCreate, Battles, Deals, Draw } from './pages/Games'
import { Account } from './pages/Account'

function EnglishRoute() {
  const { pathname, search } = useLocation()
  return (
    <Navigate
      to={`${pathname.replace(/^\/en(?=\/|$)/, '') || '/'}${search}`}
      replace
    />
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route path="en/*" element={<EnglishRoute />} />
          <Route index element={<Home />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="packs" element={<Packs />} />
          <Route path="battles" element={<Battles />} />
          <Route path="battles/create" element={<BattleCreate />} />
          <Route path="deals" element={<Deals />} />
          <Route path="draw" element={<Draw />} />
          <Route path="events" element={<Events />} />
          <Route path="rewards" element={<Rewards />} />
          <Route path="advent" element={<Advent />} />
          <Route path="activity" element={<ActivityPage />} />
          <Route path="pack/:id" element={<Home />} />
          <Route path="product/:id" element={<Home />} />
          <Route
            path="account"
            element={<Navigate to="/account/profile" replace />}
          />
          <Route path="account/:section" element={<Account />} />
          <Route
            path="cart"
            element={<Navigate to="/advent?modal=cart" replace />}
          />
          <Route
            path="deposit"
            element={<Navigate to="/dashboard?modal=deposit" replace />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
