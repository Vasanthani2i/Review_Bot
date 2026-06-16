# Project Conventions & Coding Standards

This file documents team-shared conventions, workflows, and standards for the CodeReview Bot project.

## Coding Standards

### TypeScript
- **Strict Mode:** Always enabled (`tsconfig.json`).
- **No `any`:** Avoid `any` types. Use `unknown` or explicit interfaces/types.
- **Interfaces:** Prefer `interface` for object definitions to allow declaration merging.

### Error Handling
- **Custom Errors:** Use custom error classes inheriting from `Error` for domain-specific errors.
- **Async/Await:** Always use `try/catch` blocks for asynchronous calls; avoid unhandled promise rejections.

### Project Structure
- **Feature-based:** Organize files by feature within `src/` (e.g., `src/features/webhook`, `src/features/analysis`).
- **Barrel Files:** Use `index.ts` files to export public APIs of modules.

### Logging
- **Structured:** Use a structured logging library (e.g., `pino` or `winston`) for all production logs.
- **No sensitive data:** Never log PII, secrets, or API keys.

### Testing
- **Framework:** Vitest.
- **Coverage:** Aim for >80% code coverage.
- **Tests:** Write unit tests for business logic and integration tests for external API interactions.

## Workflow

- **PRs:** All changes must go through a Pull Request.
- **CI/CD:** Pipelines must pass before merging.
- **Documentation:** Update `ARCHITECTURE.md` when introducing new core components or changing high-level design.
