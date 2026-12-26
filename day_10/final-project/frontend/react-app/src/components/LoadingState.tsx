interface LoadingStateProps {
  label?: string;
}

export function LoadingState({ label = 'Loading data...' }: LoadingStateProps) {
  return (
    <div className="state-box" role="status" aria-live="polite">
      <div className="spinner" />
      <span>{label}</span>
    </div>
  );
}
