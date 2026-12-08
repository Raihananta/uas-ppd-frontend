import { useMemo, useState } from 'react'
import { Award, Info } from 'lucide-react'

import {
  getCountries,
  getEvaluationMetrics,
  getEvaluationPredictions,
  getEvaluationFeatures,
} from '../api/services'

import type {
  EvaluationMetricsQuery,
  EvaluationMetricsResponse,
  EvaluationPredictionsQuery,
  EvaluationPredictionsResponse,
  EvaluationFeaturesQuery,
  EvaluationFeaturesResponse,
} from '../api/types'

import PageHeader from '../components/PageHeader'

import {
  Panel,
  SelectField,
} from '../components/DashboardUI'

import {
  QueryView,
  RequestFeedback,
} from '../components/RequestFeedback'

import {
  ActualPredictedChart,
  ResidualHistogram,
  FeatureImportanceChart,
} from '../components/charts/EvaluationCharts'

import { useApiQuery } from '../hooks/useApiQuery'

import {
  buildDiagnosticSeries,
  evaluationModels,
  getModelLabel,
  type DiagnosticModel,
} from '../lib/evaluation'

import {
  formatNumber,
  formatPercent,
} from '../lib/formatters'

type MetricsSplit = NonNullable<
  EvaluationMetricsQuery['split']
>

type DiagnosticSplit = NonNullable<
  EvaluationPredictionsQuery['split']
>

type FeatureSort = NonNullable<
  EvaluationFeaturesQuery['sort_by']
>

const metricsSplitOptions = [
  { value: 'all', label: 'Semua dataset' },
  { value: 'Val', label: 'Validation' },
  { value: 'Test', label: 'Test' },
]

const diagnosticSplitOptions = [
  { value: 'test', label: 'Test' },
  { value: 'val', label: 'Validation' },
]

const diagnosticModelOptions = [
  { value: 'all', label: 'Semua Model' },
  ...evaluationModels.map((model) => ({
    value: model.id,
    label: model.label,
  })),
]

const featureSortOptions = [
  {
    value: 'lr',
    label: 'Linear Regression',
  },
  {
    value: 'rf',
    label: 'Random Forest',
  },
]

const topFeatureOptions = [5, 10, 15, 20, 30, 43]
  .map((value) => ({
    value: String(value),
    label: `${value} fitur`,
  }))

const tableHeadClass =
  'px-3 py-3 text-left font-medium'

const numberHeadClass =
  'px-3 py-3 text-right font-medium'

const numberCellClass =
  'px-3 py-4 text-right tabular-nums'

function loadCountries(signal: AbortSignal) {
  return getCountries(
    { sort_by: 'name', order: 'asc' },
    signal,
  )
}

// Model evaluation metrics

