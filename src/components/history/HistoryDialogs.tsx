import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

import {
  LoaderCircle,
  Trash2,
  X,
} from 'lucide-react'

import {
  getPredictionHistoryDetail,
  deletePredictionHistory,
} from '../../api/services'

import type {
  PredictionHistoryDetail,
  PredictionHistoryItem,
} from '../../api/types'

import { useApiQuery } from '../../hooks/useApiQuery'

import {
  formatDate,
  formatMonth,
  formatNumber,
  formatPercent,
} from '../../lib/formatters'

import {
  formatHistoryTime,
  getHistoryModelLabel,
  getInputModeLabel,
  getStoredModelResults,
  getStoredRiskDescription,
} from '../../lib/history'

import { DetailRow } from '../DashboardUI'

import {
  QueryView,
  RequestFeedback,
} from '../RequestFeedback'

import RiskBadge from '../RiskBadge'

// Shared native dialog

interface HistoryDialogProps {
  title: string
  description?: string
  children: ReactNode
  onClose: () => void
  busy?: boolean
  compact?: boolean
}

function HistoryDialog({
  title,
  description,
  children,
  onClose,
  busy = false,
  compact = false,
}: HistoryDialogProps) {
  const dialogRef =
    useRef<HTMLDialogElement>(null)

  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) {
      return
    }

    if (!dialog.open) {
      dialog.showModal()
    }

    return () => {
      if (dialog.open) {
        dialog.close()
      }
    }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={
        description ? descriptionId : undefined
      }
      onCancel={(event) => {
        event.preventDefault()

        if (!busy) {
          onClose()
        }
      }}
      className={`fixed inset-0 m-auto max-h-[85dvh] w-11/12 overflow-y-auto rounded-xl border border-border bg-card text-foreground shadow-xl backdrop:bg-black/40 ${
        compact ? 'max-w-md' : 'max-w-2xl'
      }`}
    >
      <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
        <div className="min-w-0">
          <h2
            id={titleId}
            className="text-base font-semibold sm:text-lg"
          >
            {title}
          </h2>

          {description && (
            <p
              id={descriptionId}
              className="mt-1 text-xs leading-relaxed text-muted-foreground"
            >
              {description}
            </p>
          )}
        </div>

        <button
          type="button"
          aria-label="Tutup dialog"
          disabled={busy}
          onClick={onClose}
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted disabled:opacity-40"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="p-5">
        {children}
      </div>
    </dialog>
  )
}

// Detail content

