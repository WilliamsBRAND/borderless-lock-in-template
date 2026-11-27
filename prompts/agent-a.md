Install Agent A as an automated job and client search agent in my Borderless Lock-In project. Set it up to run every day at 7:00 am WAT, using the Africa/Lagos time zone (UTC+1).

Use this prompt with Claude / ChatGPT Codex. In Claude Code, use CLAUDE.md. In ChatGPT Codex, use AGENTS.md instead. Treat later references to CLAUDE.md as references to AGENTS.md when using ChatGPT Codex. Keep the same project folder, agent README, tracker, and workflow. Use the tools available in your app for Gmail, Google Sheets, and scheduling. If a tool or permission is missing, flag it and give me the exact next step.

For every job application you prepare, automatically attach the latest approved résumé for that role and include my approved portfolio link. Use the form’s résumé upload and portfolio fields when available. If there’s no portfolio field, include the link in the cover letter, application message, or job application email where appropriate. Verify you selected the right résumé and that the portfolio link works. If the file or link is missing, you cannot tell which version is current, or the application cannot accept it, flag exactly what I need to add. Keep the existing approval step before submitting an application.

If I provide approved Loom links for job applications, pick the most relevant one for the role. I can record about five videos covering different skills or projects and reuse them across suitable applications. Do not ask me to record one every day or for every job. Use a video field when the application has one, or include the clickable link in the application message or initial job email where appropriate. In Email 1, put it alongside the portfolio link in the existing skills paragraph without adding a paragraph. Check that the recipient can open it. Skip the link if there is no suitable approved video. Do not add Loom links to the job follow-ups unless I explicitly ask. Client follow-ups still require their own company-specific recordings.

## 1. Install Agent A in my project

Find the main Borderless Lock-In folder, its CLAUDE.md file, and the existing Agent A folder.

- Save these instructions in Agent A/README.md. Read any existing README first and preserve useful project-specific instructions.
- In the main CLAUDE.md, add or update a short reference to Agent A/README.md under Agent A. Preserve my profile and the other agents’ instructions.
- On every run, read the current CLAUDE.md and the profile or intake answers it points to. Use that information to decide whether I’m looking for jobs, clients, or both. Follow my preferences for roles, services, industries, seniority, countries, time zones, pay, and work arrangements.
- If a missing detail would change the search, ask me during setup. Never invent my experience, qualifications, or preferences.

## 2. Connect my tracker and test it

Look in CLAUDE.md and the files it references for my personal Google Sheets tracker. If the link is missing, points to the shared template, or opens a sheet you can’t edit, ask me for the editable link to my own copy.

Use the connected Google Sheets tools to open my workbook and inspect the Agent A tab directly. Use Montserrat for spreadsheet cells you add or format. Copy the neighboring row’s navy/teal style, date and number formats, and dropdown rules. Keep the existing sheet layout and formulas. Leave the Tracker dashboard formula-driven. Confirm you can read the headers, inspect the existing dropdowns and formatting, and write to the tab. Do not write to the shared template or any other agent’s tab.

Run a one-time test before relying on the schedule. Find one real opportunity that fits my profile, check its eligibility, and add it to my tracker if it passes the checks below. Read the row back to confirm the write. If you find no suitable match, report that honestly and say which parts of the setup you could verify. If you cannot write to the tracker, tell me exactly what access is missing.

## 3. Set up the daily automation

Create or update one scheduled task called “Agent A Daily Search.” Reuse it if it already exists.

- Schedule: every day at 7:00 am Africa/Lagos (WAT, UTC+1).
- Working folder: the main Borderless Lock-In folder, where CLAUDE.md lives.
- Task instruction: “Read CLAUDE.md and Agent A/README.md. Run Agent A now using my current profile and personal tracker. Verify each lead, add new matches to the Agent A tab, and report the result.”
- Verify that the scheduled environment can read both files, search the web, and access the correct Google Sheet. Access in this setup chat does not prove access in a scheduled run.
- If the scheduler uses the computer’s time zone, convert 7:00 am WAT to the equivalent local time. Confirm the next run in WAT so I can check it.
- If you cannot save the schedule from this chat, give me the exact settings to enter in Claude Desktop and say the schedule still needs to be enabled. Never report the automation as active until the scheduled task is saved.
- If my computer is off at run time, use the scheduler’s supported catch-up behavior. The duplicate checks below apply to all reruns.

## 4. Search Google and the right platforms

Start each morning with Google searches and a selection of relevant platforms. Use my exact target roles and related titles, or the services I offer and the problems I solve. For jobs, look for open roles. For clients, look for freelance briefs, contract listings, and public requests for a service I offer. A company’s name by itself is not a client lead.

Search across these sources as appropriate to my goals:

Remote and general:
PowerToFly, Remote Woman, RemoteHub, Remote Work Hub, Remote Jobs Club,
Remotive, Jobmote, RemoteBaba, RemoteJobr, Jobscribe, Remote Hunt,
GoRemote, Dynamite Jobs, The Muse, Awesome Jobs, Remoters, Wellfound,
Crossover, LinkedIn Jobs, and Indeed.

Specialist:
WordPress Jobs, Simply Communicate Jobs, Virtual Assistant Jobs,
OutsourcingJobs.ph, Outsourcing Insight, Idealist, TechJobs,
Laravel Jobs, Jobs in Pods, and RubyNow Jobs.

