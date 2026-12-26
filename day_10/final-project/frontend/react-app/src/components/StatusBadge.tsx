interface StatusBadgeProps {
  value: string;
}

const VARIANT_MAP: Record<string, 'success' | 'warning' | 'danger' | 'neutral'> = {
  Good: 'success',
  Passed: 'success',
  Resolved: 'success',
  Average: 'warning',
  'Needs Improvement': 'warning',
  'In Progress': 'warning',
  Medium: 'warning',
  Poor: 'danger',
  Failed: 'danger',
  Open: 'danger',
  High: 'danger',
  Pending: 'neutral',
  Low: 'neutral',
};

export function StatusBadge({ value }: StatusBadgeProps) {
  const variant = VARIANT_MAP[value] || 'neutral';
  return <span className={`badge badge--${variant}`}>{value}</span>;
}
