import type { components, paths } from './schema.generated'

type Schemas = components['schemas']

// System
export type HealthResponse = Schemas['HealthResponse']

// Countries
export type CountrySummary = Schemas['CountrySummary']
export type CountryListResponse = Schemas['CountryListResponse']
export type CountryHistoryResponse = Schemas['CountryHistoryResponse']
export type OHLCBar = Schemas['OHLCBar']

// Exploratory data analysis
export type EDASummaryResponse = Schemas['EDASummaryResponse']
export type EDACompareResponse = Schemas['EDACompareResponse']
export type ComparePoint = Schemas['ComparePoint']
export type CountryCompareSeries = Schemas['CountryCompareSeries']

// Prediction
export type PredictResponse = Schemas['PredictResponse']
export type SingleModelPrediction = Schemas['SingleModelPrediction']
export type OHLCInput = Schemas['OHLCInput']
export type InputUsedOHLC = Schemas['InputUsedOHLC']
export type RecentHistoryPoint = Schemas['RecentHistoryPoint']

export type ModelName = SingleModelPrediction['model']
export type ModelSelection = PredictResponse['model_requested']
export type RiskCategory = SingleModelPrediction['risk_category']
export type RiskLabel = SingleModelPrediction['risk_label_ui']

export type PredictRequest = Omit<
  Schemas['PredictRequest'],
  'model_name'
> & {
  model_name?: ModelSelection
}

// Evaluation
export type EvaluationMetricsResponse =
  Schemas['EvaluationMetricsResponse']

export type EvaluationPredictionsResponse =
  Schemas['EvaluationPredictionsResponse']

export type EvaluationFeaturesResponse =
  Schemas['EvaluationFeaturesResponse']

export type MetricRecord = Schemas['MetricRecord']
export type EvaluationPredictionRow =
  Schemas['EvaluationPredictionRow']

export type FeatureImportanceItem =
  Schemas['FeatureImportanceItem']

export type ResidualStats = Schemas['ResidualStats']

// Prediction history
export type PredictionHistoryItem =
  Schemas['PredictionHistoryItem']

export type PredictionHistoryDetail =
  Schemas['PredictionHistoryDetail']

export type PredictionHistoryListResponse =
  Schemas['PredictionHistoryListResponse']

export type PaginationMeta = Schemas['PaginationMeta']
export type DeleteResponse = Schemas['DeleteResponse']

// API errors
export type ErrorResponse = Schemas['ErrorResponse']
export type HTTPValidationError = Schemas['HTTPValidationError']

// Query parameters
export type CountriesQuery = NonNullable<
  paths['/api/v1/countries']['get']['parameters']['query']
>

export type CountryHistoryQuery = NonNullable<
  paths['/api/v1/countries/{country}/history']['get']['parameters']['query']
>

export type EDASummaryQuery = NonNullable<
  paths['/api/v1/eda/summary']['get']['parameters']['query']
>

export type EDACompareQuery = NonNullable<
  paths['/api/v1/eda/compare']['get']['parameters']['query']
>

export type EvaluationMetricsQuery = NonNullable<
  paths['/api/v1/evaluation/metrics']['get']['parameters']['query']
>

export type EvaluationPredictionsQuery = NonNullable<
  paths['/api/v1/evaluation/predictions']['get']['parameters']['query']
>

export type EvaluationFeaturesQuery = NonNullable<
  paths['/api/v1/evaluation/features']['get']['parameters']['query']
>

export type PredictionHistoryQuery = NonNullable<
  paths['/api/v1/predictions/history']['get']['parameters']['query']
>
