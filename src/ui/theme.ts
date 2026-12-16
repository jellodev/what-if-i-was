import type { JobCategory } from "../data/jobs";

export const GRADIENT: Record<JobCategory, [string, string]> = {
  "돌봄·보건": ["#d6336c", "#862e9c"],
  "기술·현장": ["#e8590c", "#a61e4d"],
  "음식·공예": ["#e03131", "#d9480f"],
  "테크·AI": ["#4263eb", "#7048e8"],
  "창작·미디어": ["#f03e3e", "#4c6ef5"],
  "사람·비즈니스": ["#087f5b", "#1971c2"],
  "자연·모험": ["#2b8a3e", "#0b7285"],
  "해외에서 일하기": ["#1864ab", "#0c8599"],
  "새로운 돈벌이": ["#c92a2a", "#e8590c"],
  "기후·에너지": ["#0b7285", "#2f9e44"],
  "지금 하는 일": ["#343a40", "#5c636a"],
};

export const signed = (ratio: number) => `${ratio >= 0 ? "+" : "−"}${Math.round(Math.abs(ratio) * 100)}%`;
