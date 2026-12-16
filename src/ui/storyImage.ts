import { RUNS, START_YEAR } from "../simulate";
import type { Verdict } from "../verdict";
import { GRADIENT, signed } from "./theme";

const W = 1080;
const H = 1920;
const FONT = '"Pretendard Variable", Pretendard, -apple-system, sans-serif';

function lines(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= width) {
      line = next;
      continue;
    }
    if (line) out.push(line);
    line = "";
    for (const ch of word) {
      if (ctx.measureText(line + ch).width > width && line) {
        out.push(line);
        line = "";
      }
      line += ch;
    }
  }
  if (line) out.push(line);
  return out;
}

function paragraph(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, width: number, lineHeight: number, maxLines: number): number {
  const all = lines(ctx, text, width);
  const shown = all.slice(0, maxLines);
  if (all.length > maxLines) shown[maxLines - 1] = `${shown[maxLines - 1].slice(0, -1)}…`;
  shown.forEach((l, i) => ctx.fillText(l, x, y + i * lineHeight));
  return y + shown.length * lineHeight;
}

function box(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function draw(ctx: CanvasRenderingContext2D, v: Verdict, url: string) {
  const { job } = v.hero.path;
  const [from, to] = GRADIENT[job.category];

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, from);
  bg.addColorStop(1, to);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.font = `600 40px ${FONT}`;
  ctx.fillText("AI가 내 일을 뺏으면, 평행우주의 나는", W / 2, 160);

  ctx.font = `220px ${FONT}`;
  ctx.fillText(job.emoji, W / 2, 440);

  ctx.fillStyle = "#fff";
  ctx.font = `800 88px ${FONT}`;
  let y = paragraph(ctx, job.alias, W / 2, 590, 940, 104, 2);
  ctx.font = `600 42px ${FONT}`;
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.fillText(job.abroad ? `${job.name} · ${job.abroad}` : job.name, W / 2, y + 10);
  y += 90;

  ctx.font = `600 34px ${FONT}`;
  const tags = v.keywords.map((k) => `#${k.replace(/ /g, "")}`);
  const widths = tags.map((t) => ctx.measureText(t).width + 48);
  let x = (W - widths.reduce((a, b) => a + b + 16, -16)) / 2;
  tags.forEach((t, i) => {
    box(ctx, x, y - 44, widths[i], 64, 32, "rgba(255,255,255,0.2)");
    ctx.fillStyle = "#fff";
    ctx.fillText(t, x + widths[i] / 2, y);
    x += widths[i] + 16;
  });
  y += 70;

  const stats = [
    { label: `${RUNS}명의 나 중 행복`, value: `${v.happy}명`, note: `지금 일은 ${v.stayHappy}명` },
    { label: "20년 누적 소득", value: signed(v.moneyDiff), note: "지금 일 대비" },
    { label: "지금 일 AI 격변 확률", value: `${Math.round(v.aiRisk * 100)}%`, note: "20년 안에" },
  ];
  const sw = (W - 120 - 40) / 3;
  stats.forEach((s, i) => {
    const sx = 60 + i * (sw + 20);
    box(ctx, sx, y, sw, 220, 32, "rgba(0,0,0,0.22)");
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.font = `600 28px ${FONT}`;
    ctx.fillText(s.label, sx + sw / 2, y + 56);
    ctx.fillStyle = "#fff";
    ctx.font = `800 72px ${FONT}`;
    ctx.fillText(s.value, sx + sw / 2, y + 140);
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.font = `500 26px ${FONT}`;
    ctx.fillText(s.note, sx + sw / 2, y + 188);
  });
  y += 280;

  ctx.textAlign = "left";
  ctx.fillStyle = "#fff";
  ctx.font = `800 40px ${FONT}`;
  ctx.fillText(`잘 풀린 평행우주 #${v.comicLife.id}의 ${v.comic.length}컷 인생`, 60, y);
  y += 30;
  const pw = (W - 120 - 20) / 2;
  const ph = 230;
  v.comic.forEach((e, i) => {
    const px = 60 + (i % 2) * (pw + 20);
    const py = y + Math.floor(i / 2) * (ph + 20);
    box(ctx, px, py, pw, ph, 28, "rgba(255,255,255,0.94)");
    ctx.fillStyle = from;
    ctx.font = `800 30px ${FONT}`;
    ctx.fillText(`${i + 1}  ${START_YEAR + e.year}년 · ${e.age}세`, px + 32, py + 58);
    ctx.fillStyle = "#212529";
    ctx.font = `600 34px ${FONT}`;
    paragraph(ctx, e.text, px + 32, py + 112, pw - 64, 46, 3);
  });
  y += 2 * ph + 20 + 80;

  box(ctx, 60, y - 56, W - 120, 120, 28, "rgba(0,0,0,0.22)");
  ctx.fillStyle = "#fff";
  ctx.font = `600 32px ${FONT}`;
  paragraph(ctx, `😵 가장 꼬인 평행우주: ${v.worst.age}세, ${v.worst.text}`, 92, y + 14, W - 184, 44, 1);

  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.font = `700 34px ${FONT}`;
  ctx.fillText("너의 평행우주는? 👉 " + url, W / 2, H - 80);
}

export async function storyImage(v: Verdict, url: string): Promise<Blob> {
  await document.fonts.ready;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const drawn: string[] = [];
  const fillText = ctx.fillText.bind(ctx);
  ctx.fillText = (text: string, x: number, y: number) => {
    drawn.push(text);
    fillText(text, x, y);
  };
  draw(ctx, v, url);
  await document.fonts.load(`16px ${FONT}`, drawn.join(""));
  draw(ctx, v, url);

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png"));
}
