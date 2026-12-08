# API Integration

[Back to README](../README.md)

## Backend Integration

The frontend communicates with the separately maintained FastAPI backend through HTTP requests and JSON responses.

Both services must be running to use API-integrated functionality during local development.

### Local Development Addresses

| Service | URL |
| --- | --- |
| Frontend | `http://localhost:5173` |
| Backend | `http://127.0.0.1:8000` |
| API base URL | `http://127.0.0.1:8000/api/v1` |
| Swagger UI | `http://127.0.0.1:8000/docs` |
| ReDoc | `http://127.0.0.1:8000/redoc` |
| OpenAPI schema | `http://127.0.0.1:8000/openapi.json` |
| Health check | `http://127.0.0.1:8000/api/v1/health` |

### Initial Backend Verification

The backend was successfully started in a local Python 3.12 environment.

The initial health response confirmed:

| Component | Result |
| --- | --- |
| API version | 1.0.0 |
| API status | OK |
| Available countries | 25 |
| Historical observations | 4,734 |
| Linear Regression | Loaded |
| Random Forest | Loaded |
| Multilayer Perceptron | Loaded |
| Database connection | Connected |

Verify backend availability:

```bash
curl -fsS http://127.0.0.1:8000/api/v1/health
```

The informational root endpoint has also been verified:

```bash
curl -fsS http://127.0.0.1:8000/
```

These results represent the initial verified local backend environment, not a guarantee of current backend availability.

## Backend Health Status

The shared application layout consumes `GET /health`.

| State | Display Label | Meaning |
| --- | --- | --- |
| Checking | Memeriksa koneksi API... | Request is pending |
| Online | API terhubung | Backend reports OK, required models are loaded, and database is connected |
| Degraded | API perlu diperiksa | Backend responds but does not satisfy all health requirements |
| Offline | API tidak terhubung | Health request or response processing fails |

The health check is managed by `useBackendHealth` and shared between desktop and mobile navigation.

Health is checked when the application layout is mounted. Continuous polling is not implemented.

Refresh the application to perform another health check.

## OpenAPI Contract and Type Generation

The frontend uses an exported snapshot of the backend OpenAPI 3.1 schema.

| File | Purpose |
| --- | --- |
| `docs/openapi.json` | Backend API contract snapshot |
| `src/api/schema.generated.ts` | Automatically generated TypeScript definitions |
| `src/api/types.ts` | Application-friendly API type aliases |
| `src/api/services.ts` | Typed endpoint service functions |
| `src/api/client.ts` | Centralized HTTP request handling |

The initial OpenAPI snapshot was exported directly from the running backend.

### Updating the Contract

When the backend API contract changes, export the updated schema:

```bash
curl -fsS http://127.0.0.1:8000/openapi.json \
  -o docs/openapi.json
```

Regenerate TypeScript definitions:

```bash
npm run api:generate
```

Verify compatibility:

```bash
npm run lint && npm run build
```

Review request parameters, service functions, response consumers, and affected application features.

Commit the updated schema and generated definitions together.

Do not manually edit `src/api/schema.generated.ts`.

### Generation Tooling

Type generation uses `openapi-typescript` version 7.13.0 through an isolated npm execution environment with TypeScript 5.9.3.

The generation command is defined in `package.json`.

An internet connection or previously cached generator packages may be required.

Type generation is not required during normal installation, build, or deployment because the generated definitions are committed.

### Type Safety

Generated TypeScript definitions provide compile-time checking for API requests, responses, query parameters, model selections, risk categories, pagination, and nullable fields.

They do not provide complete runtime response validation.

Application code must continue to handle unexpected responses, missing optional fields, network failures, and backend validation errors.

## API Client Architecture

The centralized HTTP client handles:

- Environment-based API URL configuration.
- Endpoint URL construction.
- Query parameter serialization.
- HTTP request configuration.
- JSON request and response handling.
- HTTP status validation.
- Backend error message extraction.
- Network error handling.
- Request cancellation through AbortController.

The custom `ApiError` class retains the HTTP status and response payload.

Original error causes are preserved when applicable.

