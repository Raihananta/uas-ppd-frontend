import type {
  ModelSelection,
  OHLCBar,
  OHLCInput,
} from '../api/types'

export const modelOptions: {
  value: ModelSelection
  label: string
}[] = [
  { value: 'lr', label: 'Linear Regression' },
  { value: 'rf', label: 'Random Forest' },
  { value: 'mlp', label: 'Multilayer Perceptron (MLP)' },
  { value: 'all', label: 'Semua Model' },
]

export const ohlcFields = [
  { key: 'open', label: 'Open' },
  { key: 'high', label: 'High' },
  { key: 'low', label: 'Low' },
  { key: 'close', label: 'Close' },
] as const

export type OHLCField = (typeof ohlcFields)[number]['key']

export type OHLCDraft = Record<OHLCField, string> & {
  date: string
}

export type OHLCValidationErrors = Partial<
  Record<keyof OHLCDraft, string>
>

export function createOHLCDraft(
  observation: OHLCBar,
): OHLCDraft {
  return {
    date: observation.date,
    open: String(observation.open),
    high: String(observation.high),
    low: String(observation.low),
    close: String(observation.close),
  }
}

type ValidationResult =
  | {
      valid: true
      data: OHLCInput
    }
  | {
      valid: false
      errors: OHLCValidationErrors
    }

export function validateOHLC(
  draft: OHLCDraft,
): ValidationResult {
  const errors: OHLCValidationErrors = {}

  const values = {
    open: Number(draft.open),
    high: Number(draft.high),
    low: Number(draft.low),
    close: Number(draft.close),
  }

  for (const { key, label } of ohlcFields) {
    if (
      draft[key].trim() === '' ||
      !Number.isFinite(values[key])
    ) {
      errors[key] = `${label} harus berupa angka yang valid.`
    } else if (values[key] < 0.05) {
      errors[key] = `${label} minimal 0,05.`
    }
  }

  if (draft.date) {
    const date = new Date(draft.date)

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(draft.date) ||
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== draft.date
    ) {
      errors.date = 'Tanggal observasi tidak valid.'
    }
  }

  if (!errors.low && !errors.high) {
    if (values.low > values.high) {
      errors.low = 'Low tidak boleh melebihi High.'
    }
  }

  if (!errors.low && !errors.high && !errors.open) {
    if (
      values.open < values.low ||
      values.open > values.high
    ) {
      errors.open =
        'Open harus berada di antara Low dan High.'
    }
  }

  if (!errors.low && !errors.high && !errors.close) {
    if (
      values.close < values.low ||
      values.close > values.high
    ) {
      errors.close =
        'Close harus berada di antara Low dan High.'
    }
  }

  if (Object.keys(errors).length > 0) {
    return {
      valid: false,
      errors,
    }
  }

  return {
    valid: true,
    data: {
      ...values,
      date: draft.date || null,
    },
  }
}