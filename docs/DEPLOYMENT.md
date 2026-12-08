# Deployment and QA Guide

[Back to README](../README.md)

This guide is for the frontend deployment and QA owner.

The frontend and FastAPI backend are maintained and deployed separately. The deployment owner must coordinate compatible frontend and backend versions, environment configuration, application verification, and production availability.

## Responsibility and Verification Scope

Frontend implementation and comprehensive quality assurance are separate responsibilities.

| Responsibility | Frontend Developer | QA and Deployment Owner |
| --- | --- | --- |
| Frontend feature implementation | Responsible | Review |
| API service and UI integration | Responsible | Verify |
| ESLint and TypeScript compilation | Responsible | Reverify |
| Production build verification | Responsible | Reverify |
| Basic visual and functional smoke testing | Responsible | Reverify |
| Comprehensive functional testing | Support | Responsible |
| Input validation and edge-case testing | Support | Responsible |
| Cross-device responsive testing | Support | Responsible |
| Integration and regression testing | Support | Responsible |
| Production environment configuration | Support | Responsible |
| Deployment | Support | Responsible |
| Production acceptance verification | Support | Responsible |

Backend-specific bugs, machine learning behavior, API contract changes, and database configuration should be coordinated with the responsible backend or machine learning team member.

Implementation completion does not imply that all acceptance scenarios have passed.

## Current Implementation Status

| Application Area | Implementation | Verification |
| --- | --- | --- |
| Engineering foundation | Completed | Lint and build passed |
| Application shell and routing | Implemented | Initial visual verification completed |
| Backend health indicator | Implemented | Initial local connection verified |
| API service layer | 12/12 implemented | Compile-time verification passed |
| Dashboard and EDA | Implemented | Initial local rendering verified |
| Prediction Simulation | Implemented | Initial Quick Predict smoke test passed |
| Model Evaluation | Pending | Not ready for full QA |
| Prediction History | Pending | Not ready for full QA |
| Production bundle splitting | Implemented | Chunk sizes verified |
| Comprehensive QA | Pending | Assigned to QA |
| Production deployment | Pending | Assigned to deployment owner |

Current progress:

- Functional application pages: **2/4 implemented**.
- API service functions: **12/12 implemented**.
- API endpoints connected to the UI: **6/12 integrated**.
- Latest ESLint and production build: Passed.
- Latest production bundle size warnings: None.

See [Frontend Architecture](ARCHITECTURE.md) and [API Integration](API.md) for implementation details.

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

The following addresses are different browser origins:

```text
http://localhost:5173
http://127.0.0.1:5173
http://localhost:4173
```

CORS is configured on the backend.

It cannot be resolved by adding arbitrary request headers or disabling browser security features in the frontend.

CORS is not an authentication or authorization mechanism.

### Local Development

Run the backend and frontend in separate terminals.

