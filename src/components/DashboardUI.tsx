import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

interface PanelProps {
  title: string
  description?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}

export function Panel({
  title,
  description,
  action,
  children,
  className = '',
}: PanelProps) {
  return (
    <section
      className={`min-w-0 rounded-xl border border-border bg-card p-4 sm:p-5 ${className}`}
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-foreground">
            {title}
          </h2>

          {description && (
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
        </div>

        {action && (
          <div className="min-w-0">{action}</div>
        )}
      </div>

      {children}
    </section>
  )
}

interface StatCardProps {
  label: string
  value: string
  detail: string
  icon: LucideIcon
}

export function StatCard({
  label,
  value,
  detail,
  icon: Icon,
}: StatCardProps) {
  return (
    <div className="min-w-0 rounded-xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">
            {label}
          </p>

          <p className="mt-3 text-2xl font-bold tracking-tight break-words tabular-nums">
            {value}
          </p>

          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            {detail}
          </p>
        </div>

        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon size={20} aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}

interface SelectFieldProps {
  label: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
  disabled?: boolean
}

export function SelectField({
  label,
  value,
  options,
  onChange,
  disabled = false,
}: SelectFieldProps) {
  return (
    <label className="grid min-w-0 gap-1.5">
      <span className="text-xs font-medium text-muted-foreground">
        {label}
      </span>

      <select
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full min-w-0 rounded-lg border border-border bg-card px-3 text-sm text-foreground disabled:opacity-50"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export function DetailRow({
  label,
  value,
}: {
  label: string
  value: ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border py-3 last:border-b-0">
      <dt className="text-xs leading-relaxed text-muted-foreground">
        {label}
      </dt>

      <dd className="text-right text-sm font-medium break-words tabular-nums">
        {value}
      </dd>
    </div>
  )
}