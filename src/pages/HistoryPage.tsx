import PageHeader from '../components/PageHeader'

export default function HistoryPage() {
  return (
    <>
      <PageHeader
        title="Riwayat Prediksi"
        description="Telusuri, tinjau, dan kelola hasil simulasi prediksi harga pangan yang telah tersimpan."
      />

      <section className="rounded-xl border border-border bg-card p-6">
        <p className="text-sm text-muted-foreground">
          Riwayat prediksi akan tersedia setelah integrasi API.
        </p>
      </section>
    </>
  )
}