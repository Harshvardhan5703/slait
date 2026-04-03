import { scoreTextClass, scoreBgClass } from "../utils/scoreColor";

/**
 * Displays a single evaluation metric with score, confidence badge, and notes.
 *
 * @param {{ name: string, score: number, confidence: number, notes: string }} props
 */
export default function MetricCard({ name, score, confidence, notes }) {
  const confidencePct = Math.round(confidence * 100) + "%";

  return (
    <div className={`rounded-xl p-4 ${scoreBgClass(score)} border border-gray-200 dark:border-gray-700`}>
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
          {name}
        </span>
        <span
          data-testid="confidence-badge"
          className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white/60 dark:bg-black/30 text-gray-700 dark:text-gray-200"
        >
          {confidencePct}
        </span>
      </div>
      <div className={`text-4xl font-bold ${scoreTextClass(score)}`}>
        {score}
      </div>
      {notes && (
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">{notes}</p>
      )}
    </div>
  );
}
