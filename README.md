# Borderless Lock-In Template

A public template repo for the Borderless Lock-In 30-day challenge.

It turns your intake answers into a private job and client outreach system that runs in GitHub Actions with your computer off.

No API key is required. You sign in with your existing Google and GitHub accounts.

## What it does

- Copies the Borderless Lock-In tracker into your Google Drive.
- Creates a private GitHub repo for you.
- Saves your Google sign-in as a GitHub Secret in that private repo.
- Runs the daily and weekly agents on GitHub.
- Stops a sequence when a company replies.
- Keeps the Sheet as the source of truth.

## Before you start

You need:

- VS Code
- Node.js 20 or newer
- OpenCode
- `gws` installed and signed in
- GitHub CLI installed and signed in

## Quick start

1. Clone or download this repo.
2. Open the folder in VS Code with OpenCode.
3. Copy `intake/answers.example.md` to `intake/answers.md` and fill it.
4. Run `npm install`.
5. Run `npm run setup`.
6. Run `npm run test:send`.
7. Reply to the test email.
8. Run `npm run reply:check`.
9. Run `npm run test:reply`.
10. Only then enable real outreach in `config/approval.json`.

Nothing is sent during setup.

## Schedules

| Agent | Schedule |
|---|---|
| Agent A | Daily 07:00 WAT |
| Agent B report | Friday 07:00 WAT |
| Agent B first email | Friday 19:00 WAT |
| Agent B backup | Saturday 08:00 WAT |
| Agent B follow-ups | Monday and Wednesday 09:00 WAT |
| Agent C | Weekdays 12:00 WAT |
| Reply check | Daily 20:00 WAT |
| Agent D | Manual only |

## Approval rules

- Setup never sends email.
- Real outreach requires `templatesApproved` and `realOutreachEnabled` to be true.
- Any reply stops that company's sequence.
- If the previous reply check failed, sends are held.
- Unknown eligibility stays blank or `Unclear`. Never guess.

## Files to read

See `MANIFEST.md` for the file order.

## Repo links

- Notion page: https://abounding-snowboard-486.notion.site/Borderless-Lock-In-422a23ec20c081e68882dadbf8e20c1b
- Intake form: https://docs.google.com/forms/d/e/1FAIpQLSdBlrrfQB6G9hgMkHU8R7P3VJs7ehy8DWWuY_NXZHmP9yYN3Q/viewform?usp=dialog
- Tracker template: https://docs.google.com/spreadsheets/d/1zCtTthaCI5VMwKfwucxNLiIqJfosW8-rFY-_XRd8tsI/copy
