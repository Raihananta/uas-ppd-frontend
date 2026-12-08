# Food Price Spike Early Warning System — Frontend

**Prediksi Harga Pangan** is an Indonesian-language web application for historical food price analysis, next-month prediction simulation, and price spike risk assessment. It is a final project for the Data Mining Practicum course at Universitas Gadjah Mada.

The application uses historical World Bank Real-Time Food Prices (RTFP) data covering 25 countries and 4,734 monthly observations from 2007–2023. It is an analytical and simulation tool, not a real-time market monitoring service.

The frontend consumes the separate FastAPI backend. Historical observations, analytical statistics, model predictions, evaluation metrics, risk classifications, and prediction history must originate from that backend.

## Features and Current Status

| Route | Page | Scope | Status |
| --- | --- | --- | --- |
| `/` | Dashboard | Historical trends, country profiles, volatility, extreme inflation, and multi-country comparison | Implemented |
| `/prediction` | Simulasi Prediksi | Quick Predict, What-If OHLC simulation, model comparison, and spike risk assessment | Implemented |
| `/evaluation` | Evaluasi Model | MAE, RMSE, R², MAPE, prediction diagnostics, and LR/RF feature analysis | Planned |
| `/history` | Riwayat Prediksi | Saved predictions, filters, pagination, details, and deletion | Planned |

All four routes and responsive navigation are available. The shared backend health indicator, Dashboard, and Prediction Simulation have been implemented. Model Evaluation and Prediction History currently have route placeholders.

### Prediction Simulation

The prediction page supports:

- Quick Predict using the latest available historical OHLC observation.
- What-If Simulation using customizable OHLC inputs.
- Linear Regression, Random Forest, and Multilayer Perceptron (MLP).
- Comparison of prediction results across all three models.
- Next-month predicted Close and percentage change.
- Backend-generated price spike risk classifications.
- Historical and predicted price visualization.
- Optional scenario notes and backend-managed history storage.
- Input validation, loading states, and error feedback.

All machine learning inference is performed by the backend. The frontend does not generate artificial prediction results or independently classify prediction risks.

### Implementation Progress

| Milestone | Description | Status |
| --- | --- | --- |
| FE-000 | Engineering foundation | Completed |
| FE-001 | Dependencies and design system | Completed |
| FE-002 | Application shell and routing | Completed |
| FE-003 | API client and TypeScript contracts | Completed |
| FE-004 | Dashboard and exploratory data analysis | Completed |
| FE-005 | Prediction simulation | Completed |
| FE-006 | Model evaluation | Pending |
| FE-007 | Prediction history | Pending |
| FE-008 | Integration and responsive verification | Pending |
| FE-009 | Final documentation and handover | Pending |

**Current progress:**

- Functional application pages: **2/4 implemented**.
- API service functions: **12/12 implemented**.
- API endpoints connected to the UI: **6/12 integrated**.
- ESLint, TypeScript compilation, and production build: Passed.
- Production bundle splitting: Implemented.
- Initial Quick Predict smoke test: Passed.
- Comprehensive QA and deployment verification: Pending.

Implementation status does not indicate that all functional scenarios and edge cases have been tested. Comprehensive verification remains assigned to QA.

See the [API integration status](docs/API.md#endpoint-reference-and-integration-status) for endpoint-level details.

## Tech Stack

- React, TypeScript, Vite, React Router
- Tailwind CSS v4, Lucide React, Fontsource Inter Variable
- Recharts and `react-is`
- Fetch API, AbortController, OpenAPI 3.1, openapi-typescript 7.13.0
- ESLint, npm

## Getting Started

Prerequisites: Git, Node.js 24.19.0 (see `.nvmrc`), npm, and a running [UAS-PPD backend](https://github.com/Yoloez/UAS-PPD).

```bash
git clone https://github.com/parahyta/uas-ppd-frontend.git
cd uas-ppd-frontend

# During active development; use main after the implementation is merged.
git switch feat/frontend-implementation

# If using nvm:
nvm install
nvm use

npm ci
cp .env.example .env.local
```

The default local API base URL is:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

Start the backend in a separate terminal using its [setup guide](https://github.com/Yoloez/UAS-PPD/blob/feat/backend-implementation/backend/README.md).

Check its availability, then start the frontend:

```bash
curl -fsS http://127.0.0.1:8000/api/v1/health
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

The sidebar should display **API terhubung** when the backend is healthy. Restart Vite after changing environment variables.

The backend must remain running while using API-integrated application features.

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm ci` | Install locked dependencies |
| `npm run dev` | Start the development server |
| `npm run lint` | Run ESLint |
| `npm run build` | Check TypeScript and create `dist/` |
| `npm run preview` | Preview the production build |
| `npm run api:generate` | Regenerate types when the OpenAPI contract changes |

Before submitting implementation changes, run:

```bash
npm run lint && npm run build
```

To preview the production build using the same local origin as the development server:

```bash
npm run preview -- --host localhost --port 5173 --strictPort
```

Stop the development server before starting the preview server.

## Documentation

| Document | Contents |
| --- | --- |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Development workflow, commit conventions, and contribution guidelines |
| [Architecture](docs/ARCHITECTURE.md) | Application scope, folder structure, design system, implementation details, and milestones |
| [API Integration](docs/API.md) | Endpoints, generated contracts, client behavior, integration status, and known API limitations |
| [Deployment](docs/DEPLOYMENT.md) | Environment setup, build configuration, CORS, troubleshooting, and QA checklist |
| [OpenAPI schema](docs/openapi.json) | Snapshot of the backend contract |

## Deployment

The frontend is a static single-page application deployed separately from the FastAPI backend.

| Setting | Value |
| --- | --- |
| Framework | Vite |
| Recommended Node.js version | 24.19.0 |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | `dist/` |
| Production branch | `main`, after implementation merge |

Configure `VITE_API_BASE_URL` at build time using the deployed backend URL and enable SPA route fallback.

The backend CORS configuration must allow the deployed frontend origin.

Production bundle splitting separates application code, React-related dependencies, and Recharts-related dependencies. The latest production build has successfully completed without chunk size warnings.

OpenAPI type generation is not required during deployment because the generated TypeScript definitions are committed to the repository.

See the [deployment guide](docs/DEPLOYMENT.md) for the complete deployment instructions and QA handover.

## Known Limitations

- The application uses historical data and does not provide real-time market monitoring.
- Countries whose canonical names contain commas are temporarily unavailable for multi-country comparison due to the current backend parameter format.
- Backend health status is checked when the application layout is mounted, rather than through continuous polling.
- Model Evaluation and Prediction History are currently under development.
- Comprehensive prediction scenario testing, responsive verification, and production environment testing remain pending.

See the technical documentation for further details.

## Related Repository and Data Source

- [UAS-PPD — Machine Learning and Backend](https://github.com/Yoloez/UAS-PPD)
- [Backend implementation branch](https://github.com/Yoloez/UAS-PPD/tree/feat/backend-implementation)
- [Backend implementation PR](https://github.com/Yoloez/UAS-PPD/pull/1)

Dataset: World Bank — Real-Time Food Prices (RTFP).

The backend repository maintains the historical dataset, preprocessing pipeline, trained model artifacts, evaluation results, and prediction history persistence.

## Academic Context

**Data Mining Practicum — Final Project**

Software Engineering Technology  
Vocational College  
Universitas Gadjah Mada