function MetricsTable({
  data,
}: {
  data: EvaluationMetricsResponse
}) {
  if (data.records.length === 0) {
    return <RequestFeedback kind="empty" />
  }

  const bestRMSEBySplit = new Map<string, number>()

  for (const record of data.records) {
    const previous =
      bestRMSEBySplit.get(record.split)

    if (
      Number.isFinite(record.rmse_return) &&
      (
        previous === undefined ||
        record.rmse_return < previous
      )
    ) {
      bestRMSEBySplit.set(
        record.split,
        record.rmse_return,
      )
    }
  }

  return (
    <>
      {data.recommended_model && (
        <div className="mb-5 flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Award
              size={22}
              aria-hidden="true"
            />
          </div>

          <div>
            <p className="text-xs font-medium text-primary">
              Rekomendasi Model dari Backend
            </p>

            <p className="mt-1 text-lg font-semibold">
              {data.recommended_model}
            </p>

            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Rekomendasi keseluruhan dari backend.
              Model dengan RMSE terendah pada setiap
              dataset dapat berbeda.
            </p>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[650px] text-xs">
          <thead className="border-b border-border bg-muted/60 text-muted-foreground">
            <tr>
              <th
                scope="col"
                className={tableHeadClass}
              >
                Model
              </th>

              <th
                scope="col"
                className={tableHeadClass}
              >
                Dataset
              </th>

              <th
                scope="col"
                className={numberHeadClass}
              >
                MAE
              </th>

              <th
                scope="col"
                className={numberHeadClass}
              >
                RMSE
              </th>

              <th
                scope="col"
                className={numberHeadClass}
              >
                R²
              </th>

              <th
                scope="col"
                className={numberHeadClass}
              >
                MAPE Harga
              </th>
            </tr>
          </thead>

          <tbody>
            {data.records.map((record) => {
              const isBest =
                record.rmse_return ===
                bestRMSEBySplit.get(record.split)

              return (
                <tr
                  key={`${record.split}-${record.model}`}
                  className={`border-b border-border last:border-b-0 ${
                    isBest ? 'bg-primary/5' : ''
                  }`}
                >
                  <td className="px-3 py-4 font-medium">
                    {record.model}

                    {isBest && (
                      <span className="mt-1 block text-[10px] font-medium text-primary">
                        RMSE terendah pada split
                      </span>
                    )}
                  </td>

                  <td className="px-3 py-4 text-muted-foreground">
                    {record.split === 'Val'
                      ? 'Validation'
                      : record.split}
                  </td>

                  <td className={numberCellClass}>
                    {formatNumber(
                      record.mae_return,
                      5,
                    )}
                  </td>

                  <td
                    className={`${numberCellClass} ${
                      isBest
                        ? 'font-semibold text-primary'
                        : ''
                    }`}
                  >
                    {formatNumber(
                      record.rmse_return,
                      5,
                    )}
                  </td>

                  <td className={numberCellClass}>
                    {formatNumber(record.r2, 5)}
                  </td>

                  <td className={numberCellClass}>
                    {formatPercent(
                      record.mape_price_pct,
                      3,
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            title: 'MAE',
            description:
              'Rata-rata nilai absolut kesalahan prediksi log-return. Lebih rendah lebih baik.',
          },
          {
            title: 'RMSE',
            description:
              'Ukuran kesalahan prediksi log-return yang lebih sensitif terhadap kesalahan besar.',
          },
          {
            title: 'R²',
            description:
              'Koefisien determinasi. Nilai lebih tinggi umumnya lebih baik dan dapat bernilai negatif.',
          },
          {
            title: 'MAPE',
            description:
              'Rata-rata persentase kesalahan absolut prediksi harga bulan berikutnya.',
          },
        ].map((metric) => (
          <div
            key={metric.title}
            className="rounded-lg bg-muted/60 p-3"
          >
            <p className="text-sm font-semibold">
              {metric.title}
            </p>

            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {metric.description}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        MAE dan RMSE menggunakan satuan log-return.
        MAPE harga sudah dinyatakan dalam persen.
        Naive Baseline berfungsi sebagai pembanding,
        bukan pilihan model pada simulasi prediksi.
      </p>
    </>
  )
}

// Diagnostic charts and residual statistics

function DiagnosticsResults({
  data,
  model,
}: {
  data: EvaluationPredictionsResponse
  model: DiagnosticModel
}) {
  const series = useMemo(
    () =>
      buildDiagnosticSeries(
        data.records,
        model,
      ),
    [data.records, model],
  )

  const residualEntries = Object.entries(
    data.residual_summary ?? {},
  )

  if (data.records.length === 0) {
    return (
      <RequestFeedback
        kind="empty"
        message="Tidak ada observasi evaluasi untuk kombinasi filter ini."
      />
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
        <span>
          Dataset:{' '}
          <strong className="text-foreground">
            {data.split.toLowerCase() === 'val'
              ? 'Validation'
              : data.split.toLowerCase() === 'test'
                ? 'Test'
                : data.split}
          </strong>
        </span>

        <span>
          Negara:{' '}
          <strong className="text-foreground">
            {data.country_filter || 'Semua negara'}
          </strong>
        </span>

        <span>
          Observasi:{' '}
          <strong className="text-foreground">
            {formatNumber(data.total_rows, 0)}
          </strong>
        </span>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel
          title="Actual vs Predicted"
          description="Perbandingan log-return aktual dan hasil prediksi model."
        >
          <ActualPredictedChart series={series} />
        </Panel>

        <Panel
          title="Distribusi Residual"
          description="Distribusi kesalahan prediksi berdasarkan data evaluasi backend."
        >
          <ResidualHistogram series={series} />
        </Panel>
      </div>

      <Panel
        title="Statistik Residual"
        description="Ringkasan statistik residual yang dikembalikan backend."
      >
        {residualEntries.length === 0 ? (
          <RequestFeedback kind="empty" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[580px] text-xs">
              <thead className="border-b border-border bg-muted/60 text-muted-foreground">
                <tr>
                  <th
                    scope="col"
                    className={tableHeadClass}
                  >
                    Model
                  </th>

                  {[
                    'Mean',
                    'Std. Dev.',
                    'Minimum',
                    'Maximum',
                    'MAE',
                  ].map((label) => (
                    <th
                      key={label}
                      scope="col"
                      className={numberHeadClass}
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {residualEntries.map(
                  ([name, stats]) => (
                    <tr
                      key={name}
                      className="border-b border-border last:border-b-0"
                    >
                      <td className="px-3 py-4 font-medium">
                        {getModelLabel(name)}
                      </td>

                      {[
                        stats.mean,
                        stats.std,
                        stats.min,
                        stats.max,
                        stats.mae,
                      ].map((value, index) => (
                        <td
                          key={index}
                          className={numberCellClass}
                        >
                          {formatNumber(value, 6)}
                        </td>
                      ))}
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        )}

        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          Statistik residual diperoleh langsung dari
          response backend. Nilai mean yang mendekati
          nol tidak selalu berarti seluruh kesalahan
          prediksi juga kecil.
        </p>
      </Panel>
    </div>
  )
}

// Feature analysis details

function FeatureResults({
  data,
}: {
  data: EvaluationFeaturesResponse
}) {
  const isLinearRegression =
    data.sort_by === 'lr'

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-x-5 gap-y-2 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
        <span>
          Fitur ditampilkan:{' '}
          <strong className="text-foreground">
            {formatNumber(
              data.features.length,
              0,
            )}
            {' / '}
            {formatNumber(
              data.total_features,
              0,
            )}
          </strong>
        </span>

        {isLinearRegression && (
          <span>
            Intercept LR:{' '}
            <strong className="text-foreground">
              {formatNumber(
                data.intercept_lr,
                6,
              )}
            </strong>
          </span>
        )}
      </div>

      <FeatureImportanceChart data={data} />

      {data.features.length > 0 && (
        <details className="mt-5 rounded-lg border border-border">
          <summary className="cursor-pointer px-4 py-3 text-sm font-medium hover:bg-muted/50">
            Lihat detail fitur
          </summary>

          <div className="overflow-x-auto border-t border-border">
            <table className="w-full min-w-[440px] text-xs">
              <thead className="bg-muted/60 text-muted-foreground">
                <tr>
                  <th
                    scope="col"
                    className={tableHeadClass}
                  >
                    Rank
                  </th>

                  <th
                    scope="col"
                    className={tableHeadClass}
                  >
                    Fitur
                  </th>

                  {isLinearRegression ? (
                    <>
                      <th
                        scope="col"
                        className={numberHeadClass}
                      >
                        Koefisien LR
                      </th>

                      <th
                        scope="col"
                        className={numberHeadClass}
                      >
                        |Koefisien LR|
                      </th>
                    </>
                  ) : (
                    <th
                      scope="col"
                      className={numberHeadClass}
                    >
                      RF Importance
                    </th>
                  )}
                </tr>
              </thead>

              <tbody>
                {data.features.map((feature) => (
                  <tr
                    key={feature.feature}
                    className="border-b border-border last:border-b-0"
                  >
                    <td className="px-3 py-3 tabular-nums">
                      {feature.rank}
                    </td>

                    <td className="px-3 py-3 font-mono text-xs">
                      {feature.feature}
                    </td>

                    {isLinearRegression ? (
                      <>
                        <td className={numberCellClass}>
                          {formatNumber(
                            feature.lr_coefficient,
                            6,
                          )}
                        </td>

                        <td className={numberCellClass}>
                          {formatNumber(
                            feature.abs_lr_coefficient,
                            6,
                          )}
                        </td>
                      </>
                    ) : (
                      <td className={numberCellClass}>
                        {formatNumber(
                          feature.rf_importance,
                          6,
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}

      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        Magnitudo koefisien Linear Regression dan
        feature importance Random Forest merupakan
        ukuran yang berbeda. Keduanya tidak dapat
        dibandingkan langsung sebagai persentase
        kontribusi yang setara.
      </p>
    </>
  )
}

// Evaluation page

export default function EvaluationPage() {
  const [metricsSplit, setMetricsSplit] =
    useState<MetricsSplit>('all')

  const [diagnosticSplit, setDiagnosticSplit] =
    useState<DiagnosticSplit>('test')

  const [diagnosticModel, setDiagnosticModel] =
    useState<DiagnosticModel>('all')

  const [country, setCountry] = useState('')

  const [featureSort, setFeatureSort] =
    useState<FeatureSort>('lr')

  const [topN, setTopN] = useState(15)

  // Country options for diagnostic filtering.

  const countriesQuery =
    useApiQuery(loadCountries)

  const countryOptions = [
    {
      value: '',
      label: 'Semua negara',
    },
    ...(
      countriesQuery.state.status === 'success'
        ? countriesQuery.state.data.countries.map(
            (item) => ({
              value: item.country,
              label: item.country,
            }),
          )
        : []
    ),
  ]

  // Evaluation metrics request.

  const metricsRequest = useMemo(
    () => (signal: AbortSignal) =>
      getEvaluationMetrics(
        { split: metricsSplit },
        signal,
      ),
    [metricsSplit],
  )

  const metricsQuery =
    useApiQuery(metricsRequest)

  // Prediction diagnostics request.

  const diagnosticsRequest = useMemo(
    () => (signal: AbortSignal) =>
      getEvaluationPredictions(
        {
          split: diagnosticSplit,
          model: diagnosticModel,
          country: country || null,
        },
        signal,
      ),
    [
      diagnosticSplit,
      diagnosticModel,
      country,
    ],
  )

  const diagnosticsQuery =
    useApiQuery(diagnosticsRequest)

  // Feature analysis request.

  const featuresRequest = useMemo(
    () => (signal: AbortSignal) =>
      getEvaluationFeatures(
        {
          sort_by: featureSort,
          top_n: topN,
        },
        signal,
      ),
    [featureSort, topN],
  )

  const featuresQuery =
    useApiQuery(featuresRequest)

  return (
    <>
      <PageHeader
        title="Evaluasi Model"
        description="Analisis performa Linear Regression, Random Forest, dan Multilayer Perceptron berdasarkan hasil evaluasi machine learning."
      />

      <div className="space-y-6">
        <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
          <Info
            size={17}
            className="mt-0.5 shrink-0 text-primary"
            aria-hidden="true"
          />

          <p className="text-xs leading-relaxed text-primary sm:text-sm">
            Halaman ini menampilkan hasil evaluasi
            model yang disediakan backend. Mengubah
            filter tidak melatih ulang model machine
            learning.
          </p>
        </div>

        {/* Model performance metrics */}

        <Panel
          title="Perbandingan Performa Model"
          description="Bandingkan model machine learning dan Naive Baseline berdasarkan hasil evaluasi Validation dan Test."
          action={
            <SelectField
              label="Dataset metrik"
              value={metricsSplit}
              options={metricsSplitOptions}
              onChange={(value) =>
                setMetricsSplit(
                  value as MetricsSplit,
                )
              }
            />
          }
        >
          <QueryView
            state={metricsQuery.state}
            retry={metricsQuery.retry}
          >
            {(data) => (
              <MetricsTable data={data} />
            )}
          </QueryView>
        </Panel>

        {/* Prediction diagnostic filters */}

        <Panel
          title="Diagnostik Prediksi"
          description="Pilih dataset, model, dan negara untuk menganalisis hasil prediksi dan distribusi residual."
        >
          <div className="grid gap-3 md:grid-cols-3">
            <SelectField
              label="Dataset diagnostik"
              value={diagnosticSplit}
              options={diagnosticSplitOptions}
              onChange={(value) =>
                setDiagnosticSplit(
                  value as DiagnosticSplit,
                )
              }
            />

            <SelectField
              label="Model"
              value={diagnosticModel}
              options={diagnosticModelOptions}
              onChange={(value) =>
                setDiagnosticModel(
                  value as DiagnosticModel,
                )
              }
            />

            <SelectField
              label="Negara"
              value={country}
              options={countryOptions}
              onChange={setCountry}
              disabled={
                countriesQuery.state.status !==
                'success'
              }
            />
          </div>

          {countriesQuery.state.status ===
            'error' && (
            <div className="mt-3 rounded-lg bg-danger-soft p-3 text-xs text-danger">
              Daftar negara gagal dimuat.

              <button
                type="button"
                onClick={countriesQuery.retry}
                className="ml-2 font-semibold underline"
              >
                Coba lagi
              </button>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs leading-relaxed text-muted-foreground">
              Filter ini hanya memengaruhi
              diagnostik prediksi dan residual,
              bukan tabel metrik keseluruhan.
            </p>

            <button
              type="button"
              onClick={() => {
                setDiagnosticSplit('test')
                setDiagnosticModel('all')
                setCountry('')
              }}
              className="rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-muted"
            >
              Reset filter
            </button>
          </div>
        </Panel>

        <QueryView
          state={diagnosticsQuery.state}
          retry={diagnosticsQuery.retry}
        >
          {(data) => (
            <DiagnosticsResults
              data={data}
              model={diagnosticModel}
            />
          )}
        </QueryView>

        {/* Feature analysis */}

        <Panel
          title="Analisis Fitur Model"
          description="Analisis magnitudo koefisien Linear Regression dan feature importance Random Forest."
        >
          <div className="mb-5 grid gap-3 sm:grid-cols-2">
            <SelectField
              label="Metode analisis"
              value={featureSort}
              options={featureSortOptions}
              onChange={(value) =>
                setFeatureSort(
                  value as FeatureSort,
                )
              }
            />

            <SelectField
              label="Jumlah fitur teratas"
              value={String(topN)}
              options={topFeatureOptions}
              onChange={(value) =>
                setTopN(Number(value))
              }
            />
          </div>

          <QueryView
            state={featuresQuery.state}
            retry={featuresQuery.retry}
          >
            {(data) => (
              <FeatureResults data={data} />
            )}
          </QueryView>
        </Panel>

        <footer className="pb-2 text-xs leading-relaxed text-muted-foreground">
          Seluruh metrik evaluasi, hasil prediksi
          evaluasi, residual, dan nilai analisis fitur
          bersumber dari backend REST API.
        </footer>
      </div>
    </>
  )
}