The client supports custom backend error responses and standard FastAPI validation errors.

### Read Operations

`useApiQuery` manages GET request state, cancellation, and manual retry.

Parameter-dependent request functions use stable references where appropriate.

`QueryView` and `RequestFeedback` render loading, success, empty, error, and idle states.

React StrictMode may cause an initial cancelled GET request during development. A cancelled request followed by a successful equivalent request is not necessarily a defect.

### Mutation Operations

POST and DELETE operations are initiated by explicit user actions.

The prediction form and deletion confirmation use request-in-flight guards to prevent repeated submissions.

Failed mutations are not automatically retried.

A network failure does not always prove that a backend operation failed. When persistence or deletion is uncertain, refresh the history list before repeating the operation.

## Endpoint Reference and Integration Status

All endpoint paths below are relative to `/api/v1`.

| Method | Endpoint | Service Function | UI Consumer | Integration |
| --- | --- | --- | --- | --- |
| GET | `/health` | `getHealth()` | Shared layout | Integrated |
| GET | `/countries` | `getCountries()` | Dashboard, Prediction, Evaluation, History | Integrated |
| GET | `/countries/{country}/history` | `getCountryHistory()` | Dashboard, What-If prediction chart | Integrated |
| GET | `/eda/summary` | `getEDASummary()` | Dashboard | Integrated |
| GET | `/eda/compare` | `compareCountries()` | Dashboard | Integrated |
| POST | `/predict` | `predictPrice()` | Prediction | Integrated |
| GET | `/evaluation/metrics` | `getEvaluationMetrics()` | Evaluation | Integrated |
| GET | `/evaluation/predictions` | `getEvaluationPredictions()` | Evaluation diagnostics | Integrated |
| GET | `/evaluation/features` | `getEvaluationFeatures()` | Evaluation feature analysis | Integrated |
| GET | `/predictions/history` | `getPredictionHistory()` | History list | Integrated |
| GET | `/predictions/history/{prediction_id}` | `getPredictionHistoryDetail()` | History detail dialog | Integrated |
| DELETE | `/predictions/history/{prediction_id}` | `deletePredictionHistory()` | History deletion dialog | Integrated |

### Integration Summary

| API Group | Operations | Service Functions | UI Integration |
| --- | --- | --- | --- |
| System | 1 | 1/1 | 1/1 |
| Countries and EDA | 4 | 4/4 | 4/4 |
| Prediction | 1 | 1/1 | 1/1 |
| Evaluation | 3 | 3/3 | 3/3 |
| Prediction History | 3 | 3/3 | 3/3 |
| **Total** | **12** | **12/12** | **12/12** |

The informational `GET /` endpoint is outside the application operation count.

All 12 service functions and their UI consumers have been implemented.

Integration status describes implemented request and response consumers. It does not indicate that every operation and acceptance scenario has passed comprehensive QA.

The backend OpenAPI schema remains authoritative for exact field definitions and validation constraints.

## Countries and EDA Integration

### Country List

```text
GET /api/v1/countries
```

The endpoint provides country names, metadata, historical indicators, spike thresholds, and latest OHLC observations.

The application requests country options sorted by name in ascending order.

Important fields include:

- `countries`
- `country`
- `iso3`
- `currency`
- `average_annualized_food_inflation`
- `average_annualized_food_volatility`
- `spike_threshold`
- `spike_threshold_pct`
- `observations_count`
- `latest_ohlc`

Canonical country values must originate from the backend.

### Historical Observations

```text
GET /api/v1/countries/{country}/history
```

| Parameter | Purpose |
| --- | --- |
| `start_date` | Optional beginning of the observation period |
| `end_date` | Optional end of the observation period |
| `last_n_months` | Limit to recent observations |

The Dashboard supports all observations and 12, 36, or 60 recent observations.

The What-If prediction chart requests up to 12 original historical observations ending at the effective input date.

Country names are URL-encoded in the endpoint path.

Historical Close values originate from `history[].close`.

### EDA Summary

```text
GET /api/v1/eda/summary?top_volatile=5
```

The Dashboard uses the response for:

