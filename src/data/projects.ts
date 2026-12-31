// Projects content (docs/visual-system.md → Projects → Data shape). One list feeds both the home
// page (featured only, by `order`) and /projects (all, in list order: strongest first within each
// group, decided 2026-10-30). Copy from docs/content.md → Projects and More projects.

/** A 16:10 image under /public. One in another shape gives its size in px, and is shown whole. */
export type Picture = { src: string; alt: string; width?: number; height?: number };

// A project's detail page (/projects/[slug]). `published` gates the link to it; the page itself
// can exist as a draft first.
export type Story = {
  published: boolean;
  intro: string; // one line under the title
  image?: Picture; // page header image, in place of `image`
  demo?: Demo; // page header demo, in place of the card's `demo`
};

/** A GIF or silent .mp4 that loops while on screen, and its still, both `width` × `height` px. */
export type Demo = { src: string; poster: string; width: number; height: number; alt: string };

export type Project = {
  slug: string; // detail page: /projects/[slug] (MDX)
  title: string;
  type?: string; // home page row: "Class project", "Personal project" ... (featured projects)
  year?: string; // home page row
  group: ProjectGroup; // /projects group
  classLabel?: string; // /projects card: the class or club, e.g. "CS 161" (else `type`)
  term?: string; // /projects card: e.g. "Spring 2026" (else `year`)
  summary: string; // 1–2 lines
  tags: string[]; // tech used
  image: Picture; // screenshot
  demo?: Demo; // in place of `image` on the home page, the /projects card and the story page
  github?: string; // repo link, shown as an icon when the project is open
  site?: string; // external page (project page, live demo, live site), shown as SITE_LINK_LABEL beside the GitHub icon
  featured?: boolean; // shown on the home page (2: Posting Triage and route-impact, decided 2026-10-30)
  order?: number; // home page order
  story?: Story; // detail page at /projects/[slug]
};

export type ProjectGroup = "personal" | "coursework & clubs";

/** /projects groups, in page order. */
export const PROJECT_GROUPS: ProjectGroup[] = ["personal", "coursework & clubs"];

// "all projects →" under the home projects list links to /projects (on since 2026-10-30, when
// /projects was built). Cards link to /projects/[slug] once that project's `story.published`
// is true.
export const showAllProjectsLink = true;

// The one label for every external link, on the home page and /projects (Jared, 2026-11-06: a
// general word, so it fits a project page, a live demo and a live site alike).
export const SITE_LINK_LABEL = "visit →";

