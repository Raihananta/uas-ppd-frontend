# Frontend Architecture

[Back to README](../README.md)

## System Architecture

The system uses independently maintained frontend and backend repositories.

```text
Frontend
React + TypeScript + Vite
        |
        +-- Application Layout & Routing
        +-- Application Pages
        +-- Reusable UI Components
        +-- Analytical Chart Components
        +-- React Hooks
        +-- Validation & Formatting Utilities
        +-- API Services
        +-- Centralized HTTP Client
        |
        | HTTP / REST API / JSON
        |
Backend
Python + FastAPI
        |
        +-- Historical Dataset
        +-- Machine Learning Inference
        +-- Model Evaluation Data
        +-- Prediction History (SQLite)
```

### Responsibility Separation

| Frontend | Backend |
| --- | --- |
| User interface and navigation | Historical dataset management |
| Form handling and client-side validation | Data preprocessing and feature engineering |
| API request and response handling | Machine learning model loading and inference |
| Data formatting and visualization | Prediction risk classification |
| Loading, empty, and error feedback | Model evaluation data services |
| Responsive interface behavior | Authoritative request validation |
| User confirmation for destructive operations | Database persistence and record deletion |

The backend is the source of truth for historical observations, analytical statistics, prediction results, evaluation metrics, risk classifications, and saved prediction records.

The frontend must not generate substitute analytical values when data is unavailable.

Presentation-level transformations, including numerical formatting, date alignment, histogram binning, metric comparisons, and documented unit conversions, are permitted.

### API Communication Flow

```text
React Page / Application Layout
              |
              v
        React Hooks
        (where needed)
              |
              v
        API Services
         services.ts
              |
              v
    Centralized HTTP Client
          client.ts
              |
              v
       FastAPI REST API
              |
              v
        JSON Response
              |
              v
     Frontend State & UI
```

TypeScript definitions are derived from the backend OpenAPI contract.

Read operations are managed through reusable request hooks where appropriate. Operations that create or delete backend records are initiated explicitly by user actions.

## Project Structure

```text
uas-ppd-frontend/
├── docs/
│   ├── ARCHITECTURE.md
│   ├── API.md
│   ├── DEPLOYMENT.md
│   └── openapi.json
├── public/
├── src/
│   ├── api/
│   │   ├── client.ts
│   │   ├── schema.generated.ts
│   │   ├── services.ts
│   │   └── types.ts
│   ├── components/
│   │   ├── charts/
│   │   │   ├── DashboardCharts.tsx
│   │   │   ├── EvaluationCharts.tsx
│   │   │   └── PredictionChart.tsx
│   │   ├── history/
│   │   │   └── HistoryDialogs.tsx
│   │   ├── prediction/
│   │   │   └── PredictionResult.tsx
│   │   ├── DashboardUI.tsx
│   │   ├── PageHeader.tsx
│   │   ├── RequestFeedback.tsx
│   │   └── RiskBadge.tsx
│   ├── hooks/
│   │   ├── useApiQuery.ts
│   │   └── useBackendHealth.ts
│   ├── layouts/
│   │   └── DashboardLayout.tsx
│   ├── lib/
│   │   ├── evaluation.ts
│   │   ├── formatters.ts
│   │   ├── history.ts
│   │   └── prediction.ts
│   ├── pages/
│   │   ├── DashboardPage.tsx
│   │   ├── EvaluationPage.tsx
│   │   ├── HistoryPage.tsx
│   │   └── PredictionPage.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── vite-env.d.ts
├── .env.example
├── .gitignore
├── .nvmrc
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── CONTRIBUTING.md
└── README.md
```

The tree shows the main project files.

### Directory Responsibilities

