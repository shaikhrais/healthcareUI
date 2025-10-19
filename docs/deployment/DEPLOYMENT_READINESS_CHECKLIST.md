# Deployment readiness checklist — ExpoJane

This file lists checks to perform before deploying ExpoJane (frontend + backend) to production. Use it as a gold-standard audit and implement the changes listed.

1) Build & run
  - [ ] Backend: `npm run start:prod` works and `GET /health` returns 200.
  - [ ] Frontend: choose deployment target (Netlify/Vercel/S3+CloudFront or EAS/Expo Hosting). Verify `expo build:web` or EAS build produces working PWA assets.

2) Configuration & secrets
  - [ ] `.env.example` present and up-to-date for frontend and backend.
  - [ ] Secrets stored in environment variables or secret manager (no secrets in repo).
  - [ ] Production MongoDB URI and credentials configured (prefer Atlas or managed DB).

3) Code hygiene
  - [ ] ESLint: no errors. Run `npm run lint` in `expo-jane/backend` and fix remaining errors.
  - [ ] Prettier formatting applied across repo.
  - [ ] Type checks if added (not present currently).

4) Tests & CI
  - [ ] Unit and integration tests pass for critical paths.
  - [ ] CI pipeline (GitHub Actions) runs lint & tests on PRs (backend workflow added).

5) Database
  - [ ] Remove duplicate Mongoose index declarations (use AST report). Add a migration/createIndexes step for production if needed.
  - [ ] Ensure migrations or index creation steps are idempotent and run during deployment.

6) Observability & error reporting
  - [ ] Sentry or equivalent configured for production (DSN in env).
  - [ ] Structured logging (winston) configured to output to file/central logging or stdout for container logs.

7) Security
  - [ ] HTTPS enforced at CDN/load balancer level.
  - [ ] CORS strictly configured for allowed origins.
  - [ ] Rate limiting and basic WAF rules in place.
  - [ ] Secrets rotated and stored securely.

8) Performance & scaling
  - [ ] Backend is stateless (sessions in Redis or JWT) to allow horizontal scaling.
  - [ ] Health/readiness endpoints exist for orchestration (Kubernetes/Containers).
  - [ ] Add resource limits and auto-scaling rules in deployment platform.

9) Frontend (PWA)
  - [ ] `public/manifest.json` present and correct (app name, icons, start_url).
  - [ ] Service worker enabled for offline or caching strategy configured.
  - [ ] PWA tested on Lighthouse — score >= 80.

10) Release & rollback
  - [ ] Automated build artifacts stored in registry/artifact storage.
  - [ ] Rollback strategy in place (image tags, blue/green or canary deploys).

11) Documentation
  - [ ] README updated with production run steps and required env vars.
  - [ ] Runbooks for common incidents.

If you want, I can start implementing these checks and fixes automatically. Tell me which area to start with (linting, index deduplication, CI, Docker image build, or frontend web build).
