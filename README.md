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
- Backend availability monitoring.
- Loading, empty, validation, and error states.

All features listed above represent the intended application scope. Implementation is currently in progress.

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

The UI foundation, styling configuration, design tokens, shared application
layout, and client-side routing have been implemented.

Data visualization and API integration are currently under development.

### Planned UI and Integration Libraries

- shadcn/ui — Reusable UI components as needed.
- Recharts — Interactive data visualization.
- Fetch API — REST API communication.

Additional dependencies will be introduced only when required by the application.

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
- Backend connection status placeholder.

The desktop sidebar is displayed at viewport widths of 1024px and above.
Smaller viewports use a compact header with collapsible navigation.

Unknown routes redirect to the Dashboard.

The application shell and navigation are implemented. Page-specific
functionality and API integration are currently under development.

Prediction detail and deletion confirmation will be handled through
dialogs within the prediction history page.

## System Architecture

The system uses independently maintained frontend and backend repositories.

```text
Frontend
React + TypeScript + Vite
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

## Project Structure

```text
uas-ppd-frontend/
├── public/
├── src/
│   ├── components/
│   │   └── PageHeader.tsx
│   ├── layouts/
│   │   └── DashboardLayout.tsx
│   ├── pages/
│   │   ├── DashboardPage.tsx
│   │   ├── PredictionPage.tsx
│   │   ├── EvaluationPage.tsx
│   │   └── HistoryPage.tsx
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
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
| `src/components/` | Shared and reusable interface components |
| `src/layouts/` | Application shell and responsive navigation |
| `src/pages/` | Route-level application pages |
| `src/App.tsx` | Application route configuration |
| `src/main.tsx` | React application entry point and router initialization |
| `src/index.css` | Global styles and design tokens |
| `public/` | Static public assets |

The directory structure will be extended as API services, data
visualizations, and application features are implemented.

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

### Installation

Clone the frontend repository:

```bash
git clone https://github.com/parahyta/uas-ppd-frontend.git
cd uas-ppd-frontend
```

If using Node Version Manager (nvm):

```bash
nvm use
```

Install dependencies using the committed lockfile:

```bash
npm ci
```

### Development Server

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

## Backend Integration

The frontend communicates with the existing FastAPI backend through HTTP requests and JSON responses.

The frontend and backend do not need to be located in the same repository.

