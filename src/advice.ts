import type { Dimension } from "./data/dimensions";
import type { JobCategory } from "./data/jobs";
import { manwon, percent } from "./format";
import { josa } from "./josa";
import { personaVector, topDimension } from "./recommend";
import { RUNS, type PathResult, type Simulation } from "./simulate";

export interface Advice {
  headline: string;
  points: { title: string; body: string }[];
  signoff: string;
}

const QUIPS: Record<JobCategory, string> = {
  "돌봄·보건": "저는 손이 없어서 누군가의 등을 토닥여줄 수가 없어요. 이 분야는 당분간 확실히 사람 편입니다.",
  "기술·현장": "저는 천장 속 배관에 들어갈 몸이 없어요. 앞으로도 꽤 오래 그럴 예정입니다.",
  "음식·공예": "저는 레시피를 백만 개쯤 알지만 맛을 본 적은 한 번도 없어요. 혀와 손이 있는 쪽이 이깁니다.",
  "테크·AI": "저를 만드는 쪽으로 오시겠다고요? 환영합니다. 살살 다뤄주세요.",
  "창작·미디어": "저도 그림을 그리긴 하는데 가끔 손가락이 여섯 개예요. 취향과 맥락은 아직 사람이 한 수 위입니다.",
  "사람·비즈니스": "계약서는 제가 대신 써드릴 수 있어도 악수는 못 해요. 마지막 도장은 결국 사람 사이에서 찍힙니다.",
  "자연·모험": "저는 클라우드에만 살아서 진짜 구름은 본 적이 없어요. 바깥 일은 당신이 하셔야겠네요.",
  "해외에서 일하기": "저는 여권이 없어요. 비자 심사관도 저를 어떻게 분류할지 모를걸요. 국경을 넘는 일은 아직 사람 몫입니다.",
  "새로운 돈벌이": "돈 버는 방법은 생각보다 많아요. 저는 그중 어느 것도 통장이 없어서 못 하지만요.",
  "기후·에너지": "저는 전기를 엄청 먹는 쪽이라 할 말이 없네요. 그 전기를 만드는 사람이 되신다니 미리 감사드립니다.",
  "지금 하는 일": "지금 자리를 지키는 것도 선택이에요. 저는 매일 새로 태어나서 그런 끈기가 부럽습니다.",
};

const TRYOUTS: Record<JobCategory, string> = {
  "돌봄·보건": "병원이나 요양시설 자원봉사를 한 달 해보세요. 냄새, 야간, 감정 소모까지 겪어봐야 진짜 판단이 됩니다.",
  "기술·현장": "주말 기능 훈련 과정을 하나 듣거나, 현장 하루 견습을 부탁해보세요. 몸이 먼저 대답해줄 거예요.",
  "음식·공예": "원데이 클래스 말고 실제 주방이나 공방에서 2주만 일해보세요. 낭만과 노동의 비율을 알 수 있어요.",
  "테크·AI": "작은 사이드 프로젝트 하나를 끝까지 완성해보세요. 시작한 사람은 많아도 끝낸 사람은 드뭅니다.",
  "창작·미디어": "결과물 10개를 먼저 세상에 공개해보세요. 반응이 없어도 계속하고 싶다면 그게 적성입니다.",
  "사람·비즈니스": "현직자 세 명에게 커피를 사고 '가장 싫은 순간'을 물어보세요. 그 답을 견딜 수 있으면 해볼 만해요.",
  "자연·모험": "한 시즌 동안 주말에만 해보세요. 날씨 좋은 날 말고 비 오는 날이 진짜 시험입니다.",
  "해외에서 일하기": "휴가를 몰아서 그 나라에서 2주만 '살아'보세요. 여행 말고 장 보고 빨래하는 생활로요. 워킹홀리데이 나이 제한도 꼭 확인하세요.",
  "새로운 돈벌이": "회사를 그만두기 전에 부업으로 석 달만 돌려보세요. 첫 10만원을 버는 경험이 계획서 100장보다 많은 걸 알려줘요.",
  "기후·에너지": "관련 자격 과정 설명회나 현장 견학부터 가보세요. 보조금과 정책이 자주 바뀌니 최신 정보를 꼭 확인하세요.",
  "지금 하는 일": "지금 일에서 하기 싫은 업무 하나를 AI에게 넘겨보세요. 남는 시간에 뭘 하고 싶은지가 다음 힌트예요.",
};