See the [backend setup instructions](https://github.com/Yoloez/UAS-PPD/blob/feat/backend-implementation/backend/README.md) for the Python service.

Verify the backend:

```bash
curl -fsS http://127.0.0.1:8000/api/v1/health
```

Start the frontend:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

Vite uses port 5173 with strict port enforcement.

If the port is occupied, stop the conflicting local process before starting the development server.

If the sidebar shows **API tidak terhubung**, verify:

- The backend process is running.
- The backend health endpoint is accessible.
- The frontend API base URL is correct.
- The API base URL includes `/api/v1`.
- The frontend origin is allowed by backend CORS.
- The frontend development server has been restarted after environment changes.
- Browser Network and Console output do not indicate connection or response-processing errors.

The shared health indicator is checked when the application layout is mounted.

Refresh the frontend to perform another health check after restarting the backend.

### Browser Network Verification

Use the browser developer tools to inspect API requests.

Recommended information to review:

- Request URL.
- HTTP method.
- Query parameters.
- Request payload.
- HTTP response status.
- Backend JSON response.
- CORS or network errors.
- Response-to-interface mapping.

Common request outcomes:

| Status or Result | Interpretation |
| --- | --- |
| `200` | Request completed successfully |
| `422` | Request validation failed |
| `404` | Endpoint or requested resource was not found |
| `500` | Backend processing failed |
| `(canceled)` | Request was cancelled |
| CORS error | Browser blocked access because of cross-origin restrictions |
| Network error | Backend could not be reached or the connection failed |

Cancelled GET requests may appear during development because of React StrictMode and request cancellation.

A cancelled request followed by a successful equivalent request is not necessarily a functional defect.

Unexpected repeated POST or DELETE requests require investigation.

Do not remove React StrictMode solely to suppress cancelled development requests.

## Build Verification and Production Preview

Run the required verification commands before releasing implementation changes:

```bash
npm run lint && npm run build
```

The production build is generated in `dist/`.

A successful production build confirms that the application passes TypeScript compilation and bundling.

It does not independently verify API availability, complete functionality, responsive behavior, or production compatibility.

### Production Preview

To test the production assets using the local development origin, stop the development server and run:

```bash
npm run build
npm run preview -- --host localhost --port 5173 --strictPort
```

Open the URL displayed in the terminal.

The backend must remain running when testing API-integrated functionality.

If using another preview origin, the backend must allow that origin in its CORS configuration.

The Vite preview server is intended for local production build verification, not production hosting.

### Production Bundle Optimization

The initial Dashboard build after installing Recharts succeeded with a single JavaScript chunk of 738.82 kB before gzip compression.

Its compressed size was 217.75 kB.

This exceeded Vite's default 500 kB chunk warning threshold.

Commit `ca2184e` introduced Rolldown `output.codeSplitting` groups in `vite.config.ts` to separate React and routing dependencies, Recharts-related dependencies, and application code.

The warning threshold was not increased.

The original warning was not a build failure, but the bundle configuration was improved to provide more manageable JavaScript chunks.

### Verified Bundle Sizes

#### Initial Dashboard Build

| Chunk | Minified Size | Gzip Size |
| --- | --- | --- |
| Combined application bundle | 738.82 kB | 217.75 kB |

Build result: Successful, with a chunk size warning.

#### FE-004 Optimized Build

| Chunk | Minified Size | Gzip Size |
| --- | --- | --- |
| Application | 35.02 kB | 10.90 kB |
| React and routing | 255.82 kB | 81.24 kB |
| Recharts-related dependencies | 446.93 kB | 125.84 kB |
| Rolldown runtime | 0.77 kB | 0.44 kB |

Build result: Successful, without chunk size warnings.

Build duration: 363 ms.

#### FE-005 Prediction Build

| Chunk | Minified Size | Gzip Size |
| --- | --- | --- |
| Application | 56.42 kB | 15.56 kB |
| React and routing | 255.83 kB | 81.25 kB |
| Recharts-related dependencies | 446.93 kB | 125.84 kB |
| Rolldown runtime | 0.77 kB | 0.44 kB |

Build result: Successful, without chunk size warnings.

Build duration: 412 ms.

All generated JavaScript chunks in the FE-005 build remain below Vite's default 500 kB warning threshold.

The original single-bundle warning has been resolved through actual bundle splitting rather than an increased warning threshold.

Bundle sizes and build durations are local development measurements and may differ between environments or application revisions.

The production preview server was started during FE-004. Complete runtime verification of the final application remains pending.

### Bundle Verification Guidelines

After implementing the remaining application features:

- Run the complete lint and production build commands.
- Review generated JavaScript chunk sizes.
- Investigate new bundle warnings if they appear.
- Verify the production preview.
- Confirm that all chart components render correctly.
- Confirm that application navigation and backend requests remain functional.
- Avoid increasing the warning threshold solely to hide warnings.

The bundle optimization does not require changes to the production install command, build command, output directory, API configuration, or backend contract.

## Production Deployment

The frontend is intended to be deployed as a static single-page application, independently from the FastAPI backend.

Final deployment should be performed after the required application features and API integration have been implemented and verified.

Preview deployments may be used for integration and QA testing before the final release.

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

The backend must be deployed separately with its own required runtime, dataset, machine learning artifacts, and database configuration.

### Production Environment

Configure `VITE_API_BASE_URL` using the deployed backend URL.

Example:

```env
VITE_API_BASE_URL=https://your-backend-domain.example/api/v1
```

Replace the example domain with the actual backend deployment URL.

Vite environment variables are resolved during the build process.

Rebuild and redeploy the frontend after changing the API base URL.

The production API base URL must not point to `localhost` or `127.0.0.1`.

The production environment variable should be configured directly through the frontend hosting platform.

Do not expose backend credentials or other sensitive configuration through Vite environment variables.

### Deployment Requirements

- The backend must be deployed and accessible from the frontend.
- The backend must successfully load all required machine learning models and historical data.
- The backend database must be operational.
- Backend history storage must use appropriate persistent storage if records are expected to survive service restarts.
- The frontend must use the correct production API base URL.
- The backend CORS configuration must allow the deployed frontend origin.
- Both services should use HTTPS in production.
- The frontend hosting platform must support SPA route fallback to `index.html`.
- The production build must pass lint and TypeScript compilation checks.
- The deployment must use the intended frontend branch and compatible backend version.
- Appropriate backend access controls must be coordinated before exposing history operations publicly.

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

Static assets must remain accessible normally.

The exact rewrite configuration depends on the selected hosting provider.

### Deployment Workflow

1. Identify the intended frontend commit and compatible backend version.
2. Confirm that the required application features have been implemented.
3. Verify that the backend deployment is operational.
4. Verify the deployed backend health endpoint.
5. Retrieve the deployed backend URL.
6. Coordinate the intended frontend origin with the backend owner.
7. Configure `VITE_API_BASE_URL` in the frontend hosting environment.
8. Configure the frontend installation and build settings.
9. Configure SPA route fallback.
10. Deploy the frontend.
11. Ensure the backend CORS configuration allows the deployed frontend origin.
12. Verify the frontend backend health indicator.
13. Verify navigation and API communication.
14. Run functional and responsive acceptance checks.
15. Document deployment URLs, compatible versions, and remaining limitations.

### Backend Persistence and Access Considerations

Prediction history is managed by the backend.

The frontend does not independently persist prediction history.

The deployment owner should coordinate with the backend owner to verify:

- Prediction history database availability.
- Persistent storage configuration.
- Behavior after backend service restarts.
- History list and detail access.
- History deletion permissions.
- Appropriate exposure of stored prediction records.

If the backend permits unauthenticated prediction history access or deletion, the team must assess whether its exposure is appropriate for an academic demonstration.

CORS alone does not prevent direct API access.

Avoid exposing sensitive information through scenario notes or test prediction records.

### Deployment Troubleshooting

| Issue | Recommended Verification |
| --- | --- |
| Backend health indicator is offline | Verify backend availability, API base URL, CORS, and browser Network requests |
| Backend health indicator does not update after restart | Refresh the frontend to perform a new health check |
| API requests return HTTP 404 | Verify the API base URL includes `/api/v1` and matches the backend contract |
| API requests return HTTP 422 | Verify request payloads and query parameters against OpenAPI |
| API requests return HTTP 500 | Inspect backend logs and coordinate with the backend owner |
| Browser reports a CORS error | Ensure the backend permits the deployed frontend origin |
| Browser reports mixed-content errors | Ensure the frontend and backend use HTTPS |
| Direct route access returns HTTP 404 | Configure SPA fallback to `index.html` |
| Environment variable changes are not applied | Rebuild and redeploy the frontend |
| Dependency installation fails | Verify Node.js compatibility and use the committed lockfile |
| TypeScript build fails | Verify source code and compatibility with the generated API definitions |
| Charts render incorrectly | Inspect chart container dimensions, console errors, and response data |
| Prediction results do not update | Verify the submitted parameters and actual prediction response |
| Prediction request fails after submission | Check history before retrying if persistence was enabled |
| Prediction history is lost after backend restart | Verify backend database persistence with the backend deployment owner |
| Comparison fails for comma-containing country names | Review the documented backend comparison parameter limitation |
| Bundle size warning appears | Review generated chunks and production splitting configuration |

## Developer Verification Record

The following checks record completed development verification through FE-005.

They are not substitutes for the final QA acceptance checklist.

### Engineering and Build

- [x] Frontend dependencies installed successfully.
- [x] TypeScript API definitions generated.
- [x] ESLint verification passed.
- [x] TypeScript compilation passed.
- [x] Production build completed successfully.
- [x] Production bundle splitting implemented.
- [x] FE-004 optimized build completed without chunk size warnings.
- [x] FE-005 build completed without chunk size warnings.

### Application Shell

- [x] Four application routes implemented.
- [x] Shared desktop and mobile navigation implemented.
- [x] Shared page layout implemented.
- [x] Initial application shell visual verification completed.
- [x] Backend health indicator connected to the API.

### Dashboard

- [x] Dashboard feature implementation completed.
- [x] Backend-provided dataset statistics displayed.
- [x] Country profile information displayed.
- [x] Historical chart rendered during local development.
- [x] Volatility ranking and extreme inflation table rendered.
- [x] Multi-country comparison chart rendered.

### Prediction Simulation

- [x] Prediction simulation interface implemented.
- [x] Quick Predict implementation completed.
- [x] What-If Simulation implementation completed.
- [x] Supported model selection implemented.
- [x] Client-side OHLC validation implemented.
- [x] Prediction loading and error states implemented.
- [x] Initial Quick Predict request successfully exercised.
- [x] Backend prediction result displayed.
- [x] Backend risk classification displayed.
- [x] Prediction history identifier received.
- [x] Prediction chart implementation completed.
- [x] FE-005 lint and production build verification completed.

The checked implementation items indicate that corresponding frontend code has been implemented.

They do not indicate that every functional scenario, validation rule, or visual state has been tested.

## QA Handover Notes

The QA owner should prioritize end-to-end verification after all four pages are implemented.

### Prediction Verification Priorities

The initial Quick Predict smoke test succeeded during local development.

The following scenarios remain to be comprehensively verified:

- Quick Predict across supported countries and models.
- What-If Simulation with modified OHLC values.
- Valid and invalid OHLC inputs.
- Optional observation date behavior.
- All-model prediction comparison.
- Backend risk classification consistency.
- Prediction without history storage.
- Prediction with history storage.
- Scenario note handling.
- Loading and error-state behavior.
- Duplicate submission prevention.
- Original historical data and What-If scenario separation.
- Chart sizing and responsive behavior.

### Open Visual and Browser Review Items

A development screenshot showed the prediction chart occupying a relatively small portion of its available card area.

The exact cause has not been confirmed.

QA should review the chart's responsive container dimensions at different viewport widths and determine whether the issue occurs in the actual application or only in the captured screenshot.

A red browser indicator or request was also reported during development, but its specific status and cause were not confirmed.

Inspect browser Network and Console output to distinguish expected cancelled GET requests from actual HTTP, runtime, or CORS failures.

These items should be reported as defects only if they are reproduced.

### Test Data Guidelines

Use designated test records when verifying prediction history persistence and deletion.

Use `save_history=false` for prediction tests that do not require a stored record.

Use identifiable scenario notes for persistence tests, for example:

```text
QA Quick Predict test
QA What-If simulation
QA history persistence test
```

Avoid modifying or deleting records that belong to other team members.

Prediction history deletion tests should target designated test records only.

## QA and Deployment Acceptance Checklist

The following checklists are acceptance criteria, not records of completed tests.

Run the relevant checks locally before final handover and repeat them in the deployed environment after all four application pages have been implemented.

### Build and Release

- [ ] `npm ci` succeeds with the committed lockfile.
- [ ] `npm run lint && npm run build` succeeds.
- [ ] Final production bundle sizes and warnings are reviewed.
- [ ] Production preview loads without unexpected runtime errors.
- [ ] Intended frontend commit and compatible backend version are identified.
- [ ] Known API limitations are documented.
- [ ] Production environment variables are correctly configured.
- [ ] Production API URL uses an accessible backend.
- [ ] HTTPS, CORS, and SPA fallback are configured.
- [ ] The selected production branch contains the intended implementation.

### Application Navigation

- [ ] Frontend application loads successfully.
- [ ] Dashboard navigation works.
- [ ] Prediction navigation works.
- [ ] Evaluation navigation works.
- [ ] History navigation works.
- [ ] Active navigation indicators follow the current route.
- [ ] Browser back and forward navigation works.
- [ ] Direct route access works.
- [ ] Browser refresh works on every application route.
- [ ] Unknown routes redirect appropriately.
- [ ] No unexpected browser console errors appear.

### Responsive Interface

- [ ] Desktop sidebar displays correctly.
- [ ] Mobile navigation can be opened and closed.
- [ ] Mobile navigation closes after selecting a route.
- [ ] Application content does not produce unintended horizontal overflow.
- [ ] Statistic cards remain readable on narrow screens.
- [ ] Historical charts resize correctly.
- [ ] Prediction charts use the available chart container dimensions.
- [ ] Evaluation charts resize correctly after implementation.
- [ ] Tables remain accessible on small screens.
- [ ] Prediction form controls remain usable.
- [ ] Dialogs remain accessible on small screens after implementation.
- [ ] Keyboard navigation and visible focus states remain usable.

Suggested viewport widths:

| Device Category | Width |
| --- | --- |
| Small mobile | 320px |
| Mobile | 390px |
| Tablet | 768px |
| Small desktop | 1024px |
| Desktop | 1440px |

These viewport widths are suggested verification targets rather than a claim of completed device testing.

### Backend Communication

- [ ] Backend health endpoint succeeds.
- [ ] Backend health indicator reflects the latest completed health check.
- [ ] API requests use the correct backend URL.
- [ ] API requests use the expected HTTP methods.
- [ ] No unexpected CORS errors occur.
- [ ] No mixed-content errors occur.
- [ ] Failed requests display appropriate error feedback.
- [ ] Loading states are displayed during requests.
- [ ] Nullable values are handled without fabricated defaults.
- [ ] Unexpected repeated mutation requests do not occur.
- [ ] All 12 application API operations are verified.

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

The QA status is intentionally separate from the implementation status maintained in [API Integration](API.md#endpoint-reference-and-integration-status).

### Dashboard

- [ ] Country list loads from the backend.
- [ ] Dataset country count matches the backend response.
- [ ] Historical observation count matches the backend response.
- [ ] Dataset period matches the backend response.
- [ ] Historical observations load correctly.
- [ ] Changing the country updates the historical chart.
- [ ] Country profile information follows the selected country.
- [ ] All-observation filter works.
- [ ] Latest 12-observation filter works.
- [ ] Latest 36-observation filter works.
- [ ] Latest 60-observation filter works.
- [ ] Volatility ranking matches backend data.
- [ ] Extreme inflation table matches backend data.
- [ ] Most stable country information matches backend data.
- [ ] Country comparison works for supported countries.
- [ ] Comparison supports the required number of selected countries.
- [ ] Normalized comparison metric works.
- [ ] Monthly percentage change comparison metric works.
- [ ] Raw Close comparison metric works.
- [ ] Comparison date filters work.
- [ ] Invalid comparison date ranges are rejected.
- [ ] Reset filter functionality works.
- [ ] Comma-containing country names are handled according to the documented limitation.
- [ ] Loading, empty, and error states work.
- [ ] Manual GET request retry works.

### Prediction Simulation

#### Quick Predict

- [ ] Country options originate from the backend.
- [ ] Latest historical OHLC values match the selected country.
- [ ] Changing the country resets the associated prediction workspace.
- [ ] Quick Predict omits custom `latest_data`.
- [ ] Linear Regression returns backend-generated results.
- [ ] Random Forest returns backend-generated results.
- [ ] MLP returns backend-generated results.
- [ ] Input date follows the effective backend observation.
- [ ] Prediction target date matches the backend response.

#### What-If Simulation

- [ ] Initial OHLC inputs use the latest historical observation.
- [ ] Custom Open values can be entered.
- [ ] Custom High values can be entered.
- [ ] Custom Low values can be entered.
- [ ] Custom Close values can be entered.
- [ ] Reset OHLC restores the original observation.
- [ ] Valid custom OHLC values are submitted to the backend.
- [ ] Optional observation date is handled correctly.
- [ ] Empty observation date follows the backend default behavior.
- [ ] The response reflects the effective scenario values.
- [ ] Original historical observations remain unchanged.
- [ ] The forecast segment starts from the effective scenario Close.

#### Input Validation

- [ ] Empty Open is rejected.
- [ ] Empty High is rejected.
- [ ] Empty Low is rejected.
- [ ] Empty Close is rejected.
- [ ] Non-finite or invalid numerical values are rejected.
- [ ] OHLC values below 0.05 are rejected.
- [ ] Low greater than High is rejected.
- [ ] Open below Low is rejected.
- [ ] Open above High is rejected.
- [ ] Close below Low is rejected.
- [ ] Close above High is rejected.
- [ ] Invalid observation dates are rejected where applicable.
- [ ] Scenario notes are limited to 300 characters.
- [ ] Invalid input prevents client-side POST submission.
- [ ] Backend validation errors display appropriate feedback.

#### Prediction Results

- [ ] Input Close matches the backend response.
- [ ] Predicted Close matches the backend response.
- [ ] Predicted percentage change matches the backend response.
- [ ] Predicted log-return matches the backend response.
- [ ] Country-specific spike threshold is displayed correctly.
- [ ] Log-return threshold percentage conversion is correct.
- [ ] Risk category matches the backend response.
- [ ] Risk display label matches the backend response.
- [ ] Risk description matches the backend response.
- [ ] Spike prediction status matches the backend response.
- [ ] Effective OHLC input values match the backend response.
- [ ] Backend latency is displayed correctly.
- [ ] Historical chart displays actual observations.
- [ ] Prediction chart distinguishes actual and predicted values.
- [ ] Chart labels and tooltips display appropriate units.
- [ ] Prediction chart remains readable at different viewport widths.
- [ ] Changes to unsubmitted form values do not misrepresent the last prediction result.

#### All-Model Prediction

- [ ] The request uses `model_name=all`.
- [ ] The backend returns all supported model results.
- [ ] All-model comparison is displayed.
- [ ] Primary model follows the backend `primary_model` field.
- [ ] Individual predicted Close values match backend responses.
- [ ] Individual percentage changes match backend responses.
- [ ] Individual risk classifications match backend responses.
- [ ] Missing optional comparison data is handled appropriately.

#### Prediction History Persistence

- [ ] Prediction succeeds with `save_history=false`.
- [ ] A non-persisted prediction does not create a history record.
- [ ] Prediction succeeds with `save_history=true`.
- [ ] The backend returns a valid prediction history identifier.
- [ ] The stored record can be retrieved through the backend history API.
- [ ] Scenario notes are stored correctly when persistence is enabled.
- [ ] The UI accurately reports whether a history identifier was returned.
- [ ] The link to the Prediction History route works.
- [ ] Saved history can be accessed through the History interface after FE-007.

#### Prediction Interaction States

- [ ] Initial idle state displays instructions.
- [ ] Loading state appears during inference.
- [ ] Form controls are disabled while a request is pending.
- [ ] Repeated submit actions do not create duplicate in-flight requests.
- [ ] Backend errors display meaningful feedback.
- [ ] Network failures do not crash the page.
- [ ] User input remains available after a failed request.
- [ ] Failed prediction requests are not automatically retried.
- [ ] Ambiguous persistence failures provide appropriate retry guidance.
- [ ] A new valid prediction can be submitted after a completed request.

### Model Evaluation

Run these checks after FE-006 has been implemented.

- [ ] Evaluation metrics use backend-provided results.
- [ ] Validation dataset selection works.
- [ ] Test dataset selection works.
- [ ] All-split selection works where supported.
- [ ] MAE values match the backend.
- [ ] RMSE values match the backend.
- [ ] R² values match the backend.
- [ ] MAPE values match the backend.
- [ ] Negative R² values are displayed without inappropriate modification.
- [ ] Naive Baseline comparison is displayed correctly.
- [ ] Model recommendation matches the backend.
- [ ] Actual vs Predicted visualization uses actual evaluation data.
- [ ] Model filters update diagnostic visualizations.
- [ ] Country filters update diagnostic visualizations.
- [ ] Residual distribution uses backend-provided residuals.
- [ ] Linear Regression coefficients are displayed correctly.
- [ ] Random Forest feature importance is displayed correctly.
- [ ] Feature ranking filters work.
- [ ] Evaluation loading, empty, and error states work.
- [ ] Evaluation charts remain readable on mobile and desktop.

### Prediction History

Run these checks after FE-007 has been implemented.

- [ ] Prediction history can be retrieved.
- [ ] History records use backend-provided values.
- [ ] Country filters work.
- [ ] Model filters work.
- [ ] Risk category filters work.
- [ ] All-model filtering follows backend semantics.
- [ ] Pagination uses backend-provided metadata.
- [ ] Prediction details can be opened.
- [ ] Detailed OHLC input values match the stored record.
- [ ] Stored prediction results match backend data.
- [ ] Scenario notes are displayed correctly.
- [ ] All-model details are displayed where available.
- [ ] Empty history states work.
- [ ] History loading states work.
- [ ] History error states work.
- [ ] Deletion requires explicit user confirmation.
- [ ] Cancelling deletion preserves the record.
- [ ] Confirmed deletion removes the designated test record.
- [ ] Failed deletion displays appropriate feedback.
- [ ] History data is refreshed appropriately after deletion.
- [ ] History changes are reflected in the backend database.

### Regression Verification

After integrating all pages:

- [ ] Dashboard remains functional after prediction implementation.
- [ ] Dashboard remains functional after evaluation implementation.
- [ ] Prediction remains functional after evaluation implementation.
- [ ] Existing navigation remains functional after history implementation.
- [ ] Shared components remain visually consistent.
- [ ] Backend health status remains functional.
- [ ] Historical and prediction charts remain functional.
- [ ] Evaluation and history requests do not break existing features.
- [ ] Previously resolved bundle warnings do not reappear unexpectedly.
- [ ] Production preview remains functional after all feature integrations.

### Production Acceptance

After deployment:

- [ ] Public frontend URL loads.
- [ ] Backend production URL is accessible.
- [ ] Backend models and database are operational.
- [ ] Frontend uses the production API base URL.
- [ ] Backend permits the production frontend origin.
- [ ] All four routes load successfully.
- [ ] Direct route navigation and refresh work.
- [ ] Dashboard displays actual backend data.
- [ ] Prediction requests return backend results.
- [ ] Evaluation displays actual backend metrics.
- [ ] History records can be retrieved.
- [ ] Test history records can be deleted with confirmation.
- [ ] Responsive layouts remain usable.
- [ ] Browser Console contains no unresolved critical runtime errors.
- [ ] Browser Network requests contain no unresolved critical integration failures.
- [ ] Required access controls are configured where appropriate.
- [ ] Final deployment information is documented.

## Defect Reporting

When an issue is found during QA, record sufficient information for the responsible team member to reproduce it.

Recommended defect report structure:

| Field | Description |
| --- | --- |
| Defect ID | Unique issue identifier |
| Feature | Affected page or application feature |
| Environment | Local development, production preview, or deployment |
| Frontend version | Branch or commit identifier |
| Backend version | Compatible backend branch, commit, or version |
| Browser and device | Browser, operating system, and viewport width |
| Preconditions | Required application or backend state |
| Steps to reproduce | Actions that reproduce the issue |
| Expected result | Intended behavior |
| Actual result | Observed behavior |
| Evidence | Screenshot, Console output, or Network response |
| Severity | Impact on functionality |
| Owner | Frontend, backend, ML, or deployment |
| Status | Open, in progress, resolved, or verified |

Remove sensitive information before sharing browser logs, backend responses, or deployment configuration.

### Suggested Severity Levels

| Severity | Description |
| --- | --- |
| Critical | Application unavailable, destructive operation failure, or major data integrity issue |
| High | Required application feature cannot be completed |
| Medium | Feature works partially or produces incorrect interaction behavior |
| Low | Minor visual, formatting, or usability issue |

Severity should reflect the actual impact rather than the presence of a warning alone.

## Known Limitations

### Historical Dataset

The application uses historical World Bank Real-Time Food Prices data.

It does not provide real-time food price monitoring.

Prediction target dates depend on the effective model input observation date.

### Country Comparison

The current backend comparison endpoint cannot reliably parse canonical country names containing commas.

The frontend disables those country comparison options while preserving their individual historical and prediction functionality.

See [Known API Limitations](API.md#known-api-limitations).

### Backend Health Frequency

The health indicator is checked when the application layout is mounted.

Continuous backend health polling is not currently implemented.

Refresh the application to obtain an updated health status.

### Prediction Verification

The Prediction Simulation interface has been implemented, and an initial Quick Predict smoke test has succeeded.

Comprehensive verification of What-If Simulation, model combinations, error conditions, chart sizing, and persistence remains pending.

### Application Development

Model Evaluation and Prediction History are currently under development.

The Prediction History route is available, but its list, detail, and deletion interfaces have not yet been implemented.

The presence of a prediction history identifier in the Prediction page does not indicate that the History page is already functional.

## Final Handover

The following information must be completed before final delivery.

| Item | Current Status |
| --- | --- |
| Frontend repository | [UAS-PPD Frontend](https://github.com/parahyta/uas-ppd-frontend) |
| Backend repository | [UAS-PPD](https://github.com/Yoloez/UAS-PPD) |
| Frontend development branch | `feat/frontend-implementation` |
| Backend implementation reference | `feat/backend-implementation` |
| Intended production branch | `main` |
| Frontend production commit | Pending |
| Compatible backend production version | Pending |
| Frontend hosting provider | Pending |
| Backend hosting provider | Pending |
| Frontend deployment URL | Pending |
| Backend deployment URL | Pending |
| Production API base URL | Pending |
| Production CORS configuration | Pending |
| SPA fallback configuration | Pending |
| Database persistence verification | Pending |
| Complete API integration verification | Pending |
| Functional QA acceptance | Pending |
| Responsive QA acceptance | Pending |
| Production acceptance | Pending |

Before final release, update this section with the actual deployment environment, released frontend version, compatible backend version, and QA results.

Do not replace pending items with assumed or unverified deployment information.

## Related Documentation

- [README](../README.md) — Project overview and getting started.
- [Contribution Guidelines](../CONTRIBUTING.md) — Development workflow and contribution conventions.
- [Frontend Architecture](ARCHITECTURE.md) — Application structure and implementation details.
- [API Integration](API.md) — API contract, services, and integration status.
- [OpenAPI Schema](openapi.json) — Backend API contract snapshot.
- [Backend Repository](https://github.com/Yoloez/UAS-PPD) — Machine learning pipeline and backend implementation.