# Design doc

> Exported from Notion ("personal website planning doc") on 2026-10-16, trimmed for building: design-chat steering notes and the design-process principles stay in Notion. Notion is the source of truth while design is in progress; re-export when it changes. How to work in this repo is in `CLAUDE.md`.

The main design doc: principles and current state, one line per decision. Full specs are in `visual-system.md`; reasoning and rejected options are in `decisions-log.md`.

## What the site is

- **Impression to leave:** a well-rounded person beyond code.
- **Audience:** equal weight — recruiters and everyone else.
- **Central metaphor: golden hour.** The site is one evening, from golden hour to night. Every decision follows from it.
- **Clean layout + rich atmosphere.** An artful, textured backdrop under a simple, readable layout. No literal props.
- **Avoid the "AI gradient" look.** Limited palette, texture, and blur instead of smooth gradients.
- **Animation responds to the visitor.** Calm by default, with a couple of signature moments.
- **Animations are part of every design.** Every animation is listed in `visual-system.md` → Motion inventory. Never drop or simplify one.

## Decided

- **Structure:** hybrid — home page hub + a /projects index of every project; write-ups for the class projects (decided 2026-10-30; all but one of the coursework & clubs projects since 2026-12-30), plus detail pages for the featured home projects (decided 2026-10-30; designed 2026-11-08, see "Project detail pages" below).
- **Home order:** hero → intro (about me) → experience (CDSS research, PhysaFlow, VSPA, PASAE, Berkeley) → projects → tech stack → beyond code (scrapbook preview) → connect (tech stack moved below projects 2026-12-30). No GitHub activity section. No fun / experimental section (cut 2026-10-12; playful ideas become easter eggs after launch).
- **Signature ideas:** draggable photo scrapbook (beyond code), leave a star (connect: visitors add a gold pixel star to the night sky), live widgets like now playing and location (hero "currently" line).
- **Sky:** fixed background shifting golden hour → sunset → dusk → night with stars as you scroll.
- **Scroll sky timing:** follows overall page scroll progress, not sections. Hero is always golden hour, connect is always full night, everything between stretches to fit.
- **Background:** open coast sunset, heavily blurred then pixelated into 4px squares on every screen, with film grain (only) that builds as the sky darkens. Phones get a recomposed tall coast (option C), with a plum shade behind the text, half the grain (decided 2026-12-28). No stars behind text on any screen (decided 2026-12-30).
- **Text:** warm cream with a soft plum shadow and a left-side vignette, widened ~25% site-wide (fades out ~72% across in the evening, ~88% in the day), plus a light plum shade behind the desktop text (decided 2026-12-28). The hero line is full strength everywhere. On phones the home page's dimmed text goes to full strength (decided 2026-12-28).
- **Accent:** Starlight → Sun gold text as the sky darkens, with a Sun gold four-point sparkle and link underlines.
- **Type:** Newsreader headings + Schibsted Grotesk body; IBM Plex Mono in the tech stack pills only (decided 2026-10-19). Hero name stacked with italic surname, tight spacing.
- **Motion:** slow cloud drift, stars twinkle in at dusk. Reduce Motion freezes grain, stars and clouds; scroll blending stays on.
- **Hero:** one focal point, the name. Editorial left: small round portrait above the stacked name, hero line, what he does and is looking for (decided 2026-12-30), and "currently" line below, on the left vignette. Right side open to the sun. No medium or large images.
- **Page layout:** every section's content sits in a centered 1000px column, left-aligned inside (like Drew's site); the nav stays at the screen edges. Narrower screens fall back to the side margin (decided 2026-10-19).
- **Nav:** about · experience · projects · résumé · contact (lowercase), top-right; "projects" goes to /projects and "résumé" to /resume (decided 2026-11-08), the others to home page sections (decided 2026-10-30). Hides while scrolling down and returns on scroll up, or on desktop with the mouse at the top of the screen (decided 2026-12-30); on phones a "menu" button opens the links full screen. Sky controls sit beside the links.
- **Intro:** lead + paragraph on the left, quick facts (studying, leading, currently @, based in) as a row of four short columns underneath, left of the sun.
- **Tech stack:** label + heading + one line on the left; two looping rows (languages; frameworks & tools; three rows from 2026-10-16 to 2026-10-19) of logo + name pills, running edge to edge of the content column, edges fading out. Pause on hover.
- **Experience:** a vertical timeline with four-point star markers (current role twinkles), animated as you reach it: the line draws down and stars pop in one by one. It loads open with the newest 3 roles; "3 more" shows the rest, and the header "+" folds the whole section away and brings it back with every role (decided 2026-12-30). Each role opens with its own "+", several at once. An open role shows its bullets plus tech tags (decided 2026-10-16).
- **Projects (home):** 2 featured projects (Posting Triage, OpenStreetMap Route-Impact Pipeline; updated 2026-10-30) as an editorial numbered index, open by default with a header toggle that closes it (decided 2026-12-30); each project shows open (no per-project "+") in a soft cell with a screenshot, summary, tags, a GitHub icon when the repo is public, "visit →" when the project has its own external page (one label everywhere, settled 2026-11-06). The cell links to the project's detail page once it is published, with no "view project →" label (Jared, 2026-11-08: the cell only, not the title header); the GitHub icon, "visit →" and the screenshot (opens large) keep their own actions. "all projects →" leads to /projects.
- **Projects page (/projects):** 11 projects (Neural Net Classifier in Assembly removed 2026-11-06, multi-link added 2026-11-26, Car-Free Streets added 2026-12-30) as small screenshot cards in two plain groups, "personal" and "coursework & clubs", strongest first, with a total count; each card keeps its proof links (GitHub, project page), and the ten with a detail page or write-up are whole-card links to it, with no label (decided 2026-11-08); the other one (PASAE Website) stays as it is. A picture that isn't 16:10 is shown whole, with empty space at its sides (2026-12-30). Cards are a grid with the screenshot on top (3 columns on desktop, 2 on tablets, 1 on phones) and fade up with a focus pull as they scroll into view, except the ones at the top of the page, which are there from the start while their pictures come into focus (2027-01-01); full spec in `visual-system.md` → Subpages (decided 2026-10-30).
- **Subpages:** one fixed look each: their own palette drawn as an abstract version of the sky (no coast), in a dark and a light version. Light/dark comes from the visitor's home page choice, else the device setting, with a small light/dark toggle. No dial, "my time" or visitor stars (visitor stars are home page only). Projects and write-ups: teal sea; scrapbook: blue hour (tentative). Full spec in `visual-system.md` → Subpages (decided 2026-10-30).
- **Light/dark button:** on the home page it does both jobs: it jumps the sky to midday or midnight, and that sets the light/dark a subpage opens in. On subpages the toggle is a plain light/dark switch. Any picked hour on the home page (the button or the dial) counts as a choice; scroll mode and "my time" leave subpages on the device setting (keeps the behavior already built; decided 2026-11-07).
- **Résumé page (/resume):** the résumé on the page, drawn with pdf.js as paper on the teal sea, with download and open-in-a-new-tab buttons, laid out like /projects; every "résumé" link on the site goes here instead of straight to the PDF. Full spec in `visual-system.md` → Subpages → /resume (decided 2026-11-08).
- **Project detail pages (/projects/[slug]):** one page design for ten pages: Posting Triage, route-impact, multi-link, Car-Free Streets, and six class project write-ups (Secure File Sharing, Character-Level GPT, Reliable Transport, RL Agents, RISC-V CPU, Build Your Own World). The six cover only the assignment, spec and results, with a note that solutions can't be published (2026-12-30). The other four are Jared's side of the project, an essay of why he built it → how it connects to him → his design choices, with the repo and project page for how it works. Top to bottom (updated 2026-12-27): meta line as a section label, large title, what the project is (its card summary, added 2026-12-30), an intro line pointing readers to the right place (option A), link row, lead screenshot, essay, inline pictures and rejected-vs-chosen pairs. All copy is Jared's, `[placeholders]` until he writes it. Each page has a `published` flag in `src/data/projects.ts`; unpublished pages show in dev and 404 in production, and their cards don't link. A star bar across the top shows how far you are and jumps between sections (2026-12-27). All ten are published: Posting Triage (2026-12-27), multi-link (2026-12-31), and the rest on 2026-12-30. Full spec in `visual-system.md` → Subpages → Project detail pages (decided 2026-11-08).
- **Mark:** a small "jn" monogram (Newsreader, both letters upright since 2026-11-07, 20px, nav-strength ink) at top left on every page, linking home; on the home page it scrolls to the top. The favicon is the mark, navy in light browsers and cream in dark ones, replacing the placeholder sparkle (decided 2026-11-07). Full spec in `visual-system.md` → Subpages (decided 2026-10-30).
- **Subpage header and ending:** the mark at top left; home · projects · résumé · contact · the light/dark toggle at top right (projects added 2026-11-08; on phones the links sit behind a "menu" button like the home nav). Every subpage ends with the home page's contact block (no leave a star, not a full screen tall) and the footer line, and the header's "contact" scrolls to it (decided 2026-10-30). A full-width rule sits above the contact block (decided 2026-10-30).
- **Beyond code (home):** a small scrapbook preview: left text block with one intro line and "open the scrapbook →"; 6 draggable prints clustered around it (larger on the right) inside a framed area with crop marks, plus a drag hint and reset. Not collapsible.
- **Footer:** one plain, quiet line, "designed and built by Jared Narvaez", left-aligned on the margin under connect (decided 2026-10-16).
- **Connect:** contact block on the left (email with copy, LinkedIn · GitHub · Résumé) + leave a star: click open night sky to leave one gold "pixel cross" star; hover shows city + time; yours says "you". Needs a small database + one API route; stores city only, never IP.
- **Sky modes (visitor's choice):** (1) scroll, the default; (2) pick the time, with a mini dial in the nav that grows into a full 24-hour dial, plus a light/dark button; (3) "my time" inside the dial, the visitor's local clock. A "sunset" pill returns to scroll mode. Navy day text theme. Full spec in `visual-system.md` → 24-hour sky.
- **Build stack:** Next.js (App Router) + TypeScript, Tailwind + CSS variables, Canvas 2D sky, Motion, content as TS data files + MDX, on Vercel.

## Launch plan (decided 2026-10-16)

- **MVP = the whole home page in scroll mode, with real content, deployed.** Sky, nav, hero, intro, tech stack, experience, projects, beyond code, and connect's contact block. Launch as soon as possible.
- **Not in the MVP:** sky modes 2 and 3 (nav shows no sky controls yet), leave a star, live widgets, and the /projects, project detail and /scrapbook pages. Until those pages exist, hide the project detail links, "all projects →" and "open the scrapbook →" links (don't link to empty pages).
- **After launch, in order:** sky modes → leave a star → design and build /projects, project detail and /scrapbook → live widgets → easter eggs.
- Phases and steps are in `build-plan.md`.

## Not designed yet

- /scrapbook page (full scrapbook + interests in depth).
- Live widgets in the hero "currently" line (now playing, location): which services, how they fetch.

If a step needs one of these, stop and say it needs design.

## Still open

- Where else italic appears: now the name and scrapbook photo captions; anywhere else?
- Easter eggs: collect small hidden surprises to add after launch.
- Which 6 photos go on the home page scrapbook (the large print needs a sharp one).
- Body text sizes and spacing (tune once real content exists).
- One-sentence purpose of the site.
- "Load into focus" idea: page opens at max blur and settles. Don't build it unless decided.

## Copy

The content pass (build step 14) is done; `docs/content.md` was synced with the live site on 2026-12-25. Every piece of copy, link, file name, the tech stack list, roles and projects is in `docs/content.md` (exported from Jared's **Website content pass** doc, https://claude.ai/code/artifact/c788bec9-eefe-4963-a453-49bb3b2b6750); files it names are in `public/`. Fill the data files from it, and keep `[placeholders]` for any field still marked `?` there.
