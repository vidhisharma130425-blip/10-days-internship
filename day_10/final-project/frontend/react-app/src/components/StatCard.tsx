import type { ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: number | string;
  hint?: string;
  icon: ReactNode;
  tone: 'teal' | 'blue' | 'amber' | 'red';
}

export function StatCard({ label, value, hint, icon, tone }: StatCardProps) {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {hint ? <div className="stat-hint">{hint}</div> : null}
      </div>
      <div className={`stat-icon stat-icon--${tone}`}>{icon}</div>
    </div>
  );
}
