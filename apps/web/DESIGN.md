---
name: Memigo
description: Work context for AI agents. The page shows the work, and gold marks what the agent does.
colors:
  gray: "#e0e0de"
  card: "#fbfbfa"
  quiet: "#cececa"
  hairline: "#c6c6c2"
  control-edge: "#75726a"
  ink: "#262624"
  muted: "#565654"
  gold: "#edc35c"
  gold-pressed: "#d1ad54"
  gold-ink: "#6e540a"
  cream: "#f3e8cb"
  mint: "#7cc4bc"
  mint-ink: "#1c655f"
  mint-wash: "#ddf0ee"
  coral: "#ec836c"
  coral-pressed: "#d07662"
  coral-ink: "#9f422b"
  coral-wash: "#fce9e5"
  warning-line: "#bcb08e"
  ink-raised: "#30302d"
  ink-hover: "#3a3a36"
  ink-line: "#4a4944"
  ink-control: "#918e84"
  ink-gold: "#33290f"
  gold-on-ink-pressed: "#efcb75"
  on-ink: "#f5edda"
  on-ink-muted: "#b7b1a3"
typography:
  display:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 5.1vw, 4.625rem)"
    fontWeight: 650
    lineHeight: 1
    letterSpacing: "-0.04em"
  section:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.125rem, 4.2vw, 3.5rem)"
    fontWeight: 650
    lineHeight: 1.04
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "32px / 42px from 768px"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "26px / 34px from 768px"
    fontWeight: 600
    lineHeight: 1.18
    letterSpacing: "-0.025em"
  app-title:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "26px / 30px from 900px"
    fontWeight: 650
    lineHeight: 1.15
    letterSpacing: "-0.03em"
  app-section:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 650
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  subtitle:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  lead:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "18px / 20px from 641px"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px / 17px"
    fontWeight: 400
    lineHeight: 1.55
  secondary:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
  small:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.4
  mono:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "14px / 15px"
    lineHeight: 1.5
rounded:
  sm: "6px"
  md: "10px"
  lg: "14px"
  xl: "18px"
spacing:
  unit: "8px"
  gutter: "20px / 32px from 768px"
  section: "64px / 128px from 641px"
  measure: "680px"
  wide: "1184px on the site, 1180px next to the side column in the app"
components:
  button-primary:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ink}"
    borderColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "44px / 54px on the site"
    padding: "0 16px / 0 24px on the site"
  button-primary-hover:
    backgroundColor: "{colors.gold-pressed}"
    textColor: "{colors.ink}"
  button-secondary:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    borderColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "44px / 54px on the site"
  button-remove:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.ink}"
    borderColor: "{colors.ink}"
    rounded: "{rounded.md}"
  pill-agent-does-it:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ink}"
    rounded: "999px"
    height: "30px"
  pill-agent-helps:
    backgroundColor: "transparent"
    textColor: "{colors.gold-ink}"
    borderColor: "{colors.gold-ink}"
    rounded: "999px"
    height: "30px"
  pill-you-do-it:
    backgroundColor: "{colors.quiet}"
    textColor: "{colors.ink}"
    rounded: "999px"
    height: "30px"
  panel:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
    rounded: "{rounded.lg}"
  window:
    backgroundColor: "{colors.ink-raised}"
    textColor: "{colors.on-ink}"
    rounded: "{rounded.xl}"
    padding: "20px / 28px from 641px / 28px 32px from 1024px"
  dialog:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.lg}"
  suggestion:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "20px 24px"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    borderColor: "{colors.control-edge}"
    rounded: "{rounded.md}"
    height: "44px"
---

# Memigo brand book

This file is the one source for how Memigo looks. The values live in `src/styles/tokens.css`; this page says what they are for. `apps/web/test/design.test.ts` checks the rules that a machine can check.

**To see it, not only read it:** run `npm run dev` and open `/brandbook.html`. That page draws every sample below with the real styles, so it cannot fall behind. It is for us and is not part of the published site.

**Where it applies.** Everywhere: the site (`/`, `/install`) and the app (`/app`). What both use is drawn once, in `src/styles/brand.css`: the dark panel, the logo, the pills, the track, the folder. What belongs to one of them only is in `landing.css` or `app.css`.

## The idea

**Work in plain sight.** Memigo is memory + amigo: a friend who remembers how a person works. We do not describe that, we show it: a real process going step by step, the real lines of a report before and after a correction, the real folder it lives in. If a block has nothing to show, it is short text and nothing else.

**Gold is what the agent does.** This is the one rule to remember. A gold pill is a step the agent does, a gold outline is a step it helps with, quiet gray is a step that stays with the person. The words are always written on the pill, so nobody has to learn the colours.

Three words for the tone: **clear, busy, friendly**. Not "magic", not "AI-powered", no robots, no sparkles.

