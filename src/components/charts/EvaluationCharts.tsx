import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts'

import type {
  EvaluationFeaturesResponse,
} from '../../api/types'

import {
  buildResidualHistogram,
  getSharedScatterDomain,
  type DiagnosticSeries,
  type ScatterPoint,
} from '../../lib/evaluation'

import {
  formatMonth,
  formatNumber,
} from '../../lib/formatters'

import { RequestFeedback } from '../RequestFeedback'

const axisStyle = {
  tick: {
    fontSize: 11,
    fill: 'var(--color-muted-foreground)',
  },
  axisLine: false,
  tickLine: false,
}

const tooltipStyle = {
  borderRadius: 8,
  backgroundColor: 'var(--color-card)',
  borderColor: 'var(--color-border)',
  fontSize: 12,
}

function ModelLegend({
  series,
}: {
  series: DiagnosticSeries[]
}) {
  return (
    <div className="mb-4 flex flex-wrap gap-x-4 gap-y-2">
      {series.map((item) => (
        <div
          key={item.id}
          className="flex items-center gap-2 text-xs text-muted-foreground"
        >
          <span
            className="size-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: item.color }}
            aria-hidden="true"
          />

          {item.label}
        </div>
      ))}
    </div>
  )
}

// Actual versus predicted log-return

export function ActualPredictedChart({
  series,
}: {
  series: DiagnosticSeries[]
}) {
  const visibleSeries = series.filter(
    (item) => item.points.length > 0,
  )

  if (visibleSeries.length === 0) {
    return (
      <RequestFeedback
        kind="empty"
        message="Tidak ada pasangan nilai aktual dan prediksi yang tersedia."
      />
    )
  }

  const domain =
    getSharedScatterDomain(visibleSeries)

  return (
    <>
      <ModelLegend series={visibleSeries} />

      <p className="mb-2 text-xs text-muted-foreground">
        Sumbu Y: prediksi log-return
      </p>

      <div className="h-80 w-full min-w-0 sm:h-96">
        <ResponsiveContainer
          width="100%"
          height="100%"
        >
          <ScatterChart
            margin={{
              top: 12,
              right: 16,
              bottom: 8,
              left: 0,
            }}
          >
            <CartesianGrid
              stroke="var(--color-border)"
              strokeDasharray="3 4"
            />

            <XAxis
              {...axisStyle}
              type="number"
              dataKey="actual"
              name="Aktual"
              domain={domain}
              allowDataOverflow
              tickFormatter={(value) =>
                formatNumber(Number(value), 3)
              }
            />

            <YAxis
              {...axisStyle}
              type="number"
              dataKey="predicted"
              name="Prediksi"
              domain={domain}
              allowDataOverflow
              width={58}
              tickFormatter={(value) =>
                formatNumber(Number(value), 3)
              }
            />

            <ZAxis range={[24, 24]} />

            <ReferenceLine
              segment={[
                {
                  x: domain[0],
                  y: domain[0],
                },
                {
                  x: domain[1],
                  y: domain[1],
                },
              ]}
              stroke="var(--color-muted-foreground)"
              strokeDasharray="5 4"
              strokeWidth={1.5}
            />

            <Tooltip
              cursor={{
                strokeDasharray: '3 3',
              }}
              content={({ active, payload }) => {
                const point = payload?.[0]
                  ?.payload as
                  | ScatterPoint
                  | undefined

                if (!active || !point) {
                  return null
                }

                return (
                  <div className="rounded-lg border border-border bg-card p-3 text-xs shadow-sm">
                    <p className="font-semibold">
                      {point.model}
                    </p>

                    <p className="mt-1 text-muted-foreground">
                      {point.country}
                      {' · '}
                      {formatMonth(point.date)}
                    </p>

                    <p className="mt-2">
                      Aktual:{' '}
                      {formatNumber(point.actual, 6)}
                    </p>

                    <p>
                      Prediksi:{' '}
                      {formatNumber(
                        point.predicted,
                        6,
                      )}
                    </p>
                  </div>
                )
              }}
            />

            {visibleSeries.map((item) => (
              <Scatter
                key={item.id}
                name={item.label}
                data={item.points}
                fill={item.color}
                fillOpacity={0.55}
                isAnimationActive={false}
              />
            ))}
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-2 text-center text-xs text-muted-foreground">
        Sumbu X: aktual log-return
      </p>

      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        Garis putus-putus menunjukkan y = x, yaitu
        kondisi ketika nilai prediksi sama dengan
        nilai aktual. Kedua sumbu menggunakan rentang
        numerik yang sama.
      </p>
    </>
  )
}

// Residual frequency distribution

