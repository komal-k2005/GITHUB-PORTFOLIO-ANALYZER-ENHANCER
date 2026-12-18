# GitHire – GitHub Portfolio Analyzer & Enhancer (Spring Boot + React)

GitHire evaluates GitHub developer profiles from a technical recruiter's perspective and helps developers actively **enhance** their repositories and profile readiness.

---

## Architecture

- **Backend (`backend/`)**: Spring Boot 3.4 (Java 19, Spring Web, Caffeine Cache, Validation — stateless, no database required)
- **Frontend (`frontend/`)**: React 18 + Vite + Tailwind CSS + Recharts + Framer Motion + Lucide Icons
- **AI Integration**: **Optional** — works out-of-the-box with the built-in deterministic Rule Engine & Smart Templates; add `OPENAI_API_KEY` (or Groq/Gemini via `OPENAI_API_URL` + `OPENAI_MODEL`) for LLM-generated recruiter commentary and READMEs.

---

## Key Features

- **0–100 Portfolio Score & 6-Dimension Breakdown**: Documentation, Code Quality, Activity, Impact, Technical Depth, and Organization (rendered with a Radar Chart & progress bars).
- **Real Engineering Signal Checks**: Filters out forks before sampling and inspects repository file trees for `README.md`, automated tests (`test/`, `tests/`, `__tests__/`, `src/test/`), CI/CD (`.github/`, `.gitlab-ci.yml`, `Jenkinsfile`), `Dockerfile`, and `LICENSE`.
- **GraphQL + Caching**: Uses Caffeine caching (15 min TTL) and, when `GITHUB_TOKEN` is provided, fetches exact pinned repositories and 12-month contribution calendars via GitHub GraphQL.
- **Target-Role Readiness Matcher**: Match against *Java / Spring Boot Backend*, *Frontend React / TypeScript*, *Full-Stack*, *AI / ML*, *DevOps / Cloud*, or custom job keywords.
- **1-Click README & Profile Enhancer**: Generate tailored repository `README.md` files and a custom `username/username` Profile README + bio suggestion (Copy or Download).
- **Visual Profile Comparison**: Side-by-side Radar Chart and metric comparison table.
- **Score History Trend**: Tracks past score runs locally in browser storage (no database required).

---

## Running Locally

### 1. Start the Spring Boot Backend (`http://localhost:8080`)

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

### 2. Start the React Frontend (`http://localhost:5173`)

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests directly to `http://localhost:8080`.

---

## Running Tests & Production Builds

```powershell
# Backend unit + MockMvc tests
cd backend
.\mvnw.cmd test

# Frontend production build
cd frontend
npm run build
```