| Directory / File | Responsibility |
| --- | --- |
| `docs/` | Technical documentation and OpenAPI snapshot |
| `src/api/` | Generated contracts, API types, HTTP client, and endpoint services |
| `src/components/charts/` | Reusable analytical visualizations |
| `src/components/history/` | Prediction history detail and deletion dialogs |
| `src/components/prediction/` | Prediction result presentation |
| `src/components/DashboardUI.tsx` | Reusable panels, statistic cards, selection controls, and detail rows |
| `src/components/PageHeader.tsx` | Shared page headings |
| `src/components/RequestFeedback.tsx` | API request lifecycle feedback |
| `src/components/RiskBadge.tsx` | Semantic presentation of backend risk classifications |
| `src/hooks/` | Reusable request and health lifecycle hooks |
| `src/layouts/` | Shared application shell and responsive navigation |
| `src/lib/evaluation.ts` | Evaluation model configuration, scatter transformations, and histogram binning |
| `src/lib/formatters.ts` | Numerical, percentage, and date formatting |
| `src/lib/history.ts` | History timestamp formatting, model labels, and safe extraction of stored response fields |
| `src/lib/prediction.ts` | Prediction model configuration and OHLC validation |
| `src/pages/` | Route-level feature orchestration |
| `src/App.tsx` | Application routes |
| `src/main.tsx` | Application entry point and router initialization |
| `src/index.css` | Global styling and design tokens |
| `src/vite-env.d.ts` | Environment variable type declarations |
| `vite.config.ts` | Development server and production bundle configuration |

## Application Routes and Layout

| Route | Page | Implementation |
| --- | --- | --- |
| `/` | Dashboard | Completed |
| `/prediction` | Simulasi Prediksi | Completed |
| `/evaluation` | Evaluasi Model | Completed |
| `/history` | Riwayat Prediksi | Completed |

All four routes are implemented using React Router.

The shared application shell includes a fixed desktop sidebar, collapsible mobile navigation, active route indicators, reusable page headings, responsive content containers, and backend health feedback.

The desktop sidebar appears at viewport widths of 1024px and above. Smaller viewports use a compact header with collapsible navigation.

Unknown routes redirect to the Dashboard.

Prediction history details and deletion confirmation are handled through dialogs within the History page rather than additional routes.

## Shared Components and State Management

The application uses React's built-in state management and hooks. No external global state management library has been introduced.

| Mechanism | Responsibility |
| --- | --- |
| `useState` | Form inputs, filters, pagination, dialog state, and submission feedback |
| `useMemo` | Stable parameter-dependent request functions and analytical transformations |
| `useEffect` | GET request lifecycle, health checks, and native dialog lifecycle |
| `useRef` | Mutation submission guards and dialog references |
| `useApiQuery` | Read request loading, cancellation, success, error, and retry |
| `useBackendHealth` | Shared backend health status |

### Reusable Interface Components

| Component | Purpose |
| --- | --- |
| `PageHeader` | Consistent page titles and descriptions |
| `Panel` | Shared content container |
| `StatCard` | Numerical and analytical summaries |
| `SelectField` | Consistent selection controls |
| `DetailRow` | Label-value information display |
| `RequestFeedback` | Loading, empty, error, and idle feedback |
| `QueryView` | Conditional rendering based on request state |
| `RiskBadge` | Semantic risk presentation |

Read requests are cancellable when parameters change or their consumers are unmounted.

POST and DELETE operations are initiated through explicit user actions and are not automatically retried.

## Dashboard Implementation

The Dashboard provides exploratory data analysis using four backend endpoints.

| Data or Feature | API Endpoint |
| --- | --- |
| Dataset statistics | `GET /eda/summary` |
| Country selection and profiles | `GET /countries` |
| Historical observations | `GET /countries/{country}/history` |
| Volatility ranking | `GET /eda/summary` |
| Extreme inflation analysis | `GET /eda/summary` |
| Multi-country comparison | `GET /eda/compare` |

### Historical Exploration

Users can select a country and display all available observations or the latest 12, 36, or 60 observations.

Country options originate from the backend. Profiles display historical inflation, volatility, price spike thresholds, observation counts, and latest Close values.

The Dashboard also displays the top five countries by annualized volatility, the most stable country, and extreme inflation country information.

### Multi-Country Comparison

The comparison interface supports up to six compatible country selections, optional start and end dates, date range validation, and filter reset.

Supported metrics are:

| Metric | Meaning |
| --- | --- |
| `normalized_100` | First available observation in the selected period normalized to 100 |
| `mom_pct` | Month-over-month percentage change |
| `close` | Historical Close values |

The frontend merges returned series by date for chart presentation. Comparison values are calculated by the backend.

### Data Interpretation

- Close values represent food price indices rather than individual commodity retail prices.
- Annualized inflation and volatility are historical indicators, not prediction risk classifications.
- The extreme inflation category follows the backend definition of average annualized inflation of at least 20%.
- Normalized indices and monthly percentage changes are preferable for cross-country comparisons.
- Raw Close values may have different underlying local units.
- Missing analytical values are displayed as unavailable, not zero.

