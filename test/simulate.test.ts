import { describe, expect, it } from "vitest";
import type { Persona } from "../src/recommend";
import { FINALISTS, OUTCOME_ORDER, RUNS, horizonFor, simulate } from "../src/simulate";

const persona: Persona = { age: 34, income: 4200, currentJobId: "office", traitIds: ["ideas", "handmade", "careful", "aesthetic"] };

describe("simulate", () => {
  const sim = simulate(persona, 7);
  const all = [sim.stay, ...sim.paths];

  it("runs the stay path and six alternatives over the horizon", () => {
    expect(sim.stay.path.kind).toBe("stay");
    expect(sim.paths).toHaveLength(6);
    for (const r of all) {
      expect(r.lives).toHaveLength(RUNS);
      for (const life of r.lives) expect(life.income).toHaveLength(sim.horizon);
    }
  });

  it("picks finalists from the alternatives", () => {
    expect(sim.finalists).toHaveLength(FINALISTS);
    for (const f of sim.finalists) expect(sim.paths).toContain(f);
  });

  it("starts the stay path at the current income and switches with a training dip", () => {
    expect(sim.stay.income[0].p50).toBeGreaterThan(4200 * 0.85);
    expect(sim.stay.income[0].p50).toBeLessThan(4200 * 1.15);
    for (const r of sim.paths) expect(r.income[0].p50).toBeLessThan(4200 * 0.5);
  });

  it("is reproducible for the same seed", () => {
    expect(simulate(persona, 7).stay.income).toEqual(sim.stay.income);
    expect(simulate(persona, 8).stay.income).not.toEqual(sim.stay.income);
  });

  it("keeps bands ordered and outcome shares summing to one", () => {
    for (const r of all) {
      for (const b of r.income) {
        expect(b.p10).toBeLessThanOrEqual(b.p50);
        expect(b.p50).toBeLessThanOrEqual(b.p90);
      }
      expect(OUTCOME_ORDER.reduce((a, o) => a + r.outcomes[o], 0)).toBeCloseTo(1, 6);
    }
  });

  it("never lets someone in their current job give up before starting", () => {
    expect(sim.stay.outcomes.gaveup).toBe(0);
  });

  it("orders representatives from best to worst", () => {
    for (const r of all) {
      const [best, , worst] = r.representatives.map((x) => x.life);
      expect(best.cumulativeIncome + best.averageSatisfaction * 100).toBeGreaterThan(worst.cumulativeIncome + worst.averageSatisfaction * 100);
    }
  });

  it("shortens the horizon for older career changers", () => {
    expect(horizonFor(30)).toBe(20);
    expect(horizonFor(55)).toBe(15);
    expect(horizonFor(65)).toBe(10);
  });
});

describe("the stay path", () => {
  it("hurts high-exposure jobs more than low-exposure ones", () => {
    const growth = (id: string) => {
      const { stay } = simulate({ ...persona, currentJobId: id }, 3);
      return stay.income[stay.income.length - 1].p50 / stay.income[0].p50;
    };
    expect(growth("support")).toBeLessThan(growth("construction"));
  });

  it("lets students start by job hunting instead of continuing", () => {
    const { stay } = simulate({ ...persona, age: 24, income: null, currentJobId: "student" }, 3);
    expect(stay.path.job.trainingYears).toBe(1);
    expect(stay.lives[0].events[0].text).toContain("취업 준비");
  });

  it("uses the age median when income is blank", () => {
    const sim = simulate({ ...persona, income: null }, 3);
    expect(sim.baseline.basis).toBe("median");
  });
});
