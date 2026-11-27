# Borderless Lock-In file order

Read and write these files in this order:

1. `package.json`
2. `README.md`
3. `SETUP.md`
4. `AGENTS.md`
5. `MANIFEST.md`
6. `intake/answers.example.md`
7. `prompts/agent-a.md`
8. `prompts/agent-b.md`
9. `prompts/agent-c.md`
10. `prompts/agent-d.md`
11. `prompts/cv-builder.md`
12. `tools/extract-notion-prompts.mjs`
13. `src/intake.mjs`
14. `src/config.mjs`
15. `src/google-auth.mjs`
16. `src/google.mjs`
17. `src/github.mjs`
18. `src/tracker.mjs`
19. `src/sheets.mjs`
20. `src/gmail.mjs`
21. `src/replies.mjs`
22. `src/agents/common.mjs`
23. `src/agents/a.mjs`
24. `src/agents/b.mjs`
25. `src/agents/c.mjs`
26. `src/agents/d.mjs`
27. `src/agents/cv.mjs`
28. `scripts/setup.mjs`
29. `scripts/test-send.mjs`
30. `scripts/test-reply.mjs`
31. `.github/workflows/agent-a.yml`
32. `.github/workflows/agent-b.yml`
33. `.github/workflows/agent-c.yml`
34. `.github/workflows/agent-d.yml`
35. `.github/workflows/reply-check.yml`
36. `tests/`

If files are pasted into a chat, verify that hidden folders and files are written to disk, especially `.github/workflows/*.yml`.
