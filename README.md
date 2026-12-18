# Daywatch

Run `npm start` with Node.js 20+ and open http://127.0.0.1:3000. No install, keys or external services required. Run `npm test` for five checks.

## Morning review

Start with **search**. Its request-weighted error rate increased from 0.84% on Oct 17–23 to 2.70% on Oct 24–30. Click its name to isolate it, then switch to Requests to check traffic. The service selector and inclusive date range affect the entire page. Search narrows only the ranked table.

Volume indicates exposure, failures show impact and errors divided by requests show reliability. The alert selects the highest failure count among services up at least 0.5 percentage points. This is a triage threshold, not an SLA. Comparisons use adjacent complete seven-day windows ending on the selected end date, shortened equally for ranges under 14 days. A zero denominator or missing day suppresses that comparison.

## Data decisions

The supplied [October snapshot](https://hiring.id8devhub.com/datasets/service-usage.json) contains 241 rows. The API assumes one daily total per service, trims names, normalizes case and keeps the first valid record per key.

- Counted the identical October 12 payments-api record once.
- Excluded the later October 19 Payments-API row with 588,035 requests. It conflicts with the earlier 95,398 and web-gateway is missing that day. There is insufficient evidence to reassign it. All-service totals that day are partial. A gateway-only graph leaves a gap.
- Two null latency values and a negative search cost do not affect these metrics. Kept their valid counts and omitted latency and cost from the API.
- Rejected impossible dates, blank names, non-integer or negative counts and errors above requests. Never filled a missing day with zero.

239 of 240 service-days remain, representing 44,229,319 requests and 167,518 errors (0.38%).

## Implementation

Node loads the JSON once at startup. GET /api/usage returns cleaned rows and invalid, duplicate and conflict counts. The browser filters the small snapshot locally and redraws the SVG without another round trip. usage.js holds shared calculations. Tests cover validation, conflicts, weighting, zero traffic and snapshot reconciliation.

With more time I would add a review screen showing both conflicting records and let the data owner confirm corrections without relying on file order.
