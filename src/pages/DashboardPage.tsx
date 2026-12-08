import { useMemo, useState } from 'react'
import {
  CalendarDays,
  Database,
  Globe,
  Info,
} from 'lucide-react'

import {
  compareCountries,
  getCountries,
  getCountryHistory,
  getEDASummary,
} from '../api/services'

import type {
  CountrySummary,
  EDACompareQuery,
} from '../api/types'

import PageHeader from '../components/PageHeader'

import {
  DetailRow,
  Panel,
  SelectField,
  StatCard,
} from '../components/DashboardUI'

import {
  QueryView,
  RequestFeedback,
} from '../components/RequestFeedback'

import {
  CountryComparisonChart,
  HistoricalPriceChart,
  VolatilityChart,
} from '../components/charts/DashboardCharts'

import { useApiQuery } from '../hooks/useApiQuery'

import {
  formatDate,
  formatMonth,
  formatNumber,
  formatPercent,
} from '../lib/formatters'

type CompareMetric = NonNullable<EDACompareQuery['metric']>

const periodOptions = [
  { value: 'all', label: 'Semua observasi' },
  { value: '60', label: '60 observasi terakhir' },
  { value: '36', label: '36 observasi terakhir' },
  { value: '12', label: '12 observasi terakhir' },
]

const metricOptions = [
  {
    value: 'normalized_100',
    label: 'Indeks ternormalisasi (basis 100)',
  },
  {
    value: 'mom_pct',
    label: 'Perubahan bulanan (%)',
  },
  {
    value: 'close',
    label: 'Indeks Close',
  },
]

function loadCountries(signal: AbortSignal) {
  return getCountries(
    { sort_by: 'name', order: 'asc' },
    signal,
  )
}

function loadSummary(signal: AbortSignal) {
  return getEDASummary({ top_volatile: 5 }, signal)
}

function CountryProfile({
  country,
}: {
  country: CountrySummary
}) {
  return (
    <Panel
      title="Profil Negara"
      description="Ringkasan indikator berdasarkan data historis."
    >
      <div className="rounded-lg bg-muted p-4">
        <p className="text-xs text-muted-foreground">
          Negara terpilih
        </p>

        <p className="mt-1 text-xl font-semibold">
          {country.country}
        </p>

        <p className="mt-1 text-xs text-muted-foreground">
          {country.iso3 ?? '—'} · {country.currency ?? '—'}
        </p>
      </div>

      <dl className="mt-2">
        <DetailRow
          label="Rata-rata inflasi pangan tahunan"
          value={formatPercent(
            country.average_annualized_food_inflation,
          )}
        />

        <DetailRow
          label="Rata-rata volatilitas pangan tahunan"
          value={formatPercent(
            country.average_annualized_food_volatility,
          )}
        />

        <DetailRow
          label="Ambang lonjakan harga"
          value={formatPercent(country.spike_threshold_pct)}
        />

        <DetailRow
          label="Jumlah observasi"
          value={formatNumber(country.observations_count, 0)}
        />

        <DetailRow
          label="Observasi terakhir"
          value={formatMonth(country.latest_ohlc.date)}
        />

        <DetailRow
          label="Indeks Close terakhir"
          value={formatNumber(country.latest_ohlc.close)}
        />
      </dl>

      <div
        className={`mt-4 rounded-lg p-3 text-xs leading-relaxed ${
          country.is_extreme_inflation
            ? 'bg-warning-soft text-warning'
            : 'bg-muted text-muted-foreground'
        }`}
      >
        {country.is_extreme_inflation
          ? 'Termasuk negara dengan rata-rata inflasi pangan tahunan ekstrem (≥20%).'
          : 'Tidak termasuk kategori inflasi pangan tahunan ekstrem pada data historis.'}
      </div>

      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        Profil historis bukan hasil prediksi risiko lonjakan
        harga bulan berikutnya.
      </p>
    </Panel>
  )
}

