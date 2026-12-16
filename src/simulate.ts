import type { Job } from "./data/jobs";
import { medianAnnualIncome } from "./data/medianIncome";
import { josa } from "./josa";
import {
  baselineOf,
  candidates,
  dimensionScore,
  fitScore,
  futureProofScore,
  personaVector,
  reasonsFor,
  type Baseline,
  type Persona,
} from "./recommend";
import { clamp, createRng, type Rng } from "./rng";

export const START_YEAR = 2027;
export const RUNS = 500;
export const FINALISTS = 3;

export type PathKind = "stay" | "switch";
export type Status = "training" | "working" | "venture" | "left" | "gaveup";
export type Tone = "up" | "down" | "neutral";
export type Outcome = "thriving" | "settled" | "switched" | "gaveup";

export const OUTCOME_ORDER: Outcome[] = ["thriving", "settled", "switched", "gaveup"];

export interface AiScenario {
  id: "slow" | "steady" | "fast";
  label: string;
  midpoint: number;
}

export const AI_SCENARIOS: { scenario: AiScenario; weight: number }[] = [
  { scenario: { id: "slow", label: "AI 확산이 더딘 세계", midpoint: 9 }, weight: 0.3 },
  { scenario: { id: "steady", label: "AI가 꾸준히 퍼지는 세계", midpoint: 5 }, weight: 0.45 },
  { scenario: { id: "fast", label: "AI가 급격히 퍼지는 세계", midpoint: 2.5 }, weight: 0.25 },
];

export interface Path {
  kind: PathKind;
  job: Job;
  fit: number;
  futureProof: number;
  transfer: number;
  reasons: string[];
}

export interface LifeEvent {
  year: number;
  age: number;
  text: string;
  tone: Tone;
}

export interface Life {
  id: number;
  income: number[];
  satisfaction: number[];
  events: LifeEvent[];
  outcome: Outcome;
  scenario: AiScenario;
  recoveredYear: number | null;
  hitByAi: boolean;
  ventured: boolean;
  cumulativeIncome: number;
  averageSatisfaction: number;
}

export interface Band {
  p10: number;
  p25: number;
  p50: number;
  p75: number;
  p90: number;
}

export interface PathResult {
  path: Path;
  lives: Life[];
  income: Band[];
  satisfaction: Band[];
  outcomes: Record<Outcome, number>;
  entryRate: number;
  recoveryRate: number;
  medianRecoveryYears: number | null;
  happyRate: number;
  aiHitRate: number;
  ventureRate: number;
  cumulativeMedian: number;
  representatives: { label: string; life: Life }[];
}

export interface Simulation {
  persona: Persona;
  baseline: Baseline;
  horizon: number;
  seed: number;
  stay: PathResult;
  paths: PathResult[];
  finalists: PathResult[];
}

export function horizonFor(age: number): number {
  return Math.round(clamp(70 - age, 10, 20));
}

export function aiLevel(scenario: AiScenario, year: number): number {
  return 1 / (1 + Math.exp(-(year - scenario.midpoint) / 2));
}

function pickScenario(rng: Rng): AiScenario {
  let roll = rng.next();
  for (const { scenario, weight } of AI_SCENARIOS) {
    roll -= weight;
    if (roll < 0) return scenario;
  }
  return AI_SCENARIOS[AI_SCENARIOS.length - 1].scenario;
}

const won = (manwon: number) => `${Math.round(manwon).toLocaleString("ko-KR")}만원`;

const LIFE_MOMENTS: { text: string; tone: Tone; satisfaction: number }[] = [
  { text: "결혼했다", tone: "up", satisfaction: 6 },
  { text: "아이가 태어났다", tone: "up", satisfaction: 5 },
  { text: "부모님 간병이 시작됐다", tone: "down", satisfaction: -8 },
  { text: "살던 동네를 떠나 이사했다", tone: "neutral", satisfaction: 0 },
  { text: "반려견을 입양했다", tone: "up", satisfaction: 4 },
  { text: "오랜 친구와 사이가 멀어졌다", tone: "down", satisfaction: -4 },
  { text: "건강검진에서 경고를 받고 생활을 바꿨다", tone: "neutral", satisfaction: -2 },
];

