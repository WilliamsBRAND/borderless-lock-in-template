# Borderless Lock-In Template

A public template repo for the Borderless Lock-In 30-day challenge.

It turns your intake answers into a private job and client outreach system that runs in GitHub Actions with your computer off.

No API key is required. You sign in with your existing Google and GitHub accounts.

## What it does

- Copies the Borderless Lock-In tracker into your Google Drive without changing its headers, dropdowns or formulas.
- Creates a private GitHub repo for you.
- Saves your Google sign-in as GitHub Secrets in that private repo.
- Runs the daily and weekly agents on GitHub.
- Keeps the Sheet as the source of truth and writes only by header name.
- Stops a sequence when a company replies.
- Holds all outreach until templates, contact queue and real outreach are approved.

## Before you start

You need:

- VS Code
- Node.js 20 or newer
- OpenCode
- `gws` installed and signed in
- GitHub CLI installed and signed in

## Quick start

1. Open `START-HERE.md`.
2. Copy `intake/answers.example.md` to `intake/answers.md` and fill every field.
3. Set `APPROVED: yes` only after you have checked the answers.
4. Run `npm install`.
5. Run `npm run setup`.
6. Run `npm run test:send`, reply to the test email, then run `npm run reply:check`.
7. Run `npm run test:reply`.
8. Open the new private repo and read the `Agent A`, `Agent B`, `Agent C`, `Agent D`, `Me`, `Resume`, `Applications` and `Templates` folders.
9. Add verified decision makers to the live tracker queue.
10. Only then enable real outreach in `config/approval.json`.

Nothing is sent during setup.

## What the student provides

The student only provides answers, sign-in approvals and the final go-ahead. No API key, no password, no code edits.

The intake includes verified achievements, previous company, years of experience, professional field, skills, career direction, outcome statements, links, Gmail address and test mailbox.

## Schedules

GitHub Actions uses UTC. These UTC crons produce the Notion WAT times.

| Agent | WAT schedule | UTC cron |
|---|---|---|
| Agent A | Daily 07:00 | `0 6 * * *` |
| Agent B report | Friday 07:00 | `0 6 * * 5` |
| Agent B first email | Friday 19:00 | `0 18 * * 5` |
| Agent B backup | Saturday 08:00 | `0 7 * * 6` |
| Agent B follow-ups | Monday and Wednesday 09:00 | `0 8 * * 1,3` |
| Agent C | Weekdays 12:00 | `0 11 * * 1-5` |
| Reply check | Daily 20:00 | `0 19 * * *` |
| Agent D | Manual only | `workflow_dispatch` |

## Approval rules

- Setup never sends email.
- Real outreach requires `templatesApproved`, `contactQueueApproved` and `realOutreachEnabled` to be true.
- Any positive or negative reply stops that company's sequence.
- Automatic replies, bounces and out-of-office messages do not stop a sequence.
- If the previous reply check failed, sends are held.
- Unknown eligibility stays blank or `Unclear`. Never guess.
- Rows with unresolved placeholders are held and explained in `Notes`.

## Files to read

See `MANIFEST.md` for the file order. `notion-reference/README.md` maps every Notion item to its repo location, and `notion-reference/NOTION-FULL.txt` is the raw verbatim Notion archive.

## Repo links

- Notion page: https://abounding-snowboard-486.notion.site/Borderless-Lock-In-422a23ec20c081e68882dadbf8e20c1b
- Intake form: https://docs.google.com/forms/d/e/1FAIpQLSdBlrrfQB6G9hgMkHU8R7P3VJs7ehy8DWWuY_NXZHmP9yYN3Q/viewform?usp=dialog
- Tracker template: https://docs.google.com/spreadsheets/d/1zCtTthaCI5VMwKfwucxNLiIqJfosW8-rFY-_XRd8tsI/copy