## Logo

A bookmark with a face: the bookmark keeps the place, the face is the friend. It is drawn on a 24px grid in `scripts/assets/brand.ts`, and every file comes from there (`npm run assets`).

| Where | Bookmark | Outline | Shadow |
|---|---|---|---|
| On Gray or Card | Gold, Ink face | Ink, 0.9 of a grid unit | A small one, as buttons have |
| On a dark panel | Gold, Ink face | None | None |
| As an icon | Gold on an Ink tile | None | None |
| At 16px | The same tile, eyes only | None | None |
| In Claude Desktop | Gold, Ink face, no tile | Ink, 0.9 of a grid unit | None |

Claude Desktop puts the icon of an extension on a tile of its own, dark or light with its theme. A second tile inside made the bookmark tiny, so this icon has none and fills nine tenths of the picture.

- **Size:** 32px on the site, 27px in the app, never smaller than 16px. The name next to it is Geist: 21px and 650 on the site, 22px and 600 in the app.
- **Lines are light.** The outline, the smile and the eyes are thin on purpose. Do not make them heavier to "help" a small size: use the 16px drawing.
- Keep free space around it: at least half of its width on each side.
- It blinks, once, when it is pointed at or reached by keyboard. It never moves by itself.
- Nothing else is added and nothing is taken away: no tilt, badge or other expression. It is never used as a pattern.

## Colour

One gray, dark panels on it, and gold. Mint and coral help, each with one job.

| Name | Value | Job |
|---|---|---|
| **Gray** | `#e0e0de` | The ground of every page, on the site and in the app. There is only this one |
| **Card** | `#fbfbfa` | What stands on the gray and can be used: secondary buttons, fields, dialogs |
| **Quiet** | `#cececa` | *You do it*, a neutral tag, initials, a chosen answer, a secondary button under the pointer |
| **Ink** | `#262624` | Text, outlines, dark panels |
| **Muted** | `#565654` | Secondary text (4.6:1 or more on every light surface) |
| **Hairline / Control Edge** | `#c6c6c2` / `#75726a` | Dividers / the outline of a field (3.6:1 on Gray) |
| **Gold** | `#edc35c` | What the agent does, the one main button, the current section, the logo |
| **Gold Pressed** | `#d1ad54` | The main button under the pointer |
| **Gold Ink** | `#6e540a` | Gold as text or as a line on a light surface (5.4:1 or more), and warnings |
| **Cream** | `#f3e8cb` | The paper of a finished result: the right column of corrections, "Should be", a tag about the agent |
| **Mint** | `#7cc4bc` | Parts and connections: the icons of files and folders on a dark panel |
| **Mint Ink / Mint Wash** | `#1c655f` / `#ddf0ee` | Links and "it worked" as text / the ground of an added line |
| **Coral** | `#ec836c` | What was wrong: struck-out words on a dark panel, a deleted thing, the button that deletes (`#d07662` under the pointer) |
| **Coral Ink / Coral Wash** | `#9f422b` / `#fce9e5` | An error as text / the ground of an error and of a removed line |

**On a dark panel** the same roles have their own values. A block gets the class `panel` and everything in it turns over by itself:

| Role | Value |
|---|---|
| Ground: panel / window / under the pointer | `#262624` / `#30302d` / `#3a3a36` |
| Text / secondary text | `#f5edda` / `#b7b1a3` |
| Dividers and *You do it* / the outline of a field or a button | `#4a4944` / `#918e84` |
| Gold text and lines | Gold itself (7.9:1 or more) |
| A result line: the foot of the window | `#33290f` |
| The main button under the pointer | `#efcb75` |

**Rules**

1. **One gray.** Blocks on it are divided by air and hairlines, never by a second gray band.
2. **Ink on gold, always** (9.1:1). White on gold is not readable.
3. **On a light surface gold is a fill, never a letter or a line** (1.3:1). Gold Ink does that job. A test fails if gold is used as text, a border or a ring.
4. **Gold has two meanings and no third:** the agent does it, or this is the main thing to press. If a new gold thing is neither, it is not gold.
5. **Large gold is rare:** at most one gold panel on a screen of the app, none on the site.
6. **Card is for things, not for grounds:** what can be pressed, filled in, opened or copied stands on it. A page or a block of plain text does not.
7. **A warning is an outline** (`#bcb08e`) with Gold Ink words, not a gold fill: a fill would read as "the agent".
8. **No other accent, no gradients, no dark theme.** Coral never decorates: it says "this was wrong" or "this deletes".

## Type

One typeface, **Geist**, self-hosted, for everything. The system monospace is for file names and code only.

