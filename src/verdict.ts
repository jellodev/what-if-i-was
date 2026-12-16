import { adviseFor, type Advice } from "./advice";
import { DIMENSIONS } from "./data/dimensions";
import { DIMENSION_LABEL, personaVector } from "./recommend";
import { RUNS, type Life, type LifeEvent, type PathResult, type Simulation } from "./simulate";

export const COMIC_PANELS = 4;

export interface Verdict {
  sim: Simulation;
  hero: PathResult;
  others: PathResult[];
  aiRisk: number;
  happy: number;
  stayHappy: number;
  moneyDiff: number;
  keywords: string[];
  comicLife: Life;
  comic: LifeEvent[];
  worstLife: Life;
  worst: LifeEvent;
  advice: Advice;
}

export function comicOf(events: LifeEvent[], panels = COMIC_PANELS): LifeEvent[] {
  if (events.length <= panels) return events;
  const inner = events.slice(1, -1);
  const need = panels - 2;
  const ups = inner.filter((e) => e.tone === "up");
  const lively = inner.filter((e) => e.tone !== "neutral");
  const middle = ups.length >= need ? ups : lively.length >= need ? lively : inner;
  const picks = Array.from({ length: need }, (_, i) => middle[Math.round(((i + 1) * (middle.length + 1)) / (need + 1)) - 1]);
  return [events[0], ...picks, events[events.length - 1]];
}

function lowPoint(life: Life): LifeEvent {
  return life.events.find((e) => e.tone === "down") ?? life.events[life.events.length - 1];
}

export function verdictOf(sim: Simulation): Verdict {
  const [hero, ...others] = sim.finalists;
  const vector = personaVector(sim.persona);
  const comicLife = hero.representatives[0].life;
  const worstLife = hero.representatives[hero.representatives.length - 1].life;
  return {
    sim,
    hero,
    others,
    aiRisk: sim.stay.aiHitRate,
    happy: Math.round(hero.happyRate * RUNS),
    stayHappy: Math.round(sim.stay.happyRate * RUNS),
    moneyDiff: hero.cumulativeMedian / sim.stay.cumulativeMedian - 1,
    keywords: [...DIMENSIONS]
      .sort((a, b) => vector[b] - vector[a])
      .slice(0, 3)
      .map((d) => DIMENSION_LABEL[d]),
    comicLife,
    comic: comicOf(comicLife.events),
    worstLife,
    worst: lowPoint(worstLife),
    advice: adviseFor(sim),
  };
}