function HistoryDetailContent({
  data,
}: {
  data: PredictionHistoryDetail
}) {
  const models = getStoredModelResults(
    data.full_response,
  )

  const riskDescription =
    getStoredRiskDescription(data.full_response)

  const thresholdPct =
    Math.expm1(data.spike_threshold) * 100

  const ohlcValues = [
    {
      label: 'Open',
      value: data.input_open,
    },
    {
      label: 'High',
      value: data.input_high,
    },
    {
      label: 'Low',
      value: data.input_low,
    },
    {
      label: 'Close',
      value: data.input_close,
    },
  ]

  return (
    <div className="space-y-6">
      <section className="rounded-lg bg-muted/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold">
            {data.country}
          </h3>

          <RiskBadge
            category={data.risk_category}
            label={data.risk_label_ui}
          />
        </div>

        <p className="mt-1 text-xs text-muted-foreground">
          {getInputModeLabel(data.input_mode)}
          {' · '}
          {getHistoryModelLabel(
            data.model_requested,
          )}
        </p>

        <p className="mt-2 text-xs text-muted-foreground">
          {formatHistoryTime(data.created_at)}
        </p>
      </section>

      <section>
        <h3 className="mb-3 text-sm font-semibold">
          Informasi Simulasi
        </h3>

        <dl>
          <DetailRow
            label="ID prediksi"
            value={
              <span className="break-all">
                {data.id}
              </span>
            }
          />

          <DetailRow
            label="Model yang diminta"
            value={getHistoryModelLabel(
              data.model_requested,
            )}
          />

          <DetailRow
            label="Model utama"
            value={getHistoryModelLabel(
              data.primary_model,
            )}
          />

          <DetailRow
            label="Mode simulasi"
            value={getInputModeLabel(
              data.input_mode,
            )}
          />

          <DetailRow
            label="Tanggal input"
            value={formatDate(data.input_date)}
          />

          <DetailRow
            label="Bulan target"
            value={formatMonth(data.target_date)}
          />

          <DetailRow
            label="Latensi backend"
            value={`${formatNumber(
              data.latency_ms,
            )} ms`}
          />
        </dl>
      </section>

      <section>
        <h3 className="mb-3 text-sm font-semibold">
          Input OHLC
        </h3>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {ohlcValues.map(({ label, value }) => (
            <div
              key={label}
              className="rounded-lg border border-border p-3"
            >
              <p className="text-xs text-muted-foreground">
                {label}
              </p>

              <p className="mt-1 break-all text-base font-semibold tabular-nums">
                {formatNumber(value, 4)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-3 text-sm font-semibold">
          Hasil Prediksi Tersimpan
        </h3>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-border p-4">
            <p className="text-xs text-muted-foreground">
              Prediksi Close
            </p>

            <p className="mt-2 text-2xl font-semibold tabular-nums">
              {formatNumber(
                data.close_next_pred,
                4,
              )}
            </p>
          </div>

          <div className="rounded-lg border border-border p-4">
            <p className="text-xs text-muted-foreground">
              Prediksi perubahan
            </p>

            <p className="mt-2 text-2xl font-semibold tabular-nums">
              {formatPercent(
                data.pred_pct_change,
                4,
              )}
            </p>
          </div>
        </div>

        <dl className="mt-3">
          <DetailRow
            label="Prediksi log-return"
            value={formatNumber(
              data.pred_log_return,
              6,
            )}
          />

          <DetailRow
            label="Ambang log-return"
            value={formatNumber(
              data.spike_threshold,
              6,
            )}
          />

          <DetailRow
            label="Ambang lonjakan (%)"
            value={formatPercent(
              thresholdPct,
              4,
            )}
          />

          <DetailRow
            label="Lonjakan diprediksi"
            value={
              data.is_spike_predicted
                ? 'Ya'
                : 'Tidak'
            }
          />

          <DetailRow
            label="Kategori risiko"
            value={
              <RiskBadge
                category={data.risk_category}
                label={data.risk_label_ui}
              />
            }
          />
        </dl>

        {riskDescription && (
          <div className="mt-3 rounded-lg bg-muted p-3 text-xs leading-relaxed">
            {riskDescription}
          </div>
        )}
      </section>

      {data.model_requested === 'all' && (
        <section>
          <h3 className="mb-3 text-sm font-semibold">
            Perbandingan Semua Model
          </h3>

          {models.length === 0 ? (
            <RequestFeedback
              kind="empty"
              message="Detail perbandingan model tidak tersedia pada riwayat ini."
            />
          ) : (
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full min-w-[450px] text-left text-xs">
                <thead className="bg-muted text-muted-foreground">
                  <tr>
                    <th
                      scope="col"
                      className="px-3 py-3 font-medium"
                    >
                      Model
                    </th>

                    <th
                      scope="col"
                      className="px-3 py-3 text-right font-medium"
                    >
                      Prediksi Close
                    </th>

                    <th
                      scope="col"
                      className="px-3 py-3 text-right font-medium"
                    >
                      Perubahan
                    </th>

                    <th
                      scope="col"
                      className="px-3 py-3 font-medium"
                    >
                      Risiko
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {models.map((model) => (
                    <tr
                      key={model.id}
                      className="border-t border-border"
                    >
                      <td className="px-3 py-3 font-medium">
                        {model.label}

                        {model.id ===
                          data.primary_model && (
                          <span className="mt-1 block text-[10px] text-primary">
                            Model utama
                          </span>
                        )}
                      </td>

                      <td className="px-3 py-3 text-right tabular-nums">
                        {formatNumber(
                          model.closeNext,
                          4,
                        )}
                      </td>

                      <td className="px-3 py-3 text-right tabular-nums">
                        {formatPercent(
                          model.percentageChange,
                          4,
                        )}
                      </td>

                      <td className="px-3 py-3">
                        <RiskBadge
                          category={
                            model.riskCategory
                          }
                          label={model.riskLabel}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <section>
        <h3 className="mb-2 text-sm font-semibold">
          Catatan Skenario
        </h3>

        <div className="rounded-lg bg-muted/60 p-4">
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
            {data.scenario_note?.trim() ||
              'Tidak ada catatan skenario.'}
          </p>
        </div>
      </section>

      <p className="text-xs leading-relaxed text-muted-foreground">
        Informasi ini merupakan hasil prediksi yang
        sebelumnya disimpan oleh backend, bukan
        hasil inferensi baru.
      </p>
    </div>
  )
}

// Detail dialog

export function HistoryDetailDialog({
  predictionId,
  onClose,
}: {
  predictionId: string
  onClose: () => void
}) {
  const request = useMemo(
    () => (signal: AbortSignal) =>
      getPredictionHistoryDetail(
        predictionId,
        signal,
      ),
    [predictionId],
  )

  const query = useApiQuery(request)

  return (
    <HistoryDialog
      title="Detail Riwayat Prediksi"
      description="Informasi lengkap hasil simulasi yang tersimpan."
      onClose={onClose}
    >
      <QueryView
        state={query.state}
        retry={query.retry}
      >
        {(data) => (
          <HistoryDetailContent data={data} />
        )}
      </QueryView>

      <div className="mt-6 flex justify-end border-t border-border pt-4">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium hover:bg-muted"
        >
          Tutup
        </button>
      </div>
    </HistoryDialog>
  )
}

// Delete confirmation dialog

export function DeleteHistoryDialog({
  item,
  onClose,
  onDeleted,
}: {
  item: PredictionHistoryItem
  onClose: () => void
  onDeleted: () => void
}) {
  const [pending, setPending] = useState(false)

  const [error, setError] =
    useState<string | null>(null)

  const requestInFlight = useRef(false)

  async function handleDelete() {
    if (requestInFlight.current || error) {
      return
    }

    requestInFlight.current = true
    setPending(true)

    try {
      const response =
        await deletePredictionHistory(item.id)

      if (
        response.deleted !== true ||
        response.id !== item.id
      ) {
        throw new Error(
          'Backend belum mengonfirmasi penghapusan riwayat.',
        )
      }

      onDeleted()
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : 'Riwayat gagal dihapus.',
      )
    } finally {
      requestInFlight.current = false
      setPending(false)
    }
  }

  return (
    <HistoryDialog
      title="Hapus Riwayat Prediksi?"
      description="Penghapusan riwayat bersifat permanen."
      onClose={onClose}
      busy={pending}
      compact
    >
      <div className="flex size-12 items-center justify-center rounded-lg bg-danger-soft text-danger">
        <Trash2
          size={24}
          aria-hidden="true"
        />
      </div>

      <p className="mt-4 text-sm leading-relaxed">
        Riwayat prediksi berikut akan dihapus
        dari penyimpanan backend dan tidak dapat
        dikembalikan.
      </p>

      <div className="mt-4 rounded-lg bg-muted/60 p-4">
        <p className="font-semibold">
          {item.country}
        </p>

        <p className="mt-1 text-xs text-muted-foreground">
          {getHistoryModelLabel(
            item.model_requested,
          )}
          {' · '}
          {getInputModeLabel(item.input_mode)}
        </p>

        <p className="mt-2 text-xs text-muted-foreground">
          {formatHistoryTime(item.created_at)}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-danger/20 bg-danger-soft p-3 text-xs leading-relaxed text-danger"
        >
          <p className="font-semibold">
            Penghapusan belum terkonfirmasi.
          </p>

          <p className="mt-1">
            {error}
          </p>

          <p className="mt-2">
            Tutup dialog dan muat ulang riwayat
            sebelum mencoba kembali.
          </p>
        </div>
      )}

      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          disabled={pending}
          className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium hover:bg-muted disabled:opacity-50"
        >
          {error ? 'Tutup' : 'Batal'}
        </button>

        <button
          type="button"
          onClick={() => void handleDelete()}
          disabled={pending || Boolean(error)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-danger px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
        >
          {pending ? (
            <LoaderCircle
              size={16}
              className="animate-spin"
              aria-hidden="true"
            />
          ) : (
            <Trash2
              size={16}
              aria-hidden="true"
            />
          )}

          {pending
            ? 'Menghapus...'
            : 'Hapus Riwayat'}
        </button>
      </div>
    </HistoryDialog>
  )
}