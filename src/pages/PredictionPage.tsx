import {
  useRef,
  useState,
  type FormEvent,
} from 'react'

import {
  Info,
  LoaderCircle,
  Play,
  RotateCcw,
} from 'lucide-react'

import {
  getCountries,
  predictPrice,
} from '../api/services'

import type {
  CountrySummary,
  ModelSelection,
  PredictRequest,
  PredictResponse,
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

import PredictionResult from '../components/prediction/PredictionResult'

import { useApiQuery } from '../hooks/useApiQuery'

import {
  formatDate,
  formatNumber,
  formatPercent,
} from '../lib/formatters'

import {
  createOHLCDraft,
  modelOptions,
  ohlcFields,
  validateOHLC,
  type OHLCDraft,
  type OHLCValidationErrors,
} from '../lib/prediction'

type SimulationMode = 'quick' | 'what_if'

type SubmissionState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: PredictResponse }
  | {
      status: 'error'
      message: string
      attemptedSave: boolean
    }

const inputClass =
  'h-10 w-full min-w-0 rounded-lg border border-border bg-card px-3 text-sm text-foreground disabled:opacity-50'

function loadCountries(signal: AbortSignal) {
  return getCountries(
    { sort_by: 'name', order: 'asc' },
    signal,
  )
}

interface PredictionWorkspaceProps {
  country: CountrySummary
  countries: CountrySummary[]
  onCountryChange: (name: string) => void
}

