# SubPulse — Module 04 CI Release Report

End-to-end release verification results for **SubPulse** running Playwright (Chromium) against PostgreSQL 17 via [`.github/workflows/e2e.yml`](./.github/workflows/e2e.yml).

---

## Baseline CI Run (#1 — Passed)

- **Commit Hash:** `fdcd097`
- **Status / Duration:** Passed (`1m 0s`)
- **GitHub Actions Run Link:** https://github.com/mohamednijaz01/subpulse--internship-project/actions/runs/52219088674
- **Summary:** Initial Module 04 E2E workflow setup (`server/db/seed-test.ts`, Playwright CRUD suite, PostgreSQL 17 service container) passed end-to-end.

---

## Failed CI Run (#2 — Intentional Regression Check)

- **Commit Hash:** `b11432a`
- **Status / Duration:** Failed (`1m 7s`)
- **GitHub Actions Run Link:** https://github.com/mohamednijaz01/subpulse--internship-project/actions/runs/52222677899
- **Failure Reason:** Intentional failing assertion in `e2e/subpulse-crud.spec.ts` (filtering for `'Non-Existent Subscription Name (CI Failure Demo)'` after creating a subscription) to verify CI catches regressions.
- **Artifact / Screenshot Note:** Uploaded `playwright-e2e-artifacts` (`playwright-report/` and `test-results/`) via `if: always()` containing the failure screenshot and retry trace.

---

## Fix & Passing CI Run (#3 — Passed)

- **Commit Hash:** `9e5815b`
- **Status / Duration:** Passed (`1m 6s`)
- **GitHub Actions Run Link:** https://github.com/mohamednijaz01/subpulse--internship-project/actions/runs/52223112921
- **Fix Summary:** Reverted the temporary assertion break in `e2e/subpulse-crud.spec.ts` back to `entryName`.
- **Passing Test Summary:** All E2E CRUD checks passed in Chromium against seeded PostgreSQL 17 (`e2e@subpulse.test` sign-in → seeded entries visible → create + reload persistence → pause/resume + reload persistence → delete + reload persistence).