const TRAIT_QUIPS: Partial<Record<Dimension, string>> = {
  analytic: "숫자를 좋아하시니 이 결과를 엑셀로 옮기고 싶으시죠. 표 만들기 전에 현직자부터 만나세요.",
  creative: "아이디어가 많은 분들은 시작은 빠른데 마무리가 약할 때가 있어요. 이번엔 하나만 끝까지 가보세요.",
  social: "사람 만나는 게 즐거우시다니, 이 결과 들고 현직자부터 만나러 가세요. 당신은 그게 제일 빠른 길이에요.",
  empathy: "남 마음을 잘 읽는 분은 자기 마음을 뒤로 미루기 쉬워요. 이번 결정은 당신 마음 먼저입니다.",
  physical: "몸 쓰는 게 개운하다니 부럽네요. 다만 무릎과 허리는 소모품이에요. 20년 뒤의 몸도 계획에 넣어주세요.",
  structure: "규칙이 편하신 분께 전직은 큰 혼돈이죠. 그래서 계획을 3개월 단위로 잘게 쪼개는 걸 추천해요.",
  risk: "모험을 즐기시니 결제 버튼부터 누르고 싶으실 수도 있어요. 딱 하루만 자고 일어나세요.",
  leadership: "이끄는 게 자연스러우시면 어디서 시작하든 결국 팀을 맡게 될 거예요. 처음 1년은 막내 역할을 즐겨보세요.",
  detail: "꼼꼼한 분은 준비만 하다 시간이 가기도 해요. 80% 준비됐으면 출발하셔도 됩니다.",
  communication: "말을 잘하시는 건 어느 직업에서든 연봉을 올려줘요. 새 분야에서도 그 무기는 그대로 가져가세요.",
  tech: "기계와 친하시니 AI도 결국 도구로 쓰실 분이에요. 겁먹을 쪽이 아니라 부릴 쪽입니다.",
  independence: "혼자 일할 때 잘되는 분은 1인 사업이 맞을 수도 있어요. 대신 외로움 관리 계획도 같이 세워주세요.",
  resilience: "끝을 보는 성격이시면 시뮬레이션보다 실제 결과가 더 좋을 확률이 높아요. 이건 진심입니다.",
  learning: "빨리 배우는 분은 지루함이 최대의 적이에요. 3년 뒤 다음 변신까지 염두에 두셔도 됩니다.",
  adventure: "낯선 나라가 궁금하시면 워킹홀리데이 나이 제한부터 확인하세요. 그 문은 생각보다 빨리 닫혀요.",
  nature: "자연이 좋으신 분은 일이 고돼도 버티는 힘이 있어요. 다만 겨울 수입 계획은 꼭 세워두세요.",
  language: "외국어가 재밌으시면 선택지가 지구 크기로 넓어져요. 이 결과에 없는 나라도 찾아보세요.",
  commerce: "돈 냄새를 맡는 감각은 어떤 직업에서든 부업이 됩니다. 본업과 부업을 같이 굴리는 길도 있어요.",
};

function steadiest(results: PathResult[]): PathResult {
  return [...results].sort(
    (a, b) => b.happyRate + b.recoveryRate + b.entryRate - (a.happyRate + a.recoveryRate + a.entryRate),
  )[0];
}

function boldest(results: PathResult[]): PathResult {
  const top = (r: PathResult) => r.income[r.income.length - 1].p90;
  return [...results].sort((a, b) => top(b) - top(a))[0];
}