For local API integration, follow the setup instructions in the [backend repository documentation](https://github.com/Yoloez/UAS-PPD/blob/feat/backend-implementation/backend/README.md).

The local development environment uses the following addresses:

| Service | URL |
| --- | --- |
| Frontend | `http://localhost:5173` |
| Backend | `http://127.0.0.1:8000` |
| API Base URL | `http://127.0.0.1:8000/api/v1` |
| Swagger UI | `http://127.0.0.1:8000/docs` |
| ReDoc | `http://127.0.0.1:8000/redoc` |
| OpenAPI Schema | `http://127.0.0.1:8000/openapi.json` |
| Backend Health Check | `http://127.0.0.1:8000/api/v1/health` |

Both services must be running to test API-integrated functionality locally.

### Local Backend Verification

The backend has been successfully started in a local Python 3.12 environment.

The health check confirmed:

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

The OpenAPI 3.1 schema has also been exported from the running backend for frontend API contract development.

```bash
curl -fsS http://127.0.0.1:8000/openapi.json \
  -o uas-ppd-openapi.json
```

Backend availability has been verified through a direct HTTP request.

This verification does not indicate that the frontend has already consumed all API endpoints. Frontend API integration is currently under development.

### Environment Variables

The planned frontend API configuration uses the following environment variable:

| Variable | Description |
| --- | --- |
| `VITE_API_BASE_URL` | Base URL of the backend REST API, including `/api/v1` |

Local development configuration:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

The `.env.example` template, local environment configuration, and API client will be introduced during the frontend integration phase.

Local environment files must not be committed to the repository.

Variables prefixed with `VITE_` are exposed to the browser and must not contain passwords, API secrets, or private credentials.

## API Reference

The frontend is designed to consume all 12 application API endpoints under `/api/v1`.

### System

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/health` | Backend availability and system health |

### Countries & Exploratory Data Analysis

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/countries` | Country list, metadata, profile information, and latest OHLC values |
| GET | `/countries/{country}/history` | Historical food price observations |
| GET | `/eda/summary` | Dataset statistics, volatility, and extreme inflation analysis |
| GET | `/eda/compare` | Historical price comparison across countries |

### Prediction

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/predict` | Quick Predict, What-If Simulation, and all-model comparison |

### Model Evaluation

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/evaluation/metrics` | Model evaluation metrics |
| GET | `/evaluation/predictions` | Actual vs Predicted and residual data |
| GET | `/evaluation/features` | Linear Regression coefficients and Random Forest feature importance |

### Prediction History

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/predictions/history` | Prediction history list, filtering, and pagination |
| GET | `/predictions/history/{prediction_id}` | Detailed prediction history |
| DELETE | `/predictions/history/{prediction_id}` | Delete a prediction history record |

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

| API Group | Endpoint Count | Frontend Status |
| --- | --- | --- |
| System | 1 | Pending |
| Countries & EDA | 4 | Pending |
| Prediction | 1 | Pending |
| Evaluation | 3 | Pending |
| Prediction History | 3 | Pending |
| **Total** | **12** | **0/12 integrated** |

The health endpoint has been independently verified through a direct HTTP request.

An endpoint will be considered integrated only after the frontend successfully communicates with the backend, uses the actual response, and handles relevant loading, empty, or error conditions.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm install` | Install or update project dependencies |
| `npm ci` | Install dependencies using the committed lockfile |
| `npm run dev` | Start the development server |
| `npm run lint` | Run ESLint |
| `npm run build` | Compile TypeScript and generate the production build |
| `npm run preview` | Preview the generated production build locally |

### Build Verification

Before submitting changes, run:

```bash
npm run lint && npm run build
```

The production build is generated in the `dist/` directory.

The initial engineering foundation and UI styling foundation have successfully passed ESLint, TypeScript compilation, and production build verification.

## Deployment Guide

The frontend is intended to be deployed as a static single-page application, independently from the FastAPI backend.

Deployment should be performed after the required application features and API integration have been verified.

### Production Build Configuration

| Setting | Value |
| --- | --- |
| Framework | Vite |
| Root directory | Repository root |
| Recommended Node.js version | 24.19.0 |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | `dist` |

### Production Environment

Once API integration is implemented, configure `VITE_API_BASE_URL` using the deployed backend URL.

Example:

```env
VITE_API_BASE_URL=https://your-backend-domain.example/api/v1
```

Replace the example domain with the actual backend deployment URL.

Vite environment variables are resolved during the build process. Rebuild and redeploy the frontend after changing the API base URL.

The production API base URL must not point to `localhost` or `127.0.0.1`.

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

### Deployment Workflow

1. Verify that the backend deployment is operational.
2. Retrieve the deployed backend URL.
3. Configure `VITE_API_BASE_URL` in the frontend hosting environment.
4. Configure the frontend build settings.
5. Deploy the frontend.
6. Ensure the backend CORS configuration allows the deployed frontend origin.
7. Verify frontend navigation and API communication.
8. Verify all application features on the deployed environment.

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
- [ ] API requests use the production backend URL.
- [ ] No CORS errors occur.
- [ ] No mixed-content errors occur.
- [ ] Failed requests display appropriate error feedback.

#### Application Features

- [ ] Country list and historical observations load correctly.
- [ ] Dashboard statistics use backend-provided data.
- [ ] Country comparison works.
- [ ] Quick Predict returns actual backend-generated results.
- [ ] What-If Simulation uses the submitted OHLC values.
- [ ] All-model prediction comparison works.
- [ ] Prediction risk indicators match the backend response.
- [ ] Evaluation metrics and diagnostic charts use backend data.
- [ ] Feature importance data loads correctly.
- [ ] Prediction history can be retrieved and filtered.
- [ ] Prediction details can be opened.
- [ ] Prediction history records can be deleted with confirmation.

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
docs: update frontend stack and local backend verification
```

### Development Guidelines

- Keep frontend and backend responsibilities separate.
- Follow the existing backend API contract.
- Use shared design tokens and reusable UI components.
- Avoid unnecessary dependencies.
- Keep API communication separate from presentation components.
- Handle loading, empty, validation, and error states appropriately.
- Do not commit local environment files.
- Commit `package-lock.json` when dependencies change.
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
- [x] OpenAPI contract retrieval
- [ ] Frontend API connection

### Frontend Implementation

- [x] Initial UI dependencies and design tokens
- [x] UI foundation lint and production build verification
- [x] Application layout and routing
- [x] Responsive navigation
- [x] Shared page header component
- [x] Initial application shell visual verification
- [ ] Additional reusable application components
- [ ] API client and TypeScript contracts
- [ ] Dashboard and exploratory data analysis
- [ ] Prediction simulation
- [ ] Model evaluation
- [ ] Prediction history

### Quality Assurance & Deployment

- [ ] Responsive interface verification
- [ ] All 12 application API endpoints integrated
- [ ] Backend integration verification
- [ ] Final lint and production build verification
- [ ] Final documentation and implementation handover
- [ ] Deployment
- [ ] Production environment verification

## Data Source

World Bank — Real-Time Food Prices (RTFP).

The application uses historical data covering 25 countries during 2007–2023.

Historical datasets, preprocessing logic, machine learning model artifacts, and evaluation results are maintained in the related machine learning and backend repository.

## Academic Context

**Data Mining Practicum — Final Project**

Software Engineering Technology  
Vocational College  
Universitas Gadjah Mada