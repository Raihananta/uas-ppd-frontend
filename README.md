# Food Price Spike Early Warning System — Frontend

A web-based frontend for a food price spike early warning system, developed as a final project for the Data Mining Practicum course at Universitas Gadjah Mada.

## Overview

Prediksi Harga Pangan provides an interactive analytical interface for exploring historical food price data, simulating next-month price predictions, identifying potential price spike risks, and evaluating machine learning model performance.

The system uses historical World Bank Real-Time Food Prices (RTFP) data covering 25 countries between 2007 and 2023, with 4,734 historical observations.

This application is intended for historical data analysis and prediction simulation, not real-time market monitoring.

The frontend is developed independently from the machine learning and backend application and communicates with the backend through a REST API.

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

The features listed above represent the intended application scope. The application shell, navigation, API foundation, and backend health integration have been implemented. Page-specific functionality is currently under development.

## Tech Stack

### Core Technologies

| Technology | Purpose |
| --- | --- |
| React | User interface development |
| TypeScript | Static typing and API contracts |
| Vite | Development server and production build |
| ESLint | Code quality and linting |
| npm | Dependency management |

### UI Foundation

| Technology | Purpose |
| --- | --- |
| Tailwind CSS v4 | Utility-first styling and responsive layouts |
| React Router | Client-side application navigation |
| Lucide React | Interface icons |
| Fontsource Inter Variable | Self-hosted application typography |

The UI foundation, styling configuration, design tokens, shared application layout, and client-side routing have been implemented.

### API Integration

| Technology | Purpose |
| --- | --- |
| Fetch API | REST API communication |
| OpenAPI 3.1 | Backend API contract |
| openapi-typescript 7.13.0 | TypeScript type generation |
| AbortController | Cancellation of unnecessary API requests |

The centralized API client and service functions for all 12 application endpoints have been implemented.

The backend health endpoint has been integrated into the shared application layout.

### Planned UI Libraries

- shadcn/ui — Reusable UI components as needed.
- Recharts — Interactive data visualization.

Additional dependencies will be introduced only when required.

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

Design tokens are defined in `src/index.css` using Tailwind CSS v4 theme variables.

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

## Application Routes

| Route | Page | Description | Status |
| --- | --- | --- | --- |
| `/` | Dashboard | Historical data exploration and country comparison | Route available |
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

The application shell and navigation are implemented. Page-specific functionality and API integration are currently under development.

Prediction detail and deletion confirmation will be handled through dialogs within the prediction history page.

### Backend Health Status

The shared application layout displays the backend health status using the `/api/v1/health` endpoint.

| State | Display Label | Description |
| --- | --- | --- |
| Checking | Memeriksa koneksi API... | Health request is in progress |
| Online | API terhubung | Backend, required ML models, and database are operational |
| Degraded | API perlu diperiksa | Backend responds but one or more health requirements are not satisfied |
| Offline | API tidak terhubung | Backend request or response processing fails |

The health check is managed by `useBackendHealth` and shared between desktop and mobile navigation.

