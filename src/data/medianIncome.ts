export const MEDIAN_SOURCE = {
  title: "국가데이터처 「2024년 임금근로일자리 소득(보수) 결과」 (2026.2.23 발표)",
  url: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156745446",
  note: "2024년 12월 기준 연령별 월 중위소득에 연 3.5% 상승을 2년 반영한 2026년 추정치",
};

const MONTHLY_MEDIAN_2024: { from: number; value: number }[] = [
  { from: 20, value: 210 },
  { from: 25, value: 284 },
  { from: 30, value: 333 },
  { from: 35, value: 372 },
  { from: 40, value: 389 },
  { from: 45, value: 368 },
  { from: 50, value: 324 },
  { from: 55, value: 287 },
  { from: 60, value: 230 },
  { from: 65, value: 200 },
];

const GROWTH_TO_2026 = 1.035 ** 2;

export function medianAnnualIncome(age: number): number {
  const points = MONTHLY_MEDIAN_2024.map((b) => ({ age: b.from + 2, value: b.value }));
  let monthly: number;
  if (age <= points[0].age) monthly = points[0].value;
  else if (age >= points[points.length - 1].age) monthly = points[points.length - 1].value;
  else {
    const k = points.findIndex((p) => p.age > age);
    const lo = points[k - 1];
    const hi = points[k];
    monthly = lo.value + ((hi.value - lo.value) * (age - lo.age)) / (hi.age - lo.age);
  }
  return Math.round((monthly * 12 * GROWTH_TO_2026) / 10) * 10;
}
