interface PageHeaderProps {
  title: string
  description: string
}

export default function PageHeader({
  title,
  description,
}: PageHeaderProps) {
  return (
    <header className="mb-6">
      <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
        {title}
      </h1>

      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
    </header>
  )
}