# Contributing

[Back to README](README.md)

This guide covers changes to the frontend repository. Backend and machine learning changes belong in the [UAS-PPD repository](https://github.com/Yoloez/UAS-PPD).

## Local Development

Follow the [Getting Started instructions](README.md#getting-started). Use Node.js 24.19.0, install the committed lockfile with `npm ci`, and configure `.env.local` from `.env.example`.

## Development Workflow

The project uses a lightweight branch-based Git workflow.

| Branch | Responsibility |
| --- | --- |
| `main` | Stable project baseline |
| `feat/frontend-implementation` | Frontend feature development |

Frontend changes are developed independently from the backend repository.

Implementation changes should be committed with descriptive commit messages and verified before being merged into `main`.

For the current implementation, work on `feat/frontend-implementation`. Keep changes focused. If collaborating on a separate task, coordinate the target branch with the frontend owner before creating a branch or opening a pull request.

```bash
git status
git add <changed-files>
git commit -m "feat: describe the change"
git push
```

### Commit Conventions

The project uses descriptive commit prefixes:

- `feat:` — New application functionality.
- `fix:` — Bug fixes.
- `chore:` — Project configuration and dependency changes.
- `refactor:` — Internal code restructuring.
- `style:` — Formatting or styling changes.
- `docs:` — Documentation updates.
- `perf:` — Performance and bundle optimization.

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
feat: implement dashboard and historical data visualizations
perf: split React and chart production bundles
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

## Before Opening or Merging a Pull Request

```bash
npm run lint && npm run build
```

- Review the diff and keep unrelated changes out of the PR.
- Describe the changes, affected routes, and relevant API operations.
- Include the actual verification results and known limitations.
- Verify relevant behavior in the browser, including mobile layouts and failed requests.
- For production build changes, use the preview steps in [Deployment](docs/DEPLOYMENT.md).
- Ensure `.env.local`, private credentials, backend datasets, and model artifacts are not included.

## Documentation Maintenance

Update the relevant document rather than expanding every section of the README:

| Change | Document |
| --- | --- |
| New feature or route | README and Architecture |
| API contract or endpoint integration | API |
| Component structure or visual conventions | Architecture |
| Build, environment, deployment or QA instructions | Deployment |
| Development conventions | This guide |

Update the OpenAPI snapshot and generated schema together when the backend contract changes. See [API Integration](docs/API.md#openapi-contract-and-type-generation).