| Role | Size | Weight | Line / tracking |
|---|---|---|---|
| Display: the site's first screen | 44 to 74px | 650 | 1.0 / -0.04em |
| Section: a heading of a landing block | 34 to 56px | 650 | 1.04 / -0.035em |
| Headline: the title of the install guide | 32 / 42px | 600 | 1.12 / -0.03em |
| Title: a section of the install guide | 26 / 34px | 600 | 1.18 / -0.025em |
| App title: the name of a screen in the app | 26 / 30px | 650 | 1.15 / -0.03em |
| App section: a part of a screen, a dialog title | 20px | 650 | 1.25 / -0.02em |
| Subtitle: a step, a window title | 20 to 22px | 600 to 650 | 1.3 / -0.015em |
| Lead: the paragraph under a heading | 18 / 20px | 400 | 1.5 |
| Body | 16 to 17px | 400 | 1.55 |
| Secondary | 15px | 400 | 1.55 |
| Small: who does a step, metadata | 14px | 400 | 1.4 |

- Headings are sentences without a full stop, never in capitals. They balance their lines.
- No small label above a heading. If a heading needs context, the sentence goes under it.
- Reading text is at most 680px wide, about 70 characters.
- Numbers that are compared use tabular figures.

## Shape, space and depth

- **Corners:** 6px for tags and small parts, 10px for controls, 14px for panels and dialogs, 18px for the one product window. A pill is fully round, and only "who does it" is a pill.
- **Space:** an 8px rhythm. Landing blocks on the gray are 128px apart, 64px on phones. Content is 1184px wide on the site, with 20px at the sides on phones and 32px from 768px. The logo and every heading share one left edge. In the app the parts of a screen are 40px apart.
- **Panels, not boxes.** What the agent sees or does stands on a dark panel: the process, the corrections, the folder, the words for the agent, the side column. Everything a person reads stands on the gray with no box around it. No grids of equal cards, no card inside a card.
- **What can be pressed stands out a little:** a 1.5px Ink outline and a small shadow. Pressed, it goes down 1px and the shadow gets shorter. On a dark panel there is no shadow, and the main button has no outline.
- **What floats:** the product window over the edge of the first screen, the folder, dialogs. They have a soft wide shadow.

## The marks

These carry the idea. Use them before drawing anything new.

- **Pill.** Who does a step, in words, 14px on a 30px round shape. *Agent does it*: gold. *Agent helps*: a gold outline. *You do it*: quiet gray. *Not sure*: a dashed outline. No icon, no tick, nothing half filled.
- **Number.** Steps are counted 1, 2, 3 in Muted, before the text. On the landing page the number stands above it.
- **Track.** The steps of one process in a row of a list, 18px high, with a legend under the list. Full gold, a gold outline, a thin line: the shapes differ too, so it reads without colour. More than 13 steps show the first ten and how many more there are.
- **Shared track.** On the landing page, one bar cut into parts with *You* and *Your agent* written inside. The agent's parts are gold.
- **Before and after.** A table: the rule in gold, the old words struck through in coral, the new words on Cream. The right column is one sheet from top to bottom. On a phone each rule becomes a small group: rule, before, after.
- **Marker.** Darker gold behind the new words while the pointer is on their line. Never behind a heading.
- **Folder.** Plain files on a dark panel in monospace, Mint icons, and one gold line: the file that was just written to.

## Components

- **Primary button:** gold with Ink text, 10px corners, 44px high, 54px on the site. One on a screen.
- **Secondary button:** Card with an Ink outline. Under the pointer it turns Quiet.
- **Button that deletes:** coral, only in the dialog that confirms it. The way there is a quiet button in Coral Ink.
- **Quiet button:** an icon and a word without an outline, for what can be done with one line of a list.
- **Line to copy:** a field with the exact words and a Copy button. The words for the agent stand on a dark panel. After a press it says *Copied* and the tick is drawn.
- **Choice of a few:** a ring with a dot, and the word. The chosen one gets an Ink outline and Quiet, not gold: the choice is the person's, not the agent's.
- **Tag:** 13px, 6px corners. Neutral on Quiet; about the agent on Cream ("Skill idea", "Skill: numbers-checker"); "it is fine" on Mint Wash; a warning in an outline; a deleted or unsafe thing on Coral.
- **Dialog:** Card, 14px corners, a soft shadow and no border. Every change is shown in one before it is saved: added lines on Mint Wash, removed lines on Coral Wash, with + and − in front.
- **Links:** underlined, Mint Ink. On a dark panel and in navigation the colour of the text around them.
- **Focus:** a 3px ring in the text colour, 3px out: Ink on the gray and on gold, light on a dark panel.
- **Disabled:** half opacity, and the reason in words next to it.
- **Icons:** Lucide, one line weight, 18 to 20px, always with a word. No emoji, no symbols from the font.

## Motion

Motion answers a person or shows one piece of work being done. It never decorates, and nothing repeats by itself.

