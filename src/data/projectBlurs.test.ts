import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PROJECT_BLURS } from "./projectBlurs";
import { projectsByGroup } from "./projects";

describe("PROJECT_BLURS", () => {
  it("has a blurred copy for every picture in the first row of /projects", () => {
    const stills = projectsByGroup()[0].projects.slice(0, 3).map((p) => p.demo?.poster ?? p.image.src);
    for (const still of stills.filter(Boolean)) expect(PROJECT_BLURS).toHaveProperty([still]);
  });

  it("only names pictures that exist", () => {
    for (const still of Object.keys(PROJECT_BLURS)) expect(existsSync(`public${still}`), still).toBe(true);
  });
});
