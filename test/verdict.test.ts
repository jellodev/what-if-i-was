import { describe, expect, it } from "vitest";
import { personaOf, seedOf, encodeAnswers } from "../src/answers";
import { CURRENT_JOBS } from "../src/data/currentJobs";
import { JOBS } from "../src/data/jobs";
import { QUESTIONS } from "../src/data/quiz";
import { simulate, type LifeEvent } from "../src/simulate";
import { COMIC_PANELS, comicOf, verdictOf } from "../src/verdict";

const event = (year: number, tone: LifeEvent["tone"] = "neutral"): LifeEvent => ({ year, age: 30 + year, text: `e${year}`, tone });

describe("comicOf", () => {
  it("keeps short lives whole", () => {
    const events = [event(0), event(3)];
    expect(comicOf(events)).toEqual(events);
  });

  it("prefers good news in between when there is enough of it", () => {
    const events = [event(0), event(1, "up"), event(2, "down"), event(4, "up"), event(5, "up"), event(9)];
    expect(comicOf(events).map((e) => e.year)).toEqual([0, 1, 5, 9]);
  });

  it("keeps the first and last event and falls back to turning points in between", () => {
    const events = [event(0), event(1), event(2, "up"), event(3), event(5, "down"), event(6), event(9)];
    expect(comicOf(events).map((e) => e.year)).toEqual([0, 2, 5, 9]);
  });

  it("stays in chronological order without duplicates", () => {
    const events = Array.from({ length: 12 }, (_, i) => event(i, i % 3 === 0 ? "up" : "neutral"));
    const years = comicOf(events).map((e) => e.year);
    expect(years).toHaveLength(COMIC_PANELS);
    expect([...years].sort((a, b) => a - b)).toEqual(years);
    expect(new Set(years).size).toBe(years.length);
  });
});

describe("verdictOf", () => {
  it("gives every job a share-card emoji and alias", () => {
    for (const job of JOBS) {
      expect(job.emoji.length).toBeGreaterThan(0);
      expect(job.alias.length).toBeGreaterThan(0);
    }
    expect(new Set(JOBS.map((j) => j.alias)).size).toBe(JOBS.length);
  });

  it("fills every card field for each current job", () => {
    CURRENT_JOBS.forEach((_, job) => {
      const answers = { job, age: job % 7, picks: QUESTIONS.map((_, i) => (i + job) % 4) };
      const code = encodeAnswers(answers);
      const v = verdictOf(simulate(personaOf(answers), seedOf(code)));
      expect(v.hero.path.kind).toBe("switch");
      expect(v.others).toHaveLength(2);
      expect(v.keywords).toHaveLength(3);
      expect(v.comic.length).toBeGreaterThanOrEqual(2);
      expect(v.comic.length).toBeLessThanOrEqual(COMIC_PANELS);
      expect(v.comic.every((e) => v.comicLife.events.includes(e))).toBe(true);
      expect(v.worstLife.events).toContain(v.worst);
      expect(Number.isFinite(v.moneyDiff)).toBe(true);
      expect(v.aiRisk).toBeGreaterThanOrEqual(0);
      expect(v.aiRisk).toBeLessThanOrEqual(1);
    });
  });

  it("gives a friend the same result from the same share code", () => {
    const answers = { job: 0, age: 2, picks: QUESTIONS.map(() => 1) };
    const code = encodeAnswers(answers);
    const a = verdictOf(simulate(personaOf(answers), seedOf(code)));
    const b = verdictOf(simulate(personaOf(answers), seedOf(code)));
    expect(b.hero.path.job.id).toBe(a.hero.path.job.id);
    expect(b.comic).toEqual(a.comic);
  });
});
