import { AlertCircle, CheckCircle2, X } from 'lucide-react';

const Toast = ({ toast, onDismiss }) => {
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      className="pointer-events-none fixed inset-x-3 bottom-3 z-50 flex justify-end pb-[env(safe-area-inset-bottom)] sm:inset-x-auto sm:right-5 sm:bottom-5"
    >
      <div
        className={`pointer-events-auto flex w-full max-w-sm items-start gap-2.5 rounded-xl border px-3.5 py-3 shadow-lg ring-1 ring-slate-900/5 ${
          isError
            ? 'border-red-200 bg-white text-red-700'
            : 'border-indigo-200 bg-white text-slate-800'
        }`}
      >
        {isError ? (
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
        ) : (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
        )}
        <p className="min-w-0 flex-1 text-xs font-medium leading-relaxed">{toast.message}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="-mr-1 -mt-0.5 inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

export default Toast;
