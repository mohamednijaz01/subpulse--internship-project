import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'

const NAV_ITEMS = [
  { to: '/', label: 'Ledger', end: true },
  { to: '/add', label: 'Add Entry', end: false },
  { to: '/login', label: 'Sign In', end: false },
] as const

function PulseMark() {
  return (
    <svg
      width="22"
      height="16"
      viewBox="0 0 22 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M1 8.5H6L8.2 3.5L11.4 12.5L13.8 8.5H16"
        stroke="#141413"
        strokeWidth="1.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <circle cx="19.25" cy="8.5" r="2.25" fill="#1B6B4F" />
    </svg>
  )
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Wordmark */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 text-ink transition-opacity hover:opacity-80"
        >
          <PulseMark />
          <span className="font-sans text-[15px] font-semibold tracking-[-0.02em]">
            SubPulse
          </span>
          <span className="hidden border-l border-rule pl-2.5 font-mono text-[10px] tracking-[0.14em] text-stone uppercase sm:inline">
            INR Ledger
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden h-full items-center gap-7 md:flex"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                [
                  'relative flex h-full items-center text-[13px] tracking-[0.01em] transition-colors',
                  isActive
                    ? 'font-medium text-ink after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:bg-ink'
                    : 'text-stone hover:text-ink',
                ].join(' ')
              }
            >
              {item.label}
            </NavLink>
          ))}
          <span className="ml-2 border border-rule bg-surface-subtle px-2 py-0.5 font-mono text-[10px] tracking-[0.12em] text-stone tabular-nums">
            MOD—01
          </span>
        </nav>

        {/* Mobile Drawer Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="flex h-9 w-9 items-center justify-center rounded-sm border border-rule bg-surface text-ink transition-colors hover:border-ink md:hidden"
        >
          {mobileOpen ? (
            <X className="h-4 w-4" strokeWidth={1.5} />
          ) : (
            <Menu className="h-4 w-4" strokeWidth={1.5} />
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-rule bg-surface md:hidden"
        >
          <div className="mx-auto max-w-6xl divide-y divide-rule px-4">
            {NAV_ITEMS.map((item, idx) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  [
                    'flex items-center justify-between py-3.5 text-sm transition-colors',
                    isActive
                      ? 'font-medium text-ink'
                      : 'text-stone hover:text-ink',
                  ].join(' ')
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      <span className="font-mono text-[10px] text-stone tabular-nums">
                        0{idx + 1}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    {isActive && (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-emerald"
                        aria-hidden="true"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
            <div className="flex items-center justify-between py-3 font-mono text-[10px] tracking-[0.12em] text-stone uppercase">
              <span>Currency</span>
              <span className="text-ink tabular-nums">INR (₹) · MOD—01</span>
            </div>
          </div>
        </nav>
      )}
    </header>
  )
}
