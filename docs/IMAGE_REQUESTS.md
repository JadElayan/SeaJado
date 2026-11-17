## Current owner update — automatic concept prompts

Concept files now automatically queue missing-image prompts within ten seconds while the server is running. Manual buttons are optional fallback, not required. Stony owns branding; src/data/branding.json currently holds generation until owner photos and brand direction are reviewed. The existing daily worker does not wake instantly. Older manual-only wording below is retained as implementation history.

# Asking ChatGPT for campaign images

Open the local app, enter Meiya, open Your desk, and choose In production. Each missing-image card has **Ask ChatGPT to make images**. **Request all missing images** queues eligible unfinished briefs. The source contains three six-image briefs; the current local desk shows two in production because the tea-order ID already has a review campaign. Existing campaign IDs are skipped, so that local batch currently requests twelve backgrounds rather than eighteen. Copy prompts remains available as a manual fallback.

The website saves the exact brief, style, references and per-slide prompts. It does not call an image API or store an API key. The existing daily 6 p.m. Pacific ChatGPT worker reads this queue on its next run. A normal browser tab cannot instantly wake ChatGPT. An optional host follow-up bridge is used only if actually present. The app/computer must be awake, the local server running, and image generation available. The worker processes at most one image job per run; a batch of three waits across runs unless processed interactively.

## Status and review

- queued: request saved; no generation claimed yet.
- generating: one worker claimed this exact brief revision.
- ready: all portrait PNG files exist, fingerprints and worker inspection notes saved. Human label review is still pending.
- blocked: a concrete failure or interrupted worker requires an explicit retry. Existing files stay and only missing ones are requested again.

Image requests never approve or publish posts, reserve Metricool slots, or complete a human label check. Inspect the label on every candle image before building final slides. A generated label may be wrong even if a prompt requested exact text. No eighteen new images were generated while implementing this queue.

## Files and commands

Private durable state is `.runtime/image-jobs.json` (ignored, never commit). Outputs are `media/<brief-id>-bg-<n>.png`. The server validates PNG headers, minimum dimensions and approximately 9:16 framing. Each ready receipt records SHA-256 fingerprints and one visual note per slide. These checks do not prove label accuracy or image quality.

```
node tools/worker-job.mjs images
node tools/worker-job.mjs image-claim <job-id>
node tools/worker-job.mjs image-complete <job-id> <receipt.json>
node tools/worker-job.mjs image-block <job-id> <receipt.json>
```

Complete receipt: `{ "claimId": "returned claim", "notes": [{ "n": 1, "note": "Actual inspection observation" }] }`, with all slide numbers represented. Block receipt: `{ "claimId": "returned claim", "reason": "Concrete blocker" }`. Save receipts under ignored `.runtime`. The helper authenticates locally without printing session credentials.

`GET /api/images` returns jobs. Same-origin `POST /api/images/request` takes `{id: briefId}` and deduplicates active requests. Authenticated worker endpoints are `/api/worker/images/claim`, `/complete`, `/block`. Brief hashes prevent completing a stale revision. A newer brief cannot be requested during an active older generation. On restart, interrupted generating jobs become blocked rather than automatically spending more usage. Requests for campaigns already queued/publishing/scheduled/published/uncertain are rejected.

After owner image review: Build final slides in the app, worker finishes the MP4 and imports review, then owner separately approves that exact campaign. Existing publication safeguards remain in place. See WORKER_PROMPT.md for the installed instructions.
