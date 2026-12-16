import { describe, expect, it } from "vitest";
import { medianAnnualIncome } from "../src/data/medianIncome";
import { baselineOf } from "../src/recommend";

describe("medianAnnualIncome", () => {
  it("scales the 2024 monthly median to a 2026 annual estimate", () => {
    expect(medianAnnualIncome(42)).toBe(Math.round((389 * 12 * 1.035 ** 2) / 10) * 10);
  });

  it("rises into the early forties and falls after", () => {
    expect(medianAnnualIncome(25)).toBeLessThan(medianAnnualIncome(35));
    expect(medianAnnualIncome(42)).toBeGreaterThan(medianAnnualIncome(55));
  });

  it("interpolates between age bands", () => {
    const a = medianAnnualIncome(32);
    const b = medianAnnualIncome(37);
    expect(medianAnnualIncome(34)).toBeGreaterThan(a);
    expect(medianAnnualIncome(34)).toBeLessThan(b);
  });
});

describe("baselineOf", () => {
  const persona = { age: 34, currentJobId: "office", traitIds: [] };

  it("uses the entered income when present", () => {
    expect(baselineOf({ ...persona, income: 5000 })).toMatchObject({ income: 5000, basis: "entered" });
  });

  it("falls back to the age median when income is left blank", () => {
    expect(baselineOf({ ...persona, income: null })).toMatchObject({ income: medianAnnualIncome(34), basis: "median" });
  });
});