Country names containing commas are subject to the backend comparison limitation documented in [API Integration](API.md#known-api-limitations).

## Prediction Simulation Implementation

The Prediction page provides an interface for running backend machine learning inference.

| File | Responsibility |
| --- | --- |
| `PredictionPage.tsx` | Parameter selection, form handling, and submission state |
| `PredictionResult.tsx` | Prediction summary, risk assessment, model comparison, and persistence feedback |
| `PredictionChart.tsx` | Actual historical and predicted Close visualization |
| `prediction.ts` | Model options, OHLC draft initialization, and input validation |
| `RiskBadge.tsx` | Backend risk category presentation |

### Simulation Modes

| Mode | Behavior |
| --- | --- |
| Quick Predict | Uses the latest available historical observation selected by the backend |
| What-If Simulation | Submits user-defined OHLC values and an optional observation date |

Both modes consume `POST /predict`.

Quick Predict omits `latest_data`. What-If Simulation includes the validated custom OHLC object.

The What-If form is initialized using the latest historical observation returned for the selected country. Changing the country resets its prediction workspace.

Supported models are Linear Regression, Random Forest, Multilayer Perceptron, and an all-model request.

The initial model selection is Linear Regression, following the API default. When all models are requested, the primary result follows the backend `primary_model` field.

### Input Validation

Client-side OHLC validation requires finite numerical values of at least 0.05.

The following relationships must hold:

```text
Low <= Open <= High
Low <= Close <= High
```

The optional observation date must be valid when supplied. Scenario notes are limited to 300 characters.

The backend remains the authoritative validator.

### Prediction Result Presentation

The interface displays:

- Country, input mode, and selected model.
- Effective OHLC values and input observation date.
- Input Close and predicted next-month Close.
- Predicted percentage change and log-return.
- Prediction target month.
- Backend risk classification, label, description, and spike indicator.
- Country-specific spike threshold.
- Backend-reported latency.
- Individual model predictions when available.
- History persistence feedback.

The frontend converts the raw log-return threshold to an equivalent percentage using:

```typescript
Math.expm1(spikeThreshold) * 100
```

Prediction percentage changes returned by the backend are already percentages and are not converted again.

### Historical and Forecast Visualization

The prediction chart maintains separate actual historical and forecast series.

Quick Predict uses recent observations returned by the prediction endpoint.

What-If Simulation retrieves original historical observations through the country history endpoint. This prevents modified scenario inputs from being presented as actual historical observations.

The forecast segment starts at the effective input Close and ends at the backend-predicted target Close.

The prediction target follows the effective observation date, not the current system date.

### Submission and Persistence

Prediction requests are submitted only through the form.

A request-in-flight guard prevents duplicate submissions while inference is pending. Form controls are disabled during submission.

The last completed result is identified separately from subsequently edited form values.

The user can enable or disable backend history persistence through `save_history`.

A returned `prediction_id` is used as storage feedback. The frontend does not independently persist predictions in localStorage or a separate database.

Failed prediction requests are not automatically retried. If a connection failure leaves persistence uncertain, users are advised to check history before repeating the request.

## Model Evaluation Implementation

The Evaluation page displays previously generated machine learning evaluation results. Changing filters does not retrain the models.

| File | Responsibility |
| --- | --- |
| `EvaluationPage.tsx` | Metrics tables, independent filters, residual statistics, and feature analysis details |
| `EvaluationCharts.tsx` | Actual vs Predicted scatter plot, residual histogram, and feature analysis bar chart |
| `evaluation.ts` | Model configuration and analytical chart transformations |

### Evaluation Data Sources

| Feature | Endpoint |
| --- | --- |
| Model metrics and recommendation | `GET /evaluation/metrics` |
| Prediction diagnostics and residual statistics | `GET /evaluation/predictions` |
| LR coefficients and RF feature importance | `GET /evaluation/features` |
| Diagnostic country selection | `GET /countries` |

### Model Performance Comparison

The metrics table displays MAE, RMSE, R², and MAPE for backend-provided model records, including the Naive Baseline.

Validation, Test, and all-dataset selections are supported.

The recommended model is displayed directly from `recommended_model`.

The interface separately highlights the lowest RMSE within each returned split, including the baseline when applicable. This presentation comparison does not replace the backend model recommendation.

### Metric Interpretation

| Metric | Interpretation |
| --- | --- |
| MAE | Mean absolute prediction error in log-return units |
| RMSE | Root mean squared prediction error in log-return units |
| R² | Coefficient of determination; may be negative |
| MAPE | Mean absolute percentage error for next-month price predictions |

MAPE values are already percentages. MAE and RMSE must not be presented as percentage errors without a documented conversion.

### Prediction Diagnostics

Diagnostic filters independently select Validation or Test data, a model or all models, and an optional country.

The Actual vs Predicted scatter plot uses:

- X-axis: backend `ret_next`.
- Y-axis: backend model-specific prediction values.
- Shared numerical bounds for both axes.
- A reference line representing `y = x`.

The residual histogram uses backend-provided model residuals and groups them into 20 equal-width intervals.

All selected models share the same histogram interval boundaries. Missing residuals are excluded rather than converted to zero.

Residual summary statistics are displayed directly from the backend response.

The diagnostic filters do not modify the separate model metrics table.

### Feature Analysis

| Analysis Mode | Chart Value |
| --- | --- |
| Linear Regression | `abs_lr_coefficient` |
| Random Forest | `rf_importance` |

The backend determines feature ranking.

The detailed LR table also displays signed coefficients. The LR intercept is displayed when applicable.

Supported top-feature options are 5, 10, 15, 20, 30, and 43.

LR coefficient magnitudes and RF feature importance are distinct analytical quantities and must not be interpreted as directly equivalent measures.

MLP and the Naive Baseline are not included as feature analysis modes because the current backend endpoint provides LR and RF feature data.

## Prediction History Implementation

The History page retrieves and manages prediction records persisted by the backend.

| File | Responsibility |
| --- | --- |
| `HistoryPage.tsx` | Server-side filters, pagination, history table, and action orchestration |
| `HistoryDialogs.tsx` | Detail presentation and deletion confirmation |
| `history.ts` | Timestamp and model formatting, safe extraction of stored response fields |

### History Data Sources

| Feature | Endpoint |
| --- | --- |
| History list and filtering | `GET /predictions/history` |
| Individual prediction details | `GET /predictions/history/{prediction_id}` |
| Record deletion | `DELETE /predictions/history/{prediction_id}` |
| Country selection | `GET /countries` |

### Filtering and Pagination

The interface supports country, requested model, and risk category filters.

Filtering and pagination are performed by the backend, not against a partial client-side list.

The interface uses `limit`, `offset`, `total`, and `has_more` from the pagination contract.

Available page sizes are 10, 20, 50, and 100 records. The initial page size is 20.

Changing a filter resets the offset to zero.

An unfiltered model selection omits `model_requested`. Selecting the all-model prediction filter submits `model_requested=all`.

### History Details

A native HTML dialog displays:

- Prediction identifier and creation timestamp.
- Country and simulation mode.
- Requested and primary model.
- Input date and prediction target.
- Stored OHLC values.
- Stored prediction and risk information.
- Scenario note.
- Additional model results when available.

The detail endpoint is requested when the user opens the dialog.

The frontend safely checks the structure of optional nested `full_response` fields before displaying model details and risk descriptions.

Opening stored prediction details does not execute new machine learning inference.

Creation timestamps with explicit timezone information are formatted in WIB using `Asia/Jakarta`. Timestamps without an explicit timezone are preserved rather than assigned an assumed timezone.

### Deletion Lifecycle

```text
Select history record
          |
          v
Open deletion confirmation
          |
          +-- Cancel --> Preserve record
          |
          v
Confirm deletion
          |
          v
DELETE /predictions/history/{prediction_id}
          |
          +-- Failure --> Display error
          |
          v
Confirmed deletion
          |
          v
Refresh backend history list
```

The frontend requires explicit confirmation before sending a deletion request.

Repeated submissions and closing the confirmation dialog are prevented while deletion is pending.

Success is displayed only when the backend returns `deleted: true` and the expected record identifier.

The history list is refreshed after confirmed deletion. If the deleted record was the last item on a non-first page, the interface requests the preceding page.

No optimistic deletion, bulk deletion, or automatic mutation retry is implemented.

If deletion cannot be confirmed, the user is advised to close the dialog and refresh history before attempting another operation.

## Design System

The application follows a scientific analytics dashboard visual direction, with a light content area, dark forest-green navigation, restrained semantic colors, and readable analytical visualizations.

### Color Tokens

| Token | Value | Purpose |
| --- | --- | --- |
| Background | `#F5F6F8` | Application background |
| Foreground | `#20322D` | Primary text |
| Card | `#FFFFFF` | Content surfaces |
| Primary | `#326B54` | Primary actions and accents |
| Primary hover | `#285743` | Primary action hover |
| Sidebar | `#172E29` | Application navigation |
| Sidebar foreground | `#E4ECE9` | Navigation text |
| Sidebar muted | `#A3BDB5` | Secondary navigation text |
| Sidebar active | `#34554C` | Active navigation item |
| Muted | `#EEF2F0` | Secondary surfaces |
| Muted foreground | `#64748B` | Secondary text |
| Border | `#E2E8E5` | Component boundaries |
| Success | `#237A4B` | Positive feedback |
| Success soft | `#E8F4EC` | Success background |
| Warning | `#B7791F` | Warning feedback |
| Warning soft | `#FFF5E0` | Warning background |
| Danger | `#C53030` | Error and high-risk feedback |
| Danger soft | `#FCE8E8` | Error background |
| Information | `#35679A` | Informational feedback |
| Information soft | `#EAF1F8` | Information background |

### Chart Palette

| Token | Value |
| --- | --- |
| Chart 1 | `#326B54` |
| Chart 2 | `#457B9D` |
| Chart 3 | `#C08C42` |
| Chart 4 | `#8876A5` |
| Chart 5 | `#C46C59` |
| Chart 6 | `#699BA0` |

Chart colors distinguish countries, models, and analytical series.

### Typography and Styling

The application uses Inter Variable, self-hosted through Fontsource.

Design tokens are defined in `src/index.css` using Tailwind CSS v4 `@theme static` variables.

Reusable design tokens should be preferred over repeated component-level color values.

The application uses native form controls and native HTML dialogs alongside reusable React components and Recharts visualizations.

### Risk Presentation

| Backend Category | Expected Display Label | Presentation |
| --- | --- | --- |
| `Rendah` | Normal | Green |
| `Sedang` | Waspada | Amber |
| `Tinggi` | Risiko Tinggi | Red |

Risk colors are presentation tokens only. Actual categories, labels, thresholds, and descriptions originate from the backend.

## Production Build Architecture

Vite uses Rolldown-based bundle splitting to separate application code, React-related dependencies, and Recharts-related dependencies.

The optimization was introduced in commit `ca2184e` without increasing Vite's default 500 kB chunk warning threshold.

### Latest Verified Build

| Asset | Minified Size | Gzip Size |
| --- | --- | --- |
| Application JavaScript | 96.03 kB | 23.95 kB |
| React and routing | 255.83 kB | 81.25 kB |
| Recharts-related dependencies | 461.44 kB | 129.07 kB |
| Rolldown runtime | 0.77 kB | 0.44 kB |
| Application CSS | 28.37 kB | 6.38 kB |

The latest build transformed 2,911 modules and completed in 365 ms without chunk size warnings.

These values describe the local final implementation build. They are not measurements of production page load performance.

Route-level lazy loading has not been introduced as an additional optimization. It may be considered if subsequent performance measurements justify it.

## Implementation Milestones

| Milestone | Description | Status |
| --- | --- | --- |
| FE-000 | Engineering foundation | Completed |
| FE-001 | Dependencies and design system | Completed |
| FE-002 | Application shell and routing | Completed |
| FE-003 | API client and TypeScript contracts | Completed |
| FE-004 | Dashboard and exploratory data analysis | Completed |
| FE-005 | Prediction simulation | Completed |
| FE-006 | Model evaluation | Completed |
| FE-007 | Prediction history | Completed |
| FE-008 | Integration and responsive verification | Build passed; runtime and comprehensive QA pending |
| FE-009 | Final documentation and handover | Documentation prepared; review and handover pending |

### Implementation Summary

- Functional application pages: 4/4 implemented.
- API service functions: 12/12 implemented.
- API endpoints connected to the UI: 12/12 integrated.
- ESLint and TypeScript compilation: Passed.
- Production build: Passed without chunk size warnings.
- Local production preview server: Successfully started.
- Comprehensive functional, responsive, and regression QA: Pending.
- Deployment and production acceptance: Pending.

See [API Integration](API.md) for endpoint mappings and [Deployment and QA Guide](DEPLOYMENT.md) for verification and handover responsibilities.