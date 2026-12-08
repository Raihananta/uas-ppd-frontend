# Food Price Spike Early Warning System — Frontend

**Prediksi Harga Pangan** is an Indonesian-language web application for historical food price analysis, next-month prediction simulation, machine learning model evaluation, and price spike risk assessment.

The application is a final project for the Data Mining Practicum course at Universitas Gadjah Mada.

It uses historical World Bank Real-Time Food Prices (RTFP) data covering 25 countries and 4,734 monthly observations from 2007–2023. The application is an analytical and simulation tool, not a real-time market monitoring service.

The frontend consumes a separately maintained FastAPI backend. Historical observations, analytical statistics, model predictions, evaluation metrics, risk classifications, and prediction history originate from the backend.

## Application Features

| Route | Page | Features | Implementation |
| --- | --- | --- | --- |
| `/` | Dashboard | Historical trends, country profiles, volatility rankings, extreme inflation, and multi-country comparison | Completed |
| `/prediction` | Simulasi Prediksi | Quick Predict, What-If OHLC simulation, model comparison, spike risk assessment, and optional history storage | Completed |
| `/evaluation` | Evaluasi Model | MAE, RMSE, R², MAPE, Naive Baseline comparison, prediction diagnostics, and LR/RF feature analysis | Completed |
| `/history` | Riwayat Prediksi | Saved predictions, server-side filtering, pagination, detail dialogs, and deletion confirmation | Completed |

Additional features include responsive navigation, backend health monitoring, reusable analytical charts, input validation, and loading, empty, and error states.

All machine learning inference and risk classification are performed by the backend. The frontend does not generate artificial analytical values or prediction results.

## Project Status

Frontend implementation is complete and ready for comprehensive QA and deployment preparation.

| Component | Status |
| --- | --- |
| Application pages | 4/4 implemented |
| API service functions | 12/12 implemented |
| API endpoints connected to the UI | 12/12 integrated |
| ESLint | Passed |
| TypeScript compilation | Passed |
| Production build | Passed |
| Production bundle splitting | Implemented |
| Production chunk size warnings | None in the latest build |
| Comprehensive functional QA | Pending |
| Production deployment | Pending |

Implementation completion does not imply that every functional scenario, edge case, or production requirement has been verified.

See the [API integration status](docs/API.md#endpoint-reference-and-integration-status) and [Deployment and QA Guide](docs/DEPLOYMENT.md).

## Tech Stack

- React, TypeScript, Vite, React Router
- Tailwind CSS v4, Lucide React, Fontsource Inter Variable
- Recharts and `react-is`
- Fetch API and AbortController
- OpenAPI 3.1 and openapi-typescript 7.13.0
- ESLint and npm

## Getting Started

Prerequisites: Git, Node.js 24.19.0 (see `.nvmrc`), npm, and a running [UAS-PPD backend](https://github.com/Yoloez/UAS-PPD).

Clone the frontend repository:

```bash
git clone https://github.com/parahyta/uas-ppd-frontend.git
cd uas-ppd-frontend

# Use the implementation branch before the final merge.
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

Verify backend availability and start the frontend:

```bash
curl -fsS http://127.0.0.1:8000/api/v1/health
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

The sidebar should display **API terhubung** when the backend health requirements are satisfied.

The backend must remain running while using API-integrated features. Restart Vite after changing environment variables.

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm ci` | Install locked dependencies |
| `npm run dev` | Start the development server |
| `npm run lint` | Run ESLint |
| `npm run build` | Check TypeScript and generate the production build |
| `npm run preview` | Preview the production build locally |
| `npm run api:generate` | Regenerate TypeScript definitions when the OpenAPI contract changes |

Verify implementation changes:

```bash
npm run lint && npm run build
```

To preview production assets using the existing local development origin, stop the development server and run:

```bash
npm run preview -- --host localhost --port 5173 --strictPort
```

## Documentation

| Document | Contents |
| --- | --- |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Development workflow and contribution guidelines |
| [Frontend Architecture](docs/ARCHITECTURE.md) | Application structure, implementation details, design system, and build architecture |
| [API Integration](docs/API.md) | Backend contract, services, endpoint mapping, and integration limitations |
| [Deployment and QA Guide](docs/DEPLOYMENT.md) | Environment configuration, deployment instructions, acceptance checklist, and handover |
| [OpenAPI Schema](docs/openapi.json) | Snapshot of the backend API contract |

## Deployment

The frontend is a static single-page application deployed separately from the FastAPI backend.

| Setting | Value |
| --- | --- |
| Framework | Vite |
| Recommended Node.js version | 24.19.0 |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | `dist/` |
| Intended production branch | `main`, after implementation merge |

Configure `VITE_API_BASE_URL` using the deployed backend URL at build time.

The backend must allow the deployed frontend origin through its CORS configuration. The frontend hosting platform must support SPA route fallback.

Production bundle splitting separates application code, React-related dependencies, and Recharts-related dependencies. The latest local production build completed without chunk size warnings.

OpenAPI type generation is not required during normal deployment because the generated definitions are committed to the repository.

See the [Deployment and QA Guide](docs/DEPLOYMENT.md) for detailed instructions.

## Known Limitations

- The application uses historical data and does not provide real-time market monitoring.
- Prediction target dates follow the effective model input date, not the current system date.
- Canonical country names containing commas are excluded from multi-country comparison because of the current backend parameter format.
- Backend health status is checked when the application layout is mounted rather than through continuous polling.
- Comprehensive functional, responsive, regression, and production testing remain pending.
- Prediction history access, deletion permissions, and database persistence must be reviewed before public deployment.

## Related Repository and Data Source

- [UAS-PPD — Machine Learning and Backend](https://github.com/Yoloez/UAS-PPD)
- [Backend implementation branch](https://github.com/Yoloez/UAS-PPD/tree/feat/backend-implementation)
- [Backend implementation PR](https://github.com/Yoloez/UAS-PPD/pull/1)

Dataset: World Bank — Real-Time Food Prices (RTFP).

The backend repository maintains the dataset, preprocessing pipeline, trained model artifacts, evaluation results, and prediction history persistence.

## Academic Context

**Data Mining Practicum — Final Project**

Software Engineering Technology  
Vocational College  
Universitas Gadjah Mada