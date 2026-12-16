import type { Profile } from "./dimensions";

export type TraitGroup = "생각하는 방식" | "사람과 함께" | "손과 감각" | "일하는 태도" | "원하는 삶" | "세상과 자연";

export interface Trait {
  id: string;
  label: string;
  group: TraitGroup;
  profile: Profile;
}

export const TRAITS: Trait[] = [
  { id: "numbers", label: "숫자와 데이터가 편하다", group: "생각하는 방식", profile: { analytic: 2, detail: 0.5 } },
  { id: "puzzle", label: "문제 풀이를 퍼즐처럼 즐긴다", group: "생각하는 방식", profile: { analytic: 1.5, tech: 1 } },
  { id: "ideas", label: "새로운 아이디어가 자꾸 떠오른다", group: "생각하는 방식", profile: { creative: 2, learning: 0.5 } },
  { id: "deepdive", label: "하나를 깊게 파고든다", group: "생각하는 방식", profile: { independence: 1.5, analytic: 1, detail: 0.5 } },
  { id: "aesthetic", label: "아름다운 것에 예민하다", group: "생각하는 방식", profile: { creative: 1.5, detail: 1 } },
  { id: "story", label: "이야기를 지어내는 게 좋다", group: "생각하는 방식", profile: { creative: 1.5, communication: 1 } },
  { id: "fastlearn", label: "새 기술을 빨리 익힌다", group: "생각하는 방식", profile: { learning: 2, tech: 1 } },
  { id: "trends", label: "유행을 남보다 먼저 알아챈다", group: "생각하는 방식", profile: { commerce: 1, creative: 0.5, communication: 0.5, learning: 0.5 } },

  { id: "energized", label: "사람을 만나면 에너지가 찬다", group: "사람과 함께", profile: { social: 2, communication: 0.5 } },
  { id: "readfeel", label: "남의 감정을 잘 읽는다", group: "사람과 함께", profile: { empathy: 2, social: 0.5 } },
  { id: "teach", label: "가르치고 설명하는 게 즐겁다", group: "사람과 함께", profile: { communication: 1.5, empathy: 1 } },
  { id: "care", label: "누군가를 돌볼 때 보람을 느낀다", group: "사람과 함께", profile: { empathy: 2, resilience: 0.5 } },
  { id: "persuade", label: "말이나 글로 설득을 잘한다", group: "사람과 함께", profile: { communication: 2, leadership: 0.5 } },
  { id: "lead", label: "팀을 이끄는 게 자연스럽다", group: "사람과 함께", profile: { leadership: 2, social: 0.5 } },
  { id: "stage", label: "무대나 카메라 앞에서 떨지 않는다", group: "사람과 함께", profile: { communication: 1.5, risk: 0.5, social: 0.5 } },
  { id: "hosting", label: "손님을 맞고 대접하는 게 즐겁다", group: "사람과 함께", profile: { social: 1, empathy: 1, commerce: 0.5 } },

  { id: "handmade", label: "손으로 뭔가 만드는 게 좋다", group: "손과 감각", profile: { physical: 1, creative: 1, detail: 1 } },
  { id: "body", label: "몸을 쓰는 일이 개운하다", group: "손과 감각", profile: { physical: 2, resilience: 0.5 } },
  { id: "machines", label: "기계와 도구 다루기가 재밌다", group: "손과 감각", profile: { tech: 1.5, physical: 1 } },
  { id: "fixing", label: "고장 난 걸 고치면 뿌듯하다", group: "손과 감각", profile: { tech: 1.5, detail: 1 } },
  { id: "food", label: "음식과 요리에 진심이다", group: "손과 감각", profile: { creative: 1, physical: 0.5, detail: 0.5, commerce: 0.5 } },
  { id: "senses", label: "맛, 향, 소리의 차이를 잘 느낀다", group: "손과 감각", profile: { detail: 1.5, creative: 0.5 } },
  { id: "drawing", label: "그림이나 디자인 감각이 있다", group: "손과 감각", profile: { creative: 2, detail: 0.5 } },
  { id: "collect", label: "물건의 진짜 가치를 알아본다", group: "손과 감각", profile: { detail: 1, commerce: 1.5 } },

  { id: "careful", label: "꼼꼼하다는 말을 자주 듣는다", group: "일하는 태도", profile: { detail: 2, structure: 0.5 } },
  { id: "rules", label: "정해진 규칙과 절차가 편하다", group: "일하는 태도", profile: { structure: 2 } },
  { id: "repeat", label: "반복 작업도 지루하지 않다", group: "일하는 태도", profile: { structure: 1, detail: 1, resilience: 0.5 } },
  { id: "deadline", label: "마감 압박에 강하다", group: "일하는 태도", profile: { resilience: 1.5, risk: 0.5 } },
  { id: "grit", label: "한번 시작하면 끝을 본다", group: "일하는 태도", profile: { resilience: 2 } },
  { id: "alone", label: "혼자 일할 때 가장 잘된다", group: "일하는 태도", profile: { independence: 2 } },
  { id: "calm", label: "정신없는 현장에서 오히려 침착하다", group: "일하는 태도", profile: { resilience: 1.5, leadership: 0.5 } },
  { id: "night", label: "남들과 다른 시간에 일해도 괜찮다", group: "일하는 태도", profile: { independence: 1, resilience: 0.5, adventure: 0.5 } },

  { id: "change", label: "변화와 새로움을 즐긴다", group: "원하는 삶", profile: { risk: 1, learning: 1, adventure: 0.5 } },
  { id: "stable", label: "안정적인 월급이 제일 중요하다", group: "원하는 삶", profile: { structure: 1.5, risk: -1.5 } },
  { id: "brand", label: "내 이름으로 뭔가 하고 싶다", group: "원하는 삶", profile: { risk: 1, creative: 1, independence: 0.5 } },
  { id: "society", label: "세상에 도움이 되는 일을 원한다", group: "원하는 삶", profile: { empathy: 1, communication: 0.5, resilience: 0.5 } },
  { id: "money", label: "돈 냄새를 잘 맡는다", group: "원하는 삶", profile: { commerce: 2, risk: 0.5 } },
  { id: "freedom", label: "출퇴근 없는 삶을 원한다", group: "원하는 삶", profile: { independence: 1.5, risk: 0.5 } },
  { id: "legacy", label: "오래 남는 것을 만들고 싶다", group: "원하는 삶", profile: { detail: 1, creative: 1, resilience: 0.5 } },
  { id: "fame", label: "많은 사람에게 알려지고 싶다", group: "원하는 삶", profile: { communication: 1, risk: 1, creative: 0.5 } },

  { id: "outdoor", label: "실내보다 야외가 좋다", group: "세상과 자연", profile: { nature: 1, physical: 1 } },
  { id: "naturelove", label: "자연 속에 있을 때 가장 나답다", group: "세상과 자연", profile: { nature: 2, independence: 0.5 } },
  { id: "animals", label: "동물과 금방 친해진다", group: "세상과 자연", profile: { nature: 1, empathy: 1 } },
  { id: "travel", label: "낯선 나라에서 살아보고 싶다", group: "세상과 자연", profile: { adventure: 2, language: 0.5 } },
  { id: "languages", label: "외국어 배우는 게 재밌다", group: "세상과 자연", profile: { language: 2, learning: 0.5 } },
  { id: "cultures", label: "다른 문화권 사람들과 잘 어울린다", group: "세상과 자연", profile: { language: 1, social: 1, adventure: 0.5 } },
  { id: "thrill", label: "높은 곳, 빠른 것, 아슬아슬한 것에 끌린다", group: "세상과 자연", profile: { adventure: 1.5, risk: 1, physical: 0.5 } },
  { id: "ocean", label: "바다와 물이 편하다", group: "세상과 자연", profile: { nature: 1, adventure: 1, physical: 0.5 } },
];
