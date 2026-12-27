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

const MENU_WIDTH_PX = 176;
const ESTIMATED_MENU_HEIGHT_PX = 210;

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
  const menuOpen = menuPos !== null;

  useEffect(() => {
    if (!menuOpen) return;

    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setMenuPos(null);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuPos(null);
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
    <div ref={containerRef} className="inline-flex items-center justify-end gap-1">
      <button
        type="button"
        onClick={onCopy}
        title={isCopied ? 'Copied!' : 'Copy short URL'}
        aria-label={isCopied ? 'Copied short URL' : `Copy ${item.shortUrl}`}
        className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition ${
          isCopied
            ? 'border-emerald-200 bg-emerald-50 text-emerald-600'
            : 'border-transparent text-slate-500 hover:border-slate-200 hover:bg-indigo-50 hover:text-indigo-600'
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
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-slate-500 transition hover:border-slate-200 hover:bg-indigo-50 hover:text-indigo-600"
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
        className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition ${
          menuOpen
            ? 'border-indigo-200 bg-indigo-50 text-indigo-600'
            : 'border-transparent text-slate-500 hover:border-slate-200 hover:bg-slate-100 hover:text-slate-700'
        }`}
      >
        <MoreVertical className="h-4 w-4" />
      </button>

      {menuOpen && (
        <div
          role="menu"
          style={{
            position: 'fixed',
            top: menuPos.top,
            bottom: menuPos.bottom,
            left: menuPos.left,
            width: `${MENU_WIDTH_PX}px`,
          }}
          className="z-50 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg ring-1 ring-slate-900/5"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => runAction(onCopy)}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700"
          >
            {isCopied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-slate-500" />
            )}
            {isCopied ? 'Copied!' : 'Copy link'}
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => runAction(onOpenQr)}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700"
          >
            <QrCode className="h-3.5 w-3.5 text-indigo-600" />
            QR Code
          </button>

          {!isExpired && (
            <button
              type="button"
              role="menuitem"
              disabled={isToggling}
              onClick={() => runAction(onToggleStatus)}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {item.isActive === false ? (
                <PlayCircle className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <PauseCircle className="h-3.5 w-3.5 text-amber-600" />
              )}
              {isToggling ? 'Saving...' : item.isActive === false ? 'Resume' : 'Pause'}
            </button>
          )}

          <button
            type="button"
            role="menuitem"
            onClick={() => runAction(onEdit)}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700"
          >
            <Pencil className="h-3.5 w-3.5 text-slate-500" />
            Edit
          </button>

          <div className="my-1 border-t border-slate-100" />

          <button
            type="button"
            role="menuitem"
            disabled={isDeleting}
            onClick={() => runAction(onRequestDelete)}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      )}
    </div>
  );
};

export default UrlActionsMenu;