- Dataset country count.
- Historical observation count.
- Dataset date range.
- Volatility rankings.
- Most stable country information.
- Extreme inflation country profiles.

The frontend does not independently calculate dataset statistics.

### Country Comparison

```text
GET /api/v1/eda/compare
```

| Parameter | Purpose |
| --- | --- |
| `countries` | Comma-separated canonical country names |
| `metric` | Comparison metric |
| `start_date` | Optional start date |
| `end_date` | Optional end date |

Supported metrics are `normalized_100`, `mom_pct`, and `close`.

Comparison supports up to six compatible countries.

The frontend aligns returned series by observation date. Missing comparison points remain unavailable rather than being converted to zero.

See the documented limitation for canonical country names containing commas.

## Prediction Integration

```text
POST /api/v1/predict
```

The backend performs machine learning inference, risk classification, and optional history persistence.

### Request Fields

| Field | Purpose |
| --- | --- |
| `country` | Selected canonical country name |
| `model_name` | Requested model |
| `latest_data` | Optional custom OHLC observation |
| `scenario_note` | Optional note, maximum 300 characters |
| `save_history` | Enable or disable backend persistence |
| `include_recent_history` | Include recent historical observations |
| `include_features` | Include engineered feature details |

Supported model identifiers are `lr`, `rf`, `mlp`, and `all`.

The current interface requests recent history and does not request engineered feature details.

### Quick Predict

Quick Predict omits `latest_data` so the backend selects the latest available historical observation.

Example request for QA:

```json
{
  "country": "Afghanistan",
  "model_name": "lr",
  "scenario_note": null,
  "save_history": false,
  "include_recent_history": true,
  "include_features": false
}
```

### What-If Simulation

What-If Simulation includes custom OHLC input.

Example request for QA:

```json
{
  "country": "Afghanistan",
  "model_name": "all",
  "latest_data": {
    "date": "2023-10-01",
    "open": 1.41,
    "high": 1.5,
    "low": 1.39,
    "close": 1.48
  },
  "scenario_note": "QA What-If simulation",
  "save_history": false,
  "include_recent_history": true,
  "include_features": false
}
```

These examples are documented test inputs, not hardcoded application data or fabricated prediction results.

OHLC values must be finite, at least 0.05, and satisfy the required Low, Open, Close, and High relationships.

The optional observation date follows the backend contract.

### Prediction Response Mapping

| UI Information | Response Field |
| --- | --- |
| Country | `country` |
| Input mode | `input_mode` |
| Effective OHLC values | `input_used` |
| Input period | `latest_date` |
| Prediction target | `target_date` |
| Requested model | `model_requested` |
| Primary model | `primary_model` |
| Input Close | `close_current` |
| Predicted Close | `prediction.close_next_pred` |
| Predicted percentage change | `prediction.pred_pct_change` |
| Predicted log-return | `prediction.pred_log_return` |
| Risk category | `prediction.risk_category` |
| Risk label | `prediction.risk_label_ui` |
| Risk description | `prediction.risk_description` |
| Spike indicator | `prediction.is_spike_predicted` |
| Log-return threshold | `prediction.spike_threshold` |
| Additional model results | `all_models` |
| Recent observations | `recent_history` |
| Backend latency | `latency_ms` |
| Persisted prediction identifier | `prediction_id` |

The frontend follows the backend `primary_model` when multiple models are requested.

Quick Predict uses returned recent observations for its historical chart. What-If Simulation retrieves original historical observations separately to distinguish scenario values from actual data.

### Numerical Units

Raw `spike_threshold` and `pred_log_return` values use log-return units.

The frontend converts the threshold for percentage presentation:

```typescript
const thresholdPct = Math.expm1(spikeThreshold) * 100
```

The fields `pred_pct_change` and `spike_threshold_pct` are already percentages.

Risk categories, labels, descriptions, and spike prediction indicators must not be recalculated independently by the frontend.

### Persistence

The `save_history` request option determines whether the backend should persist the prediction.

A returned `prediction_id` is used as persistence feedback.

The frontend does not maintain an independent prediction history database.

## Model Evaluation Integration

