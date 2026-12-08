# Food Price Spike Early Warning System — Frontend

**Prediksi Harga Pangan** is an Indonesian-language web application for historical food price analysis, next-month prediction simulation, and price spike risk assessment. It is a final project for the Data Mining Practicum course at Universitas Gadjah Mada.

The application uses historical World Bank Real-Time Food Prices (RTFP) data covering 25 countries and 4,734 monthly observations from 2007–2023. It is an analytical and simulation tool, not a real-time market monitoring service.

The frontend consumes the separate FastAPI backend. Historical observations, analytical statistics, model predictions, evaluation metrics, risk classifications, and prediction history must originate from that backend.

## Features and Current Status

| Route | Page | Scope | Status |
| --- | --- | --- | --- |
| `/` | Dashboard | Historical trends, country profiles, volatility, extreme inflation, and multi-country comparison | Implemented |
| `/prediction` | Simulasi Prediksi | Quick Predict, What-If OHLC simulation, model comparison, and spike risk | Planned |
| `/evaluation` | Evaluasi Model | MAE, RMSE, R², MAPE, prediction diagnostics, and LR/RF feature analysis | Planned |
| `/history` | Riwayat Prediksi | Saved predictions, filters, pagination, details, and deletion | Planned |

All four routes and responsive navigation are available. The shared backend health indicator and Dashboard are implemented. Prediction, evaluation, and history currently have route placeholders.

**API progress:** 12/12 service functions implemented; 5/12 endpoints connected to the UI. Full endpoint, error-state, responsive, and deployment verification remains pending. See [API integration status](docs/API.md#endpoint-reference-and-integration-status).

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

Start the backend in a separate terminal using its [setup guide](https://github.com/Yoloez/UAS-PPD/blob/feat/backend-implementation/backend/README.md). Check its availability, then start the frontend:

```bash
curl -fsS http://127.0.0.1:8000/api/v1/health
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The sidebar should display **API terhubung** when the backend is healthy. Restart Vite after changing environment variables.

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm ci` | Install locked dependencies |
| `npm run dev` | Start the development server |
| `npm run lint` | Run ESLint |
| `npm run build` | Check TypeScript and create `dist/` |
| `npm run preview` | Preview the production build |
| `npm run api:generate` | Regenerate types when the OpenAPI contract changes |

## Documentation

| Document | Contents |
| --- | --- |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Development workflow, commit conventions, and contribution guidelines |
| [Architecture](docs/ARCHITECTURE.md) | Application scope, folder structure, design system, and milestones |
| [API Integration](docs/API.md) | Endpoints, generated contracts, client behavior, integration status, and known API limitations |
| [Deployment](docs/DEPLOYMENT.md) | Environment setup, build configuration, CORS, troubleshooting, and QA checklist |
| [OpenAPI schema](docs/openapi.json) | Snapshot of the backend contract |

## Deployment

The frontend is a static SPA deployed separately from the backend. Use `npm ci`, `npm run build`, and publish `dist/`. Configure `VITE_API_BASE_URL` at build time and enable SPA route fallback. See the [deployment guide](docs/DEPLOYMENT.md) for the complete handover.

## Related Repository and Data Source

- [UAS-PPD — Machine Learning and Backend](https://github.com/Yoloez/UAS-PPD)
- [Backend implementation branch](https://github.com/Yoloez/UAS-PPD/tree/feat/backend-implementation)
- [Backend implementation PR](https://github.com/Yoloez/UAS-PPD/pull/1)

Dataset: World Bank — Real-Time Food Prices (RTFP). The backend repository maintains the dataset, preprocessing pipeline, trained model artifacts, and evaluation results.

## Academic Context

**Data Mining Practicum — Final Project**

Software Engineering Technology  
Vocational College  
Universitas Gadjah Mada
