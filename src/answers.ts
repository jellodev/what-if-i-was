import { CURRENT_JOBS } from "./data/currentJobs";
import { AGE_CHOICES, QUESTIONS } from "./data/quiz";
import type { Persona } from "./recommend";

export interface Answers {
  job: number;
  age: number;
  picks: number[];
}

export function encodeAnswers({ job, age, picks }: Answers): string {
  return job.toString(36) + age.toString(36) + picks.join("");
}

export function decodeAnswers(code: string): Answers | null {
  if (code.length !== QUESTIONS.length + 2) return null;
  const job = parseInt(code[0], 36);
  const age = parseInt(code[1], 36);
  const picks = [...code.slice(2)].map(Number);
  const valid =
    job >= 0 &&
    job < CURRENT_JOBS.length &&
    age >= 0 &&
    age < AGE_CHOICES.length &&
    picks.every((p, i) => Number.isInteger(p) && p >= 0 && p < QUESTIONS[i].choices.length);
  return valid ? { job, age, picks } : null;
}

export function personaOf({ job, age, picks }: Answers): Persona {
  return {
    age: AGE_CHOICES[age].age,
    income: null,
    currentJobId: CURRENT_JOBS[job].id,
    traitIds: picks.flatMap((p, i) => QUESTIONS[i].choices[p].traits),
  };
}

export function seedOf(code: string): number {
  let h = 0x811c9dc5;
  for (const ch of code) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193);
  return h >>> 0;
}