All evaluation data originates from the backend's existing model evaluation results.

### Evaluation Metrics

```text
GET /api/v1/evaluation/metrics
```

| Parameter | Supported Values |
| --- | --- |
| `split` | `all`, `Val`, `Test` |

The initial metric selection is `all`.

| UI Information | Response Field |
| --- | --- |
| Model recommendation | `recommended_model` |
| Evaluation records | `records` |
| Dataset split | `records[].split` |
| Model label | `records[].model` |
| MAE | `records[].mae_return` |
| RMSE | `records[].rmse_return` |
| R² | `records[].r2` |
| MAPE | `records[].mape_price_pct` |

The frontend displays Naive Baseline records when returned and highlights the minimum RMSE within each split.

The overall model recommendation remains sourced from the backend.

MAE and RMSE are expressed in log-return units. MAPE is already a percentage. Negative R² values must remain negative.

### Evaluation Predictions

```text
GET /api/v1/evaluation/predictions
```

| Parameter | Supported Values |
| --- | --- |
| `split` | `val`, `test` |
| `model` | `all`, `lr`, `rf`, `mlp` |
| `country` | Optional canonical country name |

The initial diagnostic selection is `test`, all models, and all countries.

The response provides evaluation records, total row count, and residual summary statistics.

### Diagnostic Field Mapping

| Model | Prediction Field | Residual Field |
| --- | --- | --- |
| Linear Regression | `pred_lr` | `residual_lr` |
| Random Forest | `pred_rf` | `residual_rf` |
| MLP | `pred_mlp` | `residual_mlp` |

The Actual vs Predicted chart uses `ret_next` as the actual log-return and the selected model prediction field as the predicted log-return.

The frontend groups existing backend residual values into 20 equal-width intervals for histogram visualization.

Missing prediction or residual values are excluded rather than converted to zero.

The residual summary table uses `residual_summary`, including mean, standard deviation, minimum, maximum, and MAE.

Country and model filters on this endpoint affect diagnostics independently of the metrics endpoint.

### Evaluation Features

```text
GET /api/v1/evaluation/features
```

| Parameter | Supported Values |
| --- | --- |
| `sort_by` | `lr`, `rf` |
| `top_n` | Integer from 1 to 43 |

The initial feature selection is `sort_by=lr` and `top_n=15`.

| UI Information | Response Field |
| --- | --- |
| Feature ranking | `features[].rank` |
| Feature name | `features[].feature` |
| Signed LR coefficient | `features[].lr_coefficient` |
| Absolute LR coefficient | `features[].abs_lr_coefficient` |
| RF feature importance | `features[].rf_importance` |
| LR intercept | `intercept_lr` |
| Total available features | `total_features` |

Feature analysis ranking is determined by the backend.

LR coefficients and RF feature importance are displayed according to their respective analytical meanings.

The evaluation endpoint parameters are case-sensitive. In particular, the metrics endpoint uses `Val` and `Test`, while prediction diagnostics use `val` and `test`.

## Prediction History Integration

Prediction history is stored and managed by the backend.

The frontend retrieves existing records rather than reconstructing them from local state.

### History List

```text
GET /api/v1/predictions/history
```

| Parameter | Purpose |
| --- | --- |
| `country` | Optional country filter |
| `risk_category` | Optional `Rendah`, `Sedang`, or `Tinggi` filter |
| `model_requested` | Optional `lr`, `rf`, `mlp`, or `all` filter |
| `limit` | Records per page, between 1 and 100 |
| `offset` | Non-negative pagination offset |

The initial page size is 20 and the initial offset is zero.

Empty filters are omitted from the request.

For the model filter, `all` specifically refers to prediction requests that selected all three models. It does not mean an unfiltered history list.

### Pagination Mapping

| UI Information | Response Field |
| --- | --- |
| History records | `items` |
| Total matching records | `pagination.total` |
| Records per page | `pagination.limit` |
| Current offset | `pagination.offset` |
| Additional pages | `pagination.has_more` |

The frontend calculates displayed page numbers from backend pagination metadata.

Changing filters or page size resets the offset to zero.

