# AgentCity

**A pixel city of AI agents that makes your content.** Nine named desks research, write, check, post and measure, and hand work to each other, for a one-person brand or a whole team. You approve on your desk; your own ChatGPT and Claude accounts do the work (no API keys, no servers); nothing posts, sends or spends without you. **Make your own city:** [docs/MAKE_YOUR_OWN.md](docs/MAKE_YOUR_OWN.md).

A vibe-coded app we built for ourselves: this repository runs **San Fran Jado**, Jad's city, for Meiya Candle Studio; Sam Sowers is setting one up for Carbe.

## San Fran Jado · Meiya Candle Studio

A cosy pixel-art office where nine named desks run Meiya's TikTok marketing. Research, briefs, a brand check, slides, your approval, posting and results all flow from desk to desk. Your ChatGPT and Claude accounts do the work. The app keeps the shared files, shows who is waiting on whom, and never posts, sends or spends anything without your approval.

- **ChatGPT:** start with [README_FOR_CHATGPT.md](README_FOR_CHATGPT.md).
- **Claude:** start with [README_FOR_CLAUDE.md](README_FOR_CLAUDE.md).
- **How the agency works:** [docs/AGENCY.md](docs/AGENCY.md).

## The buildings beside Meiya HQ

- **Conviction Desk** (left): campus ambassador posts for Conviction. Import the handoff once with `node tools/conviction.mjs import "<handoff zip or folder>"`. Posts start in review; approve, plan one X post a day, and schedule them in X's own composer. LinkedIn and TikTok are drafts you post.
- **Personal HQ** (right): your Google Calendar (paste its secret iCal address once), goals, and Career: save your resume once, paste a job description, see the ATS keyword match and get a cover letter and tailored resume from Claude.

Both keep everything private in `.runtime/` on your computer. Tests: add `tests/buildings.test.mjs` to the backend test run.

## Start it on any computer (Windows or Mac)

1. **Install Node.js** (free) from https://nodejs.org. Choose the **LTS** button and accept the defaults. You only do this once per computer. Version 18 or newer works.
2. **Get the project.** On GitHub press **Code → Download ZIP** and unzip it somewhere you'll find it, such as Documents. If you use git, `git clone` works too.
3. **Double-click the launcher** in the project folder:
   - **Windows:** `Start San Fran Jado.bat`. If Windows shows "Windows protected your PC", click **More info → Run anyway**.
   - **Mac:** `Start San Fran Jado.command`. The first time, macOS may say it "cannot be opened". If so, **right-click the file → Open → Open**. After that a normal double-click works.
   - **Linux:** `sh start.sh`.
4. AgentCity opens by itself in its own window (Microsoft Edge in app mode on Windows: no tabs or address bar). **Keep the small black window open** while you use the app; closing it stops the app.

**Desktop icon (Windows):** in the project folder, run `powershell -ExecutionPolicy Bypass -File tools\desktop-shortcut.ps1`. A **San Fran Jado** shortcut with the pixel-city icon appears on your desktop (add `-Icon tower` for the AgentCity logo). (By hand: send `Start San Fran Jado.bat` to the desktop as a shortcut, then **Properties → Change Icon…** and pick `assets\san-fran-jado.ico`.)

Double-clicking again while it is already running just opens the browser again. If something else on your computer is using the app's port, the black window says so in plain words.

**Optional:** install [ffmpeg](https://ffmpeg.org/download.html) to have each post turned into a short video. Without it, posts go to your desk as photo slides, which TikTok also accepts.

## Updating to the newest version

**git copy (recommended):** nothing to do. Each time you start the app with the launcher, it checks GitHub and updates itself, but only when that is safe: a clean copy on `main` with nothing of yours that could be overwritten. If it skips, the black window says why in plain words. Close the app and start it again to pick up an update. The top-left corner of the office shows the running version, and turns red with "Restart the app to update" when the files changed after it started.

**ZIP copy:** it cannot update itself. Download the ZIP again, or better, switch to a git copy (`git clone https://github.com/JadElayan/SeaJado.git`) and copy your hidden `.runtime` folder into it.

## Stuck on an old version? One-time fix (2026-11-18)

Adding photos in the app used to edit a project file, which made the auto-updater refuse to update. That is fixed: new photos go into your private list (`.runtime/owner-photos.json`), and the updater now moves old-style photos there by itself. A copy that is already stuck needs this once. Close the app, open PowerShell and run these one at a time:

```
cd "C:\Users\Jad\Documents\Codex\seajado-system"
git stash push -- docs/brand
git pull
node tools/rescue-photos.mjs --from-stash
```

Then start the app as usual. Your photos come back with new numbers (1001 and up); nothing is deleted.

**If `git stash` says "not a git repository"** (a ZIP copy): download a fresh copy next to it and bring your photos and private records over:

```
cd "C:\Users\Jad\Documents\Codex"
git clone https://github.com/JadElayan/SeaJado.git seajado-new
cd seajado-new
node tools/rescue-photos.mjs "C:\Users\Jad\Documents\Codex\seajado-system"
```

Then use `Start San Fran Jado.bat` in `seajado-new` (update your desktop shortcut). The app shows "Update skipped" on To do if it ever cannot update.

## Keep it running and up to date by itself (Windows)

Two one-time steps on the office PC:

1. **Start with Windows:** press `Win + R`, type `shell:startup`, press Enter, and put a shortcut to `Start San Fran Jado.bat` in that folder.
2. **Restart every day at 5:45 p.m.** (just before ChatGPT's 6 p.m. run, so the worker always uses the newest version). Open PowerShell and run, as one line:

   ```
   schtasks /Create /SC DAILY /ST 17:45 /TN "San Fran Jado restart" /TR "\"C:\Users\Jad\Documents\Codex\seajado-system\Restart San Fran Jado.bat\"" /F
   ```

   Each day this stops the running app, pulls the newest version from GitHub (only when that is safe), and starts it again in a new window. To remove it: `schtasks /Delete /TN "San Fran Jado restart" /F`.

Both steps need Git installed (`winget install --id Git.Git -e`) and the project folder to be a git copy.

## Using more than one computer

The project (briefs, photos, code) comes from GitHub, so every computer gets the same office. Your **private records** are kept only on the computer where you used the app: the approval queue, Marcus's tracker, sales totals and the worker's key, all in `.runtime/`. Pick one computer as the "office computer" for approving and for ChatGPT's daily 6 p.m. run, and keep it awake at that time. Other computers can open the app to look and plan.

The single file `meiya-office.html` is only a preview that opens without Node.js. It cannot see your files or records, so use the launcher for real work.

## For developers

```
node server/server.mjs --open          # start (PORT=4176 to change the port)
node tools/bundle.mjs                  # rebuild meiya-office.html after editing src/
node --test tests/agency.test.mjs tests/workflow.test.mjs tests/server.test.mjs tests/image-jobs.test.mjs tests/update.test.mjs
node tools/update.mjs                  # safe fast-forward of a clean main (the launchers run this)
node tests/office.test.cjs             # browser checks (needs Playwright + Chromium)
```

No packages to install: the app uses Node.js only. It was tested on Node 18 and Node 22. Keep `.runtime/` private (it is git-ignored). Never commit credentials or customer data. Full backend notes are in [README_SAN_FRAN_JADO_BACKEND.md](README_SAN_FRAN_JADO_BACKEND.md); shared rules are in [AGENTS.md](AGENTS.md).
