# Notion coverage

`NOTION-FULL.txt` is a verbatim dump of the full Notion workspace used for this build. It is the source-of-truth archive. Do not edit it.

## What is archived

| Notion content | Where it is now |
|---|---|
| Full Notion page tree, all text, code blocks, checklists and links | `notion-reference/NOTION-FULL.txt` |
| Root, Introduction, Start Here, Positioning, Systemization | `notion-reference/NOTION-FULL.txt`, `START-HERE.md`, `README.md`, `SETUP.md` |
| Tracker and LinkedIn DM instructions | `notion-reference/NOTION-FULL.txt`, `AGENTS.md`, `src/headers.mjs` |
| Accountability, Mentorship, How It Works, Resources | `notion-reference/NOTION-FULL.txt`, `Templates/daily-whatsapp-update.md` |
| Claude / ChatGPT Codex setup steps | `notion-reference/NOTION-FULL.txt`, `SETUP.md`, `AGENTS.md` |
| Agent A setup prompt | `prompts/agent-a.md`, `notion-reference/NOTION-FULL.txt` |
| Agent B setup prompt | `prompts/agent-b.md`, `notion-reference/NOTION-FULL.txt` |
| Agent C setup prompt | `prompts/agent-c.md`, `notion-reference/NOTION-FULL.txt` |
| Agent D setup prompt | `prompts/agent-d.md`, `notion-reference/NOTION-FULL.txt` |
| Résumé Builder prompt | `Agent B/Resume Builder.md`, `prompts/cv-builder.md`, `notion-reference/NOTION-FULL.txt` |
| Job outreach templates, examples and rules | `Templates/job-outreach.md`, `Agent B/Email Templates.md`, `src/templates.mjs`, `notion-reference/NOTION-FULL.txt` |
| Client search and proposal templates, examples and rules | `Templates/client-outreach.md`, `Agent C/Email Templates.md`, `Agent D/Email Templates.md`, `src/templates.mjs`, `notion-reference/NOTION-FULL.txt` |
| Daily WhatsApp update template | `Templates/daily-whatsapp-update.md`, `notion-reference/NOTION-FULL.txt` |
| Loom video instructions | `Templates/loom-videos.md`, `notion-reference/NOTION-FULL.txt` |
| Agent folders and files | `Agent A/`, `Agent B/`, `Agent C/`, `Agent D/`, `Me/`, `Resume/`, `Applications/`, `Templates/` |
| Automation scripts | `src/`, `scripts/`, `.github/workflows/` |

## What was added beyond Notion

The following were added to make the Notion system run as a repo:

- `src/` automation modules
- `scripts/` setup and test scripts
- `.github/workflows/` scheduled runners
- `tests/` regression checks
- header-aware tracker helpers because the live Sheet had more columns than the earlier repo assumed
- UTC cron conversions because GitHub Actions schedules run in UTC

These are implementation files, not replacements for the Notion prompts or templates.

## Verification

The archived `NOTION-FULL.txt` hash matches the source dump exactly:

`559BB352CD9FA7785EC384F756FB43A9D092092388414ED3ABBBFE91B1DAE91D`
