# Project Instructions

## Objective
Build a polished, functional Digital Sales Room for a confidential Secureframe engineering assessment.

Submission deadline: 5 PM, December 9, 2026.
Feature freeze: 4 PM.
Prioritize execution, correctness, visual quality, and reproducibility.

## Required Scope
- Seller Portal with real CRM authentication.
- Module A: Account Snapshot.
- Module B: Stakeholder Map.
- Module C: Content Hub.
- Module D: Deal Overview and Timeline.
- Buyer Portal matching the supplied reference screenshots.
- Persistent room configuration.
- Seller preview and publication.
- Working embedded video player and document viewing.

Modules E and F are out of scope.

## Technology
- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Lucide React where useful
- npm
- Server-side CRM integration
- Atomic JSON persistence or SQLite, whichever is simpler

Avoid unnecessary dependencies, infrastructure, and abstractions.

## CRM
Official repository:
https://github.com/secureframe/salesroom-crm-servers

Local CRM directory:
~/Developer/salesroom-crm-servers

CRM server:
http://localhost:8080

- Verify actual API contracts before implementation.
- Use real CRM data and authentication.
- Never invent endpoints, credentials, fields or responses.
- Treat CRM as the source of truth for external data.
- Store application-owned room configuration locally.

## Security
- Enforce roles and account authorization server-side.
- Never expose authentication tokens to frontend JavaScript.
- Prevent cross-account buyer access.
- Protect seller mutations.
- Validate resource and account identifiers.
- Never commit credentials, tokens or runtime secrets.

## Design
- Match supplied Buyer Portal screenshots closely.
- Use a navy-to-emerald gradient hero.
- Use clean enterprise SaaS styling.
- Maintain consistent typography, spacing and colors.
- Avoid generic AI-generated dashboard aesthetics.
- All visible interactive controls must work.
- Support desktop and mobile layouts.

## Execution Rules
- Execute actual commands and file changes.
- Prefer working end-to-end functionality over elaborate planning.
- Make routine implementation decisions autonomously.
- Investigate errors before modifying unrelated code.
- Avoid unnecessary refactoring.
- Simplify optional functionality if it threatens the deadline.
- Never fabricate test results or functionality.
- Verify actual browser behavior where possible.
- Preserve existing working functionality.
- Do not wait for approval on routine implementation decisions.

## Definition of Done
- Seller and buyer authentication work.
- All four selected modules work.
- Room configuration persists after restart.
- Seller can configure, publish and preview a room.
- Buyer sees only configured resources for their account.
- At least one embedded video actually plays.
- Documents open successfully.
- Production build succeeds.
- README contains reproducible startup instructions.

## Submission
- Include accurate AI tool usage disclosure.
- Disclose third-party libraries and APIs used.
- Document known limitations honestly.
- Never publish or push to a public repository.
- Never include private assessment screenshots in submission.
- Do not upload, email or submit anything without explicit approval.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