The health check runs when the application layout is mounted. Continuous polling is not currently implemented. Refresh the application to perform another health check.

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
│   └── openapi.json
├── public/
├── src/
│   ├── api/
│   │   ├── client.ts
│   │   ├── schema.generated.ts
│   │   ├── services.ts
│   │   └── types.ts
│   ├── components/
│   │   └── PageHeader.tsx
│   ├── hooks/
│   │   └── useBackendHealth.ts
│   ├── layouts/
│   │   └── DashboardLayout.tsx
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
└── README.md
```

### Directory Responsibilities

| Directory / File | Responsibility |
| --- | --- |
| `docs/openapi.json` | Snapshot of the backend OpenAPI contract |
| `src/api/client.ts` | Centralized HTTP client and error handling |
| `src/api/schema.generated.ts` | Automatically generated TypeScript API definitions |
| `src/api/services.ts` | Service functions for all 12 application API endpoints |
| `src/api/types.ts` | Reusable API type aliases and query parameter definitions |
| `src/components/` | Shared and reusable interface components |
| `src/hooks/` | Reusable React hooks |
| `src/hooks/useBackendHealth.ts` | Backend health check and connection state |
| `src/layouts/` | Shared application shell and responsive navigation |
| `src/pages/` | Route-level application pages |
| `src/App.tsx` | Application route configuration |
| `src/main.tsx` | React application entry point and router initialization |
| `src/index.css` | Global styles and design tokens |
| `src/vite-env.d.ts` | Environment variable type declarations |
| `.env.example` | Environment configuration template |
| `public/` | Static public assets |

The directory structure will be extended as reusable components, data visualizations, and application features are implemented.

## Related Repositories

| Repository | Responsibility |
| --- | --- |
| [UAS-PPD Frontend](https://github.com/parahyta/uas-ppd-frontend) | Frontend application and user interface |
| [UAS-PPD](https://github.com/Yoloez/UAS-PPD) | Machine learning pipeline, model artifacts, and backend REST API |

Backend implementation reference:

- Branch: `feat/backend-implementation`
- [Backend Documentation](https://github.com/Yoloez/UAS-PPD/blob/feat/backend-implementation/backend/README.md)
- [Backend Pull Request](https://github.com/Yoloez/UAS-PPD/pull/1)

The frontend repository does not contain machine learning models, historical dataset files, Python backend services, or a separate database.

## Getting Started

### Prerequisites

- Git.
- Node.js 24.19.0.
- npm.
- Access to a running UAS-PPD backend for API-integrated functionality.

The recommended Node.js version is specified in `.nvmrc`.

### 1. Clone the Repository

Clone the frontend repository:

```bash
git clone https://github.com/parahyta/uas-ppd-frontend.git
cd uas-ppd-frontend
```

During active frontend development, switch to the implementation branch:

```bash
git switch feat/frontend-implementation
```

Once the implementation has been merged, use the stable `main` branch instead.

### 2. Configure the Node.js Runtime

If using Node Version Manager (nvm):

```bash
nvm install
nvm use
```

Verify the runtime:

```bash
node --version
npm --version
```

### 3. Install Dependencies

Install dependencies using the committed lockfile:

```bash
npm ci
```

### 4. Configure Environment Variables

Create a local environment configuration:

```bash
cp .env.example .env.local
```

The default configuration uses the local FastAPI backend:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

Modify the API base URL if using a different backend environment.

### 5. Start the Backend

Ensure the UAS-PPD backend is running.

Follow the instructions in the [backend repository documentation](https://github.com/Yoloez/UAS-PPD/blob/feat/backend-implementation/backend/README.md) to configure and start the backend locally.

Verify backend availability:

```bash
curl -fsS http://127.0.0.1:8000/api/v1/health
```

### 6. Start the Frontend

Start the frontend development server:

```bash
npm run dev
```

Open the application at:

```text
http://localhost:5173
```

The Vite development server is configured to use port `5173` with strict port enforcement.

If port `5173` is already occupied, stop the conflicting development process before restarting the frontend.

This configuration keeps the frontend development origin consistent with the backend CORS configuration.

### 7. Verify the Connection

Check the backend health indicator in the application sidebar or mobile navigation.

When the backend is operational, the indicator displays:

```text
API terhubung
```

If the backend cannot be reached, verify that:

- The backend process is running.
- The API base URL is correct.
- The frontend development server has been restarted after environment changes.
- The backend CORS configuration allows the frontend origin.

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

The frontend health indicator has been connected to the backend health endpoint and successfully connected during local development.

This verification does not indicate that all application API endpoints have been tested or integrated into their respective pages.

### Environment Variables

The frontend API client uses the following environment variable:

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Yes, for API functionality | Backend REST API base URL, including `/api/v1` |

Create a local environment configuration from the provided template:

```bash
cp .env.example .env.local
```

Default local development configuration:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

Restart the Vite development server after modifying environment variables.

The API base URL must point to an accessible FastAPI backend and include the `/api/v1` prefix.

The `.env.example` template is tracked in Git. Local environment files are excluded from version control.

Variables prefixed with `VITE_` are exposed to the browser and must not contain passwords, API secrets, or private credentials.

### CORS Configuration

The frontend and backend run on different origins during local development.

The backend must allow requests from the frontend origin:

```text
http://localhost:5173
```

If accessing the frontend through an alternative hostname or port, the corresponding origin must also be permitted by the backend CORS configuration.

CORS is configured on the backend. It cannot be resolved by adding arbitrary request headers or disabling browser security features in the frontend.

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

## API Reference

The frontend is designed to consume all 12 application API endpoints under `/api/v1`.

All service functions are implemented in `src/api/services.ts`.

### System

| Method | Endpoint | Service Function | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | `getHealth()` | Backend availability and system health |

### Countries & Exploratory Data Analysis

| Method | Endpoint | Service Function | Purpose |
| --- | --- | --- | --- |
| GET | `/countries` | `getCountries()` | Country list, metadata, profiles, and latest OHLC values |
| GET | `/countries/{country}/history` | `getCountryHistory()` | Historical food price observations |
| GET | `/eda/summary` | `getEDASummary()` | Dataset statistics, volatility, and extreme inflation analysis |
| GET | `/eda/compare` | `compareCountries()` | Historical price comparison across countries |

### Prediction

| Method | Endpoint | Service Function | Purpose |
| --- | --- | --- | --- |
| POST | `/predict` | `predictPrice()` | Quick Predict, What-If Simulation, and all-model comparison |

### Model Evaluation

| Method | Endpoint | Service Function | Purpose |
| --- | --- | --- | --- |
| GET | `/evaluation/metrics` | `getEvaluationMetrics()` | Model evaluation metrics |
| GET | `/evaluation/predictions` | `getEvaluationPredictions()` | Actual vs Predicted and residual data |
| GET | `/evaluation/features` | `getEvaluationFeatures()` | Linear Regression coefficients and Random Forest feature importance |

### Prediction History

| Method | Endpoint | Service Function | Purpose |
| --- | --- | --- | --- |
| GET | `/predictions/history` | `getPredictionHistory()` | History list, filtering, and pagination |
| GET | `/predictions/history/{prediction_id}` | `getPredictionHistoryDetail()` | Detailed prediction history |
| DELETE | `/predictions/history/{prediction_id}` | `deletePredictionHistory()` | Delete a prediction history record |

The backend also provides an informational `GET /` endpoint and automatically generated API documentation.

The OpenAPI schema and actual backend responses are the source of truth for request parameters, response types, validation rules, numerical units, and available functionality.

### API Integration Principles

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

### API Integration Status

| API Group | Endpoint Count | Service Functions | UI Integration |
| --- | --- | --- | --- |
| System | 1 | 1/1 | 1/1 |
| Countries & EDA | 4 | 4/4 | 0/4 |
| Prediction | 1 | 1/1 | 0/1 |
| Evaluation | 3 | 3/3 | 0/3 |
| Prediction History | 3 | 3/3 | 0/3 |
| **Total** | **12** | **12/12** | **1/12** |

### Endpoint Integration Checklist

| Method | Endpoint | Service | UI Integration |
| --- | --- | --- | --- |
| GET | `/health` | Implemented | Integrated |
| GET | `/countries` | Implemented | Pending |
| GET | `/countries/{country}/history` | Implemented | Pending |
| GET | `/eda/summary` | Implemented | Pending |
| GET | `/eda/compare` | Implemented | Pending |
| POST | `/predict` | Implemented | Pending |
| GET | `/evaluation/metrics` | Implemented | Pending |
| GET | `/evaluation/predictions` | Implemented | Pending |
| GET | `/evaluation/features` | Implemented | Pending |
| GET | `/predictions/history` | Implemented | Pending |
| GET | `/predictions/history/{prediction_id}` | Implemented | Pending |
| DELETE | `/predictions/history/{prediction_id}` | Implemented | Pending |

The backend health endpoint has been integrated into the shared application layout.

The remaining service functions are available but have not yet been integrated into their respective application pages.

Service implementation and UI integration are tracked separately.

An endpoint is considered integrated when the frontend successfully communicates with the backend and uses the actual response in the appropriate interface.

Relevant loading, empty, validation, and error conditions must also be verified before final delivery.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm install` | Install or update project dependencies |
| `npm ci` | Install dependencies using the committed lockfile |
| `npm run dev` | Start the development server |
| `npm run lint` | Run ESLint |
| `npm run build` | Compile TypeScript and generate the production build |
| `npm run preview` | Preview the generated production build locally |
| `npm run api:generate` | Generate TypeScript definitions from the OpenAPI snapshot |

