import { apiRequest } from './client'

import type {
  HealthResponse,
  CountryListResponse,
  CountryHistoryResponse,
  EDASummaryResponse,
  EDACompareResponse,
  PredictRequest,
  PredictResponse,
  EvaluationMetricsResponse,
  EvaluationPredictionsResponse,
  EvaluationFeaturesResponse,
  PredictionHistoryListResponse,
  PredictionHistoryDetail,
  DeleteResponse,
  CountriesQuery,
  CountryHistoryQuery,
  EDASummaryQuery,
  EDACompareQuery,
  EvaluationMetricsQuery,
  EvaluationPredictionsQuery,
  EvaluationFeaturesQuery,
  PredictionHistoryQuery,
} from './types'

// ============================================
// SYSTEM
// ============================================

// GET /health
export function getHealth(signal?: AbortSignal) {
  return apiRequest<HealthResponse>('/health', {
    signal,
  })
}

// ============================================
// COUNTRIES
// ============================================

// GET /countries
export function getCountries(
  query: CountriesQuery = {},
  signal?: AbortSignal,
) {
  return apiRequest<CountryListResponse>('/countries', {
    query,
    signal,
  })
}

// GET /countries/{country}/history
export function getCountryHistory(
  country: string,
  query: CountryHistoryQuery = {},
  signal?: AbortSignal,
) {
  return apiRequest<CountryHistoryResponse>(
    `/countries/${encodeURIComponent(country)}/history`,
    {
      query,
      signal,
    },
  )
}

// ============================================
// EXPLORATORY DATA ANALYSIS
// ============================================

// GET /eda/summary
export function getEDASummary(
  query: EDASummaryQuery = {},
  signal?: AbortSignal,
) {
  return apiRequest<EDASummaryResponse>('/eda/summary', {
    query,
    signal,
  })
}

// GET /eda/compare
export function compareCountries(
  query: EDACompareQuery,
  signal?: AbortSignal,
) {
  return apiRequest<EDACompareResponse>('/eda/compare', {
    query,
    signal,
  })
}

// ============================================
// PREDICTION
// ============================================

// POST /predict
export function predictPrice(payload: PredictRequest) {
  return apiRequest<PredictResponse>('/predict', {
    method: 'POST',
    body: payload,
  })
}

// ============================================
// MODEL EVALUATION
// ============================================

// GET /evaluation/metrics
export function getEvaluationMetrics(
  query: EvaluationMetricsQuery = {},
  signal?: AbortSignal,
) {
  return apiRequest<EvaluationMetricsResponse>(
    '/evaluation/metrics',
    {
      query,
      signal,
    },
  )
}

// GET /evaluation/predictions
export function getEvaluationPredictions(
  query: EvaluationPredictionsQuery = {},
  signal?: AbortSignal,
) {
  return apiRequest<EvaluationPredictionsResponse>(
    '/evaluation/predictions',
    {
      query,
      signal,
    },
  )
}

// GET /evaluation/features
export function getEvaluationFeatures(
  query: EvaluationFeaturesQuery = {},
  signal?: AbortSignal,
) {
  return apiRequest<EvaluationFeaturesResponse>(
    '/evaluation/features',
    {
      query,
      signal,
    },
  )
}

// ============================================
// PREDICTION HISTORY
// ============================================

// GET /predictions/history
export function getPredictionHistory(
  query: PredictionHistoryQuery = {},
  signal?: AbortSignal,
) {
  return apiRequest<PredictionHistoryListResponse>(
    '/predictions/history',
    {
      query,
      signal,
    },
  )
}

// GET /predictions/history/{prediction_id}
export function getPredictionHistoryDetail(
  predictionId: string,
  signal?: AbortSignal,
) {
  return apiRequest<PredictionHistoryDetail>(
    `/predictions/history/${encodeURIComponent(predictionId)}`,
    {
      signal,
    },
  )
}

// DELETE /predictions/history/{prediction_id}
export function deletePredictionHistory(
  predictionId: string,
) {
  return apiRequest<DeleteResponse>(
    `/predictions/history/${encodeURIComponent(predictionId)}`,
    {
      method: 'DELETE',
    },
  )
}