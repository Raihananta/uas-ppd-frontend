import type {
  EvaluationPredictionRow,
  EvaluationPredictionsQuery,
} from '../api/types'

export type DiagnosticModel = NonNullable<
  EvaluationPredictionsQuery['model']
>

export const evaluationModels = [
  {
    id: 'lr',
    label: 'Linear Regression',
    color: 'var(--color-chart-1)',
    predictionKey: 'pred_lr',
    residualKey: 'residual_lr',
  },
  {
    id: 'rf',
    label: 'Random Forest',
    color: 'var(--color-chart-2)',
    predictionKey: 'pred_rf',
    residualKey: 'residual_rf',
  },
  {
    id: 'mlp',
    label: 'MLP',
    color: 'var(--color-chart-3)',
    predictionKey: 'pred_mlp',
    residualKey: 'residual_mlp',
  },
] as const

type EvaluationModel =
  (typeof evaluationModels)[number]

export interface ScatterPoint {
  country: string
  date: string
  model: string
  actual: number
  predicted: number
}

export interface DiagnosticSeries {
  id: EvaluationModel['id']
  label: string
  color: string
  points: ScatterPoint[]
  residuals: number[]
}

export function isFiniteNumber(
  value: unknown,
): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value)
  )
}

export function buildDiagnosticSeries(
  records: EvaluationPredictionRow[],
  model: DiagnosticModel,
): DiagnosticSeries[] {
  return evaluationModels
    .filter(
      (item) =>
        model === 'all' || item.id === model,
    )
    .map((item) => {
      const points: ScatterPoint[] = []
      const residuals: number[] = []

      for (const record of records) {
        const predicted = record[item.predictionKey]
        const residual = record[item.residualKey]

        if (
          isFiniteNumber(record.ret_next) &&
          isFiniteNumber(predicted)
        ) {
          points.push({
            country: record.country,
            date: record.date,
            model: item.label,
            actual: record.ret_next,
            predicted,
          })
        }

        if (isFiniteNumber(residual)) {
          residuals.push(residual)
        }
      }

      return {
        id: item.id,
        label: item.label,
        color: item.color,
        points,
        residuals,
      }
    })
}

export function getModelLabel(model: string): string {
  const normalized = model
    .toLowerCase()
    .replace(/^residual_/, '')

  return (
    evaluationModels.find(
      (item) => item.id === normalized,
    )?.label ?? model
  )
}

export interface HistogramBin {
  index: number
  lower: number
  upper: number
  center: number
  lr: number
  rf: number
  mlp: number
}

export function buildResidualHistogram(
  series: DiagnosticSeries[],
  binCount = 20,
): HistogramBin[] {
  const values = series.flatMap(
    (item) => item.residuals,
  )

  if (values.length === 0) {
    return []
  }

  let minimum = Math.min(...values)
  let maximum = Math.max(...values)

  // Give identical residual values a non-zero range.
  if (minimum === maximum) {
    const padding = Math.max(
      Math.abs(minimum) * 0.05,
      0.001,
    )

    minimum -= padding
    maximum += padding
  }

  const width = (maximum - minimum) / binCount

  const bins: HistogramBin[] = Array.from(
    { length: binCount },
    (_, index) => ({
      index,
      lower: minimum + index * width,
      upper: minimum + (index + 1) * width,
      center: minimum + (index + 0.5) * width,
      lr: 0,
      rf: 0,
      mlp: 0,
    }),
  )

  for (const item of series) {
    for (const residual of item.residuals) {
      const index = Math.min(
        binCount - 1,
        Math.max(
          0,
          Math.floor(
            (residual - minimum) / width,
          ),
        ),
      )

      bins[index][item.id] += 1
    }
  }

  return bins
}

export function getSharedScatterDomain(
  series: DiagnosticSeries[],
): [number, number] {
  const values = series.flatMap((item) =>
    item.points.flatMap((point) => [
      point.actual,
      point.predicted,
    ]),
  )

  if (values.length === 0) {
    return [0, 1]
  }

  const minimum = Math.min(...values)
  const maximum = Math.max(...values)

  const padding =
    maximum === minimum
      ? Math.max(Math.abs(minimum) * 0.05, 0.001)
      : (maximum - minimum) * 0.05

  return [
    minimum - padding,
    maximum + padding,
  ]
}