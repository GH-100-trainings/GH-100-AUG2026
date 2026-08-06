# GH-100-AUG2026

> 📘 **[Session Recap — what we covered in GH-100](RECAP.md)**

Training repo for **GH-100**. It contains a small full-stack Node.js weather
dashboard used to demonstrate an end-to-end GitHub DevOps workflow: build →
security scanning → tests → container publishing.

The app shows current weather for cities in **Australia**, **Singapore**, and
**India**, grouped by country with national flags, plus a detail view with a map.

---

## What's in here

| Area | Tech |
| --- | --- |
| Backend | Node.js + Express, Azure Maps Search (geocoding) + Weather APIs |
| Frontend | Static HTML/CSS/JS, Bootstrap 5, Leaflet map, light/dark theme |
| Tests | Node.js built-in test runner (`node --test`) |
| CI/CD | GitHub Actions, CodeQL, Dependabot, GitHub Packages (GHCR) |

All Azure Maps calls happen **server-side only** — the browser never sees the
subscription key.

---

## Running the app

### Prerequisites

- Node.js 20+ (CI runs on Node 24)
- An **Azure Maps** account and subscription key

### 1. Configure the key

```bash
cp .env.example .env
# then edit .env and set AZURE_MAPS_KEY=<your-key>
```

`.env` is gitignored. The app **fails fast at startup** if `AZURE_MAPS_KEY` is
missing, so a misconfigured environment never runs silently.

### 2. Install and start

```bash
npm install
npm start
```

Open <http://localhost:3000>. Set `PORT` in `.env` to use a different port.

For auto-restart while developing:

```bash
npm run dev
```

### Running with Docker

Build and run locally:

```bash
docker build -t weather-dashboard .
docker run -d -p 3000:3000 -e AZURE_MAPS_KEY=<your-key> weather-dashboard
```

Or pull the published image from GitHub Packages:

```bash
docker run -d -p 3000:3000 -e AZURE_MAPS_KEY=<your-key> \
  ghcr.io/gh-100-trainings/gh-100-aug2026:latest
```

The key is supplied at **runtime** — it is never baked into the image, and the
container runs as a non-root user.

---

## API

| Endpoint | Description |
| --- | --- |
| `GET /health` | Health check (used by the container `HEALTHCHECK`). |
| `GET /api/cities` | Reference data (flag, coordinates, timezone) for supported cities. |
| `GET /api/weather?city={city}&country={country}` | Current weather for a supported city. `country` accepts a name or ISO code (e.g. `AU`). |
| `GET /api/cities/{id}/detail` | Coordinates + current conditions + today's forecast, used by the detail view. |

Error responses: `400` (missing parameters), `404` (unsupported city),
`502` (upstream Azure Maps failure).

---

## Tests

```bash
npm test                # everything
npm run test:backend    # parsing + API route validation
npm run test:frontend   # formatting + grouping helpers
```

Tests need **no network and no real key**: Azure Maps responses are handled by
pure parser functions tested against fixtures, and the route tests only exercise
validation paths.

---

## How GitHub DevOps supports the whole process

This repo shows how GitHub features chain together so that nothing untested or
insecure reaches the container registry.

### The pipeline

```mermaid
flowchart LR
   subgraph DEV["Development branch: epic-3-cicd"]
      WORK["Work we do<br/>Build the weather app<br/>Add frontend and backend tests<br/>Define security and Docker workflows"]
      COMMIT["Commit and push changes"]
      WORK --> COMMIT
   end

   COMMIT --> PR["Open pull request to main"]

   subgraph CI["Continuous Integration (CI): validate every proposed change"]
      BUILD["Build<br/>Install dependencies and check code"]
      CODEQL["CodeQL<br/>Scan application code"]
      GATE["Security gate<br/>Block high or critical findings"]
      BACKEND["Backend tests"]
      FRONTEND["Frontend tests"]
      IMAGE["Build container and smoke-test it<br/>Do not publish from a pull request"]

      BUILD --> CODEQL --> GATE
      GATE --> BACKEND
      GATE --> FRONTEND
      BACKEND --> IMAGE
      FRONTEND --> IMAGE
   end

   PR --> BUILD
   IMAGE --> RESULT{"All CI checks pass?"}
   RESULT -- "No: fix the branch" --> WORK
   RESULT -- "Yes: review and merge" --> MAIN["main branch"]

   subgraph CD["Continuous Delivery (CD): keep main ready to release"]
      RECHECK["Run the CI checks again on main"]
      PUBLISH["Build and publish the tested image"]
      GHCR["GitHub Packages (GHCR)<br/>latest and sha commit tags"]

      RECHECK --> PUBLISH --> GHCR
   end

   MAIN --> RECHECK
```

