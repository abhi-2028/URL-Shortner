import { useEffect, useRef, useState } from 'react';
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
const ESTIMATED_MENU_HEIGHT_PX = 240;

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
  const [menuPos, setMenuPos] = useState(null);
  const containerRef = useRef(null);
  const menuButtonRef = useRef(null);
  const menuRef = useRef(null);
  const menuOpen = menuPos !== null;

  useEffect(() => {
    if (!menuOpen) return;

    const getMenuItems = () =>
      Array.from(menuRef.current?.querySelectorAll('[role="menuitem"]:not([disabled])') || []);

    const items = getMenuItems();
    if (items.length > 0) {
      items[0].focus();
    }

    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setMenuPos(null);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuPos(null);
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
      }
    };

    const handleViewportChange = () => {
      setMenuPos(null);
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
      setMenuPos(null);
      return;
    }

    const rect = menuButtonRef.current?.getBoundingClientRect();
    if (!rect) return;

    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < ESTIMATED_MENU_HEIGHT_PX && rect.top > ESTIMATED_MENU_HEIGHT_PX;
    const left = Math.max(8, Math.min(rect.right - MENU_WIDTH_PX, window.innerWidth - MENU_WIDTH_PX - 8));

    setMenuPos({
      left,
      top: openUpward ? undefined : rect.bottom + 6,
      bottom: openUpward ? window.innerHeight - rect.top + 6 : undefined,
    });
  };

  const runAction = (action) => {
    setMenuPos(null);
    action();
  };

  return (
    <div ref={containerRef} className="inline-flex shrink-0 items-center justify-end gap-1">
      <a
        role="menuitem"
        href={item.shortUrl}
        target="_blank"
        rel="noreferrer"
        onClick={() => setMenuPos(null)}
        className="flex w-full cursor-pointer items-center gap-2.5 rounded-[7px] px-3 py-2.5 text-left text-sm font-medium text-[#3F3F3B] transition-colors hover:bg-[#F4F4F2] hover:text-[#0D0D0D] focus:bg-[#F4F4F2] focus:text-[#0D0D0D] focus:outline-none sm:px-2.5 sm:py-1.5 sm:text-[12.5px]"
      >
        <ExternalLink className="h-4 w-4 text-[#3548E4] sm:h-3.5 sm:w-3.5" />
        Open in new tab
      </a>

      <button
        type="button"
        onClick={onCopy}
        title={isCopied ? 'Copied!' : 'Copy short URL'}
        aria-label={isCopied ? 'Copied short URL' : `Copy ${item.shortUrl}`}
        className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[7px] border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]/25 md:h-8 md:w-8 ${
          isCopied
            ? 'border-[#99F6E4] bg-[#F0FDFA] text-[#0F766E]'
            : 'border-[#E5E5E0] bg-white text-[#3F3F3B] hover:border-[#D1D1CA] hover:bg-[#F4F4F2] hover:text-[#0D0D0D] md:border-transparent md:bg-transparent md:text-[#6B6B65]'
        }`}
      >
        {isCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      </button>

      <a
        href={item.shortUrl}
        target="_blank"
        rel="noreferrer"
        title="Open short URL"
        aria-label={`Open ${item.shortUrl} in new tab`}
        className="inline-flex h-9 w-9 items-center justify-center rounded-[7px] border border-[#E5E5E0] bg-white text-[#3F3F3B] transition-colors hover:border-[#D1D1CA] hover:bg-[#F4F4F2] hover:text-[#0D0D0D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]/25 md:h-8 md:w-8 md:border-transparent md:bg-transparent md:text-[#6B6B65]"
      >
        <ExternalLink className="h-4 w-4" />
      </a>

      <button
        ref={menuButtonRef}
        type="button"
        onClick={toggleMenu}
        title="More actions"
        aria-label={`More actions for ${item.short}`}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[7px] border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]/25 md:h-8 md:w-8 ${
          menuOpen
            ? 'border-[#D1D1CA] bg-[#F4F4F2] text-[#0D0D0D]'
            : 'border-[#E5E5E0] bg-white text-[#3F3F3B] hover:border-[#D1D1CA] hover:bg-[#F4F4F2] hover:text-[#0D0D0D] md:border-transparent md:bg-transparent md:text-[#6B6B65]'
        }`}
      >
        <MoreVertical className="h-4 w-4" />
      </button>

      {menuOpen && (
        <div
          ref={menuRef}
          role="menu"
          style={{
            position: 'fixed',
            top: menuPos.top,
            bottom: menuPos.bottom,
            left: menuPos.left,
            width: `${MENU_WIDTH_PX}px`,
          }}
          className="z-50 rounded-[10px] border border-[#E5E5E0] bg-white p-1.5 shadow-[0_14px_34px_-12px_rgba(13,13,13,0.22)]"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => runAction(onCopy)}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-[7px] px-3 py-2.5 text-left text-sm font-medium text-[#3F3F3B] transition-colors hover:bg-[#F4F4F2] hover:text-[#0D0D0D] focus:bg-[#F4F4F2] focus:text-[#0D0D0D] focus:outline-none sm:px-2.5 sm:py-1.5 sm:text-[12.5px]"
          >
            {isCopied ? (
              <Check className="h-4 w-4 text-[#0F766E] sm:h-3.5 sm:w-3.5" />
            ) : (
              <Copy className="h-4 w-4 text-[#8C8C85] sm:h-3.5 sm:w-3.5" />
            )}
            {isCopied ? 'Copied!' : 'Copy link'}
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => runAction(onOpenQr)}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-[7px] px-3 py-2.5 text-left text-sm font-medium text-[#3F3F3B] transition-colors hover:bg-[#F4F4F2] hover:text-[#0D0D0D] focus:bg-[#F4F4F2] focus:text-[#0D0D0D] focus:outline-none sm:px-2.5 sm:py-1.5 sm:text-[12.5px]"
          >
            <QrCode className="h-4 w-4 text-[#0F766E] sm:h-3.5 sm:w-3.5" />
            QR Code
          </button>

          {!isExpired && (
            <button
              type="button"
              role="menuitem"
              disabled={isToggling}
              onClick={() => runAction(onToggleStatus)}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-[7px] px-3 py-2.5 text-left text-sm font-medium text-[#3F3F3B] transition-colors hover:bg-[#F4F4F2] hover:text-[#0D0D0D] focus:bg-[#F4F4F2] focus:text-[#0D0D0D] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:px-2.5 sm:py-1.5 sm:text-[12.5px]"
            >
              {item.isActive === false ? (
                <PlayCircle className="h-4 w-4 text-emerald-600 sm:h-3.5 sm:w-3.5" />
              ) : (
                <PauseCircle className="h-4 w-4 text-amber-600 sm:h-3.5 sm:w-3.5" />
              )}
              {isToggling ? 'Saving...' : item.isActive === false ? 'Resume' : 'Pause'}
            </button>
          )}

          <button
            type="button"
            role="menuitem"
            onClick={() => runAction(onEdit)}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-[7px] px-3 py-2.5 text-left text-sm font-medium text-[#3F3F3B] transition-colors hover:bg-[#F4F4F2] hover:text-[#0D0D0D] focus:bg-[#F4F4F2] focus:text-[#0D0D0D] focus:outline-none sm:px-2.5 sm:py-1.5 sm:text-[12.5px]"
          >
            <Pencil className="h-4 w-4 text-[#8C8C85] sm:h-3.5 sm:w-3.5" />
            Edit
          </button>

          <div className="my-1 border-t border-[#E5E5E0]" />

          <button
            type="button"
            role="menuitem"
            disabled={isDeleting}
            onClick={() => runAction(onRequestDelete)}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-[7px] px-3 py-2.5 text-left text-sm font-medium text-[#B91C1C] transition-colors hover:bg-red-50 focus:bg-red-50 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:px-2.5 sm:py-1.5 sm:text-[12.5px]"
          >
            <Trash2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      )}
    </div>
  );
};

export default UrlActionsMenu;
