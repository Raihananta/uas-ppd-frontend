# Deployment and QA Guide

[Back to README](../README.md)

This guide is for the frontend deployment and QA owner. The frontend and FastAPI backend are maintained and deployed separately.

## Local Environment and Troubleshooting

Follow [Getting Started](../README.md#getting-started) for repository checkout and dependency installation.

### Local Environment Variables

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

### Local Development

Run the backend and frontend in separate terminals. See [backend setup instructions](https://github.com/Yoloez/UAS-PPD/blob/feat/backend-implementation/backend/README.md) for the Python service.

```bash
curl -fsS http://127.0.0.1:8000/api/v1/health
npm run dev
```

Open `http://localhost:5173`. Vite uses port 5173 with strict port enforcement. If occupied, stop the conflicting local process.

If the sidebar shows **API tidak terhubung**, verify backend availability, the configured base URL (including `/api/v1`), the frontend origin allowed by CORS, and the browser Network/Console tabs. Restart Vite after changing environment variables.

## Build Verification and Production Preview

```bash
npm run lint && npm run build
```

The production build is generated in `dist/`. To test the production assets with the local development origin, stop the dev server, then run:

```bash
npm run preview -- --host localhost --port 5173 --strictPort
```

Open the URL displayed in the terminal. The backend must be running. If using another preview origin, the backend must allow it in its CORS settings. The preview server is for local verification, not production hosting.

### Production Bundle Optimization

The initial Dashboard build after installing Recharts succeeded, with a 738.82 kB minified JavaScript chunk (217.75 kB gzip), triggering Vite's default 500 kB warning.

Commit `ca2184e` adds Rolldown `output.codeSplitting` groups in `vite.config.ts` to separate React/routing and Recharts-related dependencies from application code. The warning threshold was not raised. The preview server was started after the optimization work, but the post-splitting build output has not been supplied for verification; do not claim that the warning is resolved until the new build output and production preview behavior have been checked.

The warning itself was not a build failure. Review chunk sizes and runtime behavior again after implementing all pages. No new deployment build command, output directory, backend contract, or environment variable is required by this optimization.

## Production Deployment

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
- The backend database must be operational. Coordinate persistent storage and appropriate access controls with the backend deployment owner.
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
3. Retrieve the deployed backend URL and coordinate the intended frontend origin with the backend owner.
4. Configure `VITE_API_BASE_URL` in the frontend hosting environment.
5. Configure the frontend build settings.
6. Configure SPA route fallback.
7. Deploy the frontend.
8. Ensure the backend CORS configuration allows the deployed frontend origin.
9. Verify the frontend health indicator.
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

These are acceptance checks, not a record of completed tests. Run the relevant checks locally before handover and repeat them in the deployed environment after all four pages have been implemented.

#### Build and Release

- [ ] `npm ci` succeeds with the committed lockfile.
- [ ] `npm run lint && npm run build` succeeds.
- [ ] Post-splitting bundle sizes and warnings are reviewed.
- [ ] Production preview loads without unexpected runtime errors.
- [ ] Intended frontend commit and compatible backend version are identified.
- [ ] Known API limitations are documented for the deployment owner.
- [ ] Production API URL, HTTPS, CORS, and SPA fallback are configured.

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

Deletion verification should use designated test records. Test prediction with `save_history=false` when a saved record is not needed. If the deployed backend permits unauthenticated history access or deletion, coordinate appropriate demo-only exposure or access controls with the backend owner before publishing; CORS alone is not authentication.

The hosting provider, frontend deployment URL, and backend deployment URL will be documented after deployment is completed.
