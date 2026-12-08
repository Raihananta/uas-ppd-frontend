# API Integration

[Back to README](../README.md)

## Backend Integration

The frontend communicates with the existing FastAPI backend through HTTP requests and JSON responses.

The frontend and backend do not need to be located in the same repository.

Both services must be running to test API-integrated functionality locally.

### Local Development Addresses

| Service | URL |
| --- | --- |
| Frontend | `http://localhost:5173` |
| Backend | `http://127.0.0.1:8000` |
| API Base URL | `http://127.0.0.1:8000/api/v1` |
| Swagger UI | `http://127.0.0.1:8000/docs` |
| ReDoc | `http://127.0.0.1:8000/redoc` |
| OpenAPI Schema | `http://127.0.0.1:8000/openapi.json` |
| Backend Health Check | `http://127.0.0.1:8000/api/v1/health` |

### Local Backend Verification

The backend has been successfully started in a local Python 3.12 environment.

The initial health check confirmed:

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

Backend availability can be verified using:

```bash
curl -fsS http://127.0.0.1:8000/api/v1/health
```

The informational root endpoint has also been verified:

```bash
curl -fsS http://127.0.0.1:8000/
```

The frontend health indicator, Dashboard, and Prediction Simulation have been connected to the backend during local development.

An initial Quick Predict request successfully returned backend-generated prediction results and a prediction history identifier.

This verification does not indicate that all API operations, simulation modes, model combinations, or error conditions have been comprehensively tested.

For local and production environment configuration, CORS, and troubleshooting, see [Deployment](DEPLOYMENT.md).

## Backend Health Status

The shared application layout displays the backend health status using the `/api/v1/health` endpoint.

| State | Display Label | Description |
| --- | --- | --- |
| Checking | Memeriksa koneksi API... | Health request is in progress |
| Online | API terhubung | Backend reports OK status, required ML models are loaded, and the database is connected |
| Degraded | API perlu diperiksa | Backend responds but one or more health requirements are not satisfied |
| Offline | API tidak terhubung | Backend request or response processing fails |

The health check is managed by `useBackendHealth` and shared between desktop and mobile navigation.

The online state requires:

- Backend status equal to `ok`.
- Linear Regression, Random Forest, and MLP models loaded.
- Database connection reported as operational.

The health check runs when the application layout is mounted. Continuous polling is not currently implemented.

Refresh the application to perform another health check.

The health indicator represents the last completed health request and does not guarantee that all subsequent API operations will succeed.

## OpenAPI Contract and Type Generation

The frontend uses a snapshot of the backend OpenAPI 3.1 schema to generate TypeScript definitions for API requests, responses, and query parameters.

### Contract Files

| File | Purpose |
| --- | --- |
| `docs/openapi.json` | Snapshot of the backend OpenAPI schema |
| `src/api/schema.generated.ts` | Automatically generated TypeScript definitions |
| `src/api/types.ts` | Application-friendly type aliases derived from the generated schema |

The initial OpenAPI snapshot was exported directly from the running local backend.

### Updating the API Contract

When the backend API contract changes, export the updated schema from the compatible backend version:

```bash
curl -fsS http://127.0.0.1:8000/openapi.json \
  -o docs/openapi.json
```

Regenerate TypeScript definitions:

```bash
npm run api:generate
```

Verify the updated contract:

```bash
npm run lint && npm run build
```

Review changes to the API client, services, request payloads, and response consumers where applicable.

Commit the updated OpenAPI schema and generated definitions together.

Do not manually modify `src/api/schema.generated.ts`.

### Type Generation Tooling

Type generation uses `openapi-typescript` version 7.13.0 through an isolated npm execution environment with TypeScript 5.9.3.

This configuration allows API type generation without changing the application's TypeScript dependency.

The generation command is defined in `package.json`.

An internet connection or previously cached generator packages may be required when running the generation command.

Both the OpenAPI snapshot and generated TypeScript definitions are committed to the repository.

Type generation is only required when the backend API contract changes. It is not required during a normal installation, build, or deployment.

### Type Safety

