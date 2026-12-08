# Food Price Early Warning System — Frontend

A web-based frontend for a food price spike early warning system, developed as a final project for the Data Mining Practicum course at Universitas Gadjah Mada.

## Overview

Food Price Early Warning System provides an interactive analytical interface for exploring historical food price data, simulating next-month price predictions, identifying potential price spike risks, and evaluating machine learning model performance.

The system uses historical World Bank Real-Time Food Prices (RTFP) data covering 25 countries between 2007 and 2023.

This application is intended for historical data analysis and prediction simulation, not real-time market monitoring.

The frontend is developed independently from the machine learning and backend application and communicates with the backend through a REST API.

## Features

### Dashboard & Exploratory Data Analysis

- Historical dataset overview.
- Interactive historical food price visualization.
- Country-specific inflation, volatility, and spike threshold information.
- Country volatility comparison.
- Extreme inflation analysis.
- Historical price comparison across multiple countries.

### Prediction Simulation

- Quick Predict using the latest available historical observation.
- What-If Simulation with customizable OHLC values.
- Linear Regression, Random Forest, and MLP model selection.
- Next-month food price prediction.
- Predicted percentage change and price spike risk indicators.
- Historical and predicted price visualization.
- Comparison of results across all three models.

### Model Evaluation

- Validation and Test dataset comparison.
- MAE, RMSE, R², and MAPE evaluation metrics.
- Machine learning model performance comparison.
- Actual vs Predicted scatter plot.
- Residual distribution visualization.
- Feature importance visualization.

### Prediction History

- Paginated prediction history.
- Country, model, and risk category filters.
- Detailed prediction results.
- Individual prediction history deletion with confirmation.

### General

- Responsive desktop, tablet, and mobile interfaces.
- Reusable UI components.
- Loading, empty, validation, and error states.

All features listed above represent the planned application scope. Implementation is currently in progress.

## Tech Stack

### Core Technologies

- React — User interface development.
- TypeScript — Static typing and API contracts.
- Vite — Development server and production build.
- ESLint — Code quality and linting.
- npm — Dependency management.

### Planned UI and Integration Libraries

- Tailwind CSS — Styling and responsive layouts.
- shadcn/ui — Reusable UI components.
- React Router — Client-side navigation.
- Recharts — Interactive data visualization.
- Lucide React — Interface icons.
- Fetch API — REST API communication.

## Application Routes

| Route | Page | Description |
| --- | --- | --- |
| `/` | Dashboard | Historical data exploration and country comparison |
| `/prediction` | Simulasi Prediksi | Quick Predict and What-If Simulation |
| `/evaluation` | Evaluasi Model | Machine learning model evaluation |
| `/history` | Riwayat Prediksi | Prediction history management |

These routes represent the planned application structure.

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
        | Model Inference
        |
Machine Learning Models & Historical Dataset
```

The frontend is responsible for presentation, user interaction, input validation, data visualization, and API consumption.

Machine learning inference, prediction risk classification, historical data processing, and prediction history persistence are handled by the backend.

## Related Repository

| Repository | Responsibility |
| --- | --- |
| [UAS-PPD Frontend](https://github.com/parahyta/uas-ppd-frontend) | Frontend application and user interface |
| [UAS-PPD](https://github.com/Yoloez/UAS-PPD) | Machine learning pipeline, model artifacts, and backend REST API |

Backend implementation reference:

- Branch: `feat/backend-implementation`
- [Backend Documentation](https://github.com/Yoloez/UAS-PPD/blob/feat/backend-implementation/backend/README.md)
- [Backend Pull Request](https://github.com/Yoloez/UAS-PPD/pull/1)

## Getting Started

### Prerequisites

- Git
- Node.js 24.19.0
- npm
- Access to a running UAS-PPD backend for API-integrated functionality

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

The application is normally accessible at:

```text
http://localhost:5173
```

Use the URL displayed in the terminal if another port is assigned.

## Backend Integration

The frontend communicates with the existing FastAPI backend through HTTP requests and JSON responses.

The frontend and backend do not need to be located in the same repository.

For local API integration, follow the setup instructions in the [backend repository documentation](https://github.com/Yoloez/UAS-PPD/blob/feat/backend-implementation/backend/README.md).

The intended local development addresses are:

| Service | URL |
| --- | --- |
| Frontend | `http://localhost:5173` |
| Backend | `http://localhost:8000` |
| API Base URL | `http://localhost:8000/api/v1` |
| Swagger UI | `http://localhost:8000/docs` |
| OpenAPI Schema | `http://localhost:8000/openapi.json` |
| Backend Health Check | `http://localhost:8000/api/v1/health` |

