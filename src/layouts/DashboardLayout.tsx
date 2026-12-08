import { useState } from 'react'
import { NavLink, Outlet } from 'react-router'
import {
  LayoutDashboard,
  ChartLine,
  ChartColumn,
  History,
  Menu,
  X,
} from 'lucide-react'
import {
  useBackendHealth,
  type BackendHealthState,
} from '../hooks/useBackendHealth'

const navigation = [
  {
    label: 'Dashboard',
    path: '/',
    icon: LayoutDashboard,
  },
  {
    label: 'Simulasi Prediksi',
    path: '/prediction',
    icon: ChartLine,
  },
  {
    label: 'Evaluasi Model',
    path: '/evaluation',
    icon: ChartColumn,
  },
  {
    label: 'Riwayat Prediksi',
    path: '/history',
    icon: History,
  },
]

function AppIdentity() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <ChartLine size={22} aria-hidden="true" />
      </div>

      <div className="min-w-0">
        <p className="text-sm font-semibold leading-tight text-white">
          Prediksi Harga Pangan
        </p>

        <p className="mt-1 text-[11px] text-sidebar-muted">
          Early Warning System
        </p>
      </div>
    </div>
  )
}

interface NavigationLinksProps {
  onNavigate?: () => void
}

function NavigationLinks({
  onNavigate,
}: NavigationLinksProps) {
  return (
    <ul className="space-y-1">
      {navigation.map(({ label, path, icon: Icon }) => (
        <li key={path}>
          <NavLink
            to={path}
            end={path === '/'}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                isActive
                  ? 'bg-sidebar-active font-medium text-white'
                  : 'text-sidebar-foreground hover:bg-sidebar-active'
              }`
            }
          >
            <Icon
              size={18}
              className="shrink-0"
              aria-hidden="true"
            />

            <span>{label}</span>
          </NavLink>
        </li>
      ))}
    </ul>
  )
}

interface BackendStatusProps {
  state: BackendHealthState
}

function BackendStatus({ state }: BackendStatusProps) {
  const presentation = {
    checking: {
      label: 'Memeriksa koneksi API...',
      color: 'bg-sidebar-muted animate-pulse',
    },
    online: {
      label: 'API terhubung',
      color: 'bg-[#7fbe94]',
    },
    degraded: {
      label: 'API perlu diperiksa',
      color: 'bg-amber-400',
    },
    offline: {
      label: 'API tidak terhubung',
      color: 'bg-red-400',
    },
  }

  const current = presentation[state.status]

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-2"
      title={
        state.status === 'offline'
          ? state.message
          : current.label
      }
    >
      <span
        className={`size-2 shrink-0 rounded-full ${current.color}`}
        aria-hidden="true"
      />

      <span className="text-xs text-sidebar-foreground">
        {current.label}
      </span>
    </div>
  )
}

export default function DashboardLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
    const backendHealth = useBackendHealth()

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col bg-sidebar text-sidebar-foreground lg:flex">
        <div className="border-b border-white/10 px-5 py-6">
          <AppIdentity />
        </div>

        <nav
          aria-label="Navigasi utama"
          className="flex-1 overflow-y-auto px-3 py-6"
        >
          <p className="mb-3 px-3 text-[10px] font-semibold tracking-widest text-sidebar-muted uppercase">
            Navigasi
          </p>

          <NavigationLinks />
        </nav>

        <div className="space-y-4 border-t border-white/10 px-5 py-5">
          <BackendStatus state={backendHealth} />

          <div className="text-[11px] leading-relaxed text-sidebar-muted">
            <p>Praktikum Penambangan Data</p>
            <p>Universitas Gadjah Mada</p>
          </div>
        </div>
      </aside>

      {/* Mobile and tablet navigation */}
      <header className="sticky top-0 z-40 bg-sidebar text-sidebar-foreground lg:hidden">
        <div className="flex min-h-16 items-center justify-between gap-4 px-4">
          <AppIdentity />

          <button
            type="button"
            aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((previous) => !previous)}
            className="flex size-10 shrink-0 items-center justify-center rounded-lg text-white hover:bg-sidebar-active"
          >
            {menuOpen ? (
              <X size={22} aria-hidden="true" />
            ) : (
              <Menu size={22} aria-hidden="true" />
            )}
          </button>
        </div>

        <nav
          id="mobile-navigation"
          aria-label="Navigasi mobile"
          hidden={!menuOpen}
          className="border-t border-white/10 px-3 py-4"
        >
          <NavigationLinks
            onNavigate={() => setMenuOpen(false)}
          />

          <div className="mt-4 border-t border-white/10 px-3 pt-4">
            <BackendStatus state={backendHealth} />
          </div>
        </nav>
      </header>

      {/* Shared page content */}
      <main className="min-w-0 lg:ml-60">
        <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}