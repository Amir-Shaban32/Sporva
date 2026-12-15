# Testing inventory

Measured results only. Every number in this file comes from a real test run, not
from planning estimates. Update the history table in each PR that adds or removes
tests.

## Counting rules

- **Unit** — files under `test/unit/**`.
- **Integration** — files under `test/integration/**`, excluding HTTP tests.
- **HTTP/API** — files under `test/integration/http/**` (a subset of integration).
- **Smoke** — the pre-existing `setup.test.ts` infrastructure checks. Tracked
  separately and never counted as business-logic coverage.
- Each `it.each` table row counts as one case, matching what Vitest reports.

## Reproducing the numbers

```bash
pnpm test:coverage        # unit + integration, one merged report in ./coverage
pnpm test:coverage:unit   # unit only, report in ./coverage/unit
```

Test totals come from the JSON reporter (`numTotalTests`); percentages come from
`coverage/coverage-summary.json`. Coverage is scoped to `src/**/*.ts`, excluding
`src/scripts/**` and `src/swagger.ts`, and includes unexecuted files as 0%. No
thresholds are enforced.

## History

| Date | Change | Unit | Integration | HTTP/API | Smoke | Total executed | Lines | Branches | Functions | Statements |
|---|---|---|---|---|---|---|---|---|---|---|
| 2026-12-14 | standings + season tests; coverage reporting | 19 | 0 | 0 | 3 | 22 | 3.77% | 2.31% | 2.32% | 3.65% |
| 2026-12-15 | match rules + match validation tests (PR 2) | 72 | 0 | 0 | 3 | 75 | 8.02% | 12.61% | 5.33% | 7.69% |
| 2026-12-15 | remaining domain and shared schema tests (PR 3) | 195 | 0 | 0 | 3 | 198 | 11.69% | 13.88% | 10.67% | 11.5% |

The coverage percentages are still low because only standings, season handling,
the match rules, the match validation schemas, and the remaining domain/shared
schemas are covered so far; the rest of `src/**` is included in the denominator
at 0%. They will move as the remaining test PRs land.

## Combined coverage run: verified settings

`vitest.coverage.config.ts` runs both projects in one process:

| Project | Include | Parallelism |
|---|---|---|
| unit | `test/unit/**/*.test.ts` | `fileParallelism: true` |
| integration | `test/integration/**/*.test.ts` | `fileParallelism: false`, `maxWorkers: 1` |

Integration setup (`test/integration/setup.ts`) still truncates the `sporva_test`
database around each test, and the coverage run uses the same `.env.test`
environment as the regular suites.
