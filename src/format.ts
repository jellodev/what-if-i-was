export const manwon = (value: number) => `${Math.round(value).toLocaleString("ko-KR")}만원`;

export const percent = (ratio: number) => `${Math.round(ratio * 100)}%`;
