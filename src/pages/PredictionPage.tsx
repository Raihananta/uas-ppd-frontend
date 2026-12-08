import PageHeader from '../components/PageHeader'

export default function PredictionPage() {
  return (
    <>
      <PageHeader
        title="Simulasi Prediksi"
        description="Simulasikan harga pangan bulan berikutnya dan identifikasi potensi risiko lonjakan harga menggunakan model machine learning."
      />

      <section className="rounded-xl border border-border bg-card p-6">
        <p className="text-sm text-muted-foreground">
          Quick Predict dan What-If Simulation akan tersedia
          setelah integrasi API.
        </p>
      </section>
    </>
  )
}