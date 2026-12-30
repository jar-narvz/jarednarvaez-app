// Hero content (docs/visual-system.md → Hero layout; copy from docs/content.md → Hero).

export const hero = {
  firstName: "Jared",
  surname: "Narvaez",
  heroLine: "creating experiences, sharing memories",
  // What Jared does and is looking for, so a recruiter sees both on the first screen (B, 2026-12-30).
  // Based on the page description in layout.tsx; keep the facts in step.
  does: "Building fullstack and AI/ML projects.",
  wants: "Open to 2027 full-time roles and Spring 2027 co-ops.",
  // Live widgets (now playing, location) come after launch and still need design.
  // \u00a0: a space that keeps "Berkeley ’27" on one line.
  currently: "CS + DS @ Berkeley\u00a0’27, prev @ PhysaFlow",
  // 300×300 square crop in public/ (new photo, 2026-10-19). Enough for the 84px circle up to 3×
  // screens; don't show it much larger.
  portrait: { src: "/portrait.jpg", alt: "Jared Narvaez smiling by the ocean at sunset" },
};
