type StatAccent = 'ink' | 'emerald' | 'vermilion' | 'amber'

export interface StatCardProps {
  title: string
  value: string
  subtitle?: string
  accentColor?: StatAccent
  index?: string
}

const ACCENT_STYLES: Record<StatAccent, { bar: string; value: string; dot: string }> = {
  ink: {
    bar: 'bg-ink',
    value: 'text-ink',
    dot: 'bg-ink',
  },
  emerald: {
    bar: 'bg-emerald',
    value: 'text-emerald',
    dot: 'bg-emerald',
  },
  vermilion: {
    bar: 'bg-vermilion',
    value: 'text-vermilion',
    dot: 'bg-vermilion',
  },
  amber: {
    bar: 'bg-amber',
    value: 'text-amber',
    dot: 'bg-amber',
  },
}

export function StatCard({
  title,
  value,
  subtitle,
  accentColor = 'ink',
  index,
}: StatCardProps) {
  const accent = ACCENT_STYLES[accentColor]

  return (
    <div className="relative flex h-full flex-col justify-between bg-surface px-5 py-5 sm:px-6 sm:py-6">
      <div className={`absolute top-0 left-0 h-[2px] w-10 ${accent.bar}`} />

      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.12em] text-stone uppercase">
          <span
            className={`h-1.5 w-1.5 rounded-full ${accent.dot}`}
            aria-hidden="true"
          />
          {title}
        </span>
        {index && (
          <span className="font-mono text-[10px] tracking-[0.1em] text-stone tabular-nums">
            {index}
          </span>
        )}
      </div>

      <p
        className={`mt-4 font-mono text-3xl font-medium tracking-[-0.03em] tabular-nums sm:text-[34px] ${accent.value}`}
      >
        {value}
      </p>

      {subtitle && (
        <p className="mt-2.5 text-xs leading-relaxed text-stone">{subtitle}</p>
      )}
    </div>
  )
}
