import { describe, expect, it } from "vitest";
import { CURRENT_JOBS } from "../src/data/currentJobs";
import { DIMENSIONS } from "../src/data/dimensions";
import { JOBS } from "../src/data/jobs";
import { TRAITS } from "../src/data/traits";
import { candidates, type Persona } from "../src/recommend";

const base: Persona = { age: 34, income: 4200, currentJobId: "office", traitIds: [] };

describe("data", () => {
  it("offers many unique traits across all groups", () => {
    expect(TRAITS.length).toBeGreaterThanOrEqual(45);
    expect(new Set(TRAITS.map((t) => t.id)).size).toBe(TRAITS.length);
  });

  it("keeps job ids unique, incomes ordered, and catalog global", () => {
    expect(JOBS.length).toBeGreaterThanOrEqual(80);
    expect(new Set(JOBS.map((j) => j.id)).size).toBe(JOBS.length);
    for (const job of JOBS) expect(job.seniorIncome).toBeGreaterThan(job.entryIncome);
    expect(JOBS.filter((j) => j.abroad).length).toBeGreaterThanOrEqual(8);
  });

  it("uses only known dimensions in every profile", () => {
    const known = new Set<string>(DIMENSIONS);
    const profiles = [...TRAITS.map((t) => t.profile), ...JOBS.map((j) => j.profile), ...CURRENT_JOBS.map((c) => c.profile)];
    for (const profile of profiles) for (const key of Object.keys(profile)) expect(known.has(key)).toBe(true);
  });

  it("reaches every dimension from at least one trait", () => {
    for (const d of DIMENSIONS) expect(TRAITS.some((t) => (t.profile[d] ?? 0) > 0)).toBe(true);
  });
});

describe("candidates", () => {
  it("returns six jobs from different categories", () => {
    const list = candidates({ ...base, traitIds: ["handmade", "careful", "machines"] });
    expect(list).toHaveLength(6);
    expect(new Set(list.map((c) => c.job.category)).size).toBe(6);
  });

  it("leans toward care work for caregivers", () => {
    const list = candidates({ ...base, traitIds: ["care", "readfeel", "grit", "society"] });
    expect(list.map((c) => c.job.category)).toContain("돌봄·보건");
  });

  it("surfaces jobs abroad for travelers who like languages", () => {
    const list = candidates({ ...base, traitIds: ["travel", "languages", "cultures", "change"] });
    expect(list[0].job.abroad).toBeTruthy();
  });

  it("rewards jobs that reuse the current career", () => {
    const traits = ["numbers", "careful", "rules", "repeat"];
    const transfer = (id: string) => Math.max(...candidates({ ...base, traitIds: traits, currentJobId: id }).map((c) => c.transfer));
    expect(transfer("developer")).toBeGreaterThan(transfer("other"));
  });
});
