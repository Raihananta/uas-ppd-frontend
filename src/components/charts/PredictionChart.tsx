import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import type {
  PredictResponse,
  RecentHistoryPoint,
} from '../../api/types'

import {
  formatCompactNumber,
  formatMonth,
  formatNumber,
} from '../../lib/formatters'

import { RequestFeedback } from '../RequestFeedback'

interface ChartPoint {
  time: number
  actual: number | null
  forecast: number | null
}

interface PredictionChartProps {
  result: PredictResponse
  history: RecentHistoryPoint[]
}

export default function PredictionChart({
  result,
  history,
}: PredictionChartProps) {
  const inputTime = Date.parse(result.input_used.date)
  const targetTime = Date.parse(result.target_date)

  if (
    !Number.isFinite(inputTime) ||
    !Number.isFinite(targetTime)
  ) {
    return (
      <RequestFeedback
        kind="error"
        message="Tanggal hasil prediksi tidak valid."
      />
    )
  }

  const rows = new Map<number, ChartPoint>()

  function getRow(time: number): ChartPoint {
    return (
      rows.get(time) ?? {
        time,
        actual: null,
        forecast: null,
      }
    )
  }

  // Keep actual historical observations unchanged.
  for (const item of history) {
    const time = Date.parse(item.date)

    if (
      !Number.isFinite(time) ||
      time > inputTime ||
      !Number.isFinite(item.close)
    ) {
      continue
    }

    rows.set(time, {
      ...getRow(time),
      actual: item.close,
    })
  }

  // Forecast starts from the actual input used by the model.
  rows.set(inputTime, {
    ...getRow(inputTime),
    forecast: result.input_used.close,
  })

  // Forecast ends at the backend-generated predicted value.
  rows.set(targetTime, {
    ...getRow(targetTime),
    forecast: result.prediction.close_next_pred,
  })

  const points = [...rows.values()].sort(
    (first, second) => first.time - second.time,
  )

  const actualCount = points.filter(
    (point) => point.actual != null,
  ).length

  const isWhatIf = result.input_mode === 'what_if'

  const forecastColor = isWhatIf
    ? 'var(--color-chart-3)'
    : 'var(--color-chart-2)'

  return (
    <div className="min-w-0">
      <div className="mb-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <span
            className="size-2.5 rounded-full bg-chart-1"
            aria-hidden="true"
          />

          Historis aktual
        </div>

        <div className="flex items-center gap-2">
          <span
            className="size-2.5 rounded-full"
            style={{ backgroundColor: forecastColor }}
            aria-hidden="true"
          />

          {isWhatIf
            ? 'Input skenario dan prediksi'
            : 'Prediksi model'}
        </div>
      </div>

      <div className="h-64 w-full min-w-0 sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={points}
            margin={{
              top: 12,
              right: 14,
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
              dataKey="time"
              type="number"
              scale="time"
              domain={['dataMin', 'dataMax']}
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 11,
                fill: 'var(--color-muted-foreground)',
              }}
              tickFormatter={(value) =>
                formatMonth(Number(value))
              }
              minTickGap={30}
              tickMargin={10}
            />

            <YAxis
              domain={['auto', 'auto']}
              axisLine={false}
              tickLine={false}
              width={55}
              tick={{
                fontSize: 11,
                fill: 'var(--color-muted-foreground)',
              }}
              tickFormatter={(value) =>
                formatCompactNumber(Number(value))
              }
            />

            <Tooltip
              contentStyle={{
                borderRadius: 8,
                backgroundColor: 'var(--color-card)',
                borderColor: 'var(--color-border)',
                fontSize: 12,
              }}
              labelFormatter={(value) =>
                formatMonth(Number(value))
              }
              formatter={(value) =>
                formatNumber(
                  typeof value === 'number' ? value : null,
                  4,
                )
              }
            />

            <Line
              type="linear"
              dataKey="actual"
              name="Close historis aktual"
              stroke="var(--color-chart-1)"
              strokeWidth={2}
              dot={actualCount === 1}
              activeDot={{ r: 4 }}
              connectNulls={false}
              isAnimationActive={false}
            />

            <Line
              type="linear"
              dataKey="forecast"
              name={
                isWhatIf
                  ? 'Close skenario / prediksi'
                  : 'Close input / prediksi'
              }
              stroke={forecastColor}
              strokeWidth={2}
              strokeDasharray="6 4"
              dot={{ r: 4 }}
              activeDot={{ r: 5 }}
              connectNulls={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        {actualCount} observasi historis tersedia.
        Garis putus-putus menunjukkan hasil prediksi model,
        bukan observasi harga aktual pada bulan target.
      </p>

      {isWhatIf && (
        <p className="mt-2 rounded-lg bg-warning-soft p-3 text-xs leading-relaxed text-warning">
          Titik awal garis prediksi menggunakan Close dari
          input skenario. Data historis aktual tidak diubah.
        </p>
      )}
    </div>
  )
}