### History Record Mapping

| UI Information | Response Field |
| --- | --- |
| Record identifier | `id` |
| Simulation timestamp | `created_at` |
| Country | `country` |
| Requested model | `model_requested` |
| Primary model | `primary_model` |
| Simulation mode | `input_mode` |
| Input date | `input_date` |
| Input Close | `input_close` |
| Prediction target | `target_date` |
| Predicted Close | `close_next_pred` |
| Predicted percentage change | `pred_pct_change` |
| Predicted log-return | `pred_log_return` |
| Spike threshold | `spike_threshold` |
| Risk category | `risk_category` |
| Risk label | `risk_label_ui` |
| Spike indicator | `is_spike_predicted` |
| Scenario note | `scenario_note` |
| Backend latency | `latency_ms` |

### History Details

```text
GET /api/v1/predictions/history/{prediction_id}
```

The request uses the selected record UUID.

The detail response provides the history record fields, additional OHLC values, and `full_response`.

Additional fields include:

- `input_open`
- `input_high`
- `input_low`
- `full_response`

The frontend safely checks nested stored data before displaying optional risk descriptions and all-model prediction results.

Missing or incompatible nested data must not be replaced with artificial analytical values.

Opening a detail dialog does not run new inference.

### History Deletion

```text
DELETE /api/v1/predictions/history/{prediction_id}
```

Deletion requires explicit user confirmation.

Expected success response structure:

```json
{
  "deleted": true,
  "id": "<prediction UUID>",
  "message": "<backend message>"
}
```

The interface requires confirmation that `deleted` is true and the returned identifier matches the selected record.

After confirmed deletion, the frontend requests an updated backend history list.

If the deleted record was the last item on a non-first page, the frontend requests the preceding page.

Failed or uncertain deletion operations display error feedback and are not automatically retried.

## API Integration Principles

- The backend remains the source of truth for analytical and persisted data.
- Country options must originate from backend responses.
- Missing analytical values must not be interpreted as zero.
- Prediction results and risk classifications must not be fabricated or independently recalculated.
- Evaluation metrics must originate from existing backend evaluation results.
- Histogram grouping and chart alignment are presentation transformations.
- Prediction history must use backend persistence.
- Read requests should support cancellation where appropriate.
- Mutation requests require explicit user actions.
- Failed mutation operations must not be automatically retried.
- API parameters, units, and validation must follow the OpenAPI contract.

## Known API Limitations

### Country Comparison Parameter Format

The current `/eda/compare` operation accepts a comma-separated list of country names.

Canonical country names containing commas cannot reliably be represented using this parameter format.

Affected country options are disabled in the comparison selector but remain available for individual historical analysis, prediction, and other compatible operations.

A backend contract or parser adjustment is required to remove this restriction.

Do not rename canonical country values in the frontend.

### Health Check Frequency

The health indicator represents the latest completed health request.

Continuous health polling is not implemented. Refresh the application to obtain an updated health status.

### Runtime Response Validation

Generated TypeScript definitions provide compile-time safety but do not validate all runtime responses.

Optional nested history response data is checked before presentation, but no application-wide runtime schema validation library has been introduced.

### Mutation Uncertainty

Network failures can occur after a backend mutation has already been processed.

Refresh the history list before repeating an operation whose persistence or deletion result is uncertain.

### Production Access and Persistence

The frontend does not provide independent authentication, authorization, or database access control.

Review prediction history access and deletion permissions with the backend owner before public deployment.

CORS alone does not provide authentication or authorization.

## Verification Status

The service layer and all 12 UI integrations have been implemented.

Developer verification has confirmed:

- Initial backend health and informational endpoint requests.
- Initial Dashboard rendering using backend-provided data.
- Initial Quick Predict response rendering and returned history identifier.
- ESLint verification.
- TypeScript compilation.
- Final local production build without chunk size warnings.
- Local production preview server startup.

Complete runtime verification of the final application, all model and filter combinations, history deletion, error conditions, and production integration remains pending.

See the [Deployment and QA Guide](DEPLOYMENT.md) for the acceptance checklist.