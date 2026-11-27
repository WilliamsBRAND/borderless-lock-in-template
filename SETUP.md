# Borderless Lock-In setup

You need VS Code, Node, OpenCode, `gws` and GitHub CLI already installed.

## Step 1

Copy or clone this repo into a folder.

## Step 2

Open the folder in VS Code with OpenCode.

## Step 3

Copy the intake example:

- From: `intake/answers.example.md`
- To: `intake/answers.md`

Fill every required field.

## Step 4

Run:

```bash
npm install
```

## Step 5

Run:

```bash
npm run setup
```

If Google opens, sign in and approve access.

If GitHub asks, sign in and allow repo and secret access.

Setup will:

- copy your tracker,
- create a private repo,
- save sign-in details as GitHub Secrets,
- write config files,
- enable the schedules,
- preview drafts without sending.

## Step 6

Run:

```bash
npm run test:send
```

One test email goes to your `TEST_MAILBOX`.

## Step 7

Reply to that test email from the test mailbox.

## Step 8

Run:

```bash
npm run reply:check
```

You should see the reply recorded.

## Step 9

Run:

```bash
npm run test:reply
```

You should see that the next follow-up was skipped.

## Step 10

Only after all checks pass, open `config/approval.json` and set:

```json
{
  "templatesApproved": true,
  "contactQueueApproved": true,
  "realOutreachEnabled": true
}
```

Commit and push that change.

Your computer does not need to stay on after setup.