// Screenshots are 16:10 images in public/.
export const projects: Project[] = [
  {
    // Summary matches the project page (site). The pipeline diagram (posting-triage.png) is in the
    // story, under "how it decides".
    slug: "posting-triage",
    title: "Posting Triage",
    type: "Personal project",
    year: "2026",
    group: "personal",
    summary:
      "Reads a job posting and answers APPLY, FLAG, SKIP, or DEAD, with the line from the posting that decided it.",
    tags: ["FastAPI", "Docker", "AWS", "Claude API"],
    image: {
      src: "/posting-triage-demo-poster.png",
      alt: "Posting Triage in a terminal: four job postings sorted into APPLY, FLAG, SKIP and DEAD, with the line that decided it.",
    },
    demo: {
      src: "/posting-triage-demo.gif",
      poster: "/posting-triage-demo-poster.png",
      width: 1240,
      height: 380,
      alt: "Terminal demo: Posting Triage sorts four job postings into APPLY, FLAG, SKIP and DEAD.",
    },
    github: "https://github.com/jar-narvz/posting-triage",
    site: "https://jar-narvz.github.io/posting-triage/",
    featured: true,
    order: 1,
    story: {
      published: true,
      intro: "The code is on GitHub, and the project page has the demo and the results. This page is why I built it and the choices behind it.",
    },
  },
  {
    // Summary from the route-impact README's one-liner; tags from the v3.5 résumé.
    slug: "route-impact",
    title: "OpenStreetMap Route-Impact Pipeline",
    type: "Personal project",
    year: "2026",
    group: "personal",
    summary: "Measures how a day of OpenStreetMap edits changes navigation in Northern California.",
    tags: ["Python", "DuckDB", "SQL"],
    image: {
      src: "/route-impact.png",
      alt: "The route-impact fault playground: a dark map of the Bay Area with the Bay Bridge broken in red and rerouted trips in white, beside a panel reading 2 broken, 169 slowed, +2,859 added minutes.",
    },
    // Recorded from the live playground (snapshot 261027). The card's clip is cropped to the map, since
    // the panel can't be read that small (Jared, 2026-12-30, lab option C); the story opens with the full one.
    demo: {
      src: "/route-impact-card.mp4",
      poster: "/route-impact-card-poster.png",
      width: 880,
      height: 550,
      alt: "Demo: breaking Bay Area roads in the playground. A large meteor on downtown San Francisco, a stomp on the Golden Gate Bridge and a large meteor on downtown Berkeley, with the destroyed roads turning red.",
    },
    github: "https://github.com/jar-narvz/route-impact",
    site: "https://jar-narvz.github.io/route-impact/site/playground/",
    featured: true,
    order: 2,
    story: {
      published: true,
      intro: "You can break roads yourself in the playground, and the code and full results are on GitHub. This page is why I built it and how it got there.",
      demo: {
        src: "/route-impact-demo.mp4",
        poster: "/route-impact-demo-poster.png",
        width: 960,
        height: 600,
        alt: "Demo: breaking Bay Area roads in the playground. A large meteor on downtown San Francisco, a stomp on the Golden Gate Bridge, a small meteor on the Bay Bridge toll plaza, a flip of the Dumbarton Bridge and a large meteor on downtown Berkeley, with the destroyed roads turning red.",
      },
    },
  },
  {
    // Summary is the repo's GitHub description (plus a closing period); tags from the README's
    // "How it works" (Rust CLI and TUI, SwiftUI menu-bar app). Demo is version 2.0
    // recorded on made-up repos, so no real prompts show.
    slug: "multi-link",
    title: "multi-link",
    type: "Personal project",
    year: "2026",
    group: "personal",
    summary:
      "See every Claude Code and Codex session on your Mac in one place: which ones need you, and which Claude session handed work to which Codex run.",
    tags: ["Rust", "SwiftUI"],
    image: {
      src: "/multi-link-demo-poster.png",
      alt: "multi-link's terminal dashboard home screen: each repo's Claude and Codex sessions, which one is waiting on you, and its latest hand-off.",
    },
    demo: {
      src: "/multi-link-demo.mp4",
      poster: "/multi-link-demo-poster.png",
      width: 1400,
      height: 800,
      alt: "Demo: multi-link's terminal dashboard goes from the home screen to one repo's timeline, a graph of a step Claude handed to Codex, and the live grid of what each agent is doing.",
    },
    github: "https://github.com/jar-narvz/multi-link",
    story: {
      published: true,
      intro: "The code and install steps are on GitHub. This page is why I built it and the choices behind it.",
    },
  },
  {
    slug: "secure-file-sharing",
    title: "Secure File Sharing System",
    type: "Class project",
    year: "2025",
    group: "coursework & clubs",
    classLabel: "CS 161",
    term: "Fall 2025",
    summary:
      "An encrypted file store in Go for an untrusted server, with file sharing and fast appends.",
    tags: ["Go", "AES-CTR", "HMAC", "RSA"],
    image: {
      src: "/secure-file-sharing-diagram.png",
      alt: "Diagram from the public spec: users run a client with eight functions, which uses the Keystore for public keys and an untrusted Datastore that two adversaries attack",
    },
    demo: {
      // Printed by a small driver that calls only the spec's public functions on the final code (2026-12-30).
      src: "/secure-file-sharing-demo.gif",
      poster: "/secure-file-sharing-demo-poster.png",
      width: 1200,
      height: 580,
      alt: "Terminal demo, with pauses added between steps: alice stores and appends to notes.txt and shares it with bob, bob loads it and appends, and alice loads the combined file.",
    },
    story: {
      published: true,
      intro: "What a CS 161 project on sharing files through an untrusted server asked for, and what the finished version does.",
    },
  },
  {
    slug: "character-gpt",
    title: "Character-Level GPT",
    type: "Class project",
    year: "2026",
    group: "coursework & clubs",
    classLabel: "CS 188",
    term: "Spring 2026",
    summary:
      "Neural nets in PyTorch, from 97%+ MNIST to an RNN language ID and a transformer that writes Shakespeare.",
    tags: ["Python", "PyTorch", "Transformers"],
    image: {
      src: "/character-gpt.png",
      alt: "Flowchart of the character-level GPT: training data, the transformer model, then sampling, with a line of generated text from iteration 9,900",
    },
    demo: {
      // Replays the saved log of a real 10,000-iteration run (2026-12-30), 8 of its 100 samples.
      src: "/character-gpt-demo.gif",
      poster: "/character-gpt-demo-poster.png",
      width: 1200,
      height: 700,
      alt: "Terminal recording of the character-level GPT training, sped up and cut from a 10,000-iteration run. Samples from the prompt Pacman go from random characters at iteration 0 to play-like lines with made-up speaker names at iteration 9,900.",
    },
    story: {
      published: true,
      intro: "The machine learning project from CS 188: what the assignment asked for, how the character-level GPT fits together, and results from a local run.",
    },
  },
  {
    // GEOG C188 group project (three people). Numbers from the group's poster and its write-up.
    slug: "car-free-streets",
    title: "Car-Free Streets for Berkeley",
    type: "Class project",
    year: "2026",
    group: "coursework & clubs",
    classLabel: "GEOG C188",
    term: "Fall 2026",
    summary:
      "Checks 3,498 Berkeley street segments to find which could go car-free, using crashes, restaurants, slope and traffic.",
    tags: ["ArcGIS Pro", "Spatial analysis", "OpenStreetMap"],
    image: {
      src: "/car-free-poster.jpg",
      width: 2396,
      height: 1796,
      alt: "The full research poster: the question, a flowchart of the method, the final suitability map with Telegraph, Durant and Shattuck in blue, a results table, limitations, and maps of slope, fire station travel times, crashes, restaurants and combined scores",
    },
    story: {
      published: true,
      intro: "A group project for my GIS class. The poster has the full method and results, and this page is how we got there and the choices I made.",
    },
  },
  // The rest of /projects, from docs/content.md → More projects, plus a closing period on each
  // summary (Jared, 2026-11-06). Cards without an image show the [screenshot] placeholder.
  {
    slug: "reliable-transport",
    title: "Reliable Transport (TCP)",
    group: "coursework & clubs",
    classLabel: "CS 168",
    term: "Spring 2026",
    summary:
      "A subset of TCP: handshake, sliding window, out-of-order reassembly, teardown and RFC 6298 retransmission timers.",
    tags: ["Python", "TCP"],
    image: {
      src: "/reliable-transport.png",
      alt: "Flowchart of the TCP implementation: connect and send within the window, receive in order, then retransmit on timeout and close",
    },
    demo: {
      // The packet capture of a real run in the class simulator: its Stage 8 test 3 loss pattern, cut
      // from ten segments to five.
      src: "/reliable-transport-demo.gif",
      poster: "/reliable-transport-demo-poster.png",
      width: 1200,
      height: 840,
      alt: "Demo: a packet trace of a TCP transfer. The connection opens, five data segments are sent, three lost ones are retransmitted, and the connection closes.",
    },
    story: {
      published: true,
      intro: "A subset of TCP written for UC Berkeley's networking class: what the assignment asked for, how the pieces fit together, and the tests it passes.",
    },
  },
  {
    slug: "rl-agents",
    title: "Reinforcement Learning Agents",
    group: "coursework & clubs",
    classLabel: "CS 188",
    term: "Spring 2026",
    summary:
      "Value iteration and Q-learning agents that learn Gridworld, a crawler robot and Pacman, which wins after 50 episodes.",
    tags: ["Python", "Q-learning", "MDPs"],
    image: { src: "/rl-agents-demo-poster.png", alt: "Pacman playing a mediumClassic maze after training" },
    demo: {
      // Recorded from the running project: Q-learning on MazeGrid, then Pacman after 50 training
      // episodes (the spec's ApproximateQAgent command; 55 of 60 test games won across 6 seeds).
      src: "/rl-agents-demo.gif",
      poster: "/rl-agents-demo-poster.png",
      width: 640,
      height: 400,
      alt: "Demo: a Q-learning agent fills in a maze's Q-values, then a trained Pacman clears a maze and wins.",
    },
    story: {
      published: true,
      intro: "A CS 188 project on agents that plan with a known model or learn by trial and error, run in Gridworld, a crawler robot and Pacman.",
    },
  },
  {
    slug: "risc-v-cpu",
    title: "RISC-V CPU",
    group: "coursework & clubs",
    classLabel: "CS 61C",
    term: "Spring 2025",
    summary:
      "A CPU that runs real RISC-V instructions, built in Logisim from the ALU, register file, immediate generator and control logic.",
    tags: ["Logisim", "RISC-V"],
    image: {
      src: "/risc-v-cpu-diagram.png",
      alt: "Diagram of the two-stage RISC-V CPU: instruction fetch, pipeline registers, then execute, with the seven components students built",
    },
    demo: {
      // Replays the saved output of a real run (about four minutes) of the class's 41 tests.
      src: "/risc-v-cpu-demo.gif",
      poster: "/risc-v-cpu-demo-poster.png",
      width: 1200,
      height: 760,
      alt: "Terminal replay, sped up, of the class's CPU tests: every component test and every whole-CPU test prints PASS, ending with the two example programs.",
    },
    story: {
      published: true,
      intro: "What the CS 61C CPU project asked for, and the finished CPU running the class's tests.",
    },
  },
  {
    slug: "build-your-own-world",
    title: "Build Your Own World",
    group: "coursework & clubs",
    classLabel: "CS 61B",
    term: "Spring 2024",
    summary:
      "A tile-based exploration game in Java: seeded rooms and hallways, a playable avatar, save/load and custom tile art.",
    tags: ["Java", "Procedural generation"],
    image: {
      src: "/build-your-own-world.png",
      alt: "A generated world from the game: brown rooms and hallways with textured walls, and the yellow star avatar",
    },
    demo: {
      // The game's own frames. Starts at the seed prompt because the menu shows the partner's name.
      src: "/build-your-own-world-demo.gif",
      poster: "/build-your-own-world-demo-poster.png",
      width: 1280,
      height: 640,
      alt: "Demo: seed 2026 is typed at the game's prompt, a world of brown rooms and hallways appears, and the yellow star avatar walks through it.",
    },
    story: {
      published: true,
      intro: "A tile-based world to explore, built in Java with a partner for CS 61B: what the assignment asked for, and the game running.",
    },
  },
  {
    slug: "pasae-website",
    title: "PASAE Website",
    group: "coursework & clubs",
    classLabel: "PASAE (Webmaster)",
    term: "2024–2025",
    summary:
      "Updated the homepage, events, core team and archive pages of PASAE's public site, pasae.berkeley.edu.",
    tags: ["HTML", "SCSS", "JavaScript", "PHP"],
    image: {
      src: "/pasae-website.jpg",
      alt: "The PASAE website's home page: the navigation over a group photo of members on the UC Berkeley campus",
    },
    site: "https://pasae.berkeley.edu/",
  },
];

export const projectsSection = {
  label: "projects",
  heading: "what i've made",
};

/** /projects: every project in its group, in list order. */
export function projectsByGroup() {
  return PROJECT_GROUPS.map((name) => ({ name, projects: projects.filter((p) => p.group === name) }));
}

/** A /projects card's meta line: class · term, falling back to type · year. */
export function cardMeta(p: Project) {
  return `${p.classLabel ?? p.type} · ${p.term ?? p.year}`;
}

/** The home page's projects: featured only, in `order`. */
export function featuredProjects() {
  return projects
    .filter((p) => p.featured)
    .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity));
}
