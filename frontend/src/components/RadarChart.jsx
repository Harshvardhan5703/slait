import {
  RadarChart as RechartsRadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const METRIC_LABELS = {
  promptClarity: "Prompt Clarity",
  contextProvision: "Context Provision",
  iterationEfficiency: "Iteration Efficiency",
  errorHandling: "Error Handling",
  taskDecomposition: "Task Decomposition",
  aiGuidance: "AI Guidance",
};

/**
 * Radar chart displaying all six metric scores for a single evaluation.
 *
 * @param {{ metrics: { promptClarity, contextProvision, iterationEfficiency, errorHandling, taskDecomposition, aiGuidance } }} props
 */
export default function RadarChart({ metrics }) {
  const data = Object.entries(METRIC_LABELS).map(([key, label]) => ({
    metric: label,
    score: metrics?.[key]?.score ?? 0,
  }));

  return (
    <ResponsiveContainer width="100%" height={320}>
      <RechartsRadarChart data={data} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
        <PolarGrid stroke="#6b7280" strokeOpacity={0.4} />
        <PolarAngleAxis
          dataKey="metric"
          tick={{ fill: "currentColor", fontSize: 12 }}
          className="text-gray-600 dark:text-gray-300"
        />
        <PolarRadiusAxis
          angle={90}
          domain={[0, 100]}
          tick={{ fill: "#9ca3af", fontSize: 10 }}
          tickCount={6}
        />
        <Radar
          name="Score"
          dataKey="score"
          stroke="#6366f1"
          fill="#6366f1"
          fillOpacity={0.35}
          strokeWidth={2}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "rgba(17,24,39,0.9)",
            border: "1px solid #374151",
            borderRadius: "8px",
            color: "#f9fafb",
          }}
          formatter={(value) => [`${value}`, "Score"]}
        />
      </RechartsRadarChart>
    </ResponsiveContainer>
  );
}