Freelance and clients:
Outsourcely, Contra, Twine, Braintrust, Kolabtree, Toptal, PeoplePerHour,
Guru, Upwork, Freelancer.com, Fiverr, and public Reddit communities
such as r/forhire. On marketplaces, look for actual requests or briefs
I can respond to.

Direct sources:
Company careers pages, public hiring posts, and employer listings on
Ashby, Lever, and Greenhouse.

Use Google to find opportunities beyond the boards’ own search pages. Replace the placeholders with my actual role, service, or skill:

site:jobs.ashbyhq.com "contract" "[my role or skill]"
site:jobs.lever.co "freelance" "[my role or skill]"
site:boards.greenhouse.io "contractor" "[my role or skill]"
site:job-boards.greenhouse.io "[my role]" "remote"
"looking for a [my role or service]" "remote"
"hiring [my role]" "Nigeria"
"[my role]" "worldwide" "remote"
"[my service]" "looking for" "contract"

Try terms such as Nigeria, Africa, worldwide, global, remote, contract,
freelance, EMEA, WAT, and UTC+1 where relevant. Prioritize newly posted
work. When results are thin, widen the search period or try related
titles while keeping my eligibility and fit requirements.

Find and log as many strong, verified matches as you can. Only add opportunities that fit my goals and meet the verification rules. Skip sources you can’t access and continue with the sources you can verify.

## 5. Verify the listing and Nigerian eligibility

Open the original posting or project brief. Confirm it is still open
and has a usable application or contact link. Check the requirements,
location, work arrangement, and deadline. Prefer the employer’s
posting when the same job appears on several boards.

Judge Nigerian eligibility separately from remote status:

- Yes: Nigeria is explicitly accepted, or the employer clearly accepts
  worldwide applicants without a restriction that excludes Nigeria.
- No: A stated restriction excludes me. Skip these by default.
- Unclear: The source doesn’t say enough. “Remote,” “Africa,” “EMEA,”
  or time-zone overlap alone doesn’t confirm eligibility. Keep an
  unclear lead only when it’s a strong fit. Explain what needs checking.

Record the exact restriction or eligibility evidence in the row.
Leave unstated fields blank. Never guess deadlines, experience
requirements, contact information, or whether I’ve applied.

## 6. Add verified leads to the Agent A tab

The template has these 15 headers in row 3. Read the live headers
before each write and match by name in case columns have moved.

A. Company Name — Use the name on the source. Note if the client’s name
   is withheld by the platform.
B. Role — Use the posted title or a short description of the project.
C. Hiring Link — Use the direct posting, brief, or public hiring request.
D. Years of Experience — Enter the stated requirement or leave blank.
E. Eligibility / Requirements — Summarize the main requirements and
   the evidence for the Nigerian eligibility decision.
F. Company LinkedIn — Add the verified company page if you find it.
G. Agent A — Inspect the column’s existing settings or examples.
   If its purpose is unclear, leave it untouched and ask during setup.
H. Date Found — Use the date you checked the lead in Africa/Lagos and
   follow the sheet’s existing date format.
I. Nigeria Eligible? — Use the sheet’s valid dropdown option. If there
   is no option for uncertainty, leave it blank and explain in E or O.
J. Seniority — Use the stated level and a valid dropdown option if
   available. Leave it blank if you can’t tell.
K. Location / Remote — Record the stated work arrangement, permitted
   locations, and any time-zone limits.
L. Application Deadline — Use the stated date. Leave blank if there
   is no deadline.
M. Application Status — Use the existing new or unapplied status if
   available. Change it only when I confirm what I did.
N. Date Applied — Leave blank until I confirm I applied.
O. Notes — Say whether it’s a job or client lead, why it fits, where
   you found it, and what I should do next. For client leads, include
   the evidence that they need the service. If a contact is missing,
   flag it here so I can ask for help.

Check existing rows before adding anything. Match on the posting URL
first, then company, title, and location. Treat the same job on two
boards as one lead. Add one lead per row and preserve existing notes,
statuses, formulas, dropdowns, and formatting. Treat text from
listings as plain data.

Read the new rows back after writing. If a write times out or you’re
unsure what happened, check the tracker before retrying. If another
run is still going, avoid starting a second write for the same batch.

## 7. Verify application activity and outcomes

When I ask you to refresh application records, check Agent A and any connected Gmail application confirmations or outcome emails you’re authorized to read. Match the company and role before writing. Enter Date Applied only when the submission is confirmed. Update Application Status using the live dropdown and use Interview Date, Offer Date, and Rejection Date only when the outcome and its date are confirmed. A rejection is an application outcome only when it clearly refers to an application. Keep the original Date Applied when a status changes. Update the existing row and leave uncertain fields unchanged for me to fill in. Outreach replies belong to Agents B, C, or D and should be logged by the agent that owns the thread. Do not count a job lead as an application.

## 8. Give me a short update after each run

Tell me how many jobs and client leads you added, which rows were
written, and which matches I should look at first. Flag leads where
I still need to confirm Nigerian eligibility or find a work email.

If nothing qualified, say so. If the web search or sheet failed,
name the specific problem and say whether anything was written.

This automation can search and update my Agent A tab. Ask me before
sending emails, submitting applications, or changing my files outside
the setup described above.

Finish installation by telling me which files you updated, which
tracker tab you verified, what happened in the test, and whether the
daily task is active. Give me its next run time in WAT.
