import { CURRENT_JOBS } from "../data/currentJobs";
import { AGE_CHOICES, QUESTIONS } from "../data/quiz";
import type { Answers } from "../answers";

interface Step {
  scene: string;
  text: string;
  choices: string[];
  compact?: boolean;
}

const STEPS: Step[] = [
  { scene: "💼", text: "지금 당신은\n어떤 일을 하고 있나요?", choices: CURRENT_JOBS.map((j) => j.name), compact: true },
  { scene: "🎂", text: "나이대는요?", choices: AGE_CHOICES.map((a) => a.text), compact: true },
  ...QUESTIONS.map((q) => ({ scene: q.scene, text: q.text, choices: q.choices.map((c) => c.text) })),
];

export function runQuiz(root: HTMLElement, onDone: (answers: Answers) => void, onExit: () => void): () => void {
  const picks: number[] = [];
  let index = 0;
  let locked = false;

  const render = () => {
    const step = STEPS[index];
    root.innerHTML = `
      <section class="quiz">
        <div class="quiz-top">
          <button type="button" class="back" aria-label="이전 질문">←</button>
          <div class="bar" aria-hidden="true"><span style="width:${(index / STEPS.length) * 100}%"></span></div>
          <p class="count">${index + 1}<span>/${STEPS.length}</span></p>
        </div>
        <div class="question">
          <p class="scene" aria-hidden="true">${step.scene}</p>
          <h2>${step.text}</h2>
        </div>
        <ol class="choices${step.compact ? " compact" : ""}">
          ${step.choices
            .map(
              (c, i) =>
                `<li><button type="button" data-choice="${i}" aria-pressed="${picks[index] === i}">${step.compact ? "" : `<span class="key">${"ABCD"[i]}</span>`}${c}</button></li>`,
            )
            .join("")}
        </ol>
      </section>
    `;
    root.querySelector(".back")!.addEventListener("click", back);
    root.querySelector(".choices")!.addEventListener("click", (e) => {
      const button = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-choice]");
      if (button) choose(Number(button.dataset.choice), button);
    });
    root.querySelector(".question")!.classList.add("enter");
  };

  const choose = (choice: number, button: HTMLElement) => {
    if (locked) return;
    locked = true;
    picks[index] = choice;
    button.setAttribute("aria-pressed", "true");
    window.setTimeout(() => {
      locked = false;
      if (index === STEPS.length - 1) {
        window.removeEventListener("keydown", onKey);
        onDone({ job: picks[0], age: picks[1], picks: picks.slice(2) });
        return;
      }
      index++;
      render();
    }, 220);
  };

  const back = () => {
    if (locked) return;
    if (index === 0) {
      window.removeEventListener("keydown", onKey);
      onExit();
      return;
    }
    index--;
    render();
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const n = "1234abcd".indexOf(e.key.toLowerCase()) % 4;
    const buttons = root.querySelectorAll<HTMLButtonElement>("[data-choice]");
    if (!STEPS[index].compact && n >= 0 && buttons[n]) choose(n, buttons[n]);
    else if (e.key === "Backspace" || e.key === "Escape") back();
  };

  window.addEventListener("keydown", onKey);
  render();
  return back;
}
