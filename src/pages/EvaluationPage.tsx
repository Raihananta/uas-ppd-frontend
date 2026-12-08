import PageHeader from '../components/PageHeader'

export default function EvaluationPage() {
  return (
    <>
      <PageHeader
        title="Evaluasi Model"
        description="Bandingkan performa Linear Regression, Random Forest, dan Multilayer Perceptron berdasarkan hasil evaluasi model."
      />

      <section className="rounded-xl border border-border bg-card p-6">
        <p className="text-sm text-muted-foreground">
          Metrik dan visualisasi evaluasi model akan tersedia
          setelah integrasi API.
        </p>
      </section>
    </>
  )
}