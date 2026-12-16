import { DIMENSIONS, addProfile, emptyVector, type Dimension, type Profile, type Vector } from "./data/dimensions";
import { findCurrentJob, type CurrentJob } from "./data/currentJobs";
import { JOBS, type Job } from "./data/jobs";
import { medianAnnualIncome } from "./data/medianIncome";
import { TRAITS } from "./data/traits";
import { clamp } from "./rng";

export interface Persona {
  age: number;
  income: number | null;
  currentJobId: string;
  traitIds: string[];
}

export type IncomeBasis = "entered" | "median";

export interface Baseline {
  income: number;
  basis: IncomeBasis;
  currentJob: CurrentJob;
}

export function baselineOf(persona: Persona): Baseline {
  const currentJob = findCurrentJob(persona.currentJobId);
  return persona.income
    ? { income: persona.income, basis: "entered", currentJob }
    : { income: medianAnnualIncome(persona.age), basis: "median", currentJob };
}

export interface Candidate {
  job: Job;
  fit: number;
  futureProof: number;
  transfer: number;
  score: number;
  reasons: string[];
}

export function personaVector(persona: Persona): Vector {
  const v = emptyVector();
  for (const id of persona.traitIds) {
    const trait = TRAITS.find((t) => t.id === id);
    if (trait) addProfile(v, trait.profile);
  }
  return v;
}

function centered(v: Vector | Profile): number[] {
  const values = DIMENSIONS.map((d) => v[d] ?? 0);
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  return values.map((x) => x - mean);
}

function cosine(a: number[], b: number[]): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return na === 0 || nb === 0 ? 0 : dot / Math.sqrt(na * nb);
}

export function fitScore(persona: Vector, profile: Profile): number {
  return clamp((cosine(centered(persona), centered(profile)) + 1) / 2);
}

export function transferScore(current: CurrentJob, job: Job): number {
  return clamp(cosine(centered(current.profile), centered(job.profile)));
}

export function futureProofScore(job: Pick<Job, "aiExposure" | "aiBoost">): number {
  return clamp(1 - job.aiExposure * 0.85 + job.aiBoost * 0.25);
}

export function dimensionScore(persona: Vector, dim: Dimension): number {
  const values = DIMENSIONS.map((d) => persona[d]);
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const sd = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length) || 1;
  return (persona[dim] - mean) / sd;
}

export const DIMENSION_LABEL: Record<Dimension, string> = {
  analytic: "분석력",
  creative: "창의성",
  social: "사교성",
  empathy: "공감 능력",
  physical: "몸 쓰는 감각",
  structure: "체계성",
  risk: "모험심",
  leadership: "리더십",
  detail: "꼼꼼함",
  communication: "전달력",
  tech: "기술 감각",
  independence: "독립성",
  resilience: "끈기",
  learning: "학습 속도",
  adventure: "낯선 곳에 대한 호기심",
  nature: "자연 친화력",
  language: "언어 감각",
  commerce: "장사 감각",
};

export function topDimension(persona: Vector): Dimension {
  return [...DIMENSIONS].sort((a, b) => persona[b] - persona[a])[0];
}

export function reasonsFor(persona: Vector, profile: Profile): string[] {
  return DIMENSIONS.filter((d) => (profile[d] ?? 0) > 0)
    .map((d) => ({ d, w: (profile[d] ?? 0) * dimensionScore(persona, d) }))
    .filter((x) => x.w > 0)
    .sort((a, b) => b.w - a.w)
    .slice(0, 3)
    .map((x) => DIMENSION_LABEL[x.d]);
}

export function candidates(persona: Persona, count = 6): Candidate[] {
  const vector = personaVector(persona);
  const current = findCurrentJob(persona.currentJobId);
  const scored = JOBS.map((job) => {
    const fit = fitScore(vector, job.profile);
    const futureProof = futureProofScore(job);
    const transfer = transferScore(current, job);
    const score = fit * 0.66 + futureProof * 0.24 + transfer * 0.1;
    return { job, fit, futureProof, transfer, score, reasons: reasonsFor(vector, job.profile) };
  }).sort((a, b) => b.score - a.score);

  const picked: Candidate[] = [];
  for (const c of scored) {
    if (picked.length === count) break;
    if (picked.some((p) => p.job.category === c.job.category)) continue;
    picked.push(c);
  }
  return picked;
}
