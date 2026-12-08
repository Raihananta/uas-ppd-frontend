import PageHeader from '../components/PageHeader'

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Eksplorasi data historis, tren harga pangan, inflasi, dan volatilitas antarnegara."
      />

      <section className="rounded-xl border border-border bg-card p-6">
        <p className="text-sm text-muted-foreground">
          Visualisasi data historis akan tersedia setelah
          integrasi API.
        </p>
      </section>
    </>
  )
}