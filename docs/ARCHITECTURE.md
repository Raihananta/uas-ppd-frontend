# Frontend Architecture

[Back to README](../README.md)

## System Architecture

The system uses independently maintained frontend and backend repositories.

```text
Frontend
React + TypeScript + Vite
        |
        +-- Application Layout & Routing
        |
        +-- Application Pages
        |
        +-- Reusable UI Components
        |
        +-- Analytical Chart Components
        |
        +-- React Hooks
        |
        +-- Validation & Formatting Utilities
        |
        +-- API Services
        |
        +-- Centralized HTTP Client
        |
        | HTTP / REST API / JSON
        |
Backend
Python + FastAPI
        |
        +-- Historical Dataset
        |
        +-- Machine Learning Inference
        |
        +-- Model Evaluation Data
        |
        +-- Prediction History (SQLite)
```

### Frontend Responsibilities

- User interface presentation.
- Application navigation.
- User interaction and form handling.
- Client-side input validation.
- API request and response handling.
- Data formatting and visualization.
- Loading, empty, validation, and error states.
- Responsive interface behavior.

### Backend Responsibilities

- Historical dataset management.
- Data preprocessing and feature engineering.
- Machine learning model loading and inference.
- Prediction risk classification.
- Model evaluation data services.
- Server-side input validation.
- Prediction history persistence.
- REST API and database management.

The frontend must use backend-provided data as the source of truth.

Analytical values, historical observations, model evaluation metrics, prediction results, and risk classifications must not be hardcoded or artificially generated in the frontend.

Frontend-side formatting, chart transformations, histogram binning, and documented unit conversions are permitted where required for presentation.

Static interface labels, design tokens, supported model options, and validation rules derived from the backend contract are permitted.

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

TypeScript request, response, and query parameter definitions are derived from the backend OpenAPI contract.

Read operations are managed through reusable request hooks where appropriate. Operations that create or modify backend data are initiated explicitly by user actions.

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
│   │   │   └── PredictionChart.tsx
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
│   │   ├── formatters.ts
│   │   └── prediction.ts
│   ├── pages/
│   │   ├── DashboardPage.tsx
│   │   ├── PredictionPage.tsx
│   │   ├── EvaluationPage.tsx
│   │   └── HistoryPage.tsx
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

### Directory Responsibilities

| Directory / File | Responsibility |
| --- | --- |
| `docs/` | Technical documentation and OpenAPI snapshot |
| `src/api/` | Generated types, aliases, API client, and service functions |
| `src/components/charts/` | Analytical chart components |
| `src/components/charts/DashboardCharts.tsx` | Historical price, volatility, and country comparison charts |
| `src/components/charts/PredictionChart.tsx` | Historical observations and predicted Close visualization |
| `src/components/prediction/` | Prediction-specific interface components |
| `src/components/prediction/PredictionResult.tsx` | Prediction results, risk assessment, model comparison, and persistence feedback |
| `src/components/DashboardUI.tsx` | Reusable panels, statistic cards, select fields, and detail rows |
| `src/components/PageHeader.tsx` | Shared page heading and description |
| `src/components/RequestFeedback.tsx` | Loading, empty, error, and idle states |
| `src/components/RiskBadge.tsx` | Risk category presentation based on backend classifications |
| `src/hooks/useApiQuery.ts` | GET request lifecycle, retry, and cancellation |
| `src/hooks/useBackendHealth.ts` | Backend health state |
| `src/layouts/` | Shared application shell and responsive navigation |
| `src/lib/formatters.ts` | Number, percentage, and date formatting |
| `src/lib/prediction.ts` | Supported model configuration, OHLC draft creation, and input validation |
| `src/pages/` | Route-level application pages and feature orchestration |
| `src/App.tsx` | Application route configuration |
| `src/main.tsx` | React entry point and router initialization |
| `src/index.css` | Global styles and static Tailwind theme variables |
| `src/vite-env.d.ts` | Environment variable types |
| `public/` | Static public assets |
| `vite.config.ts` | Development server and production bundle splitting |

