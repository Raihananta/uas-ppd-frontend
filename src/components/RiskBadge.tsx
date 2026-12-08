interface RiskBadgeProps {
  category: string
  label: string
}

export default function RiskBadge({
  category,
  label,
}: RiskBadgeProps) {
  const color =
    category === 'Rendah'
      ? 'border-success/20 bg-success-soft text-success'
      : category === 'Sedang'
        ? 'border-warning/20 bg-warning-soft text-warning'
        : category === 'Tinggi'
          ? 'border-danger/20 bg-danger-soft text-danger'
          : 'border-border bg-muted text-muted-foreground'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${color}`}
    >
      <span
        className="size-1.5 shrink-0 rounded-full bg-current"
        aria-hidden="true"
      />

      {label}
    </span>
  )
}