# Deployment and QA Guide

[Back to README](../README.md)

This guide is intended for the frontend QA and deployment owner.

The React frontend and FastAPI backend are maintained and deployed separately. The deployment owner must coordinate compatible versions, environment configuration, backend availability, and production acceptance.

## Responsibility Separation

| Responsibility | Owner |
| --- | --- |
| Frontend implementation and API integration | Frontend developer |
| Developer lint, compilation, and build verification | Frontend developer |
| Initial visual and functional smoke testing | Frontend developer |
| Machine learning pipeline and model correctness | Machine learning owner |
| Backend services, API contract, and persistence | Backend owner |
| Comprehensive functional and edge-case testing | QA owner |
| Responsive and regression testing | QA owner |
| Deployment environment configuration | Deployment owner |
| Production deployment and acceptance verification | QA and deployment owner |

Defects should be assigned according to their affected component.

The frontend developer remains responsible for resolving frontend implementation defects identified during QA.

Implementation completion does not imply that every acceptance scenario has passed.

## Current Implementation Status

| Application Area | Implementation | Verification |
| --- | --- | --- |
| Application shell and routing | Completed | Initial development verification |
| Backend health indicator | Completed | Initial local connection verified |
| Dashboard and EDA | Completed | Initial local rendering verified |
| Prediction Simulation | Completed | Initial Quick Predict smoke test passed |
| Model Evaluation | Completed | Lint and build passed; comprehensive runtime QA pending |
| Prediction History | Completed | Final lint and build passed; comprehensive runtime QA pending |
| API service layer | 12/12 implemented | Compile-time verification passed |
| API UI integration | 12/12 integrated | Complete acceptance verification pending |
| Production bundle splitting | Completed | Final chunk sizes verified |
| Production preview | Server started | Final application runtime verification pending |
| Deployment | Pending | Production configuration required |

See [Frontend Architecture](ARCHITECTURE.md) and [API Integration](API.md) for implementation details.

## Local Environment

### Prerequisites

- Git.
- Node.js 24.19.0, as specified in `.nvmrc`.
- npm.
- A compatible FastAPI backend with the required dataset, trained models, and operational database.

### Frontend Setup

```bash
git clone https://github.com/parahyta/uas-ppd-frontend.git
cd uas-ppd-frontend

# Use the implementation branch before the final merge.
git switch feat/frontend-implementation

npm ci
cp .env.example .env.local
```

After the final implementation has been merged, use the agreed stable branch or release commit.

### Environment Variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Yes, for API functionality | Backend REST API URL, including `/api/v1` |

Default local configuration:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

The `.env.example` template is tracked in Git. Local environment files are excluded from version control.

Restart the development server after changing environment variables.

Variables prefixed with `VITE_` are exposed to the browser. Do not store passwords, API secrets, or private credentials in them.

### Backend Setup