**The first two blocks of the site only answer.** The first screen is complete and still when it opens. Pointing at a step lights it up. Pointing at a rule in "Correct it once" strikes the old words out and marks the new ones.

**From "From four questions to a finished report" down, one scene for each block.** When the reader gets to a block, it shows its point once and then stays still:

| Block | Scene | Time |
|---|---|---|
| Four steps | The agent's parts of the bar fill with gold, in the order of the steps | 520ms each, the second 320ms after the first |
| The folder | The line `corrections.md` is written into the folder | 520ms |
| Privacy, the last button | None: they are text and a button, there is nothing to show | |

**Everywhere, in the app too:**

- Feedback (hover, press) takes 150ms. A panel or a screen in the app takes up to 260ms.
- A pressed button goes down 1px. The arrow of a link moves 4px towards where it leads. The logo blinks.
- The gold tile in the app's navigation slides to the chosen section.
- The landing page and the install guide change into each other in 180ms, and the logo stays in its place.
- The curve is `cubic-bezier(0.16, 1, 0.3, 1)`: quick start, soft stop, no bounce.

**Limits**

- Only `transform`, `opacity`, `clip-path` and the size of a background move. Nothing on the page changes its place because of an animation.
- No animation library. A scene is written in CSS (`landing.css`, Motion); `landing.ts` only says when the reader is there, with the classes `wait` and `play`.
- Everything is readable before a scene, without the script, on paper, and with `prefers-reduced-motion`, when nothing moves at all.
- A scene is at most 1 second and never holds the reader: scrolling past it is always possible.
- No reveals of text or headings on scroll, no floating, no parallax, no loops.

## Words

- Short sentences, everyday words, no terms an office worker would have to look up.
- A heading makes a claim, the text under it gives the proof.
- Name who does what: "Your agent writes it down", "Look it over".
- Say only what is true today. No customers, quotes, prices or numbers that we do not have. Sarah is a fictional example and her numbers come from the sample base; the build puts them on the page.
- Name only the agents we have tested (`testedAgents` in `site.config.json`).

## The landing page

One order, one job for each block:

1. **Gray.** The promise in one wide line, two buttons, and the process in a dark window over the lower edge: five steps side by side, on a tablet and a phone one under the other.
2. **Dark band.** Why it gets better: each rule, what the agent wrote first and what it writes now.
3. **Gray.** How it starts: four steps on one track.
4. **Gray.** Where it lives: the folder, the agents, the skills.
5. **Gray.** Privacy, with links that prove it.
6. **Dark band** down to the end of the page. One button: look around first.

It stays under 100 KB without images and under 650 words.

## The app

A tool for a working day: dense, calm, the same places on every screen.

- **Navigation:** a dark 236px column on the left with the sections (Profile, Skills), and at its bottom the open folder, Refresh and History; in the example, who it is and the way to start. Below 900px the sections move to a dark bar at the bottom of the screen, with at most five places.
- **Current section:** its icon stands on a gold tile, and the tile slides to the next section.
- **A screen:** its title and what can be done with it, then the main column and, from 1240px, a 304px column beside it. On a narrower screen the two stand one under the other. All of it stands on the gray.
- **Order on the profile:** one suggestion, then the processes, then goals and terms; people and clients beside them.
- **Lists, not cards:** rows are divided by a hairline. A process is one 72px row: its name, its track, the share of an agent, the hours a year. The whole row opens it.
- **At most one gold panel:** the suggestion. The words to run a process, and what the agent should know, stand on a dark panel.
- **Empty is a next step:** an empty list says in a sentence what fills it and gives the words for the agent.
- **Dense, not empty:** screen titles 30px, sections 20px, rows 72px. The one big title is on the first screen, where the folder is chosen.

**When it grows** (not built yet): a new section is one more line in the column; a sixth one goes under "More" on a phone. A long list with details, clients for example, stands on the left with a search and the open item on the right; on a phone the item takes the whole screen with a way back. A person's account belongs at the bottom of the column.

## Do and don't

**Do**
- Show a real piece of work before you write about it.
- Keep gold for what the agent does and for the main button, and check that a new gold thing is one of the two.
- Write who does it on the pill. The colour only repeats the words.
- Put a dark block together with the class `panel`, not with colours of its own.
- Take every colour from `tokens.css`. After a token changes run `npm run assets` and `npm run screenshots`, and change it here: a test compares the two.
- Check at 375px, by keyboard and with reduced motion.

**Don't**
- Don't fill a mark halfway. A half-filled tick looked like a mistake.
- Don't add a second gray, a second accent, a gradient, glass or a glow.
- Don't write in gold on a light surface.
- Don't put a box around a part of a screen: a hairline and space are enough.
- Don't build a page from equal cards with an icon, a heading and a line of text.
- Don't animate what has not changed, and don't make the first screen move by itself.