function ExtremeInflationTable({
  countries,
}: {
  countries: CountrySummary[]
}) {
  if (countries.length === 0) {
    return <RequestFeedback kind="empty" />
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[340px] text-left text-xs">
        <thead className="border-b border-border bg-muted/60 text-muted-foreground">
          <tr>
            <th scope="col" className="px-3 py-3 font-medium">
              Negara
            </th>
            <th
              scope="col"
              className="px-3 py-3 text-right font-medium"
            >
              Inflasi
            </th>
            <th
              scope="col"
              className="px-3 py-3 text-right font-medium"
            >
              Volatilitas
            </th>
          </tr>
        </thead>

        <tbody>
          {countries.map((country) => (
            <tr
              key={country.country}
              className="border-b border-border last:border-b-0"
            >
              <td className="px-3 py-4 font-medium">
                {country.country}
              </td>

              <td className="px-3 py-4 text-right font-semibold text-warning tabular-nums">
                {formatPercent(
                  country.average_annualized_food_inflation,
                )}
              </td>

              <td className="px-3 py-4 text-right tabular-nums">
                {formatPercent(
                  country.average_annualized_food_volatility,
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function DashboardPage() {
  // Independent initial API requests

  const countriesQuery = useApiQuery(loadCountries)
  const summaryQuery = useApiQuery(loadSummary)

  const countries =
    countriesQuery.state.status === 'success'
      ? countriesQuery.state.data.countries
      : []

  // Historical country selection

  const [countryName, setCountryName] = useState('')
  const [period, setPeriod] = useState('all')

  const selectedCountry =
    countries.find(
      (country) => country.country === countryName,
    ) ?? countries[0]

  const selectedName = selectedCountry?.country ?? ''

  const historyRequest = useMemo(() => {
    if (!selectedName) {
      return null
    }

    return (signal: AbortSignal) =>
      getCountryHistory(
        selectedName,
        {
          last_n_months:
            period === 'all' ? null : Number(period),
        },
        signal,
      )
  }, [selectedName, period])

  const historyQuery = useApiQuery(historyRequest)

  // Country comparison filters

  const [compareSelection, setCompareSelection] =
    useState<string[] | null>(null)

  const [metric, setMetric] =
    useState<CompareMetric>('normalized_100')

  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  // The current backend comparison endpoint uses commas
  // as country-name separators.

  const comparableCountries = countries.filter(
    (country) => !country.country.includes(','),
  )

  const selectedCompare =
    (
      compareSelection ??
      comparableCountries
        .slice(0, 3)
        .map((country) => country.country)
    ).filter((name) =>
      comparableCountries.some(
        (country) => country.country === name,
      ),
    )

  const compareNames = selectedCompare.join(',')

  const invalidRange =
    Boolean(startDate && endDate) && startDate > endDate

  const comparisonRequest = useMemo(() => {
    if (!compareNames || invalidRange) {
      return null
    }

    return (signal: AbortSignal) =>
      compareCountries(
        {
          countries: compareNames,
          metric,
          start_date: startDate || null,
          end_date: endDate || null,
        },
        signal,
      )
  }, [
    compareNames,
    metric,
    startDate,
    endDate,
    invalidRange,
  ])

  const comparisonQuery = useApiQuery(comparisonRequest)

  function toggleComparison(name: string) {
    if (selectedCompare.includes(name)) {
      setCompareSelection(
        selectedCompare.filter((item) => item !== name),
      )
      return
    }

    if (selectedCompare.length < 6) {
      setCompareSelection([...selectedCompare, name])
    }
  }

  function resetComparison() {
    setCompareSelection(null)
    setMetric('normalized_100')
    setStartDate('')
    setEndDate('')
  }

  const countryOptions = countries.map((country) => ({
    label: country.country,
    value: country.country,
  }))

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Eksplorasi data historis, tren harga pangan, inflasi, dan volatilitas antarnegara."
      />

      <div className="space-y-6">
        {/* Historical data notice */}

        <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
          <Info
            size={17}
            className="mt-0.5 shrink-0 text-primary"
            aria-hidden="true"
          />

          <p className="text-xs leading-relaxed text-primary sm:text-sm">
            Data bersumber dari World Bank Real-Time Food
            Prices (RTFP). Dashboard menampilkan data
            historis, bukan pemantauan harga pangan secara
            real-time.
          </p>
        </div>

        {/* Global dataset statistics */}

        <QueryView
          state={summaryQuery.state}
          retry={summaryQuery.retry}
        >
          {(summary) => {
            const stats = summary.global_stats

            return (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <StatCard
                  label="Negara tercakup"
                  value={formatNumber(
                    stats.total_countries,
                    0,
                  )}
                  detail="Cakupan negara dalam dataset"
                  icon={Globe}
                />

                <StatCard
                  label="Observasi historis"
                  value={formatNumber(
                    stats.total_observations,
                    0,
                  )}
                  detail="Observasi harga pangan bulanan"
                  icon={Database}
                />

                <StatCard
                  label="Periode dataset"
                  value={`${stats.date_min.slice(0, 4)}–${stats.date_max.slice(0, 4)}`}
                  detail={`${formatMonth(stats.date_min)} – ${formatMonth(stats.date_max)}`}
                  icon={CalendarDays}
                />
              </div>
            )
          }}
        </QueryView>

        {/* Historical chart and country profile */}

        <QueryView
          state={countriesQuery.state}
          retry={countriesQuery.retry}
        >
          {() =>
            selectedCountry ? (
              <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
                <Panel
                  title="Pergerakan Harga Historis"
                  description="Perubahan indeks Close pangan berdasarkan observasi bulanan."
                >
                  <div className="mb-5 grid gap-3 sm:grid-cols-2">
                    <SelectField
                      label="Negara"
                      value={selectedName}
                      options={countryOptions}
                      onChange={setCountryName}
                    />

                    <SelectField
                      label="Periode observasi"
                      value={period}
                      options={periodOptions}
                      onChange={setPeriod}
                    />
                  </div>

                  <QueryView
                    state={historyQuery.state}
                    retry={historyQuery.retry}
                  >
                    {(data) => (
                      <>
                        <HistoricalPriceChart
                          history={data.history}
                        />

                        <div className="mt-3 flex flex-wrap justify-between gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
                          <span>
                            {data.country} ·{' '}
                            {formatNumber(
                              data.total_points,
                              0,
                            )}{' '}
                            observasi
                          </span>

                          <span>
                            {formatMonth(data.start_date)}
                            {' – '}
                            {formatMonth(data.end_date)}
                          </span>
                        </div>
                      </>
                    )}
                  </QueryView>
                </Panel>

                <CountryProfile country={selectedCountry} />
              </div>
            ) : (
              <RequestFeedback
                kind="empty"
                message="Daftar negara tidak tersedia."
              />
            )
          }
        </QueryView>

        {/* Volatility and extreme inflation */}

        <QueryView
          state={summaryQuery.state}
          retry={summaryQuery.retry}
        >
          {(summary) => (
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
              <Panel
                title="Negara dengan Volatilitas Tertinggi"
                description="Peringkat negara berdasarkan rata-rata volatilitas pangan tahunan (%)."
              >
                <VolatilityChart
                  countries={summary.top_volatile_countries}
                />

                <div className="mt-3 rounded-lg bg-muted p-3 text-xs leading-relaxed text-muted-foreground">
                  Negara paling stabil berdasarkan data
                  historis:{' '}
                  <strong className="text-foreground">
                    {summary.global_stats.most_stable_country ||
                      '—'}
                  </strong>
                  .
                </div>
              </Panel>

              <Panel
                title="Negara dengan Inflasi Ekstrem"
                description="Negara dengan rata-rata inflasi pangan tahunan ≥20%."
              >
                <ExtremeInflationTable
                  countries={
                    summary.extreme_inflation_profiles
                  }
                />

                <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                  Nilai inflasi dan volatilitas merupakan
                  indikator tahunan, bukan perubahan harga
                  pada satu bulan tertentu.
                </p>
              </Panel>
            </div>
          )}
        </QueryView>

        {/* Multi-country comparison */}

        <Panel
          title="Perbandingan Harga Antarnegara"
          description="Bandingkan tren harga pangan historis dari maksimal enam negara."
          action={
            <button
              type="button"
              onClick={resetComparison}
              className="rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-muted"
            >
              Reset filter
            </button>
          }
        >
          <QueryView
            state={countriesQuery.state}
            retry={countriesQuery.retry}
          >
            {() => (
              <>
                <fieldset className="min-w-0">
                  <legend className="text-xs font-medium">
                    Pilih negara ({selectedCompare.length}/6)
                  </legend>

                  <div className="mt-2 grid max-h-44 gap-2 overflow-y-auto rounded-lg border border-border p-3 sm:grid-cols-2 lg:grid-cols-3">
                    {countries.map((country) => {
                      const name = country.country
                      const checked =
                        selectedCompare.includes(name)

                      const unsupported = name.includes(',')

                      const disabled =
                        unsupported ||
                        (!checked &&
                          selectedCompare.length >= 6)

                      return (
                        <label
                          key={name}
                          className={`flex items-start gap-2 rounded-md px-2 py-2 text-xs ${
                            disabled
                              ? 'opacity-45'
                              : 'hover:bg-muted'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={disabled}
                            onChange={() =>
                              toggleComparison(name)
                            }
                            className="mt-0.5 size-4 shrink-0 accent-primary"
                          />

                          <span>{name}</span>
                        </label>
                      )
                    })}
                  </div>
                </fieldset>

                {countries.some((country) =>
                  country.country.includes(','),
                ) && (
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    Negara dengan tanda koma pada namanya
                    belum didukung oleh endpoint perbandingan.
                    Data historisnya tetap tersedia.
                  </p>
                )}

                <div className="my-5 grid gap-3 md:grid-cols-3">
                  <SelectField
                    label="Metrik perbandingan"
                    value={metric}
                    options={metricOptions}
                    onChange={(value) =>
                      setMetric(value as CompareMetric)
                    }
                  />

                  <label className="grid min-w-0 gap-1.5">
                    <span className="text-xs font-medium text-muted-foreground">
                      Tanggal mulai
                    </span>

                    <input
                      type="date"
                      value={startDate}
                      onChange={(event) =>
                        setStartDate(event.target.value)
                      }
                      className="h-10 w-full min-w-0 rounded-lg border border-border bg-card px-3 text-sm"
                    />
                  </label>

                  <label className="grid min-w-0 gap-1.5">
                    <span className="text-xs font-medium text-muted-foreground">
                      Tanggal akhir
                    </span>

                    <input
                      type="date"
                      value={endDate}
                      onChange={(event) =>
                        setEndDate(event.target.value)
                      }
                      className="h-10 w-full min-w-0 rounded-lg border border-border bg-card px-3 text-sm"
                    />
                  </label>
                </div>

                {metric === 'normalized_100' && (
                  <p className="mb-4 rounded-lg bg-info-soft p-3 text-xs leading-relaxed text-info">
                    Nilai observasi pertama masing-masing
                    negara dalam periode terpilih menjadi
                    basis 100.
                  </p>
                )}

                {metric === 'close' && (
                  <p className="mb-4 rounded-lg bg-warning-soft p-3 text-xs leading-relaxed text-warning">
                    Indeks Close menggunakan satuan lokal
                    masing-masing negara. Gunakan indeks
                    ternormalisasi atau perubahan bulanan
                    untuk membandingkan tren lintas negara.
                  </p>
                )}

                {invalidRange ? (
                  <div
                    role="alert"
                    className="rounded-lg bg-danger-soft p-4 text-sm text-danger"
                  >
                    Tanggal mulai tidak boleh melebihi
                    tanggal akhir.
                  </div>
                ) : (
                  <QueryView
                    state={comparisonQuery.state}
                    retry={comparisonQuery.retry}
                    idleMessage="Pilih minimal satu negara untuk menampilkan perbandingan."
                  >
                    {(data) => (
                      <>
                        <CountryComparisonChart data={data} />

                        <div className="mt-4 space-y-2 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
                          <p>{data.note}</p>

                          {(data.start_date ||
                            data.end_date) && (
                            <p>
                              Filter periode:{' '}
                              {formatDate(data.start_date)}
                              {' – '}
                              {formatDate(data.end_date)}
                            </p>
                          )}
                        </div>
                      </>
                    )}
                  </QueryView>
                )}
              </>
            )}
          </QueryView>
        </Panel>

        <footer className="pb-2 text-xs leading-relaxed text-muted-foreground">
          Sumber data: World Bank Real-Time Food Prices
          (RTFP). Seluruh nilai analitis diperoleh melalui
          backend REST API.
        </footer>
      </div>
    </>
  )
}