const ABROAD_MOMENTS: { text: string; tone: Tone; satisfaction: number }[] = [
  { text: "비자 갱신 때문에 몇 달을 마음 졸였다", tone: "down", satisfaction: -6 },
  { text: "현지 말이 편해지면서 친구가 생겼다", tone: "up", satisfaction: 6 },
  { text: "향수병이 심하게 와서 한국행 비행기를 검색했다", tone: "down", satisfaction: -5 },
  { text: "영주권 신청 자격이 생겼다", tone: "up", satisfaction: 5 },
];

interface Context {
  path: Path;
  grit: number;
  riskTaste: number;
  age: number;
  baseline: Baseline;
  horizon: number;
}

function stayJob(baseline: Baseline, age: number): Job {
  const c = baseline.currentJob;
  const scale = baseline.income / medianAnnualIncome(age);
  return {
    id: `stay-${c.id}`,
    name: c.employed ? c.name : "또래처럼 회사 취업",
    emoji: "🏢",
    alias: c.employed ? "지금 그대로의 나" : "평범하게 취업한 나",
    category: "지금 하는 일",
    summary: c.employed
      ? "새 길로 가지 않고 지금 하는 일을 그대로 이어가는 삶."
      : "새 길 대신 또래처럼 평범하게 회사에 들어가는 삶.",
    profile: c.profile,
    aiExposure: c.aiExposure,
    aiBoost: c.aiBoost,
    trainingYears: c.employed ? 0 : 1,
    trainingLabel: c.employed ? "" : "취업 준비",
    entryIncome: c.employed ? medianAnnualIncome(25) * scale * 0.9 : medianAnnualIncome(age) * 0.85,
    seniorIncome: c.employed ? medianAnnualIncome(42) * scale * 1.25 : medianAnnualIncome(42) * 1.1,
    volatility: c.volatility,
    stress: c.stress,
    meaning: c.meaning,
    physicalRisk: c.physicalRisk,
    difficulty: c.employed ? 0 : 0.3,
    rungs: c.rungs,
  };
}