Generated TypeScript types provide compile-time checking for:

- API request payloads.
- API response structures.
- Query parameters.
- Supported model selections.
- Risk categories and labels.
- Nullable and optional fields.
- Evaluation dataset selections.
- Pagination parameters.

Generated TypeScript types do not perform runtime response validation.

The frontend must continue to handle network failures, unexpected responses, nullable fields, and backend validation errors appropriately.

## API Client Architecture

The centralized API client is implemented in `src/api/client.ts`.

It handles:

- API base URL configuration.
- Endpoint URL construction.
- Query parameter serialization.
- HTTP request configuration.
- JSON request serialization.
- JSON response parsing.
- HTTP status validation.
- Backend error message extraction.
- Network error handling.
- Request cancellation using `AbortController`.

API service functions are implemented in `src/api/services.ts`.

Reusable request, response, and query parameter aliases are implemented in `src/api/types.ts`.

HTTP response errors are represented by the custom `ApiError` class, which retains the HTTP status code and backend response payload.

Original error causes are preserved when network or response parsing errors are rethrown.

The API client does not automatically retry failed prediction or deletion requests, avoiding unintended repeated operations.

### Error Handling

The client supports both custom backend error responses and standard FastAPI validation errors.

Application pages should provide appropriate user-facing feedback for:

- Unavailable backend services.
- Failed API requests.
- Invalid request parameters.
- Backend validation errors.
- Missing or unavailable data.
- Unexpected response formats.

The application must not generate substitute analytical data when an API request fails.

### Read Request Lifecycle

`useApiQuery` manages independent GET requests, derives loading state, cancels obsolete requests using `AbortController`, and exposes manual retry.

`QueryView` and `RequestFeedback` present loading, idle, empty, and error states.

Requests depending on user-selected filters use stable request functions to avoid unnecessary repeated requests.

Read requests are cancelled when they are no longer needed because of parameter changes or component unmounting.

During React development mode, StrictMode may cause an additional effect setup and cleanup cycle. This may result in an initial cancelled GET request followed by a successful request.

Cancelled requests should be distinguished from actual HTTP errors during browser Network inspection.

### Mutation Request Lifecycle

POST and DELETE operations are initiated through explicit user actions rather than the reusable GET request hook.

The prediction form maintains its own submission state and request-in-flight guard.

Automatic retries are not performed for prediction or deletion operations.

When a request fails after reaching the backend, its server-side effect may be uncertain. Before resubmitting a prediction with history storage enabled, users should check whether the backend has already persisted the original request.

## Endpoint Reference and Integration Status

All 12 application API operations under `/api/v1` have service functions in `src/api/services.ts`.

| Method | Endpoint | Service Function | UI Consumer | Integration |
| --- | --- | --- | --- | --- |
| GET | `/health` | `getHealth()` | Shared layout | Integrated |
| GET | `/countries` | `getCountries()` | Dashboard, Prediction | Integrated |
| GET | `/countries/{country}/history` | `getCountryHistory()` | Dashboard, What-If prediction chart | Integrated |
| GET | `/eda/summary` | `getEDASummary()` | Dashboard | Integrated |
| GET | `/eda/compare` | `compareCountries()` | Dashboard | Integrated |
| POST | `/predict` | `predictPrice()` | Prediction | Integrated |
| GET | `/evaluation/metrics` | `getEvaluationMetrics()` | Evaluation | Pending |
| GET | `/evaluation/predictions` | `getEvaluationPredictions()` | Evaluation | Pending |
| GET | `/evaluation/features` | `getEvaluationFeatures()` | Evaluation | Pending |
| GET | `/predictions/history` | `getPredictionHistory()` | History | Pending |
| GET | `/predictions/history/{prediction_id}` | `getPredictionHistoryDetail()` | History detail | Pending |
| DELETE | `/predictions/history/{prediction_id}` | `deletePredictionHistory()` | History deletion | Pending |

### Integration Summary

