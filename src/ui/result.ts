import { RUNS, START_YEAR, type PathResult } from "../simulate";
import type { Verdict } from "../verdict";
import { storyImage } from "./storyImage";
import { GRADIENT, signed } from "./theme";

interface Shareable {
  file: File;
  dataUrl: string;
}

function asShareable(blob: Blob): Promise<Shareable> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ file: new File([blob], "parallel-me.png", { type: "image/png" }), dataUrl: String(reader.result) });
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export interface ResultOptions {
  shared: boolean;
  link: string;
  onRetry(): void;
}

function mini(r: PathResult, label: string): string {
  const { job } = r.path;
  const [from, to] = GRADIENT[job.category];
  return `
    <li class="mini" style="--from:${from};--to:${to}">
      <span class="mini-emoji" aria-hidden="true">${job.emoji}</span>
      <div>
        <p class="mini-label">${label}</p>
        <p class="mini-alias">${job.alias}</p>
        <p class="mini-job">${job.name}${job.abroad ? ` · ${job.abroad}` : ""}</p>
      </div>
      <p class="mini-stat"><b>${Math.round(r.happyRate * RUNS)}명</b>행복</p>
    </li>`;
}

export function renderResult(root: HTMLElement, v: Verdict, options: ResultOptions): void {
  const { job } = v.hero.path;
  const [from, to] = GRADIENT[job.category];
  const shortLink = options.link.replace(/^https?:\/\//, "").replace(/\?.*$/, "").replace(/\/$/, "");

  root.innerHTML = `
    <section class="result">
      ${options.shared ? `<p class="shared-banner">친구가 보낸 평행우주예요. 당신의 평행우주는 어떨까요?</p>` : ""}
      <article class="card" style="--from:${from};--to:${to}">
        <p class="card-kicker">AI가 내 일을 뺏으면, 평행우주의 나는</p>
        <p class="card-emoji" aria-hidden="true">${job.emoji}</p>
        <h1 class="card-alias">${job.alias}</h1>
        <p class="card-job">${job.name}${job.abroad ? ` · ${job.abroad}` : ""}</p>
        <ul class="card-tags">${v.keywords.map((k) => `<li>#${k.replace(/ /g, "")}</li>`).join("")}</ul>
        <dl class="card-stats">
          <div><dt>${RUNS}명의 나 중 행복</dt><dd>${v.happy}명</dd><p>지금 일은 ${v.stayHappy}명</p></div>
          <div><dt>20년 누적 소득</dt><dd>${signed(v.moneyDiff)}</dd><p>지금 일 대비</p></div>
          <div><dt>지금 일 AI 격변 확률</dt><dd>${Math.round(v.aiRisk * 100)}%</dd><p>20년 안에</p></div>
        </dl>
        <h2 class="comic-title">잘 풀린 평행우주 #${v.comicLife.id}의 ${v.comic.length}컷 인생</h2>
        <ol class="comic">
          ${v.comic
            .map(
              (e, i) => `
            <li class="panel-${e.tone}">
              <p class="comic-when"><b>${i + 1}</b>${START_YEAR + e.year}년 · ${e.age}세</p>
              <p class="comic-what">${e.text}</p>
            </li>`,
            )
            .join("")}
        </ol>
        <p class="card-worst">😵 가장 꼬인 평행우주: ${v.worst.age}세, ${v.worst.text}</p>
      </article>

      <div class="actions">
        ${
          options.shared
            ? `<button type="button" class="cta" data-action="retry">나도 해보기 →</button>`
            : `<button type="button" class="cta" data-action="share">🔗 친구한테 보내기</button>
               <button type="button" class="secondary" data-action="image">📸 스토리용 이미지 저장</button>
               <button type="button" class="text-button" data-action="retry">↻ 다시 하기</button>`
        }
      </div>
      <p class="toast" role="status" aria-live="polite"></p>
      <div class="fallback"></div>

      <section class="block">
        <h2>다른 평행우주의 나</h2>
        <ul class="minis">
          ${v.others.map((r, i) => mini(r, `${i + 2}번째로 어울리는 나`)).join("")}
          ${mini(v.sim.stay, "AI랑 같이 버틴 지금의 나")}
        </ul>
        <p class="fineprint">행복: 20년 뒤 일 만족도가 65점 이상인 사람, 각 ${RUNS}명 중</p>
      </section>

      <section class="block ai-says">
        <div class="bubble">
          <p class="bubble-who"><span aria-hidden="true">🤖</span> 이 결과를 계산한 AI의 한마디</p>
          <p class="bubble-text">${v.advice.headline}</p>
        </div>
        <details>
          <summary>현실 조언 ${v.advice.points.length}개 더 듣기</summary>
          <ol class="advice">
            ${v.advice.points.map((p) => `<li><h3>${p.title}</h3><p>${p.body}</p></li>`).join("")}
          </ol>
          <p class="fineprint">${v.advice.signoff}</p>
        </details>
      </section>
    </section>
  `;

  const toast = root.querySelector<HTMLElement>(".toast")!;
  let toastTimer = 0;
  const say = (text: string) => {
    toast.textContent = text;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2200);
  };

  const shareText = `평행우주의 나는 ${job.emoji} ${job.alias}(${job.name})였다. 너는?`;

  const fallback = root.querySelector<HTMLElement>(".fallback")!;

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "평행우주의 나", text: shareText, url: options.link });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${shareText} ${options.link}`);
      say("링크를 복사했어요. 단톡방에 붙여넣기!");
    } catch {
      fallback.innerHTML = `<p>아래 링크를 복사해서 보내주세요</p><input readonly value="${options.link}" aria-label="공유 링크" />`;
      fallback.querySelector("input")!.select();
    }
  };

  const image = options.shared ? Promise.resolve(null) : storyImage(v, shortLink).then(asShareable, () => null);

  const saveImage = async () => {
    const shareable = await image;
    if (!shareable) {
      say("이 브라우저에선 이미지를 만들 수 없어요. 캡처로 부탁해요!");
      return;
    }
    if (navigator.canShare?.({ files: [shareable.file] })) {
      try {
        await navigator.share({ files: [shareable.file] });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    fallback.innerHTML = `<p>이미지를 꾹 누르거나 우클릭해서 저장하세요</p><img src="${shareable.dataUrl}" alt="스토리용 결과 이미지" />`;
    fallback.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  let busy = false;
  const once = (run: () => Promise<void>) => {
    if (busy) return;
    busy = true;
    void run().finally(() => {
      busy = false;
    });
  };

  root.querySelector(".actions")!.addEventListener("click", (e) => {
    const action = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-action]")?.dataset.action;
    if (action === "share") once(share);
    else if (action === "image") once(saveImage);
    else if (action === "retry") options.onRetry();
  });
}
