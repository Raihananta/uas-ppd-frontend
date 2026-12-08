import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import type {
  CountrySummary,
  EDACompareResponse,
  OHLCBar,
} from '../../api/types'

import {
  formatCompactNumber,
  formatMonth,
  formatNumber,
  formatPercent,
} from '../../lib/formatters'

import { RequestFeedback } from '../RequestFeedback'

const chartColors = [
  'var(--color-chart-1)',
  'var(--color-chart-2)',
  'var(--color-chart-3)',
  'var(--color-chart-4)',
  'var(--color-chart-5)',
  'var(--color-chart-6)',
]

const axisStyle = {
  tick: {
    fill: 'var(--color-muted-foreground)',
    fontSize: 11,
  },
  axisLine: false,
  tickLine: false,
}

const tooltipStyle = {
  borderRadius: 8,
  borderColor: 'var(--color-border)',
  backgroundColor: 'var(--color-card)',
  fontSize: 12,
}

// Historical price visualization

export function HistoricalPriceChart({
  history,
}: {
  history: OHLCBar[]
}) {
  const points = history
    .map((item) => ({
      time: Date.parse(item.date),
      close: item.close,
    }))
    .sort((a, b) => a.time - b.time)

  if (points.length === 0) {
    return <RequestFeedback kind="empty" />
  }

  return (
    <div className="h-72 w-full min-w-0 sm:h-80">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={points}
          margin={{
            top: 12,
            right: 12,
            left: 0,
            bottom: 8,
          }}
        >
          <CartesianGrid
            stroke="var(--color-border)"
            strokeDasharray="3 4"
            vertical={false}
          />

          <XAxis
            {...axisStyle}
            dataKey="time"
            type="number"
            scale="time"
            domain={['dataMin', 'dataMax']}
            tickFormatter={(value) => formatMonth(Number(value))}
            minTickGap={30}
            tickMargin={10}
          />

          <YAxis
            {...axisStyle}
            domain={['auto', 'auto']}
            tickFormatter={formatCompactNumber}
            width={58}
          />

          <Tooltip
            contentStyle={tooltipStyle}
            labelFormatter={(value) => formatMonth(Number(value))}
            formatter={(value) =>
              formatNumber(
                typeof value === 'number' ? value : null,
              )
            }
          />

          <Line
            type="linear"
            dataKey="close"
            name="Indeks Close"
            stroke={chartColors[0]}
            strokeWidth={2}
            dot={points.length === 1}
            activeDot={{ r: 4 }}
            connectNulls={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

// Annual food price volatility

export function VolatilityChart({
  countries,
}: {
  countries: CountrySummary[]
}) {
  const points = countries
    .filter(
      (item) =>
        typeof item.average_annualized_food_volatility ===
        'number',
    )
    .map((item) => ({
      country: item.country,
      volatility: item.average_annualized_food_volatility,
    }))

  if (points.length === 0) {
    return <RequestFeedback kind="empty" />
  }

  return (
    <div
      className="w-full min-w-0"
      style={{ height: Math.max(240, points.length * 46) }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={points}
          layout="vertical"
          margin={{
            top: 8,
            right: 16,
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
            tickFormatter={(value) =>
              `${formatCompactNumber(Number(value))}%`
            }
          />

          <YAxis
            {...axisStyle}
            type="category"
            dataKey="country"
            width={120}
            tickFormatter={(value) =>
              String(value).length > 18
                ? `${String(value).slice(0, 16)}…`
                : String(value)
            }
          />

          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value) =>
              formatPercent(
                typeof value === 'number' ? value : null,
              )
            }
          />

          <Bar
            dataKey="volatility"
            name="Volatilitas tahunan"
            fill={chartColors[0]}
            radius={[0, 4, 4, 0]}
            barSize={22}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

// Multi-country price comparison

export function CountryComparisonChart({
  data,
}: {
  data: EDACompareResponse
}) {
  const rowsByDate = new Map<
    number,
    Record<string, number | null>
  >()

  data.series.forEach((series, index) => {
    const seriesKey = `series_${index}`

    for (const point of series.points) {
      const time = Date.parse(point.date)

      if (!Number.isFinite(time)) {
        continue
      }

      const row = rowsByDate.get(time) ?? { time }

      row[seriesKey] = point.value ?? null

      rowsByDate.set(time, row)
    }
  })

  const points = [...rowsByDate.entries()]
    .sort(([first], [second]) => first - second)
    .map(([, row]) => row)

  const hasValues = data.series.some((series) =>
    series.points.some((point) => point.value != null),
  )

  if (points.length === 0 || !hasValues) {
    return (
      <RequestFeedback
        kind="empty"
        message="Tidak ada data perbandingan untuk periode dan metrik yang dipilih."
      />
    )
  }

  const isPercentage = data.metric === 'mom_pct'

  const emptyCountries = data.series
    .filter((series) =>
      series.points.every((point) => point.value == null),
    )
    .map((series) => series.country)

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-x-5 gap-y-2">
        {data.series.map((series, index) => (
          <div
            key={series.country}
            className="flex items-center gap-2 text-xs text-muted-foreground"
          >
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{
                backgroundColor:
                  chartColors[index % chartColors.length],
              }}
              aria-hidden="true"
            />

            {series.country}
            {data.metric === 'close' && series.currency
              ? ` (${series.currency})`
              : ''}
          </div>
        ))}
      </div>

      <div className="h-80 w-full min-w-0 sm:h-96">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={points}
            margin={{
              top: 12,
              right: 12,
              left: 0,
              bottom: 8,
            }}
          >
            <CartesianGrid
              stroke="var(--color-border)"
              strokeDasharray="3 4"
              vertical={false}
            />

            <XAxis
              {...axisStyle}
              dataKey="time"
              type="number"
              scale="time"
              domain={['dataMin', 'dataMax']}
              tickFormatter={(value) =>
                formatMonth(Number(value))
              }
              minTickGap={30}
              tickMargin={10}
            />

            <YAxis
              {...axisStyle}
              domain={['auto', 'auto']}
              width={65}
              tickFormatter={(value) =>
                `${formatCompactNumber(Number(value))}${isPercentage ? '%' : ''}`
              }
            />

            <Tooltip
              contentStyle={tooltipStyle}
              labelFormatter={(value) =>
                formatMonth(Number(value))
              }
              formatter={(value) => {
                const number =
                  typeof value === 'number' ? value : null

                return isPercentage
                  ? formatPercent(number)
                  : formatNumber(number)
              }}
            />

            {data.metric === 'normalized_100' && (
              <ReferenceLine
                y={100}
                stroke="var(--color-muted-foreground)"
                strokeDasharray="4 4"
              />
            )}

            {data.metric === 'mom_pct' && (
              <ReferenceLine
                y={0}
                stroke="var(--color-muted-foreground)"
                strokeDasharray="4 4"
              />
            )}

            {data.series.map((series, index) => (
              <Line
                key={series.country}
                type="linear"
                dataKey={`series_${index}`}
                name={series.country}
                stroke={
                  chartColors[index % chartColors.length]
                }
                strokeWidth={2}
                dot={
                  series.points.filter(
                    (point) => point.value != null,
                  ).length === 1
                }
                activeDot={{ r: 4 }}
                connectNulls={false}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {emptyCountries.length > 0 && (
        <p className="mt-3 text-xs text-muted-foreground">
          Data tidak tersedia: {emptyCountries.join(', ')}.
        </p>
      )}
    </>
  )
}