// Experience content (docs/visual-system.md → Experience → Data shape; copy from docs/content.md →
// Experience).

export type Role = {
  title: string; // "Multi-agent systems intern"
  org: string; // shown as "@ Org"
  start: string; // "2026" or "Jun 2026"
  end?: string; // omit for "Present"
  location: string;
  current?: boolean; // twinkling star
  bullets: string[]; // 1–3 (the Berkeley entry lists its coursework instead)
  tags?: string[]; // tech tags under the bullets; omit for non-technical roles
};

export const experience = {
  label: "experience",
  heading: "what i've done",
  // Newest first. Only the research role is current, so one star twinkles; other roles with no
  // end date still read "Present".
  roles: [
    {
      title: "Undergraduate Researcher",
      org: "UC Berkeley College of Computing, Data Science, and Society",
      start: "Sep 2026",
      location: "Berkeley, CA",
      current: true,
      // Description and skills from Jared's LinkedIn (2026-12-04); he picked these four tags.
      bullets: ["Member of the student research team in CDSS Research 001."],
      tags: [
        "Software Development",
        "Full-Stack Development",
        "Human Computer Interaction",
        "Python",
      ],
    },
    {
      title: "Multi-Agent Systems & Agentic Product Engineer Intern",
      org: "PhysaFlow",
      start: "Sep 2026",
      end: "Dec 2026",
      location: "San Francisco Bay Area (remote)",
      bullets: [
        "Designed the base for 3 data-center domain agents in a Python 3.11 FastAPI service and shipped 2 (compute/IT, sustainability) into the production decision cycle over 11 merged PRs (5 in production in month one); agents only propose or decline with a reason code.",
        "Built the backend read path that feeds each tenant's real IT power reading from the customer dashboard into agent snapshots, replacing hand-written fixtures; traced every value to its source table first, and the tech lead ran it in production.",
        "Closed a safety gap that let a snapshot with no observations get approved, made invalid or stale inputs fail closed, and proved the tests catch breakage (3 deliberate breaks failed exactly the 6 predicted tests); ran all 4,767 tests in Docker while CI was down.",
        "Gated releases on evidence: the sustainability agent's emission-factor change passed all 66 end-to-end eval cases, spec reviews caught 13 mismatches and 5 CO2e gaps, and closing runs on real tenant snapshots caught and fixed a wrong decline message.",
      ],
      tags: [
        "Multi-Agent Systems",
        "Python",
        "Systems Design",
        "Software Architecture",
        "pytest",
        "CI",
      ],
    },
    {
      title: "Data Assistant",
      org: "UC Berkeley, Visiting Scholar & Postdoc Affairs",
      start: "Jun 2026",
      location: "Berkeley, CA",
      bullets: [
        "Debugged and wrote Python scripts for data validation and cleaning, standardizing 3,000+ monthly entries from departments and funding agencies.",
        "Produce monthly appointment and reappointment summaries from the validated data, giving the Vice Chancellor's office audit-ready statistics across 90+ departments and 3 scholar types each quarter.",
        "Maintain the department's public-facing website, transforming institutional data for 3 scholar populations into demographic, diversity, and career-outcome visualizations and dashboards on a biannual refresh cycle.",
      ],
      tags: ["Python", "Data Validation", "Tableau"],
    },
    {
      title: "Vice President of External Relations",
      org: "PASAE",
      start: "May 2025",
      location: "Berkeley, CA",
      bullets: [
        "Led semester-long recruitment pipeline (tabling, info sessions, kickoffs) and co-organized UC Berkeley career fairs hosting 90+ employers and 2,000+ students; secured speakers and sponsors for flagship events.",
        "Managed and mentored a team of External Reps and interns: ran weekly standups, scoped workstreams, and created onboarding playbooks.",
        "Served as a career development resource for 60+ active members.",
      ],
    },
    {
      title: "Computer Science Representative & Webmaster",
      org: "PASAE",
      start: "May 2024",
      end: "May 2025",
      location: "Berkeley, CA",
      bullets: [
        "Academic liaison to CDSS and EECS students, providing them with academic resources and industry opportunities.",
        "Spearheaded semester-long projects with a team of 3 interns, mentoring them to build personal websites in React.js and teaching game development fundamentals in Unreal Engine 5.",
        "Managed PASAE's website, enhancing user experience and improving student access to resources and networking.",
      ],
      tags: ["React", "Java", "C++", "Unreal Engine 5", "Web Design"],
    },
    {
      title: "Computer Science Major, Data Science Minor",
      org: "University of California, Berkeley",
      start: "Aug 2023",
      end: "Dec 2027",
      location: "Berkeley, CA",
      // Relevant coursework from Jared's résumé, one course per bullet.
      bullets: [
        "Structure & Interpretation of Computer Programs (Python, SQL)",
        "Data Structures (Java)",
        "Great Ideas of Computer Architecture (Machine Structures)",
        "Foundations of Data Science",
        "Principles and Techniques of Data Science",
        "Computer Security",
        "Introduction to the Internet: Architecture and Protocols",
        "Introduction to Artificial Intelligence",
      ],
    },
  ] satisfies Role[],
};
