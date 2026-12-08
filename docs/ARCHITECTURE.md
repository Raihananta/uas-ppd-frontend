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
        +-- React Hooks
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
- Loading, empty, and error states.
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
│   │   │   └── DashboardCharts.tsx
│   │   ├── DashboardUI.tsx
│   │   ├── PageHeader.tsx
│   │   └── RequestFeedback.tsx
│   ├── hooks/
│   │   ├── useApiQuery.ts
│   │   └── useBackendHealth.ts
│   ├── layouts/
│   │   └── DashboardLayout.tsx
│   ├── lib/
│   │   └── formatters.ts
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
| `src/components/DashboardUI.tsx` | Panels, statistic cards, select fields, and detail rows |
| `src/components/PageHeader.tsx` | Shared page heading and description |
| `src/components/RequestFeedback.tsx` | Loading, empty, error, and idle states |
| `src/hooks/useApiQuery.ts` | GET request lifecycle, retry, and cancellation |
| `src/hooks/useBackendHealth.ts` | Backend health state |
| `src/layouts/` | Shared shell and responsive navigation |
| `src/lib/formatters.ts` | Number, percentage, and date formatting |
| `src/pages/` | Route-level pages |
| `src/App.tsx` | Route configuration |
| `src/main.tsx` | Entry point and router initialization |
| `src/index.css` | Global styles and static Tailwind theme variables |
| `src/vite-env.d.ts` | Environment variable types |
| `public/` | Static public assets |
| `vite.config.ts` | Development server and production bundle splitting |

The tree shows the main tracked files and is extended as application features are implemented.


## Application Routes

| Route | Page | Description | Status |
| --- | --- | --- | --- |
| `/` | Dashboard | Historical data exploration and country comparison | Implemented |
| `/prediction` | Simulasi Prediksi | Quick Predict and What-If Simulation | Route available |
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

The application shell, navigation, backend health indicator, and Dashboard are implemented. The remaining three page routes are placeholders.

Prediction detail and deletion confirmation will be handled through dialogs within the prediction history page.

The shared health indicator is documented in [API Integration](API.md#backend-health-status).

## Features

### Dashboard & Exploratory Data Analysis

- Historical dataset overview.
- Interactive historical food price visualization.
- Historical observation period filters.
- Country-specific inflation, volatility, and spike threshold information.
- Country volatility comparison.
- Extreme inflation analysis.
- Historical price comparison across up to six countries.
- Comparison using normalized indices, monthly percentage changes, or Close values.

### Prediction Simulation

- Quick Predict using the latest available historical observation.
- What-If Simulation with customizable Open, High, Low, and Close (OHLC) values.
- Linear Regression, Random Forest, and Multilayer Perceptron (MLP) model selection.
- Comparison of prediction results across all three models.
- Next-month food price prediction.
- Predicted percentage change and price spike risk indicators.
- Country-specific spike thresholds.
- Historical and predicted price visualization.
- Optional scenario notes.
- Optional prediction history storage.
- Input validation and prediction feedback.

### Model Evaluation

- Validation and Test dataset comparison.
- MAE, RMSE, R², and MAPE evaluation metrics.
- Comparison against the Naive Baseline.
- Machine learning model performance comparison.
- Actual vs Predicted scatter plot.
- Residual distribution visualization.
- Model and country filters for prediction diagnostics.
- Linear Regression coefficient and Random Forest feature importance visualization.

### Prediction History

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

The Dashboard features, shared application shell, responsive navigation, API foundation, and backend health indicator are implemented. Prediction simulation, model evaluation, and prediction history remain planned. The final responsive, loading, empty, validation, and error-state coverage for all pages is not yet verified.

## Dashboard Implementation

The Dashboard uses four backend endpoints for dataset statistics, country selection, historical price observations, and multi-country comparison. See the [endpoint table](API.md#endpoint-reference-and-integration-status).

Implemented features include the historical chart, country profile, top five annualized volatility ranking, extreme inflation table, comparison filters (up to six supported countries), three comparison metrics, date range validation, reset, and GET retry controls. Default country selections are derived from the returned country list rather than a hardcoded dataset.

### Data Interpretation

- Close values are food price indices, not necessarily retail prices for an individual commodity.
- Annualized inflation and volatility profiles are historical indicators, not the next-month risk classification.
- The extreme inflation category follows the backend definition (average annualized inflation ≥20%).
- Normalized comparison uses the first available observation of each series in the selected period as base 100.
- Use normalized or monthly percentage change metrics for cross-country comparisons; raw Close values may have different local units.
- Nullable values are displayed as unavailable rather than converted to zero.
- Country comparison has a known limitation involving comma-containing names; see [API Integration](API.md#known-api-limitations).

The Dashboard screenshot and lint/build results confirm its implemented local state. Full filter, error-state, and responsive testing remains part of QA.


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
| Warning | `#B7791F` | Warning and moderate risk |
| Danger | `#C53030` | Errors and high risk |
| Information | `#35679A` | Informational feedback |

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

### Typography

The application uses Inter Variable, self-hosted through Fontsource.

### Styling Architecture

Design tokens are defined in `src/index.css` using Tailwind CSS v4 `@theme static` variables.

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

### Application Features

- [x] Initial reusable panels, form controls, and feedback components
- [x] Recharts integration
- [x] Reusable GET request hook and numerical/date formatting
- [x] Dashboard and exploratory data analysis
- [x] Historical price chart and country profiles
- [x] Volatility ranking and extreme inflation table
- [x] Multi-country comparison
- [x] Dashboard loading, empty, and error states
- [x] Production bundle splitting configuration
- [ ] Production bundle warning and runtime re-verification
- [ ] Prediction simulation
- [ ] Model evaluation
- [ ] Prediction history
- [ ] Page-specific loading, empty, validation, and error states

### Quality Assurance & Deployment

- [ ] Complete responsive interface verification
- [ ] All 12 application API endpoints integrated into the UI
- [ ] Complete backend integration verification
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
| FE-004 | Dashboard and exploratory data analysis | Implemented; final verification pending |
| FE-005 | Prediction simulation | Pending |
| FE-006 | Model evaluation | Pending |
| FE-007 | Prediction history | Pending |
| FE-008 | Integration and responsive verification | Pending |
| FE-009 | Final documentation and handover | Pending |

Current endpoint integration progress is maintained in [API Integration](API.md#endpoint-reference-and-integration-status).
