export interface Choice {
  text: string;
  traits: string[];
}

export interface Question {
  scene: string;
  text: string;
  choices: Choice[];
}

export const AGE_CHOICES: { text: string; age: number }[] = [
  { text: "20대 초반", age: 22 },
  { text: "20대 후반", age: 27 },
  { text: "30대 초반", age: 32 },
  { text: "30대 후반", age: 37 },
  { text: "40대 초반", age: 42 },
  { text: "40대 후반", age: 47 },
  { text: "50대 이상", age: 54 },
];

export const QUESTIONS: Question[] = [
  {
    scene: "📢",
    text: "월요일 아침, 사내 공지가 떴다.\n'다음 달부터 업무에 AI를 도입합니다'",
    choices: [
      { text: "오 재밌겠는데? 일단 제일 먼저 써본다", traits: ["fastlearn", "change"] },
      { text: "조용히 이력서 파일을 연다", traits: ["freedom", "brand"] },
      { text: "AI가 못 하는 거 찾는다. 사람 상대는 못 하겠지", traits: ["energized", "readfeel"] },
      { text: "AI 고장 나면 고치는 사람이 되겠다", traits: ["fixing", "machines"] },
    ],
  },
  {
    scene: "🏝️",
    text: "갑자기 1년짜리 유급 휴가가 생겼다.\n당신은?",
    choices: [
      { text: "해외 한 달 살기 × 12번", traits: ["travel", "cultures"] },
      { text: "공방 등록해서 뭐라도 만든다", traits: ["handmade", "drawing"] },
      { text: "자격증 3개 따고 돌아온다", traits: ["grit", "deepdive"] },
      { text: "유튜브 채널부터 판다", traits: ["fame", "stage"] },
    ],
  },
  {
    scene: "💬",
    text: "친구 단톡방에서\n당신의 포지션은?",
    choices: [
      { text: "약속 잡고 맛집 예약하는 총무", traits: ["lead", "hosting"] },
      { text: "새벽 2시 고민 상담소", traits: ["readfeel", "care"] },
      { text: "짤 공장장", traits: ["story", "trends"] },
      { text: "읽고 조용히 사라지는 사람", traits: ["alone", "calm"] },
    ],
  },
  {
    scene: "🏜️",
    text: "무인도에 딱 하나만\n가져갈 수 있다면?",
    choices: [
      { text: "공구 세트. 집부터 짓는다", traits: ["fixing", "body"] },
      { text: "노트북 (와이파이 된다는 가정)", traits: ["numbers", "puzzle"] },
      { text: "낚싯대", traits: ["ocean", "outdoor"] },
      { text: "우리 집 강아지", traits: ["animals", "care"] },
    ],
  },
  {
    scene: "💸",
    text: "돈 버는 방식을\n딱 하나만 고른다면?",
    choices: [
      { text: "매달 25일, 따박따박", traits: ["stable", "rules"] },
      { text: "터지면 대박, 아니면 쪽박", traits: ["money", "thrill"] },
      { text: "몸 쓴 만큼 정직하게", traits: ["repeat", "body"] },
      { text: "좋아하는 일로 적당히", traits: ["legacy", "freedom"] },
    ],
  },
  {
    scene: "☀️",
    text: "주말 오후,\n진짜 행복한 순간은?",
    choices: [
      { text: "산이든 바다든 밖에 있을 때", traits: ["naturelove", "outdoor"] },
      { text: "맛있는 걸 만들어 먹일 때", traits: ["food", "hosting"] },
      { text: "방에서 뭔가에 꽂혀 파고들 때", traits: ["deepdive", "night"] },
      { text: "사람 북적이는 데 있을 때", traits: ["energized", "stage"] },
    ],
  },
  {
    scene: "🗓️",
    text: "지루한 회의 시간,\n당신은 뭘 하고 있나?",
    choices: [
      { text: "정신 차려 보니 회의를 진행 중", traits: ["lead", "persuade"] },
      { text: "숫자로 조용히 반박 중", traits: ["numbers", "careful"] },
      { text: "회의록에 낙서 중", traits: ["drawing", "ideas"] },
      { text: "누가 기분 상했는지 눈치 보는 중", traits: ["readfeel", "teach"] },
    ],
  },
  {
    scene: "🛫",
    text: "외국에서 살 수 있다면?",
    choices: [
      { text: "당장. 짐은 이미 쌌다", traits: ["travel", "languages"] },
      { text: "한 1~2년은 재밌을 듯", traits: ["cultures", "change"] },
      { text: "김치찌개 없인 못 산다", traits: ["stable", "food"] },
      { text: "사람 없는 북쪽 끝 오두막", traits: ["thrill", "naturelove"] },
    ],
  },
  {
    scene: "🧐",
    text: "다음 중 '오 이거 재밌겠다'\n싶은 건?",
    choices: [
      { text: "오래된 시계 분해하기", traits: ["fixing", "careful"] },
      { text: "향수 냄새 구분하기", traits: ["senses", "aesthetic"] },
      { text: "중고 명품 진짜·가짜 가리기", traits: ["collect", "money"] },
      { text: "포클레인 같은 거대한 기계 몰기", traits: ["machines", "thrill"] },
    ],
  },
  {
    scene: "⏰",
    text: "마감 하루 전,\n당신의 상태는?",
    choices: [
      { text: "이미 끝내놨다", traits: ["careful", "rules"] },
      { text: "이제 시작. 그래도 해낸다", traits: ["deadline", "calm"] },
      { text: "아이디어만 100개", traits: ["ideas", "story"] },
      { text: "옆자리 동료 거 도와주는 중", traits: ["care", "teach"] },
    ],
  },
  {
    scene: "📛",
    text: "누가 당신을 이렇게 불러주면\n제일 기분 좋다",
    choices: [
      { text: "\"장인\"", traits: ["legacy", "handmade"] },
      { text: "\"인플루언서\"", traits: ["fame", "trends"] },
      { text: "\"사장님\"", traits: ["brand", "money"] },
      { text: "\"선생님\"", traits: ["teach", "society"] },
    ],
  },
  {
    scene: "🔮",
    text: "20년 뒤,\n당신이 바라는 하루는?",
    choices: [
      { text: "바닷가 마을에서 느긋하게", traits: ["ocean", "freedom"] },
      { text: "도시 한복판에서 바쁘게", traits: ["change", "energized"] },
      { text: "내 작업실에서 조용히", traits: ["alone", "aesthetic"] },
      { text: "도움이 필요한 어딘가에서", traits: ["society", "cultures"] },
    ],
  },
];
