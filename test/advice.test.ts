import { describe, expect, it } from "vitest";
import { adviseFor } from "../src/advice";
import type { Persona } from "../src/recommend";
import { simulate } from "../src/simulate";

const persona: Persona = { age: 34, income: null, currentJobId: "support", traitIds: ["ideas", "energized", "persuade"] };

const text = (p: Persona) => {
  const advice = adviseFor(simulate(p, 1));
  return { advice, all: [advice.headline, advice.signoff, ...advice.points.flatMap((pt) => [pt.title, pt.body])].join(" ") };
};

describe("adviseFor", () => {
  it("mentions the median fallback when income is blank", () => {
    expect(text(persona).all).toContain("연봉은 안 물어봤어요");
  });

  it("warns high-exposure jobs to try AI before leaving", () => {
    expect(text(persona).all).toContain("떠나기 전에");
  });

  it("reassures low-exposure jobs", () => {
    expect(text({ ...persona, income: 5000, currentJobId: "construction" }).all).toContain("불안해서 떠나는 거라면");
  });

  it("never leaves template placeholders in the text", () => {
    for (const id of ["office", "student", "selfemployed", "medical"]) {
      expect(text({ ...persona, currentJobId: id }).all).not.toMatch(/undefined|NaN|\$\{/);
    }
  });
});