export function simulateLife(ctx: Context, rng: Rng, id: number): Life {
  const { path, horizon, baseline } = ctx;
  const { job } = path;
  const previousIncome = baseline.income;
  const continuing = path.kind === "stay" && baseline.currentJob.employed;
  const ventureName = job.venture ?? "";
  const scenario = pickScenario(rng);
  const aptitude = clamp(path.fit + rng.normal(0, 0.12), 0.05, 1);
  const grit = clamp(ctx.grit + rng.normal(0, 0.15), 0.05, 1);
  const trainingYears = continuing
    ? 0
    : Math.max(1, Math.round(job.trainingYears * (1 - 0.35 * path.transfer) * (0.8 + rng.next() * 0.6)));
  const fallbackExposure = path.kind === "switch" ? baseline.currentJob.aiExposure : 0.35;
  const base = (s: number) => job.entryIncome + (job.seniorIncome - job.entryIncome) * Math.pow(s, 1.3);

  const income: number[] = [];
  const satisfaction: number[] = [];
  const events: LifeEvent[] = [];
  const usedMoments = new Set<string>();

  let skill = continuing ? clamp(0.2 + (ctx.age - 25) * 0.035, 0.15, 0.8) : 0.12 + 0.2 * path.transfer;
  const ceiling = Math.max(skill + 0.05, clamp(0.3 + 0.6 * aptitude + rng.normal(0, 0.15), 0.2, 1));
  let fortune = continuing
    ? (previousIncome / base(skill)) * Math.exp(rng.normal(0, 0.06))
    : Math.exp(rng.normal(-0.1, 0.55 * job.volatility));
  let state: Status = continuing ? "working" : "training";
  let rung = skill > 0.78 ? 2 : skill > 0.45 ? 1 : 0;
  let burnout = 0.2;
  let mood = continuing ? 40 + 25 * aptitude : 55 + 15 * aptitude;
  let ventureMultiplier = 1;
  let ventureAge = 0;
  let aiAdaptation = 1;
  let recessionLeft = 0;
  let lowMoodYears = 0;
  let yearsAbove = 0;
  let mentored = false;
  let struggled = false;
  let movedCompany = false;
  let fallbackIncome = previousIncome * (0.8 + rng.next() * 0.15);
  let recoveredYear: number | null = null;
  let hitByAi = false;
  let ventured = false;

  const log = (year: number, text: string, tone: Tone) => events.push({ year, age: ctx.age + year, text, tone });
  const moment = (pool: typeof LIFE_MOMENTS, year: number): number => {
    const picked = rng.pick(pool);
    if (usedMoments.has(picked.text)) return 0;
    usedMoments.add(picked.text);
    log(year, picked.text, picked.tone);
    return picked.satisfaction;
  };
  const leave = (year: number, earned: number, text: string, keep: number): Status => {
    fallbackIncome = Math.max(previousIncome * 0.6, earned * keep);
    log(year, text, "down");
    return "left";
  };

  if (continuing) {
    log(0, `${josa(job.rungs[rung], "으로/로")} ${josa(job.name, "을/를")} 계속하기로 했다. 연 ${won(previousIncome)}`, "neutral");
  } else if (path.kind === "stay") {
    log(0, "새 길 대신 취업 준비를 이어가기로 했다", "neutral");
  } else {
    const start = josa(job.trainingLabel, "을/를");
    log(
      0,
      baseline.basis === "entered"
        ? `${start} 시작했다. 연 ${won(previousIncome)}이던 수입이 거의 끊겼다`
        : `${start} 시작했다. 당분간 수입은 아르바이트가 전부다`,
      "neutral",
    );
    if (job.abroad) log(0, `짐을 싸서 ${josa(job.abroad, "으로/로")} 떠났다`, "neutral");
    if (path.transfer > 0.35) log(0, "예전 경력이 생각보다 쓸모 있어서 배우는 속도가 빨랐다", "up");
  }

  for (let y = 0; y < horizon; y++) {
    const age = ctx.age + y;
    const level = aiLevel(scenario, y);
    let shock = 1;
    let moodDelta = 0;

    if (state === "training" && y >= trainingYears) {
      state = "working";
      log(y, `${josa(job.rungs[0], "으로/로")} 첫 출근했다`, "up");
      moodDelta += 8;
    } else if (state === "training") {
      const dropout = job.difficulty * 0.22 * (1.4 - grit) * (1.3 - aptitude) + Math.max(0, age - 35) * 0.004;
      if (rng.chance(dropout)) {
        state = "gaveup";
        log(y, `${josa(job.trainingLabel, "을/를")} 끝내지 못하고 원래 하던 일로 돌아갔다`, "down");
        moodDelta -= 12;
      }
    }

    if (state === "training") {
      income.push(job.entryIncome * (0.15 + rng.next() * 0.15));
      mood = 0.6 * mood + 0.4 * (48 + 20 * aptitude - 6 * y) + rng.normal(0, 3);
      satisfaction.push(clamp(mood + moodDelta, 0, 100));
      continue;
    }

    if (state === "gaveup" || state === "left") {
      fallbackIncome *= (1.02 - 0.03 * fallbackExposure * level) * Math.exp(rng.normal(0, 0.05));
      income.push(fallbackIncome);
      mood = clamp(0.7 * mood + 0.3 * (46 + rng.normal(0, 8)) + moodDelta, 0, 100);
      satisfaction.push(mood);
      yearsAbove = fallbackIncome >= previousIncome ? yearsAbove + 1 : 0;
      if (recoveredYear === null && yearsAbove >= 2) recoveredYear = y;
      continue;
    }

    skill += (0.08 + 0.14 * aptitude) * Math.max(0, ceiling - skill) * (1 + 0.4 * job.aiBoost * level);

    if (!mentored && rng.chance(0.05)) {
      mentored = true;
      skill = Math.min(1, skill + 0.06);
      log(y, "좋은 선배를 만나 실력이 한 단계 올라갔다", "up");
      moodDelta += 3;
    }

    if (recessionLeft > 0) {
      recessionLeft--;
    } else if (rng.chance(0.07)) {
      recessionLeft = rng.int(1, 2);
      log(y, "경기 침체로 일감이 눈에 띄게 줄었다", "down");
      moodDelta -= 5;
    }
    const recession = recessionLeft > 0 ? 1 - 0.08 - 0.25 * job.volatility : 1;

    let aiLayoff = false;
    if (!hitByAi && level > 0.45 && rng.chance(job.aiExposure * 0.2)) {
      hitByAi = true;
      if (rng.chance(grit * 0.5 + job.aiBoost * 0.4)) {
        aiAdaptation = 1.12;
        skill = Math.min(1, skill + 0.05);
        log(
          y,
          continuing ? "회사에 AI가 들어왔을 때 누구보다 먼저 익혀 핵심 인력이 됐다" : "업계에 AI 도구가 쏟아졌지만 먼저 익혀 오히려 일이 늘었다",
          "up",
        );
        moodDelta += 4;
      } else if (continuing && rng.chance(0.35)) {
        aiLayoff = true;
      } else {
        aiAdaptation = 0.88;
        shock *= 0.55;
        log(
          y,
          continuing ? "AI 도입으로 팀이 절반으로 줄었다. 간신히 남았지만 연봉이 깎였다" : "AI가 일감을 빠르게 가져가며 수입이 크게 흔들렸다",
          "down",
        );
        moodDelta -= 15;
      }
    }

    if (continuing && !movedCompany && skill > 0.35 && rng.chance(0.05)) {
      movedCompany = true;
      fortune *= 1.1;
      log(y, "같은 업계 다른 회사로 옮기며 연봉을 올렸다", "up");
      moodDelta += 4;
    }

    if (job.venture && state === "working" && skill > 0.4 && rng.chance(0.015 + 0.045 * ctx.riskTaste)) {
      state = "venture";
      ventured = true;
      ventureMultiplier = 0.75;
      ventureAge = 0;
      log(y, `모아둔 돈으로 ${josa(ventureName, "을/를")} 열었다`, "neutral");
      moodDelta += 6;
    } else if (state === "venture") {
      ventureAge++;
      ventureMultiplier = clamp(ventureMultiplier * Math.exp(rng.normal(0.03, 0.1 + 0.3 * job.volatility)), 0.3, 2.2);
      const closes = (ventureMultiplier < 0.55 && rng.chance(0.5)) || (ventureAge <= 3 && rng.chance(0.1));
      if (closes) {
        state = "working";
        ventureMultiplier = 1;
        shock *= 0.4;
        log(y, `${josa(ventureName, "을/를")} 접었다. 빚을 정리하는 데 한참 걸렸다`, "down");
        moodDelta -= 18;
      } else if (ventureMultiplier > 1.6 && rng.chance(0.25)) {
        log(y, `${josa(ventureName, "이/가")} 입소문을 타며 자리 잡았다`, "up");
        moodDelta += 6;
      }
    }

    if (rng.chance(job.physicalRisk * 0.06)) {
      shock *= 0.65;
      burnout += 0.1;
      log(y, "현장에서 다쳐 몇 달을 쉬었다", "down");
      moodDelta -= 8;
    }

    burnout = Math.max(0, burnout + job.stress * 0.14 - 0.05 - 0.06 * grit + (state === "venture" ? 0.05 : 0));
    if (burnout > 1) {
      shock *= 0.55;
      burnout = 0.25;
      log(y, "번아웃이 와서 반년을 쉬었다", "down");
      moodDelta -= 10;
    }

    const thresholds = [0.45, 0.78];
    if (rung < 2 && skill > thresholds[rung]) {
      rung++;
      log(y, `${josa(job.rungs[rung], "으로/로")} 올라섰다`, "up");
      moodDelta += 5;
    }

    if (rng.chance(0.07)) moodDelta += moment(LIFE_MOMENTS, y);
    if (job.abroad && path.kind === "switch" && rng.chance(0.12)) moodDelta += moment(ABROAD_MOMENTS, y);

    const aging = age > 55 ? 1 - (age - 55) * 0.04 * job.physicalRisk : 1;
    const pressure = job.aiExposure * level * (0.6 - 0.4 * skill);
    const market = (1 + job.aiBoost * level * 0.25 - pressure) * recession;
    const noise = Math.exp(rng.normal(0, 0.06 + 0.2 * job.volatility));
    const earned = Math.max(300, base(skill) * fortune * market * aiAdaptation * ventureMultiplier * noise * shock * aging);
    income.push(earned);

    if (path.kind === "switch") {
      yearsAbove = earned >= previousIncome ? yearsAbove + 1 : 0;
      if (recoveredYear === null && yearsAbove >= 2) {
        recoveredYear = y;
        log(y, `2년 연속 예전 연봉을 넘기며 전직 전 수입을 되찾았다 (연 ${won(earned)})`, "up");
        moodDelta += 4;
      }
    }

    const incomeFeel = clamp(earned / previousIncome - 0.75, -0.5, 0.8);
    const familiarity = continuing ? 6 : 0;
    const target =
      22 + familiarity + 30 * aptitude + 25 * job.meaning + 14 * incomeFeel + 8 * skill - 18 * burnout - 8 * job.stress;
    mood = clamp(0.55 * mood + 0.45 * target + rng.normal(0, 4) + moodDelta, 0, 100);
    satisfaction.push(mood);

    if (!struggled && mood < 38) {
      struggled = true;
      log(y, continuing ? "이 일을 언제까지 할 수 있을지 처음으로 깊게 흔들렸다" : "이 길이 맞는지 처음으로 깊게 흔들렸다", "down");
    }
    lowMoodYears = mood < 38 ? lowMoodYears + 1 : 0;

    if (aiLayoff) {
      state = leave(y, earned, "AI 도입 구조조정으로 회사를 나왔다", 0.7);
      hitByAi = true;
    } else if (continuing && age >= 50 && rng.chance(0.012 + 0.03 * job.aiExposure)) {
      state = leave(y, earned, "희망퇴직 권유를 받고 회사를 나왔다", 0.65);
    } else if (lowMoodYears >= 2 && rng.chance(0.35 + (1 - grit) * 0.3)) {
      state = leave(y, earned, continuing ? "결국 지금 일을 그만두고 다른 일을 찾았다" : "버티다 결국 이 길을 접고 다른 일을 찾기로 했다", 0.9);
    }
  }

  const finalSatisfaction = satisfaction[satisfaction.length - 1];
  const finalIncome = income[income.length - 1];
  const outcome: Outcome =
    state === "gaveup"
      ? "gaveup"
      : state === "left"
        ? "switched"
        : finalSatisfaction >= 62 && finalIncome >= previousIncome * 0.85
          ? "thriving"
          : "settled";

  return {
    id,
    income,
    satisfaction,
    events,
    outcome,
    scenario,
    recoveredYear,
    hitByAi,
    ventured,
    cumulativeIncome: income.reduce((a, b) => a + b, 0),
    averageSatisfaction: satisfaction.reduce((a, b) => a + b, 0) / satisfaction.length,
  };
}