The left side represents the **work on the feature branch**. The middle is
**Continuous Integration**: GitHub Actions automatically proves that a proposed
change builds, is secure, passes its tests, and produces a healthy container.
The right side is **Continuous Delivery**: after the reviewed change reaches
`main`, the pipeline validates it again and publishes a release-ready container
image. This repository demonstrates delivery to a registry, not automatic
deployment to a live environment.

Each stage is its own small workflow, composed by
[`ci.yml`](.github/workflows/ci.yml) using `needs:` and reusable
`workflow_call` workflows. If a stage fails, everything downstream is
**skipped** rather than run-and-ignored.

| Stage | Workflow | Purpose |
| --- | --- | --- |
| Build | [`build.yml`](.github/workflows/build.yml) | `npm ci` and verify every module parses. Fail fast before spending time on scans. |
| Code scanning | [`codeql.yml`](.github/workflows/codeql.yml) | CodeQL static analysis using the `security-extended` query suite. |
| Security gate | [`security-gate.yml`](.github/workflows/security-gate.yml) | Fails on any **high/critical** npm advisory or open CodeQL alert. |
| Tests | [`test-backend.yml`](.github/workflows/test-backend.yml), [`test-frontend.yml`](.github/workflows/test-frontend.yml) | Unit tests, run in parallel. |
| Container | [`docker.yml`](.github/workflows/docker.yml) | Builds the image; publishes to GitHub Packages on `main`. |

### What each GitHub feature buys you

**GitHub Actions** — CI runs on every push and pull request, so problems surface
on a branch instead of in `main`. Splitting the pipeline into small reusable
workflows keeps each file readable and lets independent stages (the two test
jobs) run in parallel.

**CodeQL code scanning** — finds vulnerabilities in *your own* code, such as
injection and unsafe data flow, not just in dependencies. Results appear under
**Security → Code scanning** with the offending line and data-flow path.

> CodeQL uploads alerts but does not fail a build on its own.
> [`security-gate.yml`](.github/workflows/security-gate.yml) queries the alerts
> API and **fails the run** on any high/critical finding — that is what makes
> scanning a real gate rather than just a dashboard.

**Dependabot** ([`dependabot.yml`](.github/dependabot.yml)) — watches npm and
GitHub Actions dependencies weekly and opens update PRs. Those PRs run the same
pipeline, so an upgrade that breaks tests or introduces a vulnerability is
caught before merge.

**GitHub Secrets** — `AZURE_MAPS_KEY` lives in repository secrets and is
injected into the runner as an environment variable. It is never committed,
never hardcoded, and never baked into the image; Actions masks it in logs.

**GitHub Packages (GHCR)** — the image is published to
`ghcr.io/gh-100-trainings/gh-100-aug2026` using the built-in `GITHUB_TOKEN`, so
no long-lived registry credentials are needed. Images are tagged `latest` plus
an immutable `sha-<commit>` tag, so any running container can be traced back to
the exact commit. Pull requests build and smoke-test the image but never push.

### Why the ordering matters

Building first gives the fastest failure signal. Scanning before testing means a
known-vulnerable commit never consumes test minutes or reaches the registry.
Publishing last guarantees that **every published image came from code that
built, passed security scanning, and passed its tests**.

### First-time repo setup

1. Add `AZURE_MAPS_KEY` under **Settings → Secrets and variables → Actions**.
2. Enable **Code scanning**. This repo uses the *advanced* CodeQL workflow, so
   CodeQL **default setup must be disabled** (Settings → Code security) —
   otherwise the workflow's results are rejected.
3. The published package is private by default; make it public under the repo's
   **Packages** settings if trainees need to pull it.

---

## Repository layout

```
src/                 Express app, routes, Azure Maps service, city reference data
public/              Static frontend (dashboard, detail view, theme, helpers)
test/                Unit tests
.github/workflows/   CI pipeline (one workflow per job) + orchestrator
Dockerfile           Multi-stage build, runs as non-root
```
