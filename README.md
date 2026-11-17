# San Fran Jado · Meiya Candle Studio marketing office

A cosy pixel-art office where nine named desks run Meiya's TikTok marketing. Research, briefs, a brand check, slides, your approval, posting and results all flow from desk to desk. Your ChatGPT and Claude accounts do the work. The app keeps the shared files, shows who is waiting on whom, and never posts, sends or spends anything without your approval.

- **ChatGPT:** start with [README_FOR_CHATGPT.md](README_FOR_CHATGPT.md).
- **Claude:** start with [README_FOR_CLAUDE.md](README_FOR_CLAUDE.md).
- **How the agency works:** [docs/AGENCY.md](docs/AGENCY.md).

## Start it on any computer (Windows or Mac)

1. **Install Node.js** (free) from https://nodejs.org. Choose the **LTS** button and accept the defaults. You only do this once per computer. Version 18 or newer works.
2. **Get the project.** On GitHub press **Code → Download ZIP** and unzip it somewhere you'll find it, such as Documents. If you use git, `git clone` works too.
3. **Double-click the launcher** in the project folder:
   - **Windows:** `Start San Fran Jado.bat`. If Windows shows "Windows protected your PC", click **More info → Run anyway**.
   - **Mac:** `Start San Fran Jado.command`. The first time, macOS may say it "cannot be opened". If so, **right-click the file → Open → Open**. After that a normal double-click works.
   - **Linux:** `sh start.sh`.
4. Your browser opens the office by itself. **Keep the small black window open** while you use the app; closing it stops the app.

Double-clicking again while it is already running just opens the browser again. If something else on your computer is using the app's port, the black window says so in plain words.

**Optional:** install [ffmpeg](https://ffmpeg.org/download.html) to have each post turned into a short video. Without it, posts go to your desk as photo slides, which TikTok also accepts.

## Updating to the newest version

- **ZIP:** download the ZIP again and unzip it over the old folder (or into a new folder). Your private records live in the hidden `.runtime` folder; copy it across if you start a new folder.
- **git:** run `git pull` in the project folder.

## Using more than one computer

The project (briefs, photos, code) comes from GitHub, so every computer gets the same office. Your **private records** are kept only on the computer where you used the app: the approval queue, Marcus's tracker, sales totals and the worker's key, all in `.runtime/`. Pick one computer as the "office computer" for approving and for ChatGPT's daily 6 p.m. run, and keep it awake at that time. Other computers can open the app to look and plan.

The single file `meiya-office.html` is only a preview that opens without Node.js. It cannot see your files or records, so use the launcher for real work.

## For developers

```
node server/server.mjs --open          # start (PORT=4176 to change the port)
node tools/bundle.mjs                  # rebuild meiya-office.html after editing src/
node --test tests/agency.test.mjs tests/workflow.test.mjs tests/server.test.mjs tests/image-jobs.test.mjs
node tests/office.test.cjs             # browser checks (needs Playwright + Chromium)
```

No packages to install: the app uses Node.js only. It was tested on Node 18 and Node 22. Keep `.runtime/` private (it is git-ignored). Never commit credentials or customer data. Full backend notes are in [README_SAN_FRAN_JADO_BACKEND.md](README_SAN_FRAN_JADO_BACKEND.md); shared rules are in [AGENTS.md](AGENTS.md).