Follow the [backend setup guide](https://github.com/Yoloez/UAS-PPD/blob/feat/backend-implementation/backend/README.md).

Run the backend separately from the frontend.

Verify backend availability:

```bash
curl -fsS http://127.0.0.1:8000/api/v1/health
```

The health response should indicate that all three required machine learning models are loaded and that the database is connected.

### Start the Frontend

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

Vite uses port 5173 with strict port enforcement.

If the port is occupied, stop the conflicting local process.

## CORS Configuration

The frontend and backend use different origins during local development.

The backend must allow the frontend origin:

```text
http://localhost:5173
```

Alternative hostnames and ports are different browser origins and may require separate CORS configuration.

Examples:

```text
http://127.0.0.1:5173
http://localhost:4173
```

CORS must be configured on the backend. Do not disable browser security or add arbitrary frontend request headers as a workaround.

CORS is not authentication or authorization.

## Build Verification

Run:

```bash
npm run lint && npm run build
```

The production build is generated in `dist/`.

A successful build verifies ESLint, TypeScript compilation, and bundling. It does not independently verify all runtime behavior or backend operations.

### Build Optimization

The initial Dashboard build produced a combined JavaScript chunk of 738.82 kB, exceeding Vite's default 500 kB warning threshold.

Commit `ca2184e` introduced Rolldown production bundle splitting to separate application code, React-related dependencies, and Recharts-related dependencies.

The warning threshold was not increased.

### Bundle Size Progress

All values are minified JavaScript sizes in kB.

| Milestone | Application | React and Routing | Recharts | Warning |
| --- | ---: | ---: | ---: | --- |
| Initial Dashboard | 738.82 combined | — | — | Yes |
| FE-004 optimized | 35.02 | 255.82 | 446.93 | None |
| FE-005 Prediction | 56.42 | 255.83 | 446.93 | None |
| FE-006 Evaluation | 75.50 | 255.83 | 461.44 | None |
| FE-007 final implementation | 96.03 | 255.83 | 461.44 | None |

### Final Verified Build

| Asset | Minified Size | Gzip Size |
| --- | ---: | ---: |
| Application JavaScript | 96.03 kB | 23.95 kB |
| React and routing | 255.83 kB | 81.25 kB |
| Recharts-related dependencies | 461.44 kB | 129.07 kB |
| Rolldown runtime | 0.77 kB | 0.44 kB |
| Application CSS | 28.37 kB | 6.38 kB |

Final local build results:

- Vite version: 8.4.2.
- Modules transformed: 2,911.
- Build duration: 365 ms.
- ESLint: Passed.
- TypeScript compilation: Passed.
- Production build: Passed.
- Chunk size warnings: None.

All generated JavaScript chunks remain below the default 500 kB warning threshold.

These are local build measurements and may differ between environments.

Bundle splitting does not necessarily reduce the total JavaScript downloaded. Actual runtime performance should be evaluated separately.

### Production Preview

Stop the development server and run:

```bash
npm run preview -- --host localhost --port 5173 --strictPort
```

Open [http://localhost:5173](http://localhost:5173).

Keep the backend running while testing API-integrated features.

The final local preview server was successfully started.

Complete route-level runtime verification and comprehensive QA remain pending.

Vite preview is for local production asset verification, not production hosting.

## Production Deployment

The frontend is a static single-page application.

No Python runtime, machine learning artifacts, historical dataset files, or database services are required on the frontend hosting platform.

The backend must be deployed separately with its own runtime, dataset, model artifacts, and persistent storage configuration.

### Hosting Build Configuration

| Setting | Value |
| --- | --- |
| Framework | Vite |
| Root directory | Repository root |
| Recommended Node.js version | 24.19.0 |
| Package manager | npm |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Intended production branch | `main`, after review and merge |

OpenAPI type generation is not required during deployment.

The generated TypeScript definitions are already committed.

### Production Environment Variable

Configure the frontend hosting environment with:

```env
VITE_API_BASE_URL=https://your-backend-domain.example/api/v1
```

Replace the example URL with the actual deployed backend URL.

Do not use `localhost` or `127.0.0.1` as the production API base URL.

Vite environment variables are resolved at build time. Rebuild and redeploy the application after changing the backend URL.

### SPA Route Fallback

The application uses browser-based React Router navigation.

The hosting platform must serve `index.html` for application routes:

```text
/
/prediction
/evaluation
/history
```

Direct route access and browser refreshes must work.

Static assets must remain accessible normally.

The exact fallback or rewrite configuration depends on the selected hosting provider.

### Deployment Workflow

1. Identify the intended frontend commit and compatible backend version.
2. Complete the required pre-release QA checks.
3. Deploy the backend with its required data, models, and database configuration.
4. Verify the deployed backend health endpoint.
5. Obtain the production backend API URL.
6. Configure the frontend hosting build settings.
7. Configure `VITE_API_BASE_URL`.
8. Configure SPA route fallback.
9. Deploy the frontend.
10. Ensure backend CORS allows the deployed frontend origin.
11. Verify HTTPS and backend communication.
12. Complete production acceptance testing.
13. Record deployment URLs, release versions, QA results, and remaining limitations.

Preview deployments may be used for QA before the final production release.

### Backend Persistence and Access Controls

Prediction history is persisted by the backend.

Coordinate the following with the backend owner:

- Persistent database storage.
- History record availability after backend restarts.
- Authorization for history access and deletion.
- Appropriate exposure of stored scenario notes and prediction records.
- Protection against unintended public mutation requests.

If the backend does not provide adequate authorization for prediction history operations, restrict the application to an appropriate private or controlled demonstration environment until the access risk has been addressed.

Do not treat CORS restrictions as access control.

Avoid entering sensitive personal information into scenario notes or test records.

## Developer Verification Record

The following items describe completed developer verification and implementation evidence.

### Foundation and Dashboard

- [x] Frontend dependencies installed.
- [x] OpenAPI contract exported and TypeScript definitions generated.
- [x] Centralized API service layer implemented.
- [x] Initial backend health and informational endpoints verified.
- [x] Shared application shell and routing implemented.
- [x] Dashboard rendered using backend-provided data.
- [x] Initial country profile and analytical chart rendering verified.

### Prediction

- [x] Quick Predict and What-If interfaces implemented.
- [x] Prediction endpoint integrated.
- [x] Initial Quick Predict request successfully exercised.
- [x] Backend prediction result and risk classification displayed.
- [x] Prediction history identifier received.
- [ ] Comprehensive prediction scenario verification.

### Evaluation and History

- [x] Model Evaluation interface implemented.
- [x] Evaluation metrics, diagnostics, and feature services integrated.
- [x] Prediction History interface implemented.
- [x] History list, detail, and deletion services integrated.
- [ ] Comprehensive evaluation runtime verification.
- [ ] Comprehensive history runtime and deletion verification.

### Final Build

- [x] All four application pages implemented.
- [x] All 12 API operations connected to UI consumers.
- [x] Final ESLint verification passed.
- [x] Final TypeScript compilation passed.
- [x] Final production build succeeded.
- [x] No chunk size warnings in the final build.
- [x] Local production preview server started.
- [ ] Final production preview route-level verification.
- [ ] Comprehensive functional and responsive QA.
- [ ] Production deployment acceptance.

Checked implementation items indicate that corresponding application code has been implemented. They are not equivalent to complete acceptance testing.

## QA Handover Notes

### Open Review Items

The following observations were reported during development and require verification.

| Review Item | Required Action |
| --- | --- |
| Prediction chart appeared relatively small in a screenshot | Verify actual chart dimensions across viewport sizes and reproduce before classifying it as a defect |
| A red browser indicator or request was reported | Inspect browser Console and Network output to determine whether it is a cancelled request or an actual failure |
| What-If history alignment | Verify original historical observations remain separate from scenario inputs |
| Stored nested prediction responses | Verify actual all-model history records and optional `full_response` fields |
| History deletion | Verify backend confirmation, refreshed list, and pagination behavior using designated test records |
| Final production preview | Verify all four routes using the compiled production assets |

The causes of the reported chart sizing and red browser indicator have not been confirmed.

React StrictMode and request cancellation may produce cancelled GET requests during local development. These should be distinguished from actual integration errors.

### Test Data Guidelines

Use `save_history=false` for prediction tests that do not require a stored history record.

Use identifiable notes when creating test records, such as:

```text
QA Quick Predict test
QA What-If simulation
QA history deletion test
```

Only delete records created specifically for deletion testing.

Avoid modifying or deleting records belonging to other team members.

## QA Acceptance Checklist

The following items are pending acceptance criteria. Mark them complete only after performing the corresponding checks.

Run local acceptance testing against compatible frontend and backend versions. Repeat applicable checks after deployment.

### Build and Application Navigation

- [ ] Clean dependency installation succeeds with `npm ci`.
- [ ] ESLint, TypeScript compilation, and production build succeed.
- [ ] Production bundle warnings and generated chunk sizes are reviewed.
- [ ] Production preview loads without critical runtime errors.
- [ ] All four application routes can be opened.
- [ ] Active navigation indicators match the current route.
- [ ] Browser back and forward navigation works.
- [ ] Direct route access and browser refresh work.
- [ ] Unknown routes redirect appropriately.

### Responsive and Accessibility Verification

- [ ] Desktop sidebar displays correctly.
- [ ] Mobile navigation opens, closes, and supports route selection.
- [ ] Application content does not cause unintended horizontal overflow.
- [ ] Statistic cards and form controls remain readable.
- [ ] Charts correctly resize within their containers.
- [ ] Tables remain usable through horizontal scrolling where necessary.
- [ ] Detail and deletion dialogs fit available viewport dimensions.
- [ ] Keyboard navigation and visible focus states work.
- [ ] Dialog focus, close actions, and Escape behavior work appropriately.
- [ ] Loading, empty, error, and validation feedback remain readable.

Suggested viewport widths:

| Category | Width |
| --- | ---: |
| Small mobile | 320px |
| Mobile | 390px |
| Tablet | 768px |
| Small desktop | 1024px |
| Desktop | 1440px |

### Backend Communication

- [ ] Backend health response is successful.
- [ ] Health indicator matches the latest completed health request.
- [ ] Requests use the configured backend base URL.
- [ ] HTTP methods and query parameters match the contract.
- [ ] No unexpected CORS or mixed-content errors occur.
- [ ] Backend failures display appropriate feedback.
- [ ] Missing analytical values are not replaced with fabricated data.
- [ ] Duplicate in-flight mutation requests are prevented.

### API Endpoint Acceptance Matrix

| Method | Endpoint | QA Status |
| --- | --- | --- |
| GET | `/health` | Pending |
| GET | `/countries` | Pending |
| GET | `/countries/{country}/history` | Pending |
| GET | `/eda/summary` | Pending |
| GET | `/eda/compare` | Pending |
| POST | `/predict` | Pending |
| GET | `/evaluation/metrics` | Pending |
| GET | `/evaluation/predictions` | Pending |
| GET | `/evaluation/features` | Pending |
| GET | `/predictions/history` | Pending |
| GET | `/predictions/history/{prediction_id}` | Pending |
| DELETE | `/predictions/history/{prediction_id}` | Pending |

Endpoint QA status is separate from UI integration status.

### Dashboard

- [ ] Country options originate from the backend.
- [ ] Dataset country count, observation count, and date range match backend data.
- [ ] Country selection updates the historical chart and profile.
- [ ] All, 12, 36, and 60 observation selections work.
- [ ] Volatility ranking and extreme inflation information match backend responses.
- [ ] Most stable country information is correct.
- [ ] Multi-country comparison works for compatible country selections.
- [ ] Normalized, monthly percentage change, and raw Close metrics work.
- [ ] Comparison date filters and invalid date range handling work.
- [ ] Reset functionality works.
- [ ] Comma-containing country names follow the documented limitation.
- [ ] Loading, empty, error, and GET retry states work.

### Prediction Simulation

#### Quick Predict

- [ ] Country selection and latest OHLC values match backend data.
- [ ] Quick Predict omits custom `latest_data`.
- [ ] Linear Regression, Random Forest, and MLP return backend-generated results.
- [ ] Effective observation date and prediction target match the response.
- [ ] The prediction result does not use the current system date as an assumed target.

#### What-If Simulation and Validation

- [ ] Initial OHLC values match the latest historical observation.
- [ ] Edited OHLC values are submitted correctly.
- [ ] Reset OHLC restores the original observation.
- [ ] Empty, invalid, and non-finite input values are rejected.
- [ ] OHLC values below 0.05 are rejected.
- [ ] Invalid High, Low, Open, and Close relationships are rejected.
- [ ] Invalid client-side inputs prevent POST submission.
- [ ] Optional observation dates follow the backend contract.
- [ ] Scenario notes respect the 300-character limit.
- [ ] Backend validation errors display appropriate feedback.

#### Results and Model Comparison

- [ ] Input and predicted Close values match backend responses.
- [ ] Percentage changes and log-return values match backend responses.
- [ ] Threshold percentage conversion is correct.
- [ ] Risk category, label, description, and spike indicator match backend data.
- [ ] Effective OHLC values and backend latency are displayed accurately.
- [ ] All-model comparison uses `model_name=all`.
- [ ] Individual model results match the backend.
- [ ] Primary model follows `primary_model`.
- [ ] Missing optional model results are handled appropriately.
- [ ] Unsubmitted parameter changes do not misrepresent the last result.
- [ ] Historical and predicted chart series remain distinguishable.
- [ ] What-If values do not replace original historical observations.
- [ ] Prediction chart uses its available container dimensions.

#### Persistence and Interaction States

- [ ] Prediction succeeds with `save_history=false`.
- [ ] Non-persisted predictions do not create history records.
- [ ] Prediction succeeds with `save_history=true`.
- [ ] Persisted prediction identifiers are returned and displayed.
- [ ] Saved scenario notes can be retrieved through history.
- [ ] The history navigation link works.
- [ ] Loading disables form submission.
- [ ] Repeated clicks do not create duplicate in-flight requests.
- [ ] Failed requests preserve form values.
- [ ] Failed predictions are not automatically retried.
- [ ] Uncertain persistence failures provide appropriate retry guidance.

### Model Evaluation

- [ ] Metrics are retrieved from the backend.
- [ ] Validation, Test, and all-dataset metric selections work.
- [ ] Naive Baseline records are displayed correctly.
- [ ] MAE and RMSE values use log-return units.
- [ ] MAPE values are displayed as percentages without double conversion.
- [ ] Negative R² values remain negative.
- [ ] Recommended model matches the backend response.
- [ ] Lowest RMSE highlights correspond to the returned dataset split.
- [ ] Diagnostic Validation and Test filters work.
- [ ] Individual model and all-model diagnostic selections work.
- [ ] Diagnostic country filters work.
- [ ] Diagnostic filters do not modify the separate metrics table.
- [ ] Scatter values match actual and predicted log-return fields.
- [ ] Scatter reference line correctly represents `y = x`.
- [ ] Residual histogram uses backend-provided residual values.
- [ ] Histogram frequencies match available residual counts.
- [ ] Residual summary statistics match backend data.
- [ ] LR coefficient magnitude and signed coefficient values are correct.
- [ ] Random Forest feature importance values are correct.
- [ ] Feature ranking and top-feature filters work.
- [ ] LR intercept is displayed appropriately.
- [ ] Loading, empty, error, and retry states work.
- [ ] Evaluation charts and tables remain usable across viewport widths.

### Prediction History

#### Listing and Filtering

- [ ] History records originate from the backend.
- [ ] Country filters work.
- [ ] Requested model filters work.
- [ ] Risk category filters work.
- [ ] Unfiltered model selection omits `model_requested`.
- [ ] All-model prediction filtering uses `model_requested=all`.
- [ ] Page size selections work.
- [ ] Pagination follows backend metadata.
- [ ] Changing filters resets pagination.
- [ ] Empty history and empty filtered states display appropriate feedback.
- [ ] Manual refresh retrieves current backend records.

#### History Details

- [ ] Opening a record requests its correct UUID.
- [ ] Detail loading and error states work.
- [ ] Missing records return appropriate feedback.
- [ ] Effective OHLC values match the stored record.
- [ ] Stored prediction results and risk classifications match backend data.
- [ ] Simulation timestamp formatting is correct.
- [ ] Scenario notes display correctly.
- [ ] Stored all-model results display when available.
- [ ] Missing nested response data does not crash the dialog.
- [ ] Opening details does not execute new inference.
- [ ] Detail dialog can be opened and closed repeatedly.

#### History Deletion

- [ ] Deletion requires explicit confirmation.
- [ ] Cancelling confirmation preserves the record.
- [ ] Pending deletion disables repeated submissions.
- [ ] Confirmed deletion targets the selected test record UUID.
- [ ] Success feedback requires backend confirmation.
- [ ] The history list refreshes after deletion.
- [ ] Deleting the last item on a non-first page requests the preceding page.
- [ ] Failed deletion displays error feedback.
- [ ] Uncertain deletion does not automatically remove the record locally.
- [ ] Failed deletion is not automatically retried.
- [ ] Confirmed deletion is reflected in backend persistence.

### Regression Verification

- [ ] Dashboard remains functional after all later integrations.
- [ ] Prediction remains functional after Evaluation and History integrations.
- [ ] Evaluation remains functional after History integration.
- [ ] Shared components remain visually consistent.
- [ ] Backend health status remains operational.
- [ ] Previously resolved build warnings do not reappear unexpectedly.
- [ ] Production preview works across all four routes.
- [ ] No unresolved critical runtime errors remain.

### Production Acceptance

- [ ] Frontend deployment URL loads.
- [ ] Backend production URL is accessible.
- [ ] Required models, dataset, and database are operational.
- [ ] Frontend uses the correct production API base URL.
- [ ] Production frontend origin is allowed by backend CORS.
- [ ] Both services use HTTPS.
- [ ] Direct application route access and refresh work.
- [ ] Dashboard displays backend-provided data.
- [ ] Prediction returns actual backend results.
- [ ] Evaluation displays actual backend evaluation results.
- [ ] History list and details can be retrieved.
- [ ] Designated test records can be deleted with confirmation.
- [ ] Database persistence behaves as intended after backend restart.
- [ ] Required access controls are in place.
- [ ] Responsive layouts remain usable.
- [ ] No unresolved critical browser or integration errors remain.
- [ ] Final deployment information and QA results are documented.

## Troubleshooting

| Issue | Recommended Verification |
| --- | --- |
| API indicator is offline | Verify backend availability, API URL, CORS, and browser Network requests |
| Health indicator does not update | Refresh the application |
| HTTP 404 | Check API prefix, endpoint, or requested record identifier |
| HTTP 422 | Check request payloads and query parameters against OpenAPI |
| HTTP 500 | Inspect backend logs and coordinate with the backend owner |
| CORS error | Permit the frontend origin in backend configuration |
| Mixed-content error | Use HTTPS for frontend and backend |
| Cancelled GET request | Check whether a subsequent equivalent request succeeds |
| Direct route refresh returns 404 | Configure SPA fallback to `index.html` |
| Environment change is not applied | Rebuild and redeploy the frontend |
| Dependency installation fails | Verify Node.js version and committed lockfile |
| TypeScript compilation fails | Review source code and generated API contract compatibility |
| Chart renders incorrectly | Inspect container dimensions, response data, and Console output |
| Prediction persistence is uncertain | Refresh history before resubmitting |
| Deletion result is uncertain | Refresh history before attempting another deletion |
| History disappears after restart | Review backend persistent storage |
| Comma-containing country comparison fails | Review the documented comparison parameter limitation |
| New chunk size warning | Review bundle output and code splitting |

## Defect Reporting

Record enough information for the responsible team member to reproduce each issue.

| Field | Description |
| --- | --- |
| Defect ID | Unique identifier |
| Feature | Affected page or operation |
| Environment | Local, production preview, or deployed |
| Frontend version | Branch or commit |
| Backend version | Branch, commit, or version |
| Device and browser | Operating system, browser, and viewport |
| Preconditions | Required application and data state |
| Reproduction steps | Actions that reproduce the issue |
| Expected result | Intended behavior |
| Actual result | Observed behavior |
| Evidence | Screenshot, Console output, or Network response |
| Severity | Critical, High, Medium, or Low |
| Owner | Frontend, backend, ML, or deployment |
| Status | Open, in progress, resolved, or verified |

Remove sensitive information before sharing logs, configuration, or backend responses.

Severity should reflect functional impact rather than the presence of a warning alone.

## Final Handover

| Item | Current Value |
| --- | --- |
| Frontend repository | [UAS-PPD Frontend](https://github.com/parahyta/uas-ppd-frontend) |
| Backend repository | [UAS-PPD](https://github.com/Yoloez/UAS-PPD) |
| Frontend implementation branch | `feat/frontend-implementation` |
| Latest feature implementation commit | `2687cc5` |
| Backend implementation reference | `feat/backend-implementation` |
| Intended production branch | `main` |
| Frontend implementation | Completed |
| API UI integration | 12/12 |
| Final lint and build | Passed |
| Production preview server startup | Passed |
| Final runtime verification | Pending |
| Comprehensive QA acceptance | Pending |
| Frontend production commit | Pending |
| Compatible backend production version | Pending |
| Frontend hosting provider | Pending |
| Backend hosting provider | Pending |
| Frontend deployment URL | Pending |
| Backend deployment URL | Pending |
| Production API base URL | Pending |
| Production CORS configuration | Pending |
| SPA fallback configuration | Pending |
| Production database persistence | Pending |
| Production access control review | Pending |
| Production acceptance | Pending |

Update the pending deployment fields using actual verified information.

The feature implementation commit is not necessarily the final release commit. Record the actual deployed frontend and backend versions after release.

## Related Documentation

- [README](../README.md)
- [Contribution Guidelines](../CONTRIBUTING.md)
- [Frontend Architecture](ARCHITECTURE.md)
- [API Integration](API.md)
- [OpenAPI Schema](openapi.json)
- [Backend Repository](https://github.com/Yoloez/UAS-PPD)