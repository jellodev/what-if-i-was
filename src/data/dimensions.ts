export const DIMENSIONS = [
  "analytic",
  "creative",
  "social",
  "empathy",
  "physical",
  "structure",
  "risk",
  "leadership",
  "detail",
  "communication",
  "tech",
  "independence",
  "resilience",
  "learning",
  "adventure",
  "nature",
  "language",
  "commerce",
] as const;

export type Dimension = (typeof DIMENSIONS)[number];

export type Profile = Partial<Record<Dimension, number>>;

export type Vector = Record<Dimension, number>;

export function emptyVector(): Vector {
  return Object.fromEntries(DIMENSIONS.map((d) => [d, 0])) as Vector;
}

export function addProfile(target: Vector, profile: Profile, weight = 1): Vector {
  for (const d of DIMENSIONS) target[d] += (profile[d] ?? 0) * weight;
  return target;
}
