/**
 * Returns a color name based on the score value.
 * @param {number} score - Integer 0–100
 * @returns {"red" | "yellow" | "green"}
 */
export function scoreColor(score) {
  if (score < 60) return "red";
  if (score < 80) return "yellow";
  return "green";
}

/**
 * Returns a Tailwind text color class based on the score.
 * @param {number} score
 * @returns {string}
 */
export function scoreTextClass(score) {
  if (score < 60) return "text-red-500";
  if (score < 80) return "text-yellow-500";
  return "text-green-500";
}

/**
 * Returns a Tailwind background color class based on the score.
 * @param {number} score
 * @returns {string}
 */
export function scoreBgClass(score) {
  if (score < 60) return "bg-red-100 dark:bg-red-900/30";
  if (score < 80) return "bg-yellow-100 dark:bg-yellow-900/30";
  return "bg-green-100 dark:bg-green-900/30";
}
