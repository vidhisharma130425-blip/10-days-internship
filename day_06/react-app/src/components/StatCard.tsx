import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string;
  footnote: string;
  icon: LucideIcon;
  tone: 'purple' | 'yellow' | 'pink' | 'blue';
}

export function StatCard({ label, value, footnote, icon: Icon, tone }: StatCardProps) {
  return (
    <article className={`stat-card stat-${tone}`}>
      <div className="stat-top"><span>{label}</span><Icon size={18} strokeWidth={1.8} /></div>
      <strong className="stat-value">{value}</strong>
      <span className="stat-footnote">{footnote}</span>
    </article>
  );
}
