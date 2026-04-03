import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const METRIC_LABELS = {
  promptClarity: "Prompt Clarity",
  contextProvision: "Context Provision",
  iterationEfficiency: "Iteration Efficiency",
  errorHandling: "Error Handling",
  taskDecomposition: "Task Decomposition",
  aiGuidance: "AI Guidance",
};

const BAR_COLORS = [
  "#6366f1", // indigo
  "#10b981", // emerald
  "#f59e0b", // amber
  "#ef4444", // red
  "#3b82f6", // blue
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#14b8a6", // teal
];

/**
 * Grouped bar chart comparing all six metric scores across multiple transcripts.
 *
 * @param {{ results: Array<{ filename: string, evaluation: { metrics: object, overallScore: number } }> }} props
 */
export default function ComparisonChart({ results }) {
  if (!results || results.length === 0) return null;

  // Build data: one entry per metric, with a key per transcript
  const data = Object.entries(METRIC_LABELS).map(([key, label]) => {
    const entry = { metric: label };
    results.forEach(({ filename, evaluation }) => {
      entry[filename] = evaluation?.metrics?.[key]?.score ?? 0;
    });
    return entry;
  });

  return (
    <ResponsiveContainer width="100%" height={360}>
      <BarChart data={data} margin={{ top: 10, right: 20, bottom: 60, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#374151" strokeOpacity={0.4} />
        <XAxis
          dataKey="metric"
          tick={{ fill: "currentColor", fontSize: 11 }}
          className="text-gray-600 dark:text-gray-300"
          angle={-30}
          textAnchor="end"
          interval={0}
        />
        <YAxis
          domain={[0, 100]}
          tick={{ fill: "#9ca3af", fontSize: 11 }}
          width={36}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "rgba(17,24,39,0.9)",
            border: "1px solid #374151",
            borderRadius: "8px",
            color: "#f9fafb",
          }}
        />
        <Legend
          wrapperStyle={{ paddingTop: "16px", fontSize: "12px" }}
          formatter={(value) => (
            <span className="text-gray-700 dark:text-gray-300">{value}</span>
          )}
        />
        {results.map(({ filename }, index) => (
          <Bar
            key={filename}
            dataKey={filename}
            fill={BAR_COLORS[index % BAR_COLORS.length]}
            radius={[3, 3, 0, 0]}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
