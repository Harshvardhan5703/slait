import RadarChart from "./RadarChart";
import ComparisonChart from "./ComparisonChart";
import MetricCard from "./MetricCard";
import PhaseTimeline from "./PhaseTimeline";
import { scoreColor, scoreTextClass } from "../utils/scoreColor";

const METRIC_KEYS = [
  { key: "promptClarity", label: "Prompt Clarity" },
  { key: "contextProvision", label: "Context Provision" },
  { key: "iterationEfficiency", label: "Iteration Efficiency" },
  { key: "errorHandling", label: "Error Handling" },
  { key: "taskDecomposition", label: "Task Decomposition" },
  { key: "aiGuidance", label: "AI Guidance" },
];

/** Color-coded SVG ring around the overall score */
function ScoreRing({ score }) {
  const color = scoreColor(score);
  const ringClass =
    color === "red"
      ? "stroke-red-500"
      : color === "yellow"
      ? "stroke-yellow-500"
      : "stroke-green-500";

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width="140" height="140" viewBox="0 0 140 140" className="rotate-[-90deg]">
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          className="text-gray-200 dark:text-gray-700"
        />
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={ringClass}
          style={{ transition: "stroke-dashoffset 0.5s ease" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className={`text-5xl font-bold ${scoreTextClass(score)}`}>{score}</span>
        <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">Overall Score</span>
      </div>
    </div>
  );
}

/** Single transcript view */
function SingleView({ result }) {
  const { filename, evaluation } = result;
  const { overallScore, metrics, phases, strengths, improvements, summary } = evaluation;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{filename}</p>
        <div className="relative inline-flex items-center justify-center">
          <ScoreRing score={overallScore} />
        </div>
      </div>

      {/* Radar Chart */}
      <section>
        <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-3">
          Metric Overview
        </h2>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
          <RadarChart metrics={metrics} />
        </div>
      </section>

      {/* Metric Cards */}
      <section>
        <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-3">
          Metrics
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {METRIC_KEYS.map(({ key, label }) => (
            <MetricCard
              key={key}
              name={label}
              score={metrics[key]?.score ?? 0}
              confidence={metrics[key]?.confidence ?? 0}
              notes={metrics[key]?.notes ?? ""}
            />
          ))}
        </div>
      </section>

      {/* Phase Timeline */}
      {phases && phases.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-3">
            Workflow Phases
          </h2>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
            <PhaseTimeline phases={phases} />
          </div>
        </section>
      )}

      {/* Strengths */}
      {strengths && strengths.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-3">
            Strengths
          </h2>
          <ul className="space-y-2">
            {strengths.map((item, i) => (
              <li
                key={i}
                className="flex items-start gap-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg px-4 py-2 text-sm text-gray-700 dark:text-gray-200"
              >
                <span className="text-green-500 mt-0.5">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Improvements */}
      {improvements && improvements.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-3">
            Areas for Improvement
          </h2>
          <ul className="space-y-2">
            {improvements.map((item, i) => (
              <li
                key={i}
                className="flex items-start gap-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg px-4 py-2 text-sm text-gray-700 dark:text-gray-200"
              >
                <span className="text-amber-500 mt-0.5">→</span>
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Summary */}
      {summary && (
        <section>
          <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-3">
            Summary
          </h2>
          <p className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
            {summary}
          </p>
        </section>
      )}
    </div>
  );
}

/** Comparison view for 2+ transcripts */
function ComparisonView({ results }) {
  // Sort descending by overallScore
  const sorted = [...results].sort(
    (a, b) => b.evaluation.overallScore - a.evaluation.overallScore
  );

  // Per-metric best performer
  const metricBest = {};
  METRIC_KEYS.forEach(({ key }) => {
    let best = null;
    let bestScore = -1;
    results.forEach(({ filename, evaluation }) => {
      const s = evaluation?.metrics?.[key]?.score ?? 0;
      if (s > bestScore) {
        bestScore = s;
        best = filename;
      }
    });
    metricBest[key] = best;
  });

  // For each result, which metrics is it best at?
  const bestMetricsByFile = {};
  results.forEach(({ filename }) => {
    bestMetricsByFile[filename] = METRIC_KEYS.filter(
      ({ key }) => metricBest[key] === filename
    ).map(({ label }) => label);
  });

  return (
    <div className="space-y-8">
      {/* Comparison Chart */}
      <section>
        <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-3">
          Metric Comparison
        </h2>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
          <ComparisonChart results={results} />
        </div>
      </section>

      {/* Ranked Table */}
      <section>
        <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-3">
          Rankings
        </h2>
        <div className="overflow-x-auto rounded-xl shadow-sm">
          <table
            data-testid="ranked-table"
            className="w-full text-sm text-left bg-white dark:bg-gray-800"
          >
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide">
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">Filename</th>
                <th className="px-4 py-3">Overall Score</th>
                <th className="px-4 py-3">Best Metrics</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map(({ filename, evaluation }, index) => {
                const isTop = index === 0;
                const bestLabels = bestMetricsByFile[filename] ?? [];
                return (
                  <tr
                    key={filename}
                    className={`border-b border-gray-100 dark:border-gray-700 last:border-0 ${
                      isTop
                        ? "bg-green-50 dark:bg-green-900/20"
                        : "hover:bg-gray-50 dark:hover:bg-gray-700/30"
                    }`}
                  >
                    <td className="px-4 py-3 font-semibold text-gray-600 dark:text-gray-300">
                      #{index + 1}
                    </td>
                    <td className="px-4 py-3 text-gray-800 dark:text-gray-100 font-medium max-w-xs truncate">
                      {filename}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-lg font-bold ${scoreTextClass(evaluation.overallScore)}`}>
                        {evaluation.overallScore}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {bestLabels.length > 0 ? (
                        <span className="inline-flex flex-wrap gap-1">
                          {bestLabels.map((label) => (
                            <span
                              key={label}
                              className="text-xs px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 font-medium"
                            >
                              {label}
                            </span>
                          ))}
                        </span>
                      ) : (
                        <span className="text-gray-400 dark:text-gray-500 text-xs">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Per-metric best performer */}
      <section>
        <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-3">
          Best Performer per Metric
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {METRIC_KEYS.map(({ key, label }) => {
            const bestFile = metricBest[key];
            const bestScore =
              results.find((r) => r.filename === bestFile)?.evaluation?.metrics?.[key]
                ?.score ?? 0;
            return (
              <div
                key={key}
                className="flex items-center justify-between bg-white dark:bg-gray-800 rounded-xl px-4 py-3 shadow-sm"
              >
                <span className="text-sm text-gray-600 dark:text-gray-300">{label}</span>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-bold ${scoreTextClass(bestScore)}`}>
                    {bestScore}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400 max-w-[140px] truncate">
                    {bestFile}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/**
 * Dashboard component — switches between Single View and Comparison View.
 *
 * @param {{ results: Array<{ filename: string, evaluation: object }> }} props
 */
export default function Dashboard({ results }) {
  if (!results || results.length === 0) return null;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6">
      {results.length === 1 ? (
        <SingleView result={results[0]} />
      ) : (
        <ComparisonView results={results} />
      )}
    </div>
  );
}
