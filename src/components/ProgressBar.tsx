interface Props {
  value: number;
  max: number;
  color?: string;
  height?: number;
  label?: string;
}

export function ProgressBar({
  value,
  max,
  color = '#60A5FA',
  height = 6,
  label = 'Progresso',
}: Props) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;

  return (
    <div
      className="w-full rounded-full overflow-hidden"
      style={{ height, background: '#1E293B' }}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
    >
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{ width: `${pct}%`, background: color }}
      />
    </div>
  );
}