| API Group | Endpoint Count | Service Functions | UI Integration |
| --- | --- | --- | --- |
| System | 1 | 1/1 | 1/1 |
| Countries & EDA | 4 | 4/4 | 4/4 |
| Prediction | 1 | 1/1 | 1/1 |
| Evaluation | 3 | 3/3 | 0/3 |
| Prediction History | 3 | 3/3 | 0/3 |
| **Total** | **12** | **12/12** | **6/12** |

The informational `GET /` endpoint is outside the application endpoint count and has been verified using a direct HTTP request.

The backend OpenAPI schema and actual API responses are the source of truth for parameter names, types, validation, units, and behavior.

An implemented service function does not necessarily indicate an integrated interface.

An integrated endpoint is connected to an application feature and used as its data source.

Implemented integrations are not equivalent to complete acceptance testing. Verify successful requests, response-to-UI mapping, loading states, empty states, validation, and error behavior where applicable.

Comprehensive endpoint verification remains assigned to QA.

## Dashboard API Integration

The Dashboard consumes four backend endpoints.

### Country List and Profiles

```text
GET /api/v1/countries
```

Service function:

```typescript
getCountries(query, signal)
```

The endpoint provides country names, metadata, historical indicators, country-specific spike thresholds, and the latest available OHLC observation.

The Dashboard and Prediction pages request country data sorted by name in ascending order.

The frontend uses returned canonical country names rather than maintaining an independent hardcoded country list.

### Historical Observations

```text
GET /api/v1/countries/{country}/history
```

Service function:

```typescript
getCountryHistory(country, query, signal)
```

Supported historical filters include:

| Parameter | Purpose |
| --- | --- |
| `start_date` | Beginning of the requested observation period |
| `end_date` | End of the requested observation period |
| `last_n_months` | Limit to the latest requested observations |

The Dashboard provides all-observation, 12-observation, 36-observation, and 60-observation selections.

The What-If prediction chart uses the same endpoint to retrieve original historical observations.

Country names are URL-encoded when constructing the endpoint path.

### Exploratory Data Analysis Summary

```text
GET /api/v1/eda/summary
```

Service function:

```typescript
getEDASummary(query, signal)
```

The Dashboard uses this endpoint for:

- Dataset country count.
- Historical observation count.
- Dataset date range.
- Volatility rankings.
- Most stable country information.
- Extreme inflation country profiles.

The Dashboard requests the top five volatile countries using `top_volatile=5`.

All statistics displayed in the Dashboard originate from the backend response.

### Multi-Country Comparison

```text
GET /api/v1/eda/compare
```

Service function:

```typescript
compareCountries(query, signal)
```

The comparison interface supports:

| Parameter | Purpose |
| --- | --- |
| `countries` | Comma-separated canonical country names |
| `metric` | Comparison metric |
| `start_date` | Optional comparison start date |
| `end_date` | Optional comparison end date |

Supported comparison metrics:

| Metric | Interpretation |
| --- | --- |
| `normalized_100` | First available observation in the selected period normalized to 100 |
| `mom_pct` | Month-over-month percentage change |
| `close` | Raw historical Close values |

The interface supports up to six supported countries per request.

The frontend merges comparison series by date for chart rendering.

Comparison values are returned by the backend and are not recalculated independently by the frontend.

