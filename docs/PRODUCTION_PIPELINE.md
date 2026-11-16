# Production pipeline (how a post gets made)

San Fran Jado is a control panel. It does not call any AI by itself and needs no API keys. Your ChatGPT and Claude subscriptions do the thinking; this app holds the shared files and tells you what is waiting.

| Step | Who | Where it lives |
|---|---|---|
| 1. Research | Kian (Claude) | `research/`, and the sources inside each `briefs/<id>.json` |
| 2. Brief + hook | Bilal | `briefs/<id>.json` (caption, 6 slides, hypothesis, how to measure) |
| 3. Creative direction | James | the per-slide image prompts in the same file |
| 4. Pictures | **ChatGPT Images** (press "Ask ChatGPT to make images" or "Request all missing images"; existing daily worker consumes the queue) | `media/<id>-bg-<n>.png` |
| 5. Words on pictures | The app (button "Build final slides") | `media/<id>-<n>.png`, via `POST /api/slides` |
| 6. Video | Worker runs `node tools/finish-post.mjs <id>` (needs ffmpeg) | `media/<id>.mp4`, imported as **review** |
| 7. Your approval | You, on your desk | nothing posts before this |
| 8. Posting | ChatGPT worker through Metricool | receipt in `.runtime/workflow.json` |
| 9. Results | Gabby's tracker | Results tab |

The stage on each card is read from real files (`GET /api/briefs`), never guessed. Green lines in the office are handed-over work; gold dashed lines are work waiting on the next step. Opened as a plain file (no server) the app can show the briefs and prompts but cannot see which pictures exist.

Honest limits: no real Metricool/TikTok upload has been run yet; a human must check the candle label in each picture after the worker's visual inspection; every generated picture needs honest AI provenance and applicable TikTok AI labelling. An image request is not posting approval. The daily worker does not wake instantly when a normal website button is clicked. See IMAGE_REQUESTS.md.

