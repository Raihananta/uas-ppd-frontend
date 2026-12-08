import { ChartLine } from 'lucide-react'

function App() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <section className="w-full max-w-md rounded-xl border border-border bg-card p-8">
        <div className="mb-6 flex size-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <ChartLine size={24} aria-hidden="true" />
        </div>

        <p className="mb-2 text-xs font-semibold tracking-widest text-primary uppercase">
          Food Price Early Warning System
        </p>

        <h1 className="text-3xl font-bold tracking-tight">
          Sistem Peringatan Dini Lonjakan Harga Pangan
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Eksplorasi data historis, simulasi prediksi harga pangan,
          dan evaluasi model machine learning.
        </p>

        <div className="mt-6 border-t border-border pt-4">
          <p className="text-xs text-muted-foreground">
            Praktikum Penambangan Data — Universitas Gadjah Mada
          </p>
        </div>
      </section>
    </main>
  )
}

export default App