function PredictionWorkspace({
  country,
  countries,
  onCountryChange,
}: PredictionWorkspaceProps) {
  const [mode, setMode] =
    useState<SimulationMode>('quick')

  const [model, setModel] =
    useState<ModelSelection>('lr')

  const [draft, setDraft] = useState<OHLCDraft>(() =>
    createOHLCDraft(country.latest_ohlc),
  )

  const [errors, setErrors] =
    useState<OHLCValidationErrors>({})

  const [scenarioNote, setScenarioNote] = useState('')
  const [saveHistory, setSaveHistory] = useState(true)

  const [submission, setSubmission] =
    useState<SubmissionState>({ status: 'idle' })

  const requestInFlight = useRef(false)

  const pending = submission.status === 'loading'

  const countryOptions = countries.map((item) => ({
    value: item.country,
    label: item.country,
  }))

  function changeMode(nextMode: SimulationMode) {
    setMode(nextMode)
    setErrors({})
  }

  function updateDraft(
    field: keyof OHLCDraft,
    value: string,
  ) {
    setDraft((previous) => ({
      ...previous,
      [field]: value,
    }))

    setErrors({})
  }

  function resetDraft() {
    setDraft(createOHLCDraft(country.latest_ohlc))
    setErrors({})
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    if (requestInFlight.current) {
      return
    }

    const payload: PredictRequest = {
      country: country.country,
      model_name: model,
      scenario_note: scenarioNote.trim() || null,
      save_history: saveHistory,
      include_recent_history: true,
      include_features: false,
    }

    if (mode === 'what_if') {
      const validation = validateOHLC(draft)

      if (!validation.valid) {
        setErrors(validation.errors)
        return
      }

      payload.latest_data = validation.data
    }

    // Quick Predict deliberately omits latest_data.

    setErrors({})
    requestInFlight.current = true
    setSubmission({ status: 'loading' })

    try {
      const data = await predictPrice(payload)

      setSubmission({
        status: 'success',
        data,
      })
    } catch (error) {
      setSubmission({
        status: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Prediksi tidak berhasil.',
        attemptedSave: payload.save_history === true,
      })
    } finally {
      requestInFlight.current = false
    }
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(300px,0.8fr)_minmax(0,1.2fr)]">
      {/* Simulation parameters */}

      <Panel
        title="Parameter Simulasi"
        description="Pilih negara, algoritma, dan mode prediksi."
      >
        <form
          noValidate
          onSubmit={handleSubmit}
        >
          <fieldset
            disabled={pending}
            className="min-w-0 space-y-5"
          >
            {/* Simulation mode */}

            <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
              {[
                { value: 'quick', label: 'Quick Predict' },
                { value: 'what_if', label: 'What-If' },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={mode === option.value}
                  onClick={() =>
                    changeMode(
                      option.value as SimulationMode,
                    )
                  }
                  className={`min-h-10 rounded-md px-2 py-2 text-xs font-semibold transition-colors ${
                    mode === option.value
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-card'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <p className="text-xs leading-relaxed text-muted-foreground">
              {mode === 'quick'
                ? 'Gunakan observasi OHLC terakhir yang tersedia untuk negara terpilih.'
                : 'Ubah nilai OHLC untuk menyimulasikan kondisi harga pangan tertentu.'}
            </p>

            <SelectField
              label="Negara"
              value={country.country}
              options={countryOptions}
              onChange={onCountryChange}
            />

            <SelectField
              label="Model prediksi"
              value={model}
              options={modelOptions}
              onChange={(value) =>
                setModel(value as ModelSelection)
              }
            />

            {model === 'all' && (
              <p className="rounded-lg bg-info-soft p-3 text-xs leading-relaxed text-info">
                Backend akan menjalankan Linear Regression,
                Random Forest, dan MLP untuk membandingkan
                hasil ketiga model.
              </p>
            )}

            {/* Actual country profile */}

            <div className="rounded-lg border border-border bg-muted/40 p-3">
              <p className="text-sm font-semibold">
                {country.country}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                {country.iso3 ?? '—'}
                {' · '}
                {country.currency ?? '—'}
              </p>

              <div className="mt-3 flex items-center justify-between gap-3 text-xs">
                <span className="text-muted-foreground">
                  Ambang lonjakan historis
                </span>

                <span className="font-semibold tabular-nums">
                  {formatPercent(
                    country.spike_threshold_pct,
                  )}
                </span>
              </div>
            </div>

            {/* Quick Predict inputs */}

            {mode === 'quick' && (
              <div className="border-t border-border pt-5">
                <h3 className="text-sm font-semibold">
                  OHLC Historis Terakhir
                </h3>

                <p className="mt-1 text-xs text-muted-foreground">
                  {formatDate(country.latest_ohlc.date)}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-3">
                  {ohlcFields.map(({ key, label }) => (
                    <div
                      key={key}
                      className="rounded-lg border border-border bg-muted/40 p-3"
                    >
                      <p className="text-xs text-muted-foreground">
                        {label}
                      </p>

                      <p className="mt-1 text-lg font-semibold tabular-nums">
                        {formatNumber(
                          country.latest_ohlc[key],
                          4,
                        )}
                      </p>
                    </div>
                  ))}
                </div>

                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                  Nilai ini bersifat read-only. Backend akan
                  menggunakan observasi terakhir dari
                  dataset saat menjalankan prediksi.
                </p>
              </div>
            )}

            {/* What-If inputs */}

            {mode === 'what_if' && (
              <div className="border-t border-border pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold">
                    Input Skenario OHLC
                  </h3>

                  <button
                    type="button"
                    onClick={resetDraft}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                  >
                    <RotateCcw
                      size={13}
                      aria-hidden="true"
                    />

                    Reset OHLC
                  </button>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  Nilai awal menggunakan observasi historis
                  terakhir. Setiap nilai minimal 0,05.
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  {ohlcFields.map(({ key, label }) => (
                    <label
                      key={key}
                      className="grid content-start gap-1.5"
                    >
                      <span className="text-xs font-medium text-muted-foreground">
                        {label}
                      </span>

                      <input
                        type="number"
                        min="0.05"
                        step="any"
                        required
                        value={draft[key]}
                        aria-invalid={Boolean(errors[key])}
                        aria-describedby={
                          errors[key]
                            ? `ohlc-${key}-error`
                            : undefined
                        }
                        onChange={(event) =>
                          updateDraft(
                            key,
                            event.target.value,
                          )
                        }
                        className={`${inputClass} ${
                          errors[key]
                            ? 'border-danger'
                            : ''
                        }`}
                      />

                      {errors[key] && (
                        <span
                          id={`ohlc-${key}-error`}
                          role="alert"
                          className="text-xs leading-relaxed text-danger"
                        >
                          {errors[key]}
                        </span>
                      )}
                    </label>
                  ))}
                </div>

                <label className="mt-4 grid gap-1.5">
                  <span className="text-xs font-medium text-muted-foreground">
                    Tanggal observasi (opsional)
                  </span>

                  <input
                    type="date"
                    value={draft.date}
                    aria-invalid={Boolean(errors.date)}
                    aria-describedby={
                      errors.date
                        ? 'ohlc-date-error'
                        : undefined
                    }
                    onChange={(event) =>
                      updateDraft(
                        'date',
                        event.target.value,
                      )
                    }
                    className={`${inputClass} ${
                      errors.date ? 'border-danger' : ''
                    }`}
                  />

                  {errors.date && (
                    <span
                      id="ohlc-date-error"
                      role="alert"
                      className="text-xs text-danger"
                    >
                      {errors.date}
                    </span>
                  )}
                </label>

                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  Jika tanggal dikosongkan, backend akan
                  menggunakan tanggal observasi terakhir.
                </p>

                <div className="mt-4 rounded-lg bg-info-soft p-3 text-xs leading-relaxed text-info">
                  Low ≤ Open ≤ High
                  <br />
                  Low ≤ Close ≤ High
                </div>
              </div>
            )}

            {/* Scenario notes and persistence */}

            <div className="space-y-4 border-t border-border pt-5">
              <label className="grid gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">
                  Catatan skenario (opsional)
                </span>

                <textarea
                  rows={3}
                  maxLength={300}
                  value={scenarioNote}
                  onChange={(event) =>
                    setScenarioNote(event.target.value)
                  }
                  placeholder="Tuliskan tujuan atau kondisi simulasi..."
                  className="w-full resize-y rounded-lg border border-border bg-card p-3 text-sm"
                />

                <span className="text-right text-xs text-muted-foreground">
                  {scenarioNote.length}/300
                </span>
              </label>

              <label className="flex items-start gap-2 rounded-lg bg-muted/60 p-3">
                <input
                  type="checkbox"
                  checked={saveHistory}
                  onChange={(event) =>
                    setSaveHistory(event.target.checked)
                  }
                  className="mt-0.5 size-4 shrink-0 accent-primary"
                />

                <span>
                  <span className="block text-sm font-medium">
                    Simpan riwayat prediksi
                  </span>

                  <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                    Hasil akan disimpan melalui backend
                    dan dapat dilihat kembali pada halaman
                    Riwayat Prediksi.
                  </span>
                </span>
              </label>
            </div>
          </fieldset>

          <button
            type="submit"
            disabled={pending}
            className="mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-60"
          >
            {pending ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Play size={17} aria-hidden="true" />
            )}

            {pending
              ? 'Menjalankan prediksi...'
              : 'Jalankan Prediksi'}
          </button>
        </form>
      </Panel>

      {/* Prediction result */}

      <div className="min-w-0">
        {submission.status === 'idle' && (
          <Panel
            title="Hasil Prediksi"
            description="Hasil akan ditampilkan setelah model selesai dijalankan."
          >
            <RequestFeedback
              kind="idle"
              message="Atur parameter simulasi dan tekan Jalankan Prediksi untuk memperoleh hasil inferensi dari backend."
            />
          </Panel>
        )}

        {submission.status === 'loading' && (
          <Panel
            title="Hasil Prediksi"
            description="Backend sedang menjalankan inferensi model."
          >
            <RequestFeedback
              kind="loading"
              message="Mengirim parameter dan menunggu hasil prediksi dari server."
            />
          </Panel>
        )}

        {submission.status === 'error' && (
          <Panel title="Prediksi Gagal">
            <RequestFeedback
              kind="error"
              message={submission.message}
            />

            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Input simulasi tetap tersedia. Periksa
              parameter dan koneksi sebelum mengirim ulang.
            </p>

            {submission.attemptedSave && (
              <p className="mt-3 rounded-lg bg-warning-soft p-3 text-xs leading-relaxed text-warning">
                Jika koneksi terputus setelah permintaan
                dikirim, periksa riwayat sebelum mengulang
                prediksi untuk menghindari penyimpanan
                duplikat.
              </p>
            )}
          </Panel>
        )}

        {submission.status === 'success' && (
          <>
            <p className="mb-3 text-xs leading-relaxed text-muted-foreground">
              Menampilkan hasil permintaan terakhir.
              Perubahan parameter belum diterapkan sampai
              prediksi dijalankan kembali.
            </p>

            <PredictionResult data={submission.data} />
          </>
        )}
      </div>
    </div>
  )
}

export default function PredictionPage() {
  const countriesQuery = useApiQuery(loadCountries)

  const [countryName, setCountryName] = useState('')

  return (
    <>
      <PageHeader
        title="Simulasi Prediksi"
        description="Prediksi indeks harga pangan bulan berikutnya dan identifikasi risiko lonjakan menggunakan model machine learning."
      />

      <div className="space-y-5">
        <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
          <Info
            size={17}
            className="mt-0.5 shrink-0 text-primary"
            aria-hidden="true"
          />

          <p className="text-xs leading-relaxed text-primary sm:text-sm">
            Prediksi menggunakan model yang dilatih dengan
            data historis World Bank RTFP. Periode target
            mengikuti tanggal input model, bukan tanggal
            hari ini. Hasil merupakan estimasi, bukan
            kepastian harga pangan di masa depan.
          </p>
        </div>

        <QueryView
          state={countriesQuery.state}
          retry={countriesQuery.retry}
        >
          {(data) => {
            const country =
              data.countries.find(
                (item) => item.country === countryName,
              ) ?? data.countries[0]

            if (!country) {
              return (
                <RequestFeedback
                  kind="empty"
                  message="Tidak ada negara yang tersedia untuk simulasi."
                />
              )
            }

            return (
              <PredictionWorkspace
                key={country.country}
                country={country}
                countries={data.countries}
                onCountryChange={setCountryName}
              />
            )
          }}
        </QueryView>

        <footer className="pb-2 text-xs leading-relaxed text-muted-foreground">
          Seluruh hasil inferensi dan klasifikasi risiko
          berasal dari backend REST API.
        </footer>
      </div>
    </>
  )
}