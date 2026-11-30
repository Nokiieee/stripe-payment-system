<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Build log: LEARNING.md

`LEARNING.md` is the build log for this app. Every time you build a feature, add a new step to the end of it before you finish the task.

- **What counts as a feature:** something the app can do that it couldn't do before. Small fixes and tweaks don't get their own step. If a change makes an earlier step wrong, fix that step's text.
- **Numbering:** steps go in order: `## Step 1: Authentication`, `## Step 2: ...`. Don't renumber earlier steps.
- **Audience:** explain how *our* code works, in simple words. Don't explain general Next.js, React or web concepts unless they're needed to understand our code.
- **Sections:** every step has these six sections, in this order:
  1. **What was built**: what the app can do now, in a few sentences.
  2. **Files created**: each new file as `/path/from/root` with a one-line description of what it does. Then a "Changed:" list of existing files that were modified and what changed. Write "No new files." if none were created.
  3. **What was installed**: each new package with its version from `package.json`, why we need it, and the exact command used to install it (e.g. `npm install stripe`). Write "Nothing new." if none.
  4. **Setup outside the code**: accounts, dashboard settings, CLI logins, and environment variables. Give env var names and where to get the values, but never real keys or secrets. Write "None." if none.
  5. **How to test it**: numbered steps someone can follow, with what they should see.
  6. **Key concepts**: bullets. Each one ends with its file path from the project root in parentheses, like (/app/page.tsx).

Template:

```markdown
## Step N: Feature name

### What was built

### Files created

- `/path/to/new-file.ts`: what it does.

Changed:

- `/path/to/existing-file.tsx`: what changed.

### What was installed

### Setup outside the code

### How to test it

1.

### Key concepts

- **Concept name**: how it works in our code. (/path/to/file.tsx)
```
