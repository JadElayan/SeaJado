---
name: meiya-scene-builder
description: Build vertical Meiya scene assets from live SeaJado image requests, preserving the approved candle and its label.
---

# Meiya Scene Builder

Read the current SeaJado `AGENTS.md`, `docs/CONTENT_PLAYBOOK.md`, the live brief, and the referenced manifest entries. For a worker run, use `node tools/worker-job.mjs tasks` and `node tools/worker-job.mjs images` against the running office. Use current brief instructions to decide which slides use real imagery, which allow generation, and whether the owner adds words in TikTok. Skip archived briefs, old request revisions, and already complete assets.

1. Use approved photographs where the brief calls for them. For scenes authorized for generation, use ImageGen for the environment or non-product subject. Keep words, logos, and candle renders out of the generated background unless permitted by the current brief and brand rules.
2. For a product composite, use a separate layer for the exact approved photo or cutout. Crop and scale uniformly, with no generative edits on the label or jar. Generate or mask the background separately, align perspective and shadows, and compare the exported label at full size to the source. Hold the job when a usable approved product image is missing.
3. Export 1080 × 1920 images, using the exact filenames and formats the current brief and queue expect. Keep editable layers when available. Record source asset IDs and which portions were generated, then apply Meiya Brand Review before the owner sees the result.
4. For a queued job, confirm revision and claim only when ready to fulfill it. Use the worker's completion receipt with a factual visual-check note for each slide. Keep the owner review state and AI provenance intact. Follow `textInApp` for hand-posted slides. Never publish from this workflow.

