// Hero content (docs/visual-system.md → Hero layout; copy from docs/content.md → Hero).

export const hero = {
  firstName: "Jared",
  surname: "Narvaez",
  heroLine: "creating experiences, sharing memories",
  // What Jared does and is looking for, so a recruiter sees both on the first screen (B, 2026-12-30).
  // The words come from the page description in layout.tsx; keep the two in step.
  does: "Builds fullstack and AI/ML projects.",
  wants: "Open to 2027 full-time roles and Spring 2027 co-ops.",
  // Live widgets (now playing, location) come after launch and still need design.
  currently: "CS + DS @ Berkeley, prev @ PhysaFlow",
  // 300×300 square crop in public/ (new photo, 2026-10-19). Enough for the 84px circle up to 3×
  // screens; don't show it much larger.
  portrait: { src: "/portrait.jpg", alt: "Jared Narvaez smiling by the ocean at sunset" },
};
