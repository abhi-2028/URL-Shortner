import { X } from 'lucide-react';
import { useModalAccessibility } from '../../hooks/useModalAccessibility.js';

const SidePanel = ({
  title,
  subtitle,
  ariaLabel,
  closeLabel = 'Close panel',
  canClose = true,
  onClose,
  children,
  footer,
}) => {
  const dialogRef = useModalAccessibility({ onClose, canClose });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel || title}
      onMouseDown={(event) => {
        if (canClose && event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-[2px]"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="relative flex h-[100dvh] w-full flex-col bg-white shadow-dialog focus:outline-none sm:w-[564px] sm:border-l sm:border-line"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 px-5 pt-6 sm:px-10 sm:pt-9">
          <div className="min-w-0">
            <h2 className="font-display text-[28px] font-bold leading-tight tracking-[-0.04em] text-ink sm:text-[34px]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1.5 break-all text-[14px] text-ink-muted">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            disabled={!canClose}
            onClick={onClose}
            aria-label={closeLabel}
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-ink-muted transition-colors hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>

        <div className="mx-5 mt-5 shrink-0 border-t border-line sm:mx-10" />

        <div
          className={`min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-10 ${
            footer ? 'pb-6' : 'pb-[calc(6rem+env(safe-area-inset-bottom))]'
          }`}
        >
          {children}
        </div>

        {footer && (
          <div className="flex shrink-0 gap-3 border-t border-line bg-white px-5 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-10">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default SidePanel;