Both services must be running to test API-integrated functionality locally.

### Environment Variables

The planned frontend API configuration uses the following environment variable:

| Variable | Description |
| --- | --- |
| `VITE_API_BASE_URL` | Base URL of the backend REST API, including `/api/v1` |

Local development configuration:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

The environment variable template and API client will be introduced during the frontend integration phase.

Local environment files must not be committed to the repository.

Variables prefixed with `VITE_` are exposed to the browser and must not contain passwords, API secrets, or private credentials.

## API Reference

The frontend is designed to consume the existing backend endpoints under `/api/v1`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/health` | Backend availability |
| GET | `/countries` | Country list and profile information |
| GET | `/countries/{country}/history` | Historical food price data |
| GET | `/eda/summary` | Dataset and exploratory analysis summary |
| GET | `/eda/compare` | Historical country comparison |
| POST | `/predict` | Food price prediction simulation |
| GET | `/evaluation/metrics` | Model evaluation metrics |
| GET | `/evaluation/predictions` | Prediction diagnostic data |
| GET | `/evaluation/features` | Feature importance data |
| GET | `/predictions/history` | Prediction history list |
| GET | `/predictions/history/{id}` | Prediction history details |
| DELETE | `/predictions/history/{id}` | Delete a prediction history record |

The backend OpenAPI schema and actual API responses are the source of truth for request parameters, response types, validation rules, and numerical units.

API integration is not yet complete.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm ci` | Install dependencies from the lockfile |
| `npm run dev` | Start the development server |
| `npm run lint` | Run ESLint |
| `npm run build` | Compile TypeScript and generate the production build |

### Build Verification

Before submitting changes, run:

```bash
npm run lint
npm run build
```

The production build is generated in the `dist/` directory.

## Deployment Guide

The frontend is intended to be deployed as a static single-page application, independently from the FastAPI backend.

### Production Build Configuration

| Setting | Value |
| --- | --- |
| Framework | Vite |
| Root directory | Repository root |
| Node.js version | 24.19.0 |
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

Vite environment variables are resolved during the build process. Rebuild the frontend after changing the API base URL.

### Deployment Requirements

- The backend must be deployed and accessible from the frontend.
- The frontend must use the correct production API base URL.
- The backend CORS configuration must allow the deployed frontend origin.
- Both services should use HTTPS in production.
- The frontend hosting platform must support SPA route fallback to `index.html` for direct navigation and page refreshes.
- The production build must pass lint and TypeScript compilation checks.

### Deployment Verification

After deployment, verify:

- Frontend application loads successfully.
- Navigation between all application routes works.
- Direct route access and page refreshes work.
- Backend API requests succeed.
- No CORS or mixed-content errors appear in the browser.
- Prediction simulation returns backend-generated results.
- Evaluation visualizations use backend-provided data.
- Prediction history can be retrieved, inspected, and deleted.
- Desktop and mobile layouts remain usable.

The hosting provider and deployment URLs will be documented after deployment is completed.

## Development Workflow

The project uses a lightweight branch-based Git workflow.

- `main` — Stable project baseline.
- `feat/frontend-implementation` — Frontend feature development.

Frontend changes are developed independently from the backend repository.

Implementation changes should be committed with descriptive commit messages and verified before being merged into `main`.

## Project Status

Currently under development.

- [x] Frontend repository initialization
- [x] React, TypeScript, and Vite foundation
- [x] Node.js runtime configuration
- [x] ESLint configuration
- [x] Initial production build verification
- [ ] UI/UX design finalization
- [ ] UI dependencies and design system
- [ ] Application layout and routing
- [ ] API client and TypeScript contracts
- [ ] Dashboard and exploratory data analysis
- [ ] Prediction simulation
- [ ] Model evaluation
- [ ] Prediction history
- [ ] Responsive interface verification
- [ ] Backend integration verification
- [ ] Final production build
- [ ] Deployment

## Data Source

World Bank — Real-Time Food Prices (RTFP).

Historical dataset, preprocessing, model artifacts, and evaluation results are maintained in the related machine learning and backend repository.

## Academic Context

**Data Mining Practicum — Final Project**

Software Engineering Technology  
Vocational College  
Universitas Gadjah Mada