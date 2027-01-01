import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  MoreVertical,
  PauseCircle,
  Pencil,
  PlayCircle,
  QrCode,
  Trash2,
} from 'lucide-react';

const MENU_WIDTH_PX = 236;
const VIEWPORT_PADDING_PX = 8;

const UrlActionsMenu = ({
  item,
  isCopied,
  isExpired,
  isToggling,
  isDeleting,
  onCopy,
  onOpenQr,
  onToggleStatus,
  onEdit,
  onRequestDelete,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const containerRef = useRef(null);
  const menuButtonRef = useRef(null);
  const menuRef = useRef(null);

  const isPaused = item.isActive === false;
  const inactiveWarning = isExpired
    ? 'Expired — renew via Edit before sharing.'
    : isPaused
      ? 'Paused — does not redirect while paused.'
      : '';

  const positionMenu = () => {
    const triggerRect = menuButtonRef.current?.getBoundingClientRect();
    const menuEl = menuRef.current;
    if (!triggerRect || !menuEl) return;

    const menuHeight = menuEl.offsetHeight || 260;
    const maxAllowedHeight = Math.max(140, window.innerHeight - VIEWPORT_PADDING_PX * 2);
    const effectiveHeight = Math.min(menuHeight, maxAllowedHeight);
    const spaceBelow = window.innerHeight - triggerRect.bottom - VIEWPORT_PADDING_PX;
    const spaceAbove = triggerRect.top - VIEWPORT_PADDING_PX;
    const openUpward = spaceBelow < effectiveHeight && spaceAbove > spaceBelow;

    const left = Math.max(
      VIEWPORT_PADDING_PX,
      Math.min(
        triggerRect.right - MENU_WIDTH_PX,
        window.innerWidth - MENU_WIDTH_PX - VIEWPORT_PADDING_PX,
      ),
    );

    const top = openUpward
      ? Math.max(VIEWPORT_PADDING_PX, triggerRect.top - effectiveHeight - 6)
      : Math.min(
          triggerRect.bottom + 6,
          Math.max(VIEWPORT_PADDING_PX, window.innerHeight - effectiveHeight - VIEWPORT_PADDING_PX),
        );

    setMenuStyle({
      position: 'fixed',
      top,
      left,
      width: `${Math.min(MENU_WIDTH_PX, window.innerWidth - VIEWPORT_PADDING_PX * 2)}px`,
      maxHeight: `${maxAllowedHeight}px`,
      overflowY: 'auto',
    });
  };

  useLayoutEffect(() => {
    if (!menuOpen) return;
    positionMenu();
  }, [menuOpen, isExpired, isPaused]);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const getMenuItems = () =>
      Array.from(menuRef.current?.querySelectorAll('[role="menuitem"]:not([disabled])') || []);

    const items = getMenuItems();
    if (items.length > 0) {
      items[0].focus();
    }

    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const enabled = getMenuItems();
        if (enabled.length === 0) return;
        const currentIndex = enabled.indexOf(document.activeElement);
        const delta = event.key === 'ArrowDown' ? 1 : -1;
        const nextIndex = (currentIndex + delta + enabled.length) % enabled.length;
        enabled[nextIndex].focus();
        return;
      }

      if (event.key === 'Tab') {
        setMenuOpen(false);
      }
    };

    const handleViewportChange = () => {
      setMenuOpen(false);
    };

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleViewportChange, true);
    window.addEventListener('resize', handleViewportChange);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleViewportChange, true);
      window.removeEventListener('resize', handleViewportChange);
    };
  }, [menuOpen]);

  const toggleMenu = () => {
    if (menuOpen) {
      setMenuOpen(false);
      return;
    }
    setMenuStyle({
      position: 'fixed',
      top: -9999,
      left: -9999,
      width: `${MENU_WIDTH_PX}px`,
    });
    setMenuOpen(true);
  };

  const runAction = (action, { opensModal = false } = {}) => {
    setMenuOpen(false);
    if (opensModal) {
      menuButtonRef.current?.focus();
    }
    action();
  };

  return (
    <div ref={containerRef} className="inline-flex shrink-0 items-center justify-end gap-1.5">
      <button
        type="button"
        onClick={onCopy}
        title={
          isCopied
            ? 'Copied!'
            : inactiveWarning
              ? `Copy short URL (${inactiveWarning})`
              : 'Copy short URL'
        }
        aria-label={isCopied ? `Copied ${item.short}` : `Copy ${item.shortUrl}`}
        className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[10px] border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:h-9 md:w-9 ${
          isCopied
            ? 'border-success/30 bg-success-soft text-success'
            : 'border-line bg-white text-ink-secondary hover:border-line-strong hover:bg-subtle hover:text-ink'
        }`}
      >
        {isCopied ? (
          <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        ) : (
          <Copy className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
        )}
      </button>

      <button
        type="button"
        onClick={onOpenQr}
        title={inactiveWarning ? `QR code (${inactiveWarning})` : 'QR code'}
        aria-label={`QR code for ${item.short}`}
        className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[10px] border border-line bg-white text-ink-secondary transition-colors hover:border-line-strong hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:h-9 md:w-9"
      >
        <QrCode className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
      </button>

      <button
        ref={menuButtonRef}
        type="button"
        onClick={toggleMenu}
        title="More actions"
        aria-label={`More actions for ${item.short}`}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        data-more-trigger={item.id}
        className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[10px] border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:h-9 md:w-9 ${
          menuOpen
            ? 'border-line-strong bg-subtle text-ink'
            : 'border-line bg-white text-ink-secondary hover:border-line-strong hover:bg-subtle hover:text-ink'
        }`}
      >
        <MoreVertical className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
      </button>

      {menuOpen && (
        <div
          ref={menuRef}
          role="menu"
          style={menuStyle || undefined}
          className="z-50 rounded-[12px] border border-line bg-white p-1.5 text-left shadow-dialog"
        >
          {inactiveWarning && (
            <p className="mx-1.5 mb-1.5 rounded-[8px] bg-paused-soft px-2.5 py-1.5 text-[12px] font-medium leading-snug text-paused">
              {inactiveWarning}
            </p>
          )}

          <a
            role="menuitem"
            href={item.shortUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => setMenuOpen(false)}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-[14px] font-medium text-ink transition-colors hover:bg-subtle focus:bg-subtle focus:outline-none md:py-2 md:text-[13.5px]"
          >
            <ExternalLink className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.8} aria-hidden="true" />
            <span>Open in new tab</span>
          </a>

          <button
            type="button"
            role="menuitem"
            onClick={() => runAction(onCopy)}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-left text-[14px] font-medium text-ink transition-colors hover:bg-subtle focus:bg-subtle focus:outline-none md:py-2 md:text-[13.5px]"
          >
            {isCopied ? (
              <Check className="h-4 w-4 shrink-0 text-success" strokeWidth={2} aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.8} aria-hidden="true" />
            )}
            <span>{isCopied ? 'Copied!' : 'Copy link'}</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => runAction(onOpenQr, { opensModal: true })}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-left text-[14px] font-medium text-ink transition-colors hover:bg-subtle focus:bg-subtle focus:outline-none md:py-2 md:text-[13.5px]"
          >
            <QrCode className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.8} aria-hidden="true" />
            <span>QR code</span>
          </button>

          {!isExpired && (
            <button
              type="button"
              role="menuitem"
              disabled={isToggling}
              onClick={() => runAction(onToggleStatus)}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-left text-[14px] font-medium text-ink transition-colors hover:bg-subtle focus:bg-subtle focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 md:py-2 md:text-[13.5px]"
            >
              {isPaused ? (
                <PlayCircle className="h-4 w-4 shrink-0 text-success" strokeWidth={1.8} aria-hidden="true" />
              ) : (
                <PauseCircle className="h-4 w-4 shrink-0 text-[#B78B1E]" strokeWidth={1.8} aria-hidden="true" />
              )}
              <span>{isToggling ? 'Saving…' : isPaused ? 'Resume' : 'Pause'}</span>
            </button>
          )}

          <button
            type="button"
            role="menuitem"
            onClick={() => runAction(onEdit, { opensModal: true })}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-left text-[14px] font-medium text-ink transition-colors hover:bg-subtle focus:bg-subtle focus:outline-none md:py-2 md:text-[13.5px]"
          >
            <Pencil className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.8} aria-hidden="true" />
            <span>Edit</span>
          </button>

          <div className="my-1.5 border-t border-line" />

          <button
            type="button"
            role="menuitem"
            disabled={isDeleting}
            onClick={() => runAction(onRequestDelete, { opensModal: true })}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-left text-[14px] font-medium text-danger transition-colors hover:bg-danger-soft focus:bg-danger-soft focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 md:py-2 md:text-[13.5px]"
          >
            <Trash2 className="h-4 w-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
            <span>{isDeleting ? 'Deleting…' : 'Delete'}</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default UrlActionsMenu;