### Build Verification

Before submitting changes, run:

```bash
npm run lint && npm run build
```

The production build is generated in the `dist/` directory.

The following implementation milestones have successfully passed ESLint, TypeScript compilation, and production build verification:

- Engineering foundation.
- UI dependencies and design system.
- Responsive application shell and routing.
- OpenAPI contract and TypeScript generation.
- Centralized API client and service functions.
- Backend health status integration.

### Production Build Preview

To preview the production build locally:

```bash
npm run build
npm run preview
```

Open the URL displayed in the terminal.

The backend must also be running to test API functionality.

If the preview server uses a different port from the development server, ensure the corresponding preview origin is permitted by the backend CORS configuration.

## Deployment Guide

The frontend is intended to be deployed as a static single-page application, independently from the FastAPI backend.

Deployment should be performed after the required application features and API integration have been verified.

### Production Build Configuration

| Setting | Value |
| --- | --- |
| Framework | Vite |
| Root directory | Repository root |
| Recommended Node.js version | 24.19.0 |
| Package manager | npm |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Production branch | `main`, after implementation merge |

No Python runtime, machine learning artifacts, historical dataset files, or database services are required on the frontend hosting platform.

OpenAPI type generation is not required during deployment because the generated definitions are already committed.

### Production Environment

Configure `VITE_API_BASE_URL` using the deployed backend URL.

