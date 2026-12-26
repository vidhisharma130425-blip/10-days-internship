import { AlertCircle, CheckCircle2, X } from 'lucide-react';

interface AlertBannerProps {
  type: 'success' | 'error';
  message: string;
  onDismiss?: () => void;
}

export function AlertBanner({ type, message, onDismiss }: AlertBannerProps) {
  return (
    <div className={`alert alert--${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <div className="alert-content">
        {type === 'success' ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
        <span>{message}</span>
      </div>
      {onDismiss ? (
        <button
          type="button"
          className="alert-close"
          onClick={onDismiss}
          aria-label="Dismiss notification"
        >
          <X size={16} />
        </button>
      ) : null}
    </div>
  );
}
