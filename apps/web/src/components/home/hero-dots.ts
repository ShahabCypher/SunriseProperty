export const MAX_DOTS = 5;

// Sliding window of visible dot indices (keeps the active dot centered when possible)
export function dotWindow(index: number, count: number) {
  if (count <= MAX_DOTS) return { start: 0, visible: count };
  const start = Math.max(0, Math.min(index - Math.floor(MAX_DOTS / 2), count - MAX_DOTS));
  return { start, visible: MAX_DOTS };
}

// Instagram-style dot scale: full for active, progressively smaller near scrollable edges, 0 off-window
export function dotScale(i: number, index: number, count: number) {
  const { start, visible } = dotWindow(index, count);
  const end = start + visible - 1;
  if (i < start || i > end) return 0;
  if (i === index) return 1;
  if (count <= MAX_DOTS) return 0.75;
  const moreLeft = start > 0;
  const moreRight = end < count - 1;
  if ((moreLeft && i === start) || (moreRight && i === end)) return 0.45;
  if ((moreLeft && i === start + 1) || (moreRight && i === end - 1)) return 0.7;
  return 0.85;
}
