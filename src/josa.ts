type Pair = "을/를" | "이/가" | "은/는" | "으로/로";

function finalConsonant(word: string): number | null {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  if (code < 0 || code > 11171) return null;
  return code % 28;
}

export function josa(word: string, pair: Pair): string {
  const jong = finalConsonant(word);
  const [withBatchim, without] = pair.split("/");
  if (jong === null) return word + without;
  if (pair === "으로/로") return word + (jong === 0 || jong === 8 ? without : withBatchim);
  return word + (jong === 0 ? without : withBatchim);
}
