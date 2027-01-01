import { AlertCircle, CheckCircle2, X } from 'lucide-react';

const Toast = ({ toast, onDismiss }) => {
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      className="pointer-events-none fixed inset-x-3 bottom-3 z-50 flex justify-end pb-[env(safe-area-inset-bottom)] sm:inset-x-auto sm:bottom-5 sm:right-5"
    >
      <div
        className={`pointer-events-auto flex w-full max-w-sm items-start gap-2.5 rounded-[12px] border px-4 py-3 shadow-dialog ${
          isError
            ? 'border-danger/25 bg-danger-soft text-danger'
            : 'border-ink bg-ink text-white'
        }`}
      >
        {isError ? (
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" strokeWidth={2} aria-hidden="true" />
        ) : (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-bright" strokeWidth={2} aria-hidden="true" />
        )}
        <p className="min-w-0 flex-1 text-[13.5px] font-medium leading-snug">{toast.message}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className={`-mr-1 -mt-0.5 inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[8px] transition-colors ${
            isError
              ? 'text-danger hover:bg-danger/10'
              : 'text-white/70 hover:bg-white/10 hover:text-white'
          }`}
        >
          <X className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default Toast;
