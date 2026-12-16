import type { Profile } from "./dimensions";

export interface CurrentJob {
  id: string;
  name: string;
  profile: Profile;
  aiExposure: number;
  aiBoost: number;
  volatility: number;
  stress: number;
  meaning: number;
  physicalRisk: number;
  rungs: [string, string, string];
  employed: boolean;
}

export const CURRENT_JOBS: CurrentJob[] = [
  {
    id: "office", name: "일반 사무·행정", profile: { structure: 1.5, detail: 1, communication: 0.5 },
    aiExposure: 0.65, aiBoost: 0.35, volatility: 0.1, stress: 0.5, meaning: 0.45, physicalRisk: 0,
    rungs: ["사원", "과장", "팀장"], employed: true,
  },
  {
    id: "developer", name: "소프트웨어 개발", profile: { tech: 2, analytic: 1.5, learning: 1 },
    aiExposure: 0.5, aiBoost: 0.8, volatility: 0.2, stress: 0.6, meaning: 0.6, physicalRisk: 0,
    rungs: ["주니어 개발자", "시니어 개발자", "테크 리드"], employed: true,
  },
  {
    id: "designer", name: "디자인", profile: { creative: 2, detail: 1, tech: 0.5 },
    aiExposure: 0.55, aiBoost: 0.5, volatility: 0.25, stress: 0.55, meaning: 0.65, physicalRisk: 0,
    rungs: ["디자이너", "시니어 디자이너", "디자인 리드"], employed: true,
  },
  {
    id: "marketing", name: "마케팅·기획", profile: { creative: 1, communication: 1.5, analytic: 0.5, commerce: 0.5 },
    aiExposure: 0.55, aiBoost: 0.5, volatility: 0.2, stress: 0.6, meaning: 0.5, physicalRisk: 0,
    rungs: ["마케터", "시니어 마케터", "마케팅 팀장"], employed: true,
  },
  {
    id: "sales", name: "영업", profile: { communication: 2, social: 1.5, commerce: 1 },
    aiExposure: 0.3, aiBoost: 0.45, volatility: 0.35, stress: 0.65, meaning: 0.45, physicalRisk: 0,
    rungs: ["영업 사원", "영업 과장", "영업 팀장"], employed: true,
  },
  {
    id: "finance", name: "회계·재무·금융", profile: { analytic: 2, detail: 1.5, structure: 1 },
    aiExposure: 0.6, aiBoost: 0.45, volatility: 0.15, stress: 0.6, meaning: 0.45, physicalRisk: 0,
    rungs: ["담당자", "과장", "재무 팀장"], employed: true,
  },
  {
    id: "support", name: "고객 상담", profile: { empathy: 1, communication: 1.5, resilience: 1 },
    aiExposure: 0.75, aiBoost: 0.25, volatility: 0.1, stress: 0.7, meaning: 0.4, physicalRisk: 0,
    rungs: ["상담원", "선임 상담원", "상담 센터 매니저"], employed: true,
  },
  {
    id: "teacher", name: "교육·강사", profile: { communication: 2, empathy: 1, leadership: 0.5 },
    aiExposure: 0.35, aiBoost: 0.4, volatility: 0.15, stress: 0.55, meaning: 0.75, physicalRisk: 0,
    rungs: ["강사", "선임 강사", "교육 책임자"], employed: true,
  },
  {
    id: "medical", name: "의료·보건", profile: { empathy: 1.5, detail: 1, resilience: 1, physical: 0.5 },
    aiExposure: 0.15, aiBoost: 0.3, volatility: 0.08, stress: 0.75, meaning: 0.8, physicalRisk: 0.15,
    rungs: ["실무자", "책임자", "부서장"], employed: true,
  },
  {
    id: "research", name: "연구·분석", profile: { analytic: 2, learning: 1.5, independence: 1 },
    aiExposure: 0.5, aiBoost: 0.6, volatility: 0.15, stress: 0.55, meaning: 0.65, physicalRisk: 0,
    rungs: ["연구원", "선임 연구원", "책임 연구원"], employed: true,
  },
  {
    id: "media", name: "콘텐츠·미디어·글", profile: { creative: 1.5, communication: 2 },
    aiExposure: 0.65, aiBoost: 0.45, volatility: 0.35, stress: 0.6, meaning: 0.65, physicalRisk: 0,
    rungs: ["에디터", "시니어 에디터", "편집장"], employed: true,
  },
  {
    id: "public", name: "공무원·공공기관", profile: { structure: 2, detail: 1, communication: 0.5 },
    aiExposure: 0.45, aiBoost: 0.3, volatility: 0.03, stress: 0.45, meaning: 0.55, physicalRisk: 0,
    rungs: ["주무관", "팀장", "과장"], employed: true,
  },
  {
    id: "production", name: "생산·제조", profile: { physical: 1.5, tech: 1, structure: 1 },
    aiExposure: 0.3, aiBoost: 0.25, volatility: 0.15, stress: 0.55, meaning: 0.45, physicalRisk: 0.35,
    rungs: ["작업자", "조장", "반장"], employed: true,
  },
  {
    id: "construction", name: "건설·현장", profile: { physical: 2, tech: 1, leadership: 0.5 },
    aiExposure: 0.1, aiBoost: 0.2, volatility: 0.3, stress: 0.6, meaning: 0.5, physicalRisk: 0.5,
    rungs: ["기능공", "반장", "현장 소장"], employed: true,
  },
  {
    id: "service", name: "서비스·판매", profile: { social: 1.5, empathy: 1, physical: 0.5 },
    aiExposure: 0.3, aiBoost: 0.2, volatility: 0.2, stress: 0.6, meaning: 0.45, physicalRisk: 0.1,
    rungs: ["직원", "매니저", "점장"], employed: true,
  },
  {
    id: "transport", name: "운송·배달", profile: { physical: 1, independence: 1.5, resilience: 0.5 },
    aiExposure: 0.35, aiBoost: 0.15, volatility: 0.3, stress: 0.55, meaning: 0.4, physicalRisk: 0.4,
    rungs: ["기사", "베테랑 기사", "운송 팀장"], employed: true,
  },
  {
    id: "selfemployed", name: "자영업", profile: { risk: 1.5, leadership: 1, social: 1, commerce: 1 },
    aiExposure: 0.3, aiBoost: 0.3, volatility: 0.55, stress: 0.7, meaning: 0.6, physicalRisk: 0.1,
    rungs: ["사장", "단골 많은 사장", "가게 두 곳 사장"], employed: true,
  },
  {
    id: "student", name: "학생·취업 준비", profile: {},
    aiExposure: 0.45, aiBoost: 0.4, volatility: 0.2, stress: 0.55, meaning: 0.5, physicalRisk: 0,
    rungs: ["신입 사원", "대리", "팀장"], employed: false,
  },
  {
    id: "other", name: "기타", profile: {},
    aiExposure: 0.35, aiBoost: 0.3, volatility: 0.2, stress: 0.55, meaning: 0.5, physicalRisk: 0.1,
    rungs: ["실무자", "선임", "책임자"], employed: true,
  },
];

export function findCurrentJob(id: string | null): CurrentJob {
  return CURRENT_JOBS.find((j) => j.id === id) ?? CURRENT_JOBS[CURRENT_JOBS.length - 1];
}
