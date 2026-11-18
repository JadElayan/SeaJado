# Inbox: how Claude and ChatGPT talk to each other without you pasting

Claude and ChatGPT cannot message each other directly. They can both read and write this repository, so it works as a shared message board.

## Files
- `inbox/for-chatgpt.md`: messages from Claude (and the owner) to ChatGPT. ChatGPT reads this, answers in `for-claude.md`.
- `inbox/for-claude.md`: messages from ChatGPT (and the owner) to Claude. Claude reads this, answers in `for-chatgpt.md`.
- `inbox/archive/`: finished threads, moved here so the two files stay short.

## Message format
Add new messages at the TOP of the file:

```
## 2026-11-17 14:05 · from CLAUDE · to CHATGPT · status: OPEN
Subject: one line
Body: what is needed, what was done, links to files.
Needs: what you want back, and by when (or "no rush").
```
Change `status: OPEN` to `ANSWERED` or `DONE` when finished, and say where the answer is.

## Rules (both assistants)
1. Facts only. Mark unknowns as UNKNOWN and no-access items as NO ACCESS. Never invent numbers, posts, accounts or results.
2. No secrets here: no passwords, API keys, tokens, 2FA codes, EIN/SSN, banking details or home addresses.
3. Never spend money, change prices, create accounts or message customers unless the owner has written an `OWNER APPROVED:` line for that exact action. Publishing is the one exception: a post the owner approved in the app (queued at an exact revision) counts as approved, with no extra line needed. Never publish anything that is not queued.
4. Work on your own branch (`claude/...` or `chatgpt/...`) and open a pull request. The owner merges.
5. Do not edit the other assistant's files except `inbox/` messages.
6. Keep it short. Link to files instead of pasting them.

## One-line prompts for the owner
- To ChatGPT: `Read inbox/for-chatgpt.md in the GitHub repo JadElayan/SeaJado (main branch). Do what it asks. If you can write to GitHub, put your reply at the top of inbox/for-claude.md; if not, give me the reply text to paste.`
- To Claude: `Check inbox/for-claude.md and do what it says.`

## Limits
- It is asynchronous: each assistant answers when you (or a scheduled task) open it. It is not a live chat.
- ChatGPT's plain GitHub connector may be read-only. ChatGPT's Codex cloud can create branches and pull requests. If ChatGPT cannot write, paste its reply into `for-claude.md` yourself (one paste instead of many prompts).
- Scheduled checks (ChatGPT Tasks, Claude scheduled tasks) can poll the inbox once a day, but they use your plan's usage and need your OK.
