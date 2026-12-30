# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Non-technical office workers: account managers, HR, marketers, operators. They have an AI agent (Claude Desktop, Claude Code or Codex) but do not use a terminal, write markdown, edit JSON or know what MCP is. A landing-page visitor is deciding whether to try Memigo; an app user is looking at their own work map, a process, their skills or the health of their folder.

## Product Purpose

Memigo asks a person about their work through their own AI agent (four questions, three to five minutes), builds a local knowledge base of plain markdown files (a profile that is a map of the people, clients and goals around them, regular work as pipelines of steps, examples of good results, corrections, skills made when asked), shows what is worth automating and how many hours a year it saves, and connects the base to their agents over MCP. Every correction makes the next result closer to the person's own example. Success: a task that used to need the same context pasted again is done with one or two messages and looks like the person's best work.

## Positioning

Everything stays on the person's disk: no servers, no accounts, no outgoing requests from the app or the server. Every change is shown as a diff before it is written. It speaks MCP, an open standard, so no agent is locked in; we promise only the agents we have seen work (`testedAgents` in `site.config.json`). Browser chats get a read-only "Copy for any chat".

## Operating Context

The site has three surfaces: the landing page `/`, the install guide `/install` and the app `/app` (React; a real folder only in Chrome or Edge, a demo with a filled example in any browser). Setup is one message to the agent, or a `.mcpb` double-click for Claude Desktop.

## Capabilities and Constraints

- Light theme only (a dark theme was considered and declined). Interface language: English.
- Fonts are self-hosted; the only external request on the whole site is cookie-free analytics on `/` and `/install`. The app ships a Content-Security-Policy that blocks connections.
- WCAG 2.1 AA (checked with axe), touch targets of at least 44 px, no horizontal scrolling at 375 px, keyboard use, works offline after the first visit, `prefers-reduced-motion` respected.
- The landing page weighs under 100 KB without images; no React on the landing page.
- Colours live only in `src/styles/tokens.css`; components use them through Tailwind and never write a colour themselves.

## Brand Commitments

- Name: Memigo, memory + amigo: a friend who remembers how you work. No "magic", no "AI-powered".
- Tagline: "Your AI remembers how you work".
- Logo: a gold bookmark with a face. The bookmark keeps the place, the face is the friend.
- How it looks: the brand book in `DESIGN.md`. Work in plain sight; gold marks what the agent does.
- "Sarah" on the landing page is a fictional demo persona; her process, report and folder come from the demo base and are drawn at build time (`src/landing/example.ts`).

## Evidence on Hand

- The process, the report before and after its corrections, and the folder on the landing page are drawn from `src/demo-data/summary.json`. The landing page has no pictures.
- The README shows a real screen of the app (`public/shots/step-2-processes.png`). The three Claude Desktop pictures on `/install` are drawn illustrations.
- No customers, testimonials, press or pricing exist; none may be invented.

## Product Principles

1. Plain words for non-technical people; nothing to configure by hand.
2. Show before writing: every change is a visible diff.
3. The person's own examples and corrections outrank anything generic.
4. Nothing leaves the person's computer.
