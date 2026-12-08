import { modelOptions } from './prediction'

const historyDateFormatter = new Intl.DateTimeFormat(
  'id-ID',
  {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta',
  },
)

export function formatHistoryTime(
  value: string,
): string {
  if (!value) {
    return '—'
  }

  // Preserve timestamps without explicit timezone
  // information instead of assuming their timezone.
  if (!/(Z|[+-]\d{2}:\d{2})$/i.test(value)) {
    return value
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return '—'
  }

  return `${historyDateFormatter.format(date)} WIB`
}

export function getHistoryModelLabel(
  model: string,
): string {
  if (model === 'all') {
    return 'Perbandingan 3 Model'
  }

  return (
    modelOptions.find(
      (item) => item.value === model,
    )?.label ?? model
  )
}

export function getInputModeLabel(
  mode: string,
): string {
  if (mode === 'default_latest') {
    return 'Quick Predict'
  }

  if (mode === 'what_if') {
    return 'What-If Simulation'
  }

  return mode
}

function asRecord(
  value: unknown,
): Record<string, unknown> | null {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return null
  }

  return value as Record<string, unknown>
}

function readText(
  value: unknown,
): string | null {
  return typeof value === 'string'
    ? value
    : null
}

function readNumber(
  value: unknown,
): number | null {
  return (
    typeof value === 'number' &&
    Number.isFinite(value)
  )
    ? value
    : null
}

export function getStoredRiskDescription(
  fullResponse: unknown,
): string | null {
  const response = asRecord(fullResponse)
  const prediction = asRecord(response?.prediction)

  return readText(prediction?.risk_description)
}

export interface StoredModelResult {
  id: string
  label: string
  closeNext: number | null
  percentageChange: number | null
  riskCategory: string
  riskLabel: string
}

export function getStoredModelResults(
  fullResponse: unknown,
): StoredModelResult[] {
  const response = asRecord(fullResponse)

  const models = asRecord(response?.all_models)

  if (!models) {
    return []
  }

  return Object.entries(models).flatMap(
    ([id, value]) => {
      const model = asRecord(value)

      if (!model) {
        return []
      }

      return [
        {
          id,
          label:
            readText(model.model_label) ??
            getHistoryModelLabel(id),
          closeNext: readNumber(
            model.close_next_pred,
          ),
          percentageChange: readNumber(
            model.pred_pct_change,
          ),
          riskCategory:
            readText(model.risk_category) ?? '',
          riskLabel:
            readText(model.risk_label_ui) ?? '—',
        },
      ]
    },
  )
}