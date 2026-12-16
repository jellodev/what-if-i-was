import { describe, expect, it } from "vitest";
import { decodeAnswers, encodeAnswers, personaOf } from "../src/answers";
import { CURRENT_JOBS } from "../src/data/currentJobs";
import { AGE_CHOICES, QUESTIONS } from "../src/data/quiz";
import { TRAITS } from "../src/data/traits";

const answers = { job: CURRENT_JOBS.length - 1, age: AGE_CHOICES.length - 1, picks: QUESTIONS.map((_, i) => i % 4) };

describe("answers", () => {
  it("round-trips through the share code", () => {
    expect(decodeAnswers(encodeAnswers(answers))).toEqual(answers);
  });

  it("rejects malformed share codes", () => {
    const code = encodeAnswers(answers);
    for (const bad of ["", code.slice(1), `${code}0`, `z${code.slice(1)}`, `${code.slice(0, -1)}9`, `${code.slice(0, -1)}x`]) {
      expect(decodeAnswers(bad)).toBeNull();
    }
  });

  it("maps every choice to known traits and reaches every trait", () => {
    const known = new Set(TRAITS.map((t) => t.id));
    const used = new Set(QUESTIONS.flatMap((q) => q.choices.flatMap((c) => c.traits)));
    for (const id of used) expect(known.has(id)).toBe(true);
    expect([...known].filter((id) => !used.has(id))).toEqual([]);
  });

  it("builds a persona without asking income", () => {
    const persona = personaOf(answers);
    expect(persona.income).toBeNull();
    expect(persona.age).toBe(AGE_CHOICES[answers.age].age);
    expect(persona.traitIds).toHaveLength(QUESTIONS.length * 2);
  });
});
