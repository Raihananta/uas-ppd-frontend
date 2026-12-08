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

The frontend health indicator and Dashboard have been connected to the backend during local development.

This verification does not indicate that all application API endpoints have been tested or integrated into their respective pages.

For local and production environment configuration, CORS, and troubleshooting, see [Deployment](DEPLOYMENT.md).


## Backend Health Status

The shared application layout displays the backend health status using the `/api/v1/health` endpoint.

| State | Display Label | Description |
| --- | --- | --- |
| Checking | Memeriksa koneksi API... | Health request is in progress |
| Online | API terhubung | Backend, required ML models, and database are operational |
| Degraded | API perlu diperiksa | Backend responds but one or more health requirements are not satisfied |
| Offline | API tidak terhubung | Backend request or response processing fails |

The health check is managed by `useBackendHealth` and shared between desktop and mobile navigation.

The health check runs when the application layout is mounted. Continuous polling is not currently implemented. Refresh the application to perform another health check.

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

When the backend API contract changes, export the updated schema:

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

Review and commit the updated schema and generated definitions together.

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

`useApiQuery` manages independent GET requests, derives loading state, cancels obsolete requests using `AbortController`, and exposes manual retry. `QueryView` and `RequestFeedback` present loading, idle, empty, and error states. POST and DELETE operations are initiated by user actions rather than this GET hook.


## Endpoint Reference and Integration Status

All 12 application API operations under `/api/v1` have service functions in `src/api/services.ts`.

| Method | Endpoint | Service Function | UI Consumer | Integration |
| --- | --- | --- | --- | --- |
| GET | `/health` | `getHealth()` | Shared layout | Integrated |
| GET | `/countries` | `getCountries()` | Dashboard | Integrated |
| GET | `/countries/{country}/history` | `getCountryHistory()` | Dashboard | Integrated |
| GET | `/eda/summary` | `getEDASummary()` | Dashboard | Integrated |
| GET | `/eda/compare` | `compareCountries()` | Dashboard | Integrated |
| POST | `/predict` | `predictPrice()` | Prediction | Pending |
| GET | `/evaluation/metrics` | `getEvaluationMetrics()` | Evaluation | Pending |
| GET | `/evaluation/predictions` | `getEvaluationPredictions()` | Evaluation | Pending |
| GET | `/evaluation/features` | `getEvaluationFeatures()` | Evaluation | Pending |
| GET | `/predictions/history` | `getPredictionHistory()` | History | Pending |
| GET | `/predictions/history/{prediction_id}` | `getPredictionHistoryDetail()` | History detail | Pending |
| DELETE | `/predictions/history/{prediction_id}` | `deletePredictionHistory()` | History deletion | Pending |

**Progress: 12/12 service functions implemented; 5/12 UI integrations implemented.**

The informational `GET /` endpoint is outside the application endpoint count and has been verified using a direct HTTP request.

The backend OpenAPI schema and actual API responses are the source of truth for parameter names, types, validation, units, and behavior. Implemented integrations are not equivalent to complete acceptance testing. Verify successful requests and response-to-UI mapping in the browser, and test loading, empty, error, and validation states where applicable.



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

## Contract Notes

- Historical observations, country profiles, and dataset statistics are backend-provided.
- `normalized_100`, `mom_pct`, and `close` comparison values are returned by the backend. The UI only merges chart series by date and formats their values.
- `spike_threshold_pct` and annualized indicators are already percentages. Raw `spike_threshold` in prediction payloads represents a log-return threshold.
- `GET /evaluation/metrics` uses `all`, `Val`, or `Test`; `GET /evaluation/predictions` uses `val` or `test`.
- Prediction history pagination uses `limit`, `offset`, and backend-provided pagination metadata.
- For history filtering, `model_requested=all` means a prediction requested for all three models, not an unfiltered history list. Omit the parameter to remove that filter.

## Known API Limitations

The current `/eda/compare` contract uses a comma-separated `countries` query string. Country names containing commas (for example, `Congo, Dem. Rep.`, `Congo, Rep.`, and `Gambia, The`) are disabled in the comparison selector because the current backend parser cannot distinguish them from separators. They remain available for individual country selection and historical analysis.

A backend contract or parser adjustment is needed to resolve this limitation. Do not rename canonical API values or fabricate comparison data in the frontend. Revisit the UI restriction when a compatible backend fix is available.

The health status is checked on layout mount, not continuously. Refresh the application to check again.