Country names containing commas are subject to the limitation documented in [Known API Limitations](#known-api-limitations).

## Prediction API Integration

The Prediction Simulation page consumes the backend prediction operation:

```text
POST /api/v1/predict
```

Service function:

```typescript
predictPrice(payload)
```

The backend performs all machine learning inference, risk classification, and optional prediction history persistence.

The frontend is responsible for collecting parameters, validating custom input, submitting the request, and displaying the backend response.

### Request Parameters

| Field | Purpose |
| --- | --- |
| `country` | Canonical backend country name |
| `model_name` | Selected model or all-model request |
| `latest_data` | Optional custom OHLC observation for What-If Simulation |
| `scenario_note` | Optional user-defined scenario note |
| `save_history` | Whether the backend should persist the prediction |
| `include_recent_history` | Whether recent observations should be included in the response |
| `include_features` | Whether engineered feature details should be included |

The current frontend requests recent historical observations and does not request engineered feature details.

The scenario note form is limited to 300 characters.

### Supported Models

| Identifier | Model |
| --- | --- |
| `lr` | Linear Regression |
| `rf` | Random Forest |
| `mlp` | Multilayer Perceptron |
| `all` | All three models |

The frontend uses Linear Regression as the initial model selection.

### Quick Predict

Quick Predict omits `latest_data`, allowing the backend to select the latest available historical observation for the requested country.

Example request for testing:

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

The example is provided for API documentation and QA purposes. Application requests are constructed dynamically from the selected country and form values.

The effective OHLC observation and target date must be obtained from the actual response rather than assumed by the frontend.

### What-If Simulation

What-If Simulation includes the custom `latest_data` object.

Example request for testing:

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

These values are illustrative user inputs for testing. They are not a hardcoded analytical dataset or a prediction result.

The actual application initializes its What-If form using `latest_ohlc` returned for the selected country and submits the user's edited values.

### OHLC Validation

The frontend validates custom OHLC values before submitting a prediction.

| Rule | Requirement |
| --- | --- |
| Numeric input | Open, High, Low, and Close must be finite numbers |
| Minimum value | Each OHLC value must be at least 0.05 |
| Price range | Low must not exceed High |
| Open | Must be between Low and High |
| Close | Must be between Low and High |
| Date | Optional, but must be valid when supplied |

The backend remains the authoritative validator.

Client-side validation improves user feedback but does not replace backend input validation.

### Prediction Response

The generated `PredictResponse` type represents the backend prediction contract.

Important response fields include:

| Field | Purpose |
| --- | --- |
| `prediction_id` | Identifier of a persisted prediction, where available |
| `country` | Country associated with the prediction |
| `currency` | Country currency metadata |
| `input_mode` | Effective prediction input mode |
| `input_used` | Actual OHLC input used by the backend |
| `latest_date` | Backend-reported input period |
| `target_date` | Prediction target date |
| `model_requested` | Requested model selection |
| `primary_model` | Primary model selected by the backend |
| `close_current` | Close value used as the prediction reference |
| `spike_threshold` | Country-specific log-return threshold |
| `prediction` | Primary model prediction result |
| `all_models` | Individual model results when available |
| `recent_history` | Recent historical or input-aligned observations |
| `engineered_features` | Optional engineered feature details |
| `latency_ms` | Backend-reported request or inference latency |

The primary prediction object contains important analytical fields such as:

| Field | Purpose |
| --- | --- |
| `model` | Model identifier |
| `model_label` | Model display label |
| `pred_log_return` | Predicted log-return |
| `pred_pct_change` | Predicted percentage change |
| `close_current` | Input Close reference |
| `close_next_pred` | Predicted next-month Close |
| `spike_threshold` | Log-return spike threshold |
| `risk_category` | Backend risk classification |
| `risk_label_ui` | Backend-provided risk display label |
| `is_spike_predicted` | Whether a price spike is predicted |
| `risk_description` | Backend-provided explanation of the risk result |

Refer to the [OpenAPI schema](openapi.json) for exact required fields, optional fields, nullable values, and validation constraints.

### Prediction Result Mapping

| UI Information | Backend Response Field |
| --- | --- |
| Input Close | `close_current` |
| Predicted Close | `prediction.close_next_pred` |
| Predicted percentage change | `prediction.pred_pct_change` |
| Prediction target month | `target_date` |
| Model label | `prediction.model_label` |
| Risk category | `prediction.risk_category` |
| Risk label | `prediction.risk_label_ui` |
| Risk description | `prediction.risk_description` |
| Spike prediction status | `prediction.is_spike_predicted` |
| Log-return prediction | `prediction.pred_log_return` |
| Log-return threshold | `prediction.spike_threshold` |
| Effective OHLC values | `input_used` |
| Backend latency | `latency_ms` |
| All-model results | `all_models` |
| Stored prediction identifier | `prediction_id` |

The frontend must not independently generate or replace these analytical values.

### Risk Categories

The backend returns the risk category, display label, spike status, and explanatory description.

The reusable frontend risk badge uses the category only to select the appropriate presentation color.

| Risk Category | Expected Display Label |
| --- | --- |
| `Rendah` | Normal |
| `Sedang` | Waspada |
| `Tinggi` | Risiko Tinggi |

The actual displayed label and risk description originate from the backend response.

No independent risk classification algorithm is implemented in the frontend.

### Numerical Units

The `pred_log_return` and `spike_threshold` fields use log-return units.

The `pred_pct_change` field is already expressed as a percentage.

To display a log-return threshold as an equivalent percentage change, the frontend applies:

```typescript
const thresholdPct = Math.expm1(spikeThreshold) * 100
```

The `spikeThreshold` variable represents the value received from the backend.

This conversion is used for presentation only.

Country profile fields such as `spike_threshold_pct` are already percentages and must not be converted a second time.

### Historical and Predicted Observations

Quick Predict uses recent observations returned by the prediction response.

For What-If Simulation, the frontend retrieves original historical observations using:

```text
GET /api/v1/countries/{country}/history
```

This additional request uses the effective input date as the end date and requests up to 12 recent observations.

It prevents scenario-adjusted observations from being presented as unchanged historical data.

The chart displays the original historical Close series separately from the forecast segment connecting the effective input Close to the backend-predicted Close.

The forecast target is an estimated value, not an actual historical observation.

### All-Model Prediction

When `model_name=all` is requested, the backend determines the primary model and returns individual model results where available.

The frontend:

- Displays the primary model result.
- Uses the backend `primary_model` field.
- Displays individual model predictions from `all_models`.
- Displays each model's backend risk classification.
- Does not independently select the most accurate or best-performing model.

### Prediction History Storage

The Prediction page includes a checkbox controlling the `save_history` request parameter.

When history storage is enabled, the frontend uses the returned `prediction_id` as persistence feedback.

When storage is disabled, the frontend should not independently create a prediction history entry.

The frontend does not maintain a separate prediction history database or use localStorage as a replacement for backend persistence.

The History page route is available, but its list, detail, and deletion operations are not yet connected to the UI.

### Prediction Error Handling

The Prediction page handles:

- Invalid custom OHLC values.
- Loading during backend inference.
- HTTP response errors.
- Network failures.
- Backend validation feedback.
- Duplicate submission prevention while a request is pending.

Failed prediction requests are not automatically retried.

A failed client response does not always prove that the backend failed to process or persist the original request. When history storage was enabled, users should check history before repeating a request after an ambiguous network failure.

### Prediction Verification Status

Developer verification completed:

- Initial Quick Predict request.
- Backend prediction result rendering.
- Risk classification presentation.
- Prediction history identifier received.
- ESLint verification.
- TypeScript compilation.
- Production build verification.

Comprehensive QA remains pending for:

- What-If Simulation.
- All supported model selections.
- All-model prediction comparison.
- Client and backend input validation.
- Optional observation date behavior.
- Scenario note handling.
- History persistence and non-persistence.
- Error and loading states.
- Historical and scenario data separation.
- Prediction chart rendering and responsive sizing.

See the [Deployment and QA Guide](DEPLOYMENT.md) for the acceptance checklist.

## Model Evaluation Integration

Status: Planned.

The evaluation service functions are available, but their application interface is not yet implemented.

| Method | Endpoint | Service Function |
| --- | --- | --- |
| GET | `/evaluation/metrics` | `getEvaluationMetrics()` |
| GET | `/evaluation/predictions` | `getEvaluationPredictions()` |
| GET | `/evaluation/features` | `getEvaluationFeatures()` |

The Evaluation page will use backend-provided metrics, prediction diagnostics, residual data, and feature importance information.

Evaluation parameter casing differs between endpoint groups:

- `/evaluation/metrics` uses `all`, `Val`, or `Test`.
- `/evaluation/predictions` uses `val` or `test`.

Linear Regression coefficient magnitudes and Random Forest feature importance represent different analytical quantities and should be presented with appropriate labels.

Model evaluation metrics and model recommendations must originate from the backend.

## Prediction History Integration

Status: Planned.

The history service functions are available, but the Prediction History page currently has a route placeholder.

| Method | Endpoint | Service Function |
| --- | --- | --- |
| GET | `/predictions/history` | `getPredictionHistory()` |
| GET | `/predictions/history/{prediction_id}` | `getPredictionHistoryDetail()` |
| DELETE | `/predictions/history/{prediction_id}` | `deletePredictionHistory()` |

History pagination uses `limit`, `offset`, and backend-provided pagination metadata.

The planned interface supports country, model, and risk category filters.

For history filtering, `model_requested=all` represents predictions requested for all three models. It does not mean an unfiltered history list.

Omit the model filter parameter when all history records should be included regardless of model selection.

Deletion must require explicit user confirmation and must use the backend response to determine the resulting interface state.

## API Integration Principles

- Country options must originate from the backend.
- Dataset statistics must originate from the backend.
- Historical charts must use actual historical observations.
- Prediction results must originate from the prediction endpoint.
- Risk classifications and descriptions must originate from the backend.
- Evaluation metrics must use backend-provided evaluation results.
- Prediction history must use backend-managed persistence.
- Failed API requests must display appropriate error states instead of fabricated fallback data.
- Missing or nullable analytical values must not automatically be interpreted as zero.
- Frontend request parameters must follow the backend OpenAPI contract.
- Static interface configuration must remain distinct from backend analytical values.
- Read requests should be cancellable where appropriate.
- POST and DELETE operations must not be automatically retried.
- Prediction results must remain distinguishable from historical observations.
- What-If scenario values must not replace original historical data.

## Contract Notes

- Historical observations, country profiles, and dataset statistics are backend-provided.
- `normalized_100`, `mom_pct`, and `close` comparison values are returned by the backend.
- The frontend only merges chart series by date and formats their values.
- `spike_threshold_pct` and annualized indicators are already percentages.
- Raw `spike_threshold` in prediction responses represents a log-return threshold.
- `pred_pct_change` is already a percentage.
- Prediction target dates depend on the effective model input date.
- Quick Predict omits custom OHLC values.
- What-If Simulation submits custom OHLC values through `latest_data`.
- The effective `input_used` values are authoritative for displaying the model input.
- `primary_model` determines the primary prediction result presentation.
- A prediction identifier represents backend persistence feedback.
- Evaluation split values are endpoint-specific and case-sensitive.
- History pagination and filter semantics must follow the generated contract.
- Generated TypeScript types do not guarantee runtime response validity.

## Known API Limitations

### Country Comparison Parameter Format

The current `/eda/compare` contract uses a comma-separated `countries` query string.

Country names containing commas, such as `Congo, Dem. Rep.`, `Congo, Rep.`, and `Gambia, The`, are disabled in the comparison selector because the current backend parser cannot distinguish them from separators.

They remain available for individual country selection, country profiles, historical analysis, and prediction simulation.

A backend contract or parser adjustment is needed to resolve this limitation.

Do not rename canonical API values or fabricate comparison data in the frontend.

Revisit the UI restriction when a compatible backend fix is available.

### Health Check Frequency

The health status is checked when the application layout is mounted, not continuously.

Refresh the application to perform another health check.

### Prediction Request Retries

The frontend does not automatically retry prediction requests.

A network failure after the backend processes a request may leave the persistence result uncertain.

Users should check the backend prediction history before repeating a request with storage enabled.

### Runtime Type Validation

Generated TypeScript definitions provide compile-time type safety.

The application does not currently use a separate runtime schema validation library for every API response.

### Remaining Integration Work

Model Evaluation and Prediction History still require their respective UI integrations.

Current API progress:

- Service functions: **12/12 implemented**.
- UI integrations: **6/12 implemented**.
- Remaining UI integrations: **6**.
- Comprehensive API acceptance testing: Pending.

See [Frontend Architecture](ARCHITECTURE.md) for application implementation details and [Deployment](DEPLOYMENT.md) for QA responsibilities.