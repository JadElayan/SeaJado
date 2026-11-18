---
name: meiya-marketing-reporting
description: Collect Meiya Shopify totals and Metricool post metrics, join verified campaign IDs, and prepare Marcus's weekly SeaJado report.
---

# Meiya Marketing Reporting

Read current SeaJado `AGENTS.md`, `docs/AGENCY.md` (Sales by post), and the live worker list. Confirm the connected Shopify store and Metricool brand before collecting data. Use the requested date windows in the store's timezone and record the exact filters, definitions, currency, and covered dates.

- Collect Shopify aggregate sessions by UTM campaign and aggregate orders and revenue wherever the reporting schema exposes the required dimension. Collect TikTok-referrer totals by day. Keep customer-level records in Shopify.
- Collect Metricool post totals and match them by verified TikTok post ID or URL and account. Use a confirmed UTM campaign to join store totals to a post. Leave unmatched values unknown. A verified zero is numeric zero. An unavailable metric is null. An empty result does not prove zero for a particular post. Keep exact campaign attribution separate from the application's estimated attribution.
- Import aggregate-only data with `node tools/worker-job.mjs sales <file>` when the live queue calls for it. Keep source scratch data private. Describe partial coverage explicitly in `method` instead of filling gaps with estimates.
- When the live queue calls for the report, run `node tools/weekly-report.mjs`, inspect its Markdown and JSON, flag any tracker-only values or unverifiable matches, and share only the aggregate report on the repo's designated reporting branch. Verify the report reached GitHub and remains visible to the local worker.