function quantile(sorted: number[], q: number): number {
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

function median(values: number[]): number {
  return quantile([...values].sort((a, b) => a - b), 0.5);
}

export function bands(series: number[][], horizon: number): Band[] {
  return Array.from({ length: horizon }, (_, y) => {
    const values = series.map((s) => s[y]).sort((a, b) => a - b);
    return {
      p10: quantile(values, 0.1),
      p25: quantile(values, 0.25),
      p50: quantile(values, 0.5),
      p75: quantile(values, 0.75),
      p90: quantile(values, 0.9),
    };
  });
}

function rankOf(values: number[]): number[] {
  const order = values.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
  const ranks = new Array<number>(values.length);
  order.forEach((o, rank) => (ranks[o.i] = rank / (values.length - 1 || 1)));
  return ranks;
}

function representatives(lives: Life[]): { label: string; life: Life }[] {
  const incomeRank = rankOf(lives.map((l) => l.cumulativeIncome));
  const moodRank = rankOf(lives.map((l) => l.averageSatisfaction));
  const ordered = lives
    .map((life, i) => ({ life, score: incomeRank[i] + moodRank[i] }))
    .sort((a, b) => a.score - b.score)
    .map((x) => x.life);
  const at = (q: number) => ordered[Math.round((ordered.length - 1) * q)];
  return [
    { label: "잘 풀린 삶 (상위 10%)", life: at(0.9) },
    { label: "보통의 삶 (중간)", life: at(0.5) },
    { label: "힘든 삶 (하위 10%)", life: at(0.1) },
  ];
}

function hashString(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function simulatePath(persona: Persona, path: Path, seed: number, runs = RUNS): PathResult {
  const vector = personaVector(persona);
  const horizon = horizonFor(persona.age);
  const ctx: Context = {
    path,
    grit: clamp(0.5 + 0.12 * dimensionScore(vector, "resilience")),
    riskTaste: clamp(0.5 + 0.12 * dimensionScore(vector, "risk")),
    age: persona.age,
    baseline: baselineOf(persona),
    horizon,
  };
  const rng = createRng(seed ^ hashString(path.job.id));
  const lives = Array.from({ length: runs }, (_, i) => simulateLife(ctx, rng, i + 1));

  const outcomes = Object.fromEntries(OUTCOME_ORDER.map((o) => [o, 0])) as Record<Outcome, number>;
  for (const life of lives) outcomes[life.outcome] += 1 / runs;

  const recoveries = lives
    .map((l) => l.recoveredYear)
    .filter((y): y is number => y !== null)
    .sort((a, b) => a - b);

  return {
    path,
    lives,
    income: bands(lives.map((l) => l.income), horizon),
    satisfaction: bands(lives.map((l) => l.satisfaction), horizon),
    outcomes,
    entryRate: lives.filter((l) => l.outcome !== "gaveup").length / runs,
    recoveryRate: recoveries.length / runs,
    medianRecoveryYears: recoveries.length ? quantile(recoveries, 0.5) + 1 : null,
    happyRate: lives.filter((l) => l.satisfaction[horizon - 1] >= 65).length / runs,
    aiHitRate: lives.filter((l) => l.hitByAi).length / runs,
    ventureRate: lives.filter((l) => l.ventured).length / runs,
    cumulativeMedian: median(lives.map((l) => l.cumulativeIncome)),
    representatives: representatives(lives),
  };
}

export function stayPath(persona: Persona): Path {
  const baseline = baselineOf(persona);
  const job = stayJob(baseline, persona.age);
  const vector = personaVector(persona);
  return {
    kind: "stay",
    job,
    fit: fitScore(vector, job.profile),
    futureProof: futureProofScore(job),
    transfer: 1,
    reasons: reasonsFor(vector, job.profile),
  };
}

export function finalistScore(result: PathResult, stay: PathResult): number {
  const { fit, futureProof } = result.path;
  const money = clamp(result.cumulativeMedian / stay.cumulativeMedian / 1.5);
  return fit * 0.4 + result.happyRate * 0.25 + result.entryRate * 0.1 + futureProof * 0.1 + money * 0.15;
}

export function simulate(persona: Persona, seed: number): Simulation {
  const stay = simulatePath(persona, stayPath(persona), seed);
  const paths = candidates(persona).map((c) =>
    simulatePath(persona, { kind: "switch", job: c.job, fit: c.fit, futureProof: c.futureProof, transfer: c.transfer, reasons: c.reasons }, seed),
  );
  const finalists = [...paths].sort((a, b) => finalistScore(b, stay) - finalistScore(a, stay)).slice(0, FINALISTS);
  return { persona, baseline: baselineOf(persona), horizon: horizonFor(persona.age), seed, stay, paths, finalists };
}
