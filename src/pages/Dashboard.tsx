import {
  AlertCircle,
  LayoutGrid,
  List,
  Plus,
  RefreshCw,
  Search,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { StatCard } from '../components/StatCard'
import { SubscriptionCard } from '../components/SubscriptionCard'
import { useSubscriptions } from '../context/SubscriptionContext'
import {
  SUBSCRIPTION_CATEGORIES,
  type SubscriptionCategory,
} from '../types/subscription'
import {
  formatINR,
  getMonthlyEquivalent,
  isDueSoon,
  isDueWithinDays,
} from '../utils/format'

type CategoryFilter = 'All' | SubscriptionCategory

const CATEGORY_TABS: readonly CategoryFilter[] = [
  'All',
  ...SUBSCRIPTION_CATEGORIES,
]

export function Dashboard() {
  const {
    subscriptions,
    isLoading,
    error,
    pendingIds,
    refreshSubscriptions,
    togglePauseSubscription,
    deleteSubscription,
  } = useSubscriptions()

  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [layoutMode, setLayoutMode] = useState<'grid' | 'compact'>('grid')

  const [todayFormatted] = useState(() =>
    new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }),
  )

  const metrics = useMemo(() => {
    const activeItems = subscriptions.filter((item) => item.status === 'active')
    const pausedCount = subscriptions.filter((item) => item.status === 'paused').length
    const monthlyBurn = activeItems.reduce(
      (sum, item) => sum + getMonthlyEquivalent(item.cost, item.billingCycle),
      0,
    )
    const dueIn30Items = activeItems.filter((item) => isDueWithinDays(item, 30))
    const dueIn30Total = dueIn30Items.reduce((sum, item) => sum + item.cost, 0)
    const urgentCount = activeItems.filter((item) => isDueSoon(item, 7)).length

    return {
      monthlyBurn,
      activeCount: activeItems.length,
      pausedCount,
      totalCount: subscriptions.length,
      dueIn30Count: dueIn30Items.length,
      dueIn30Total,
      urgentCount,
    }
  }, [subscriptions])

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: subscriptions.length }
    for (const category of SUBSCRIPTION_CATEGORIES) {
      counts[category] = subscriptions.filter(
        (item) => item.category === category,
      ).length
    }
    return counts
  }, [subscriptions])

  const filteredSubscriptions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return subscriptions.filter((item) => {
      const matchesCategory =
        activeCategory === 'All' || item.category === activeCategory
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.description?.toLowerCase().includes(query) ?? false)
      return matchesCategory && matchesSearch
    })
  }, [subscriptions, activeCategory, searchQuery])

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      {/* Editorial Header Row */}
      <section className="flex flex-col justify-between gap-6 pb-8 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] tracking-[0.14em] text-stone uppercase tabular-nums">
            Recurring Ledger · {todayFormatted}
          </p>
          <h1 className="mt-2.5 font-serif text-4xl leading-[1.08] tracking-[-0.015em] text-ink sm:text-[46px]">
            Monthly burn sits at{' '}
            <span className="font-mono text-[0.76em] font-medium tracking-[-0.03em] tabular-nums">
              {formatINR(metrics.monthlyBurn)}
            </span>{' '}
            <span className="italic text-stone">
              across {metrics.activeCount} active{' '}
              {metrics.activeCount === 1 ? 'tool' : 'tools'}.
            </span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-stone">
            Calm financial oversight for freelancers, students, and studios in
            India. Yearly plans are normalized to monthly equivalents in INR.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <Link
            to="/add"
            className="inline-flex items-center gap-2 rounded-sm bg-ink px-4 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-emerald"
          >
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            <span>Add Entry</span>
          </Link>
        </div>
      </section>

      {/* 3-Column KPI Ledger Strip */}
      <section
        aria-label="Key ledger metrics"
        className="grid grid-cols-1 divide-y divide-rule border-y border-rule bg-surface md:grid-cols-3 md:divide-x md:divide-y-0"
      >
        <StatCard
          index="K—01"
          title="Monthly Burn"
          value={formatINR(metrics.monthlyBurn)}
          subtitle={`Annualized run-rate ≈ ${formatINR(metrics.monthlyBurn * 12)}/yr`}
          accentColor="ink"
        />
        <StatCard
          index="K—02"
          title="Active Tools"
          value={String(metrics.activeCount).padStart(2, '0')}
          subtitle={`${metrics.pausedCount} paused · ${metrics.totalCount} total entries in ledger`}
          accentColor="emerald"
        />
        <StatCard
          index="K—03"
          title="Due in 30 Days"
          value={formatINR(metrics.dueIn30Total)}
          subtitle={
            metrics.urgentCount > 0
              ? `${metrics.dueIn30Count} renewing · ${metrics.urgentCount} urgent (≤ 7 days)`
              : `${metrics.dueIn30Count} scheduled renewals in the next 30 days`
          }
          accentColor={metrics.urgentCount > 0 ? 'vermilion' : 'amber'}
        />
      </section>

      {/* API Error Banner */}
      {error && (
        <div
          role="alert"
          className="mt-6 flex flex-col justify-between gap-3 rounded-sm border border-vermilion/40 bg-vermilion/8 px-4 py-3 text-xs text-vermilion sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => void refreshSubscriptions()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-vermilion/40 bg-surface px-3 py-1.5 font-mono text-[10px] tracking-[0.08em] text-vermilion uppercase transition-colors hover:border-vermilion"
          >
            <RefreshCw className="h-3 w-3" strokeWidth={1.5} />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <section className="mt-10 flex flex-col justify-between gap-4 border-b border-rule lg:flex-row lg:items-end">
        {/* Category Underline Tabs */}
        <div
          role="tablist"
          aria-label="Filter subscriptions by category"
          className="flex gap-5 overflow-x-auto pb-px"
        >
          {CATEGORY_TABS.map((category) => {
            const isSelected = activeCategory === category
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => setActiveCategory(category)}
                className={[
                  'relative shrink-0 pb-3 text-[13px] whitespace-nowrap transition-colors',
                  isSelected
                    ? 'font-medium text-ink after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:bg-ink'
                    : 'text-stone hover:text-ink',
                ].join(' ')}
              >
                <span>{category}</span>
                <span className="ml-1.5 font-mono text-[10px] text-stone tabular-nums">
                  {categoryCounts[category]}
                </span>
              </button>
            )
          })}
        </div>

        {/* Search + View Toggle */}
        <div className="flex items-center justify-between gap-4 pb-3 lg:justify-end">
          <div className="relative flex-1 sm:w-56 sm:flex-none">
            <Search
              className="pointer-events-none absolute top-1/2 left-0 h-3.5 w-3.5 -translate-y-1/2 text-stone"
              strokeWidth={1.5}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ledger..."
              aria-label="Search subscriptions"
              className="w-full border-b border-rule bg-transparent py-1 pr-6 pl-5 text-xs text-ink placeholder:text-stone/70 transition-colors focus:border-ink focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-0 -translate-y-1/2 text-stone hover:text-ink"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            )}
          </div>

          <div
            className="flex shrink-0 items-center rounded-sm border border-rule bg-surface p-0.5"
            role="group"
            aria-label="Toggle layout view"
          >
            <button
              type="button"
              onClick={() => setLayoutMode('grid')}
              aria-pressed={layoutMode === 'grid'}
              aria-label="Grid view"
              title="Grid view"
              className={[
                'inline-flex h-7 w-7 items-center justify-center rounded-sm transition-colors',
                layoutMode === 'grid'
                  ? 'bg-ink text-paper'
                  : 'text-stone hover:text-ink',
              ].join(' ')}
            >
              <LayoutGrid className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('compact')}
              aria-pressed={layoutMode === 'compact'}
              aria-label="Compact ledger view"
              title="Compact ledger view"
              className={[
                'inline-flex h-7 w-7 items-center justify-center rounded-sm transition-colors',
                layoutMode === 'compact'
                  ? 'bg-ink text-paper'
                  : 'text-stone hover:text-ink',
              ].join(' ')}
            >
              <List className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </section>

      {/* Subscriptions Grid / Compact Ledger */}
      <section className="mt-6" aria-label="Subscription entries">
        {isLoading && subscriptions.length === 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((slot) => (
              <div
                key={slot}
                className="h-56 animate-pulse rounded-sm border border-rule bg-surface p-5"
              >
                <div className="flex justify-between">
                  <div className="h-4 w-24 bg-paper" />
                  <div className="h-4 w-14 bg-paper" />
                </div>
                <div className="mt-6 h-5 w-40 bg-paper" />
                <div className="mt-2 h-3 w-full bg-paper" />
                <div className="mt-8 h-7 w-28 bg-paper" />
              </div>
            ))}
          </div>
        ) : filteredSubscriptions.length === 0 ? (
          <div className="rounded-sm border border-rule bg-surface px-6 py-16 text-center">
            <p className="font-serif text-2xl text-ink">
              {subscriptions.length === 0
                ? 'Your ledger is empty'
                : 'No matching ledger entries'}
            </p>
            <p className="mt-1.5 text-sm text-stone">
              {subscriptions.length === 0
                ? 'Record your first INR subscription to track monthly burn and renewals.'
                : 'Adjust your category filter or search term, or record a new subscription.'}
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              {(activeCategory !== 'All' || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('All')
                    setSearchQuery('')
                  }}
                  className="rounded-sm border border-rule px-4 py-2 font-mono text-[11px] tracking-[0.08em] text-ink uppercase transition-colors hover:border-ink"
                >
                  Clear filters
                </button>
              )}
              <Link
                to="/add"
                className="rounded-sm bg-ink px-4 py-2 font-mono text-[11px] tracking-[0.08em] text-paper uppercase transition-colors hover:bg-emerald"
              >
                + Add Entry
              </Link>
            </div>
          </div>
        ) : layoutMode === 'grid' ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredSubscriptions.map((subscription) => (
              <SubscriptionCard
                key={subscription.id}
                subscription={subscription}
                isBusy={pendingIds.includes(subscription.id)}
                onTogglePause={(id) => void togglePauseSubscription(id)}
                onDelete={(id) => void deleteSubscription(id)}
                layout="grid"
              />
            ))}
          </div>
        ) : (
          <div className="overflow-hidden rounded-sm border border-rule bg-surface">
            <div className="hidden grid-cols-12 border-b border-rule bg-surface-subtle px-5 py-2.5 font-mono text-[10px] tracking-[0.12em] text-stone uppercase sm:grid">
              <span className="col-span-4">Service</span>
              <span className="col-span-3">Amount</span>
              <span className="col-span-3">Next Renewal</span>
              <span className="col-span-2 text-right">Actions</span>
            </div>
            <div className="divide-y divide-rule [&>article]:border-b-0">
              {filteredSubscriptions.map((subscription) => (
                <SubscriptionCard
                  key={subscription.id}
                  subscription={subscription}
                  isBusy={pendingIds.includes(subscription.id)}
                  onTogglePause={(id) => void togglePauseSubscription(id)}
                  onDelete={(id) => void deleteSubscription(id)}
                  layout="compact"
                />
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  )
}
