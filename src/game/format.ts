const THOUSANDS = /\B(?=(\d{3})+(?!\d))/g

/** A score with no-break spaces between thousands, as written in French. */
export function formatScore(score: number): string {
  return String(Math.trunc(score)).replace(THOUSANDS, ' ')
}

/** Points earned by a message, signed: « +5 000 ». */
export function formatPoints(points: number): string {
  return `+${formatScore(points)}`
}