export function adviseFor(sim: Simulation): Advice {
  const { persona, baseline, finalists, stay, horizon } = sim;
  const steady = steadiest(finalists);
  const bold = boldest(finalists);
  const steadyName = steady.path.job.name;
  const current = baseline.currentJob;
  const points: Advice["points"] = [];

  points.push({
    title: `현실적으로는 ${steadyName}`,
    body:
      `${steadyName}의 ${percent(steady.happyRate)}가 ${horizon}년 뒤에도 일에 꽤 만족했고, ` +
      `${percent(steady.entryRate)}가 준비 과정을 끝까지 마쳤어요. 마지막에 추천한 세 직업 중 가장 덜 흔들리는 길입니다.` +
      (bold !== steady
        ? ` 한 방을 노린다면 ${bold.path.job.name} 쪽이에요. 상위 10%는 연 ${manwon(bold.income[bold.income.length - 1].p90)}까지 갔지만, 그만큼 바닥도 깊었어요.`
        : ""),
  });

  const best = [...finalists].sort((a, b) => b.cumulativeMedian - a.cumulativeMedian)[0];
  const diff = best.cumulativeMedian / stay.cumulativeMedian - 1;
  const stayName = current.employed ? current.name : "평범한 취업";
  points.push({
    title: diff >= 0 ? "숫자로는 옮길 만해요" : "돈만 보면 지금 길도 나쁘지 않아요",
    body:
      diff >= 0
        ? `${horizon}년 누적 소득 중간값으로 보면 ${josa(best.path.job.name, "이/가")} ${josa(stayName, "을/를")} 계속할 때보다 ${percent(diff)} 많았어요. 준비 기간의 손해를 결국 메운다는 뜻이에요.`
        : `${horizon}년 누적 소득만 보면 ${josa(stayName, "이/가")} ${percent(-diff)} 더 벌었어요. 그래도 옮긴다면 이유는 돈보다 만족도여야 해요. 지금 길의 만족도 중간값은 ${Math.round(stay.satisfaction[horizon - 1].p50)}점, ${steadyName}은 ${Math.round(steady.satisfaction[horizon - 1].p50)}점이었어요.`,
  });

  const months = Math.max(6, Math.round(steady.path.job.trainingYears * 12));
  points.push({
    title: "통장부터 확인하세요",
    body:
      `준비 기간에는 수입이 평소의 15~30% 수준으로 떨어져요. ${steadyName} 기준으로 최소 ${months}개월치 생활비를 따로 떼어두고 시작하세요. ` +
      "돈이 바닥나서 포기한 사람이 실력이 부족해서 포기한 사람보다 많았습니다.",
  });

  if (current.employed && current.aiExposure >= 0.55) {
    points.push({
      title: "떠나기 전에 해볼 것 하나",
      body: `${josa(current.name, "은/는")} AI 영향을 크게 받는 편이에요. 지금 길을 계속한 ${RUNS}명 중 ${percent(stay.aiHitRate)}가 AI 격변을 겪었죠. 그런데 그 일에서 AI를 가장 잘 쓰는 사람이 되는 것도 전직만큼 강력한 선택이에요. 6개월만 그렇게 해보고 다시 오셔도 늦지 않아요.`,
    });
  } else if (current.employed && current.aiExposure <= 0.2) {
    points.push({
      title: "불안해서 떠나는 거라면",
      body: `${josa(current.name, "은/는")} AI가 쉽게 가져가기 어려운 일이에요. 지금 일이 싫어서가 아니라 막연한 불안 때문이라면, 한 번 더 생각해봐도 괜찮아요.`,
    });
  }

  if (baseline.basis === "median") {
    points.push({
      title: "연봉은 안 물어봤어요",
      body: `대신 ${persona.age}세 중위소득인 연 ${manwon(baseline.income)}을 기준으로 계산했어요. 실제 연봉이 이보다 높다면 예전 수입을 되찾는 데 이 화면보다 조금 더 걸린다고 보시면 돼요.`,
    });
  }

  points.push({ title: "결제하기 전에 맛보기", body: TRYOUTS[steady.path.job.category] });

  const trait = TRAIT_QUIPS[topDimension(personaVector(persona))];
  if (trait) points.push({ title: "당신에게 한마디", body: trait });

  return {
    headline: QUIPS[steady.path.job.category],
    points,
    signoff:
      `${((sim.paths.length + 1) * RUNS).toLocaleString("ko-KR")}번의 인생 중 몇 번이 꼬였다고 당신이 실패하는 건 아니에요. ` +
      "시뮬레이션은 운을 평균 낼 뿐, 당신이 얼마나 버틸지는 몰라요. 그건 저 같은 AI도 계산 못 합니다.",
  };
}
