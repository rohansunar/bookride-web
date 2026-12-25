/** Identifies one unsaved fare input. */
export function fareDraftKey(from: number, to: number, seat: string) {
  return `${from}:${to}:${seat}`;
}

/** Rupees with at most two decimals and not negative; null if the text is not a valid fare. */
export function parseFare(text: string): number | null {
  const price = Number(text);
  const valid =
    text.trim() && Number.isFinite(price) && price >= 0 && Math.round(price * 100) === price * 100;
  return valid ? price : null;
}
