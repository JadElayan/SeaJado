# San Fran Jado / Meiya marketing office

Claude: read [README_FOR_CLAUDE.md](README_FOR_CLAUDE.md) first for current brand direction, merged work and next steps.

Start with [README_SAN_FRAN_JADO_BACKEND.md](README_SAN_FRAN_JADO_BACKEND.md) for the complete current implementation, worker setup, evidence, tests and limitations. Read AGENTS.md and inbox/ before editing.

**Easiest:** install Node.js, then double-click `Start San Fran Jado.bat` (Windows) or `Start San Fran Jado.command` (Mac). It starts the local server and opens the app. The single `meiya-office.html` file is only a preview: without the server it cannot see which pictures exist, so the pipeline shows as offline. See `docs/PRODUCTION_PIPELINE.md`.

Run locally with `node server/server.mjs`, then open http://127.0.0.1:4175/src/index.html#desk. Build with `node tools/bundle.mjs` (or `python3 tools/bundle.py` where Python works). Test with `node --test tests/workflow.test.mjs`.

The owner selected asynchronous publishing through the existing ChatGPT/Metricool connection. Approve queues the exact reviewed revision; a ChatGPT worker must run to send it. The local queue, worker commands, revision/media fingerprint checks and provider-receipt handling are implemented. **A successful live Metricool upload/TikTok publication has not yet been confirmed.**

The 20-post monthly indicator is a last-verified baseline minus local reservations, not a live Metricool quota feed. Green lines replay recorded handoffs, not pretend autonomous models. Campaigns show actual media, research observations, creative decisions, feedback and status.

This is a loopback application, not a deployed public site. Keep `.runtime/` private and ignored. No credentials or private business documents belong in the repo. GitHub remains JadElayan/SeaJado; the visible city is San Fran Jado.


