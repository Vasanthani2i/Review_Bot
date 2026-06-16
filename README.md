# CodeReview Bot

An AI-Powered PR Review Assistant that automates security, performance, and style analysis for GitHub Pull Requests.

## Features

- **Automated PR Reviews**: Uses Google Gemini API to analyze PR code for security vulnerabilities, performance issues, and style violations.
- **Secure Webhooks**: Verifies incoming GitHub webhook events using signature verification.
- **Database Persistence**: Stores reviews and findings in PostgreSQL via Prisma ORM.
- **Modular Analysis Engine**: Easily extensible with new scanners.
- **Frontend Dashboard**: (In Progress) React-based dashboard to visualize review history and findings.

## Architecture

- **Backend**: Fastify (Node.js/TypeScript)
- **Database**: PostgreSQL (Prisma ORM)
- **Frontend**: React + TypeScript (Vite)
- **AI Integration**: Google Generative AI (Gemini)
- **MCP**: GitHub MCP protocol for PR file access

## Getting Started

### Prerequisites

- Node.js (v20+)
- PostgreSQL database
- Gemini API Key

### Installation

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables (`.env`):
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/db"
   GITHUB_WEBHOOK_SECRET="your-secret"
   GEMINI_API_KEY="your-api-key"
   ```
4. Run migrations:
   ```bash
   npx prisma migrate dev
   ```

### Running the App

- **Backend**: `npm run dev`
- **Frontend**: `cd frontend && npm run dev`

## Development

See `GEMINI.md` for project conventions and coding standards. 
See `ARCHITECTURE.md` for high-level architectural design.