Example:

```env
VITE_API_BASE_URL=https://your-backend-domain.example/api/v1
```

Replace the example domain with the actual backend deployment URL.

Vite environment variables are resolved during the build process. Rebuild and redeploy the frontend after changing the API base URL.

The production API base URL must not point to `localhost` or `127.0.0.1`.

The production environment variable should be configured directly through the frontend hosting platform.

Do not expose backend credentials or other sensitive configuration through Vite environment variables.

### Deployment Requirements

- The backend must be deployed and accessible from the frontend.
- The backend must successfully load all required machine learning models and historical data.
- The backend database must be operational.
- The frontend must use the correct production API base URL.
- The backend CORS configuration must allow the deployed frontend origin.
- Both services should use HTTPS in production.
- The frontend hosting platform must support SPA route fallback to `index.html`.
- The production build must pass lint and TypeScript compilation checks.
- The deployment must use the intended stable frontend branch.

### SPA Routing

The application uses React Router with browser-based routing.

The hosting platform must serve `index.html` for frontend application routes, including:

```text
/
/prediction
/evaluation
/history
```

Without SPA fallback configuration, direct route access or browser refreshes may return HTTP 404.

The exact rewrite configuration depends on the selected hosting provider.

### Deployment Workflow

1. Verify that the backend deployment is operational.
2. Verify the deployed backend health endpoint.
3. Retrieve the deployed backend URL.
4. Configure `VITE_API_BASE_URL` in the frontend hosting environment.
5. Configure the frontend build settings.
6. Configure SPA route fallback.
7. Deploy the frontend.
8. Ensure the backend CORS configuration allows the deployed frontend origin.
9. Verify the frontend backend health indicator.
10. Verify navigation and API communication.
11. Verify all application features in the deployed environment.

### Deployment Troubleshooting

| Issue | Recommended Verification |
| --- | --- |
| Backend health indicator is offline | Verify backend availability, API base URL, CORS, and browser Network requests |
| API requests return HTTP 404 | Verify the API base URL includes `/api/v1` and matches the backend contract |
| API requests return HTTP 422 | Verify request payloads and query parameters |
| Browser reports a CORS error | Ensure the backend permits the deployed frontend origin |
| Browser reports mixed-content errors | Ensure the frontend and backend use HTTPS |
| Direct route access returns HTTP 404 | Configure SPA fallback to `index.html` |
| Environment variable changes are not applied | Rebuild and redeploy the frontend |
| Dependency installation fails | Verify Node.js compatibility and use the committed lockfile |
| TypeScript build fails | Verify source code and compatibility with the generated API definitions |
| Prediction history is lost after backend restart | Verify backend database persistence with the backend deployment owner |

### Deployment Verification

After deployment, verify:

#### Application

- [ ] Frontend application loads successfully.
- [ ] Navigation between all four application routes works.
- [ ] Direct route access and page refreshes work.
- [ ] No unexpected browser console errors appear.
- [ ] Desktop and mobile layouts remain usable.

#### Backend Communication

- [ ] Backend health check succeeds.
- [ ] Backend health indicator reflects the actual connection status.
- [ ] API requests use the production backend URL.
- [ ] No CORS errors occur.
- [ ] No mixed-content errors occur.
- [ ] Failed requests display appropriate error feedback.
- [ ] All 12 application API endpoints are verified.

