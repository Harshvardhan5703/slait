/**
 * Renders a horizontal sequence of phase pill badges connected by arrows.
 *
 * @param {{ phases: string[] }} props
 */
export default function PhaseTimeline({ phases }) {
  if (!phases || phases.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {phases.map((phase, index) => (
        <div key={index} className="flex items-center gap-2">
          <span
            data-testid="phase-item"
            className="px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300 capitalize"
          >
            {phase.charAt(0).toUpperCase() + phase.slice(1)}
          </span>
          {index < phases.length - 1 && (
            <span className="text-gray-400 dark:text-gray-500 select-none">→</span>
          )}
        </div>
      ))}
    </div>
  );
}
