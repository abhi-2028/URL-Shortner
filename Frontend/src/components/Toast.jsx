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
        className={`pointer-events-auto flex w-full max-w-sm items-start gap-2.5 rounded-[10px] border px-3.5 py-3 shadow-[0_14px_34px_-14px_rgba(13,13,13,0.28)] ${
          isError
            ? 'border-red-200 bg-white text-[#991B1B]'
            : 'border-[#0D0D0D] bg-[#0D0D0D] text-white'
        }`}
      >
        {isError ? (
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C1C]" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2DD4BF]" aria-hidden="true" />
        )}
        <p className="min-w-0 flex-1 text-[12.5px] font-medium leading-relaxed">{toast.message}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className={`-mr-1 -mt-0.5 inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-[6px] transition-colors ${
            isError
              ? 'text-[#6B6B65] hover:bg-red-50 hover:text-[#991B1B]'
              : 'text-neutral-400 hover:bg-white/10 hover:text-white'
          }`}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

export default Toast;
