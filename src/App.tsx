import { useEffect } from 'react'
import {
  HashRouter as Router,
  NavLink,
  Route,
  Routes,
} from 'react-router-dom'
import { DayPage } from './pages/Day'
import { DashboardPage } from './pages/Dashboard'
import { DataPage } from './pages/Data'
import { SettingsPage } from './pages/Settings'
import { ToastProvider } from './components/ToastProvider'
import { useNutritionStore } from './store/useStore'

const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
  [
    'rounded-md px-3 py-2 text-sm font-semibold transition',
    isActive
      ? 'bg-slate-900 text-white'
      : 'text-slate-200 hover:bg-slate-800 hover:text-white',
  ].join(' ')

const AppShell = () => {
  const hydrate = useNutritionStore((state) => state.hydrate)
  const hydration = useNutritionStore((state) => state.hydrationState)
  const lastError = useNutritionStore((state) => state.lastError)

  useEffect(() => {
    void hydrate()
  }, [hydrate])

  if (hydration === 'loading' || hydration === 'idle') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="rounded-md border border-slate-200 bg-white px-6 py-4 text-sm text-slate-600 shadow-sm">
          Loading your nutrition data…
        </div>
      </div>
    )
  }

  if (hydration === 'error') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="space-y-3 rounded-md border border-red-200 bg-white px-6 py-4 text-sm text-red-700 shadow-sm">
          <div className="font-semibold">Failed to load saved data.</div>
          <div>{lastError ?? 'Unknown error'}</div>
          <button
            type="button"
            className="rounded-md bg-brand px-4 py-2 font-semibold text-white hover:bg-blue-600"
            onClick={() => {
              void hydrate()
            }}
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-slate-900">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Pocket Nutrition Tracker
            </h1>
            <p className="text-sm text-slate-300">
              Offline-first calorie and macro logging, no server required.
            </p>
          </div>
          <nav className="flex flex-wrap gap-2">
            <NavLink to="/" end className={navLinkClasses}>
              Day
            </NavLink>
            <NavLink to="/dashboard" className={navLinkClasses}>
              Dashboard
            </NavLink>
            <NavLink to="/data" className={navLinkClasses}>
              Data
            </NavLink>
            <NavLink to="/settings" className={navLinkClasses}>
              Settings
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Routes>
          <Route path="/" element={<DayPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/data" element={<DataPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </main>
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-4 text-xs text-slate-500">
          Data stays on this device. Export JSON for backups or migration.
        </div>
      </footer>
    </div>
  )
}

export const App = () => (
  <Router>
    <ToastProvider>
      <AppShell />
    </ToastProvider>
  </Router>
)

export default App
