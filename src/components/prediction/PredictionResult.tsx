import { useMemo } from 'react'
import { Link } from 'react-router'
import {
  Activity,
  ArrowRight,
  CalendarDays,
  ChartLine,
  TrendingUp,
} from 'lucide-react'

import type { PredictResponse } from '../../api/types'
import { getCountryHistory } from '../../api/services'
import { useApiQuery } from '../../hooks/useApiQuery'

import {
  formatDate,
  formatMonth,
  formatNumber,
  formatPercent,
} from '../../lib/formatters'

import {
  DetailRow,
  Panel,
  StatCard,
} from '../DashboardUI'

import {
  QueryView,
  RequestFeedback,
} from '../RequestFeedback'

import RiskBadge from '../RiskBadge'
import PredictionChart from '../charts/PredictionChart'

function ModelComparison({
  data,
}: {
  data: PredictResponse
}) {
  const models = Object.values(data.all_models ?? {})

  return (
    <Panel
      title="Perbandingan Hasil Model"
      description="Hasil inferensi masing-masing model pada input dan negara yang sama."
    >
      {models.length === 0 ? (
        <RequestFeedback
          kind="empty"
          message="Hasil perbandingan semua model tidak tersedia."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-xs">
            <thead className="border-b border-border bg-muted/60 text-muted-foreground">
              <tr>
                <th scope="col" className="px-3 py-3">
                  Model
                </th>

                <th
                  scope="col"
                  className="px-3 py-3 text-right"
                >
                  Prediksi Close
                </th>

                <th
                  scope="col"
                  className="px-3 py-3 text-right"
                >
                  Perubahan
                </th>

                <th scope="col" className="px-3 py-3">
                  Risiko
                </th>
              </tr>
            </thead>

            <tbody>
              {models.map((model) => (
                <tr
                  key={model.model}
                  className="border-b border-border last:border-b-0"
                >
                  <td className="px-3 py-4 font-medium">
                    {model.model_label}

                    {model.model === data.primary_model && (
                      <span className="mt-1 block text-[10px] text-primary">
                        Model utama
                      </span>
                    )}
                  </td>

                  <td className="px-3 py-4 text-right tabular-nums">
                    {formatNumber(model.close_next_pred, 4)}
                  </td>

                  <td className="px-3 py-4 text-right tabular-nums">
                    {formatPercent(model.pred_pct_change)}
                  </td>

                  <td className="px-3 py-4">
                    <RiskBadge
                      category={model.risk_category}
                      label={model.risk_label_ui}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  )
}

export default function PredictionResult({
  data,
}: {
  data: PredictResponse
}) {
  const prediction = data.prediction
  const isWhatIf = data.input_mode === 'what_if'

  const country = data.country
  const inputDate = data.input_used.date

  // For What-If, fetch untouched historical observations.
  const historyRequest = useMemo(() => {
    if (!isWhatIf) {
      return null
    }

    return (signal: AbortSignal) =>
      getCountryHistory(
        country,
        {
          end_date: inputDate,
          last_n_months: 12,
        },
        signal,
      )
  }, [country, inputDate, isWhatIf])

  const historyQuery = useApiQuery(historyRequest)

  // Convert backend log-return threshold for presentation.
  const thresholdPct =
    Math.expm1(prediction.spike_threshold) * 100

  const riskStyle =
    prediction.risk_category === 'Rendah'
      ? 'border-success/20 bg-success-soft'
      : prediction.risk_category === 'Sedang'
        ? 'border-warning/20 bg-warning-soft'
        : prediction.risk_category === 'Tinggi'
          ? 'border-danger/20 bg-danger-soft'
          : 'border-border bg-muted'

  return (
    <div className="min-w-0 space-y-5">
      <Panel
        title="Hasil Prediksi"
        description="Hasil inferensi terbaru yang diterima dari backend."
        action={
          <RiskBadge
            category={prediction.risk_category}
            label={prediction.risk_label_ui}
          />
        }
      >
        <div className="mb-4 rounded-lg bg-muted p-4">
          <p className="text-lg font-semibold">
            {data.country}
          </p>

          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {isWhatIf ? 'What-If Simulation' : 'Quick Predict'}
            {' · '}
            {prediction.model_label}
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            Periode input: {formatMonth(data.latest_date)}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <StatCard
            label="Close input"
            value={formatNumber(data.close_current, 4)}
            detail="Indeks Close yang digunakan model"
            icon={ChartLine}
          />

          <StatCard
            label="Prediksi Close"
            value={formatNumber(
              prediction.close_next_pred,
              4,
            )}
            detail="Estimasi indeks bulan target"
            icon={TrendingUp}
          />

          <StatCard
            label="Prediksi perubahan"
            value={formatPercent(
              prediction.pred_pct_change,
            )}
            detail="Perubahan terhadap Close input"
            icon={Activity}
          />

          <StatCard
            label="Bulan target"
            value={formatMonth(data.target_date)}
            detail="Periode prediksi satu bulan ke depan"
            icon={CalendarDays}
          />
        </div>

        <div className={`mt-5 rounded-lg border p-4 ${riskStyle}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">
              Risiko Lonjakan Harga
            </h3>

            <RiskBadge
              category={prediction.risk_category}
              label={prediction.risk_label_ui}
            />
          </div>

          <p className="mt-3 text-sm leading-relaxed">
            {prediction.risk_description}
          </p>

          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">
                Ambang lonjakan negara
              </dt>

              <dd className="mt-1 text-sm font-semibold tabular-nums">
                {formatPercent(thresholdPct, 4)}
              </dd>
            </div>

            <div>
              <dt className="text-xs text-muted-foreground">
                Lonjakan diprediksi
              </dt>

              <dd className="mt-1 text-sm font-semibold">
                {prediction.is_spike_predicted
                  ? 'Ya'
                  : 'Tidak'}
              </dd>
            </div>
          </dl>
        </div>

        <dl className="mt-4">
          <DetailRow
            label="Prediksi log-return"
            value={formatNumber(
              prediction.pred_log_return,
              6,
            )}
          />

          <DetailRow
            label="Ambang log-return"
            value={formatNumber(
              prediction.spike_threshold,
              6,
            )}
          />

          <DetailRow
            label="Tanggal input model"
            value={formatDate(data.input_used.date)}
          />

          <DetailRow
            label="Waktu inferensi backend"
            value={`${formatNumber(data.latency_ms)} ms`}
          />
        </dl>
      </Panel>

      <Panel
        title="Visualisasi Historis & Prediksi"
        description="Perbandingan observasi historis dengan indeks Close bulan target yang diprediksi model."
      >
        {isWhatIf ? (
          <QueryView
            state={historyQuery.state}
            retry={historyQuery.retry}
          >
            {(history) => (
              <PredictionChart
                result={data}
                history={history.history}
              />
            )}
          </QueryView>
        ) : (
          <PredictionChart
            result={data}
            history={data.recent_history ?? []}
          />
        )}
      </Panel>

      {data.model_requested === 'all' && (
        <ModelComparison data={data} />
      )}

      <Panel
        title="Input yang Digunakan Model"
        description="Nilai OHLC aktual yang digunakan backend untuk menghasilkan prediksi ini."
      >
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Open', value: data.input_used.open },
            { label: 'High', value: data.input_used.high },
            { label: 'Low', value: data.input_used.low },
            { label: 'Close', value: data.input_used.close },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="rounded-lg border border-border p-3"
            >
              <p className="text-xs text-muted-foreground">
                {label}
              </p>

              <p className="mt-1 text-base font-semibold tabular-nums">
                {formatNumber(value, 4)}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-lg bg-muted p-3">
          {data.prediction_id ? (
            <>
              <p className="text-xs font-medium text-success">
                Hasil prediksi tersimpan di riwayat backend.
              </p>

              <p className="mt-1 text-xs break-all text-muted-foreground">
                ID: {data.prediction_id}
              </p>

              <Link
                to="/history"
                className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline"
              >
                Buka Riwayat Prediksi
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </>
          ) : (
            <p className="text-xs text-muted-foreground">
              Tidak ada ID riwayat pada respons ini.
            </p>
          )}
        </div>
      </Panel>
    </div>
  )
}