export function ResidualHistogram({
  series,
}: {
  series: DiagnosticSeries[]
}) {
  const visibleSeries = series.filter(
    (item) => item.residuals.length > 0,
  )

  const bins =
    buildResidualHistogram(visibleSeries)

  if (bins.length === 0) {
    return (
      <RequestFeedback
        kind="empty"
        message="Data residual tidak tersedia untuk filter ini."
      />
    )
  }

  return (
    <>
      <ModelLegend series={visibleSeries} />

      <p className="mb-2 text-xs text-muted-foreground">
        Sumbu Y: frekuensi observasi
      </p>

      <div className="h-80 w-full min-w-0 sm:h-96">
        <ResponsiveContainer
          width="100%"
          height="100%"
        >
          <BarChart
            data={bins}
            barGap={1}
            margin={{
              top: 12,
              right: 12,
              bottom: 8,
              left: 0,
            }}
          >
            <CartesianGrid
              stroke="var(--color-border)"
              strokeDasharray="3 4"
              vertical={false}
            />

            <XAxis
              {...axisStyle}
              dataKey="index"
              interval="preserveStartEnd"
              minTickGap={25}
              tickFormatter={(value) =>
                formatNumber(
                  bins[Number(value)]?.center,
                  3,
                )
              }
            />

            <YAxis
              {...axisStyle}
              allowDecimals={false}
              width={40}
            />

            <Tooltip
              contentStyle={tooltipStyle}
              labelFormatter={(value) => {
                const bin = bins[Number(value)]

                if (!bin) {
                  return ''
                }

                return `${formatNumber(
                  bin.lower,
                  6,
                )} – ${formatNumber(
                  bin.upper,
                  6,
                )}`
              }}
              formatter={(value) =>
                `${formatNumber(
                  typeof value === 'number'
                    ? value
                    : null,
                  0,
                )} observasi`
              }
            />

            {visibleSeries.map((item) => (
              <Bar
                key={item.id}
                dataKey={item.id}
                name={item.label}
                fill={item.color}
                fillOpacity={0.85}
                isAnimationActive={false}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-2 text-center text-xs text-muted-foreground">
        Sumbu X: residual (log-return)
      </p>

      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        Residual dikelompokkan ke dalam 20 interval
        dengan lebar yang sama. Seluruh model memakai
        batas interval yang sama agar distribusinya
        dapat dibandingkan.
      </p>
    </>
  )
}

// LR coefficients and RF feature importance

export function FeatureImportanceChart({
  data,
}: {
  data: EvaluationFeaturesResponse
}) {
  const isLinearRegression =
    data.sort_by === 'lr'

  const valueKey = isLinearRegression
    ? 'abs_lr_coefficient'
    : 'rf_importance'

  const valueLabel = isLinearRegression
    ? 'Magnitudo koefisien LR'
    : 'RF feature importance'

  const features = [...data.features].sort(
    (first, second) =>
      first.rank - second.rank,
  )

  if (features.length === 0) {
    return (
      <RequestFeedback
        kind="empty"
        message="Data fitur model tidak tersedia."
      />
    )
  }

  return (
    <>
      <div className="max-h-[560px] overflow-y-auto">
        <div
          className="w-full min-w-0"
          style={{
            height: Math.max(
              240,
              features.length * 32 + 40,
            ),
          }}
        >
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <BarChart
              data={features}
              layout="vertical"
              margin={{
                top: 8,
                right: 20,
                bottom: 8,
                left: 0,
              }}
            >
              <CartesianGrid
                stroke="var(--color-border)"
                strokeDasharray="3 4"
                horizontal={false}
              />

              <XAxis
                {...axisStyle}
                type="number"
                domain={[0, 'auto']}
                tickFormatter={(value) =>
                  formatNumber(Number(value), 4)
                }
              />

              <YAxis
                {...axisStyle}
                type="category"
                dataKey="feature"
                width={140}
                interval={0}
                tickFormatter={(value) => {
                  const name = String(value)

                  return name.length > 20
                    ? `${name.slice(0, 18)}…`
                    : name
                }}
              />

              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value) =>
                  formatNumber(
                    typeof value === 'number'
                      ? value
                      : null,
                    6,
                  )
                }
              />

              <Bar
                dataKey={valueKey}
                name={valueLabel}
                fill={
                  isLinearRegression
                    ? 'var(--color-chart-1)'
                    : 'var(--color-chart-2)'
                }
                barSize={18}
                radius={[0, 4, 4, 0]}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        {isLinearRegression
          ? 'Grafik menggunakan nilai absolut koefisien Linear Regression. Tanda positif atau negatif tetap tersedia pada tabel detail.'
          : 'Grafik menggunakan nilai feature importance Random Forest yang dikembalikan backend.'}
      </p>
    </>
  )
}