#### Dashboard

- [ ] Country list and historical observations load correctly.
- [ ] Dashboard statistics use backend-provided data.
- [ ] Country-specific profile information is displayed correctly.
- [ ] Historical observation filters work.
- [ ] Volatility and extreme inflation information use backend data.
- [ ] Country comparison works.

#### Prediction Simulation

- [ ] Quick Predict returns actual backend-generated results.
- [ ] What-If Simulation uses the submitted OHLC values.
- [ ] Input validation works correctly.
- [ ] All-model prediction comparison works.
- [ ] Prediction risk indicators match the backend response.
- [ ] Scenario notes and history storage work correctly.
- [ ] Historical and predicted prices are displayed accurately.

#### Model Evaluation

- [ ] Evaluation metrics use backend-provided results.
- [ ] Validation and Test dataset filters work.
- [ ] Actual vs Predicted visualization uses actual evaluation data.
- [ ] Residual distribution uses backend-provided residuals.
- [ ] Feature importance data loads correctly.

#### Prediction History

- [ ] Prediction history can be retrieved.
- [ ] History filters and pagination work.
- [ ] Prediction details can be opened.
- [ ] Prediction history records can be deleted with confirmation.
- [ ] History changes are reflected in the backend database.

Deletion verification should use designated test records.

The hosting provider, frontend deployment URL, and backend deployment URL will be documented after deployment is completed.

## Development Workflow

The project uses a lightweight branch-based Git workflow.

| Branch | Responsibility |
| --- | --- |
| `main` | Stable project baseline |
| `feat/frontend-implementation` | Frontend feature development |

Frontend changes are developed independently from the backend repository.

Implementation changes should be committed with descriptive commit messages and verified before being merged into `main`.

### Commit Conventions

The project uses descriptive commit prefixes:

- `feat:` — New application functionality.
- `fix:` — Bug fixes.
- `chore:` — Project configuration and dependency changes.
- `refactor:` — Internal code restructuring.
- `style:` — Formatting or styling changes.
- `docs:` — Documentation updates.

Examples:

```text
chore: initialize React TypeScript frontend
chore: configure frontend dependencies and styling
feat: establish application design tokens and visual foundation
feat: implement responsive application shell and routing
chore: add OpenAPI contract and TypeScript generation
feat: implement centralized API client and endpoint services
feat: integrate backend health status
docs: document API integration and environment configuration
```

### Development Guidelines

- Keep frontend and backend responsibilities separate.
- Follow the existing backend API contract.
- Use generated API definitions and reusable type aliases.
- Keep API communication separate from presentation components.
- Use shared design tokens and reusable UI components.
- Avoid unnecessary dependencies.
- Do not hardcode analytical values or prediction results.
- Handle loading, empty, validation, and error states appropriately.
- Cancel unnecessary read requests where appropriate.
- Avoid automatically retrying operations that modify backend data.
- Do not manually edit generated API definitions.
- Do not commit local environment files.
- Commit `package-lock.json` when dependencies change.
- Commit OpenAPI snapshots and generated definitions together when the contract changes.
- Verify lint and production build before merging implementation changes.
- Keep documentation aligned with the actual repository implementation.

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

- [ ] Additional reusable application components
- [ ] Data visualization library integration
- [ ] Dashboard and exploratory data analysis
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
| FE-004 | Dashboard and exploratory data analysis | Pending |
| FE-005 | Prediction simulation | Pending |
| FE-006 | Model evaluation | Pending |
| FE-007 | Prediction history | Pending |
| FE-008 | Integration and responsive verification | Pending |
| FE-009 | Final documentation and handover | Pending |

Current API progress:

- API service functions: **12/12 implemented**.
- API endpoints integrated into the UI: **1/12 integrated**.

## Data Source

World Bank — Real-Time Food Prices (RTFP).

The application uses historical data covering 25 countries during 2007–2023, with 4,734 historical observations.

Historical datasets, preprocessing logic, machine learning model artifacts, and evaluation results are maintained in the related machine learning and backend repository.

All analytical values displayed by the application must originate from the backend API.

## Academic Context

**Data Mining Practicum — Final Project**

Software Engineering Technology  
Vocational College  
Universitas Gadjah Mada