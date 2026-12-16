import "./style.css";
import { decodeAnswers, encodeAnswers, personaOf, seedOf, type Answers } from "./answers";
import { JOBS } from "./data/jobs";
import { MEDIAN_SOURCE } from "./data/medianIncome";
import { QUESTIONS } from "./data/quiz";
import { RUNS, simulate } from "./simulate";
import { runQuiz } from "./ui/quiz";
import { renderResult } from "./ui/result";
import { verdictOf, type Verdict } from "./verdict";

const app = document.querySelector<HTMLDivElement>("#app")!;
const QUERY_KEY = "r";
const UNIVERSES = RUNS * 7;
let screen = 0;
let quizBack: (() => void) | null = null;
let popping = false;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const shuffled = <T,>(items: T[]) =>
  items
    .map((item) => ({ item, k: Math.random() }))
    .sort((a, b) => a.k - b.k)
    .map((x) => x.item);

function linkFor(code: string | null): string {
  const url = new URL(window.location.href);
  url.search = code ? `?${QUERY_KEY}=${code}` : "";
  url.hash = "";
  return url.toString();
}

function footer(): string {
  return `
    <footer class="method">
      <details>
        <summary>이거 어떻게 계산한 거예요?</summary>
        <ul>
          <li>답한 내용을 18가지 성향 점수로 바꿔, 전 세계 직업 ${JOBS.length}개와 얼마나 닮았는지 비교했어요. 서로 다른 분야에서 후보 6개를 골랐어요.</li>
          <li>지금 일을 계속하는 길과 후보 6개 길을 각각 가상의 당신 ${RUNS}명이 1년 단위로 20년씩 살아요. 재능·끈기·운이 조금씩 다르고, AI가 퍼지는 속도도 세계마다 달라요.</li>
          <li>해마다 숙련도, 경기, AI 압력, 번아웃, 창업, 이직, 희망퇴직, 해외 생활 같은 사건이 소득과 만족도를 바꿔요. 4컷 인생은 그중 실제로 시뮬레이션된 한 사람의 기록이에요.</li>
          <li>연봉은 묻지 않고 <a href="${MEDIAN_SOURCE.url}" target="_blank" rel="noopener">${MEDIAN_SOURCE.title}</a>의 나이별 중위소득을 썼어요.</li>
          <li>직업별 AI 노출도와 소득은 공개된 연구와 통계를 참고한 대략적인 가정이에요. 미래 예측이 아니라 재미로 봐주세요.</li>
        </ul>
      </details>
    </footer>`;
}

function landing() {
  screen++;
  quizBack = null;
  window.history.replaceState(null, "", linkFor(null));
  const row = () => {
    const items = shuffled(JOBS)
      .slice(0, 18)
      .map((j) => `<span>${j.emoji} ${j.alias}</span>`)
      .join("");
    return `<div class="track">${items}${items}</div>`;
  };
  app.innerHTML = `
    <section class="landing">
      <p class="eyebrow">AI 시대 생존 테스트</p>
      <h1>AI가 내 일을 뺏으면,<br />평행우주의 나는<br /><em>뭘 하고 있을까?</em></h1>
      <div class="marquee" aria-hidden="true">
        ${row()}${row()}${row()}
      </div>
      <button type="button" class="cta" id="start">내 평행우주 열어보기</button>
      <p class="meta">질문 ${QUESTIONS.length + 2}개 · 2분 · 평행우주 ${UNIVERSES.toLocaleString("ko-KR")}개 시뮬레이션<br />가입 없음, 아무것도 저장하지 않아요</p>
    </section>
    ${footer()}
  `;
  app.querySelector("#start")!.addEventListener("click", quiz);
}

function quiz() {
  screen++;
  window.history.replaceState(null, "", linkFor(null));
  window.history.pushState(null, "", linkFor(null));
  window.scrollTo(0, 0);
  quizBack = runQuiz(app, reveal, () => {
    quizBack = null;
    if (popping) landing();
    else window.history.back();
  });
}

function verdictFor(answers: Answers): { code: string; verdict: Verdict } {
  const code = encodeAnswers(answers);
  return { code, verdict: verdictOf(simulate(personaOf(answers), seedOf(code))) };
}

function reveal(answers: Answers) {
  const id = ++screen;
  quizBack = null;
  const { code, verdict } = verdictFor(answers);
  const hero = verdict.hero.path.job;
  const pool = shuffled(JOBS.filter((j) => j.id !== hero.id)).slice(0, 26);
  app.innerHTML = `
    <section class="loading" aria-live="polite">
      <p class="loading-title">평행우주 여는 중</p>
      <div class="slot"><p class="slot-emoji"></p><p class="slot-alias"></p></div>
      <p class="loading-count"><b>0</b> / ${UNIVERSES.toLocaleString("ko-KR")}번째 인생 사는 중</p>
    </section>
  `;
  const emoji = app.querySelector<HTMLElement>(".slot-emoji")!;
  const alias = app.querySelector<HTMLElement>(".slot-alias")!;
  const count = app.querySelector<HTMLElement>(".loading-count b")!;
  const frames = reducedMotion ? 1 : pool.length;
  let i = 0;
  const tick = () => {
    if (id !== screen) return;
    const job = i < frames - 1 ? pool[i] : hero;
    emoji.textContent = job.emoji;
    alias.textContent = job.alias;
    count.textContent = Math.round(((i + 1) / frames) * UNIVERSES).toLocaleString("ko-KR");
    i++;
    if (i < frames) {
      window.setTimeout(tick, 45 + (i / frames) ** 3 * 380);
      return;
    }
    app.querySelector(".slot")!.classList.add("landed");
    window.setTimeout(() => id === screen && result(code, verdict, false), reducedMotion ? 0 : 900);
  };
  tick();
}

function result(code: string, verdict: Verdict, shared: boolean) {
  screen++;
  const link = linkFor(code);
  window.history.replaceState(shared ? null : { own: true }, "", link);
  window.scrollTo(0, 0);
  renderResult(app, verdict, { shared, link, onRetry: quiz });
  app.insertAdjacentHTML("beforeend", footer());
}

function route() {
  const code = new URLSearchParams(window.location.search).get(QUERY_KEY);
  const answers = code ? decodeAnswers(code) : null;
  if (!answers) {
    landing();
    return;
  }
  const { code: canonical, verdict } = verdictFor(answers);
  result(canonical, verdict, window.history.state?.own !== true);
}

window.addEventListener("popstate", () => {
  const back = quizBack;
  if (!back) {
    route();
    return;
  }
  popping = true;
  back();
  popping = false;
  if (quizBack === back) window.history.pushState(null, "", linkFor(null));
});

route();