The tree shows the main project files and will be extended as the remaining application features are implemented.

## Application Routes

| Route | Page | Description | Status |
| --- | --- | --- | --- |
| `/` | Dashboard | Historical data exploration and country comparison | Implemented |
| `/prediction` | Simulasi Prediksi | Quick Predict and What-If Simulation | Implemented |
| `/evaluation` | Evaluasi Model | Machine learning model evaluation | Route available |
| `/history` | Riwayat Prediksi | Prediction history management | Route available |

All four application routes have been implemented using React Router.

### Application Layout

All pages share a consistent application shell consisting of:

- Fixed desktop sidebar.
- Collapsible mobile and tablet navigation.
- Active navigation indicators.
- Reusable page headers.
- Responsive content container.
- Backend health status based on the actual API response.

The desktop sidebar is displayed at viewport widths of 1024px and above. Smaller viewports use a compact header with collapsible navigation.

Unknown routes redirect to the Dashboard.

The application shell, navigation, backend health indicator, Dashboard, and Prediction Simulation are implemented.

Model Evaluation and Prediction History currently have route placeholders.

Prediction detail and deletion confirmation are planned to be handled through dialogs within the prediction history page.

The shared health indicator is documented in [API Integration](API.md#backend-health-status).

## Features

### Dashboard & Exploratory Data Analysis

Status: Implemented.

- Historical dataset overview.
- Interactive historical food price visualization.
- Historical observation period filters.
- Country-specific inflation, volatility, and spike threshold information.
- Country volatility comparison.
- Extreme inflation analysis.
- Historical price comparison across up to six supported countries.
- Comparison using normalized indices, monthly percentage changes, or Close values.
- Comparison date range filtering.
- Loading, empty, and error states.
- Manual retry for failed GET requests.

### Prediction Simulation

Status: Implemented; comprehensive QA pending.

- Quick Predict using the latest available historical observation.
- What-If Simulation with customizable Open, High, Low, and Close (OHLC) values.
- Linear Regression, Random Forest, and Multilayer Perceptron (MLP) model selection.
- Comparison of prediction results across all three models.
- Next-month food price index prediction.
- Predicted percentage change and price spike risk indicators.
- Country-specific spike thresholds.
- Historical and predicted price visualization.
- Optional scenario notes.
- Optional prediction history storage.
- Client-side OHLC validation.
- Prediction loading and error states.
- Backend persistence feedback.
- Duplicate submission prevention while a request is pending.

### Model Evaluation

Status: Planned.

- Validation and Test dataset comparison.
- MAE, RMSE, R², and MAPE evaluation metrics.
- Comparison against the Naive Baseline.
- Machine learning model performance comparison.
- Actual vs Predicted scatter plot.
- Residual distribution visualization.
- Model and country filters for prediction diagnostics.
- Linear Regression coefficient and Random Forest feature importance visualization.

### Prediction History

Status: Planned.

- Paginated prediction history.
- Country, model, and risk category filters.
- Detailed prediction results.
- Historical input values and scenario information.
- All-model prediction details where available.
- Individual prediction history deletion with confirmation.

### General

- Responsive desktop, tablet, and mobile interfaces.
- Reusable UI components.
- Consistent visual design system.
- Backend health status indicator.
- Loading, empty, validation, and error states.

The final responsive behavior and complete interaction-state coverage of all application pages remain subject to comprehensive QA verification.

## Dashboard Implementation

The Dashboard uses four backend endpoints for dataset statistics, country selection, historical price observations, and multi-country comparison.

See the [endpoint reference](API.md#endpoint-reference-and-integration-status).

### Dashboard Components

| Component | Responsibility |
| --- | --- |
| `DashboardPage` | Dashboard request orchestration, filters, country profile, and analytical sections |
| `HistoricalPriceChart` | Historical Close line chart |
| `VolatilityChart` | Horizontal annualized volatility ranking |
| `CountryComparisonChart` | Multi-country historical comparison |
| `Panel` | Reusable analytical content container |
| `StatCard` | Dataset statistics and numerical summaries |
| `SelectField` | Reusable selection controls |
| `DetailRow` | Country profile information |
| `QueryView` | Request lifecycle presentation |
| `RequestFeedback` | Loading, empty, error, and idle feedback |

### Dashboard Data Sources

| Component | API Endpoint |
| --- | --- |
| Dataset statistics | `GET /eda/summary` |
| Country selection | `GET /countries` |
| Country profiles | `GET /countries` |
| Historical price chart | `GET /countries/{country}/history` |
| Volatility ranking | `GET /eda/summary` |
| Extreme inflation table | `GET /eda/summary` |
| Multi-country comparison | `GET /eda/compare` |

### Historical Data Exploration

Users can select a country and display all available historical observations or the latest 12, 36, or 60 observations.

Country options and default country selections are derived from the returned country list rather than a hardcoded dataset.

The country profile displays backend-provided inflation, volatility, spike threshold, observation count, currency information, and latest historical observation.

### Multi-Country Comparison

The comparison interface supports:

- A maximum of six supported countries.
- Normalized indices with a base value of 100.
- Month-over-month percentage changes.
- Raw Close values.
- Optional start and end date filters.
- Date range validation.
- Filter reset functionality.
- Loading, empty, and error feedback.

Comparison series are merged by observation date for visualization. Analytical comparison values are calculated by the backend.

### Data Interpretation

- Close values represent food price indices, not necessarily retail prices for an individual commodity.
- Annualized inflation and volatility profiles are historical indicators, not next-month prediction risk classifications.
- The extreme inflation category follows the backend definition of average annualized inflation of at least 20%.
- Normalized comparison uses the first available observation of each series in the selected period as base 100.
- Normalized indices or monthly percentage changes are preferable for cross-country comparisons because raw Close values may have different local units.
- Nullable analytical values are displayed as unavailable rather than converted to zero.
- Country comparison has a known limitation involving canonical country names that contain commas.

See [Known API Limitations](API.md#known-api-limitations) for further details.

### Verification Status

The Dashboard has been implemented and displayed successfully during local development using backend-provided data.

ESLint, TypeScript compilation, and production build verification have passed.

Comprehensive filter testing, error-state testing, and responsive verification remain assigned to QA.

## Prediction Simulation Implementation

The prediction page provides an interactive interface for running backend machine learning inference and displaying next-month food price index predictions.

The frontend does not contain trained machine learning models or perform prediction inference independently.

### Prediction Components

| File | Responsibility |
| --- | --- |
| `src/pages/PredictionPage.tsx` | Country selection, simulation form, submission state, and result orchestration |
| `src/components/prediction/PredictionResult.tsx` | Prediction summaries, risk assessment, all-model comparison, and history persistence feedback |
| `src/components/charts/PredictionChart.tsx` | Historical and predicted Close visualization |
| `src/components/RiskBadge.tsx` | Reusable backend risk category presentation |
| `src/lib/prediction.ts` | OHLC draft initialization, supported model options, and input validation |

### Prediction Data Sources

| Component | API Endpoint |
| --- | --- |
| Country selection | `GET /countries` |
| Latest historical OHLC values | `GET /countries` |
| Country-specific spike threshold | `GET /countries` |
| Prediction results | `POST /predict` |
| Risk classification | `POST /predict` |
| All-model prediction comparison | `POST /predict` |
| Recent Quick Predict observations | `POST /predict` |
| Unmodified What-If historical observations | `GET /countries/{country}/history` |
| Prediction persistence feedback | `POST /predict` |

### Simulation Modes

| Mode | Description |
| --- | --- |
| Quick Predict | Uses the latest available historical OHLC observation selected by the backend |
| What-If Simulation | Uses user-defined OHLC values and an optional observation date |

Both simulation modes use the same backend prediction endpoint.

Quick Predict deliberately omits `latest_data` from the request.

What-If Simulation submits custom OHLC values through `latest_data`.

The What-If form is initially populated using the latest historical OHLC values returned by the backend. Users can modify these values and reset them to the original observation.

If the optional observation date is omitted, the backend determines the effective input date according to its contract.

### Supported Models

| Model Identifier | Model |
| --- | --- |
| `lr` | Linear Regression |
| `rf` | Random Forest |
| `mlp` | Multilayer Perceptron |
| `all` | All three models |

The initial model selection is Linear Regression.

When all models are requested, the interface displays the individual results returned by the backend and identifies the primary model using `primary_model`.

The frontend does not independently select the best-performing model.

### OHLC Input Validation

OHLC validation is implemented in `src/lib/prediction.ts`.

The frontend validates the following rules before submitting a What-If request:

- Open, High, Low, and Close must be valid finite numbers.
- Every OHLC value must be at least 0.05.
- Low must not exceed High.
- Open must be between Low and High.
- Close must be between Low and High.
- An optional observation date must be valid.

The validation relationships are:

```text
Low <= Open <= High
Low <= Close <= High
```

Invalid OHLC inputs display field-specific feedback and prevent submission.

The backend remains the authoritative validator.

Scenario notes are limited to 300 characters in the frontend form.

### Prediction Request Lifecycle

```text
Select country and model
          |
          v
Choose simulation mode
          |
          +-- Quick Predict
          |   Use backend-selected latest observation
          |
          +-- What-If Simulation
              Validate custom OHLC inputs
          |
          v
Build PredictRequest
          |
          v
POST /api/v1/predict
          |
          v
Backend machine learning inference
          |
          v
PredictResponse
          |
          +-- Predicted Close
          +-- Predicted percentage change
          +-- Risk classification
          +-- Historical observations
          +-- All-model results, when requested
          +-- History persistence identifier
          |
          v
Render prediction result
```

Prediction requests are initiated only after the user submits the form.

The submission lifecycle supports:

| State | Behavior |
| --- | --- |
| Idle | Displays instructions before a prediction is requested |
| Loading | Displays progress feedback and disables form submission |
| Success | Displays the backend-generated prediction response |
| Error | Displays error feedback while retaining user inputs |

The interface uses a request-in-flight guard to prevent repeated submission while a prediction is pending.

Failed prediction requests are not automatically retried.

If a connection failure occurs after a request with history storage enabled, the interface advises users to check the prediction history before submitting again.

Changing the selected country recreates the prediction workspace so that OHLC values from the previous country are not reused.

Changes to simulation parameters do not alter the last prediction result until a new request is submitted. The interface identifies displayed results as belonging to the last completed request.

### Prediction Results

The result interface displays:

- Selected country and input mode.
- Backend model label.
- Input observation date.
- Input Close value.
- Predicted Close value.
- Predicted percentage change.
- Prediction target month.
- Backend risk category and display label.
- Backend risk description.
- Country-specific spike threshold.
- Spike prediction indicator.
- Predicted log-return.
- Log-return threshold.
- Backend-reported latency.
- Actual OHLC values used for inference.
- All-model comparison, where available.
- History persistence feedback.

All prediction values originate from the backend response.

### Risk Presentation

The reusable `RiskBadge` component maps backend risk categories to semantic presentation colors.

| Backend Risk Category | Expected Display Label | Presentation |
| --- | --- | --- |
| `Rendah` | Normal | Success / Green |
| `Sedang` | Waspada | Warning / Amber |
| `Tinggi` | Risiko Tinggi | Danger / Red |

The displayed risk label is obtained from the backend response.

The frontend does not calculate or override the backend risk classification.

### Numerical Interpretation

The backend provides prediction returns in both log-return and percentage-change formats.

The raw prediction spike threshold is expressed as a log-return threshold.

For percentage presentation, the frontend uses the equivalent conversion:

```text
threshold_percentage = (exp(spike_threshold) - 1) * 100
```

The JavaScript implementation uses `Math.expm1()` for this conversion.

This is a presentation-level unit conversion, not a new machine learning calculation or risk classification.

The `pred_pct_change` field is already expressed as a percentage and must not be multiplied by 100 again.

Prediction target dates follow the effective input observation date rather than the current system date.

### Historical and Prediction Visualization

The prediction chart uses two distinct analytical series:

- Actual historical Close observations.
- A forecast segment connecting the model's input Close to the predicted Close.

Quick Predict uses recent observations provided by the prediction response.

What-If Simulation retrieves original historical observations through the country history endpoint to avoid displaying modified scenario values as actual historical data.

The What-If forecast segment starts from the effective scenario Close used by the backend.

Historical observations remain unchanged.

The prediction target point is an estimate and must not be presented as an observed historical value.

### Prediction History Persistence

The simulation form allows users to enable or disable history storage.

The `save_history` request option determines whether the backend should persist the prediction.

When a prediction ID is returned, the interface displays a storage confirmation and a link to the Prediction History route.

When no prediction ID is returned, the interface indicates that the response does not contain a history record identifier.

The frontend does not independently store prediction history in localStorage or a separate frontend database.

The Prediction History route is available, but its list, detail, and deletion features will be implemented in FE-007.

### Verification Status

Developer verification completed:

- ESLint verification.
- TypeScript compilation.
- Production build verification.
- Initial Quick Predict request and result rendering.
- Backend-generated prediction values displayed in the interface.
- Prediction history identifier returned by the backend.

Comprehensive verification of What-If Simulation, model combinations, validation rules, persistence behavior, error states, and responsive layouts remains assigned to QA.

Prediction chart sizing and the previously reported red browser indicator or request also require review during QA because their causes have not been confirmed.

See [Deployment and QA Guide](DEPLOYMENT.md) for the verification checklist.

## Design System

The application follows a scientific analytics dashboard visual direction, prioritizing information clarity, readable data visualizations, accessible risk indicators, and consistent interaction patterns.

The interface uses a light content area, a dark forest-green navigation sidebar, and restrained semantic colors.

### Color Tokens

| Token | Value | Purpose |
| --- | --- | --- |
| Background | `#F5F6F8` | Application background |
| Foreground | `#20322D` | Primary text |
| Card | `#FFFFFF` | Content surfaces |
| Primary | `#326B54` | Primary actions and accents |
| Primary hover | `#285743` | Primary action hover state |
| Sidebar | `#172E29` | Application navigation |
| Sidebar foreground | `#E4ECE9` | Navigation text |
| Sidebar muted | `#A3BDB5` | Secondary navigation text |
| Sidebar active | `#34554C` | Active navigation item |
| Muted | `#EEF2F0` | Secondary surfaces |
| Muted foreground | `#64748B` | Secondary text |
| Border | `#E2E8E5` | Component boundaries |
| Success | `#237A4B` | Positive feedback and normal risk |
| Success soft | `#E8F4EC` | Positive feedback background |
| Warning | `#B7791F` | Warning and moderate risk |
| Warning soft | `#FFF5E0` | Warning background |
| Danger | `#C53030` | Errors and high risk |
| Danger soft | `#FCE8E8` | Error background |
| Information | `#35679A` | Informational feedback |
| Information soft | `#EAF1F8` | Informational background |

### Chart Palette

| Token | Value |
| --- | --- |
| Chart 1 | `#326B54` |
| Chart 2 | `#457B9D` |
| Chart 3 | `#C08C42` |
| Chart 4 | `#8876A5` |
| Chart 5 | `#C46C59` |
| Chart 6 | `#699BA0` |

Chart colors are intended to distinguish countries, models, and analytical data series.

The prediction chart uses green for actual historical observations, blue for Quick Predict forecast segments, and amber for What-If forecast segments.

### Typography

The application uses Inter Variable, self-hosted through Fontsource.

### Styling Architecture

Design tokens are defined in `src/index.css` using Tailwind CSS v4 `@theme static` variables.

Static theme generation ensures that chart components can reference CSS color variables directly.

Shared design tokens should be used instead of repeating color values across individual components.

The application prioritizes:

- Consistent typography and spacing.
- Readable charts and numerical information.
- Accessible text contrast.
- Visible keyboard focus states.
- Responsive layouts.
- Clear interaction feedback.
- Reusable interface components.

Risk colors are presentation tokens only. Actual risk classifications, thresholds, and descriptions must originate from the backend API.

### Reusable Interface Components

| Component | Purpose |
| --- | --- |
| `PageHeader` | Consistent page titles and descriptions |
| `Panel` | Shared content container |
| `StatCard` | Numerical and analytical summaries |
| `SelectField` | Consistent selection controls |
| `DetailRow` | Label-value information display |
| `RequestFeedback` | Loading, empty, error, and idle feedback |
| `QueryView` | Conditional rendering of API request results |
| `RiskBadge` | Semantic risk presentation |

Reusable components should remain independent of specific backend request execution where practical.

## State Management

The frontend uses React's built-in state management and hooks.

| Mechanism | Purpose |
| --- | --- |
| `useState` | Form values, selected filters, and local interface state |
| `useMemo` | Stable parameter-dependent request functions |
| `useEffect` | GET request lifecycle and backend health checks |
| `useRef` | Prediction submission guard |
| `useApiQuery` | Read request state, cancellation, and manual retry |
| `useBackendHealth` | Shared backend health status |

No external global state management library has been introduced.

API communication is centralized in service functions rather than duplicated across presentation components.

Read requests can be cancelled when their consumers are unmounted or their parameters change.

POST prediction requests are initiated by explicit user actions.

## Production Build Architecture

The application uses Vite with Rolldown-based production bundle splitting.

The build configuration separates:

- React and routing dependencies.
- Recharts-related dependencies.
- Application code.
- Bundler runtime code where required.

The initial Dashboard build produced a single JavaScript chunk that exceeded Vite's default 500 kB warning threshold.

Bundle splitting was introduced in commit `ca2184e` without increasing the warning threshold.

### Latest Verified Build

| JavaScript Chunk | Minified Size | Gzip Size |
| --- | --- | --- |
| Application | 56.42 kB | 15.56 kB |
| React and routing | 255.83 kB | 81.25 kB |
| Recharts-related dependencies | 446.93 kB | 125.84 kB |
| Rolldown runtime | 0.77 kB | 0.44 kB |

The FE-005 production build completed successfully in 412 ms without chunk size warnings.

The largest generated JavaScript chunk is 446.93 kB, below the default warning threshold.

These values describe the local FE-005 build and are expected to change as additional features are implemented.

Final production bundle sizes and runtime behavior must be reviewed again during integration and deployment verification.

See the [Deployment Guide](DEPLOYMENT.md#build-verification-and-production-preview) for production preview instructions.

## Project Status

Currently under development.

### Engineering Foundation

- [x] Frontend repository initialization
- [x] React, TypeScript, and Vite foundation
- [x] Node.js runtime configuration
- [x] ESLint configuration
- [x] Initial production build verification
- [x] UI/UX design reference preparation

### Backend Preparation

- [x] Local backend setup
- [x] Backend health check verification
- [x] Backend informational endpoint verification
- [x] OpenAPI contract retrieval
- [x] Frontend environment configuration
- [x] Environment variable template
- [x] Initial frontend API connection

### Frontend Foundation

- [x] Initial UI dependencies and design tokens
- [x] UI foundation lint and production build verification
- [x] Application layout and routing
- [x] Responsive navigation
- [x] Shared page header component
- [x] Initial application shell visual verification

### API Foundation

- [x] OpenAPI schema snapshot
- [x] Automated TypeScript type generation
- [x] Reusable API type aliases
- [x] Centralized API client
- [x] HTTP and network error handling
- [x] Request cancellation support
- [x] All 12 API service functions
- [x] Backend health status hook
- [x] Backend health status integration
- [x] API foundation lint and production build verification

### Dashboard Implementation

- [x] Initial reusable panels, form controls, and feedback components
- [x] Recharts integration
- [x] Reusable GET request hook
- [x] Numerical and date formatting utilities
- [x] Dashboard and exploratory data analysis
- [x] Historical price chart and country profiles
- [x] Volatility ranking and extreme inflation table
- [x] Multi-country comparison
- [x] Dashboard loading, empty, and error states

### Prediction Implementation

- [x] Prediction parameter form
- [x] Backend-provided country selection
- [x] Quick Predict implementation
- [x] What-If Simulation implementation
- [x] Supported model selection
- [x] OHLC input validation
- [x] Prediction request lifecycle
- [x] Backend prediction result presentation
- [x] Reusable risk indicator
- [x] Historical and prediction chart implementation
- [x] All-model comparison implementation
- [x] Optional scenario notes
- [x] Optional history storage
- [x] Duplicate submission prevention
- [x] Prediction loading and error states
- [x] Initial Quick Predict smoke test
- [x] Prediction history identifier received
- [x] FE-005 lint and production build verification
- [ ] Comprehensive prediction scenario verification by QA

### Build Optimization

- [x] Production bundle splitting configuration
- [x] Post-splitting build size verification
- [x] FE-005 production build without chunk size warnings
- [ ] Final application production runtime verification

### Remaining Application Features

- [ ] Model evaluation
- [ ] Evaluation metrics and model comparison
- [ ] Actual vs Predicted visualization
- [ ] Residual distribution visualization
- [ ] Feature importance visualization
- [ ] Prediction history
- [ ] History filtering and pagination
- [ ] Prediction history details
- [ ] Prediction history deletion
- [ ] Remaining page-specific interaction states

### Quality Assurance & Deployment

- [ ] Complete responsive interface verification
- [ ] All 12 application API endpoints integrated into the UI
- [ ] Complete backend integration verification
- [ ] Comprehensive functional and regression testing
- [ ] Final lint and production build verification
- [ ] Final documentation and implementation handover
- [ ] Deployment
- [ ] Production environment verification

### Implementation Milestones

| Milestone | Description | Status |
| --- | --- | --- |
| FE-000 | Engineering foundation | Completed |
| FE-001 | Dependencies and design system | Completed |
| FE-002 | Application shell and routing | Completed |
| FE-003 | API client and TypeScript contracts | Completed |
| FE-004 | Dashboard and exploratory data analysis | Implemented; comprehensive QA pending |
| FE-005 | Prediction simulation | Implemented; comprehensive QA pending |
| FE-006 | Model evaluation | Pending |
| FE-007 | Prediction history | Pending |
| FE-008 | Integration and responsive verification | Pending |
| FE-009 | Final documentation and handover | Pending |

Current implementation progress:

- Functional application pages: **2/4 implemented**.
- API service functions: **12/12 implemented**.
- API endpoints integrated into the UI: **6/12 integrated**.
- Latest lint and production build: Passed.
- Comprehensive QA and deployment verification: Pending.

Implementation milestones describe development progress and do not indicate that every acceptance scenario has been tested.

Current endpoint integration progress is maintained in [API Integration](API.md#endpoint-reference-and-integration-status).

Comprehensive testing and deployment responsibilities are documented in the [Deployment and QA Guide](DEPLOYMENT.md).