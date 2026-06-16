# CodeReview Bot Architecture

An AI-Powered PR Review Assistant.

## Components

### Webhook Handler
- `POST /api/webhooks/github` — Handles incoming GitHub PR events.

### Analysis Engine
- **Security Scanner**: Detects injection, XSS, hardcoded secrets.
- **Performance Flags**: Detects N+1 queries, missing indexes.
- **Style Checker**: Validates naming, complexity, and conventions.

### Web UI (React + TypeScript)
- **Dashboard**: View review history.
- **Configuration**: Manage rules and severity levels.
- **Review Detail**: View findings per PR.
- **Team Management**: Add repositories, manage users.

### Database (PostgreSQL + Prisma)
- Entities: `Repository`, `Review`, `Finding`, `Rule`, `User`.
- Relationships: `Repo → Reviews → Findings`.

### MCP Integration
- GitHub MCP for PR file access.

### CI/CD (GitHub Actions)
- Pipeline: `Test` → `Build` → `Security` → `Deploy`.
