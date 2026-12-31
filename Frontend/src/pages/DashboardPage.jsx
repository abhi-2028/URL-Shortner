import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useDispatch, useSelector } from 'react-redux';
import { LogOut, Plus, X } from 'lucide-react';
import { logoutUser } from '../api/user.api.js';
import { logout } from '../store/slice/authSlice.js';
import UrlForm from '../components/UrlForm.jsx';
import UserUrl from '../components/UserUrl.jsx';
import BrandMark from '../components/ui/BrandMark.jsx';
import ShortUrlResult from '../components/ShortUrlResult.jsx';

const DashboardPage = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [createdResult, setCreatedResult] = useState(null);
  const createTriggerRef = useRef(null);

  useEffect(() => {
    if (window.location.hash === '#create-link') setCreateOpen(true);
  }, []);

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      dispatch(logout());
      queryClient.removeQueries({ queryKey: ['currentUser'] });
      queryClient.removeQueries({ queryKey: ['userUrls'] });
      setCreatedResult(null);
      navigate({ to: '/' });
    }
  };

  const openCreate = (event) => {
    createTriggerRef.current = event?.currentTarget || document.activeElement;
    setCreateOpen(true);
  };

  const closeCreate = () => {
    setCreateOpen(false);
    window.requestAnimationFrame(() => createTriggerRef.current?.focus());
  };

  const handleCreated = ({ shortUrl, destination }) => {
    setCreatedResult({ shortUrl, destination });
  };

  const displayName = user?.name || user?.email || 'Account';
  const initials = (user?.name || user?.email || 'S')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="sticky top-0 z-30 h-[82px] border-b border-line bg-white">
        <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between px-4 sm:px-8 lg:px-0">
          <div className="flex items-center gap-6">
            <Link to="/" aria-label="Shortli home">
              <BrandMark />
            </Link>
            <span className="hidden h-8 w-px bg-line sm:block" />
            <span className="hidden text-[14px] font-bold text-ink-muted sm:inline">Workspace</span>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/" className="hidden min-h-11 items-center gap-2 px-3 text-[14px] font-bold text-ink-muted hover:text-ink md:inline-flex">
              Home
            </Link>
            <span className="hidden max-w-[160px] truncate text-[14px] font-bold text-ink md:inline" title={displayName}>{displayName}</span>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-[13px] font-bold text-accent" aria-label={displayName}>{initials}</span>
            <button type="button" onClick={handleLogout} className="inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-line px-3 text-[14px] font-bold text-ink hover:bg-subtle">
              <LogOut className="h-4 w-4" strokeWidth={1.8} />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>
      </header>

      <main id="overview" className="mx-auto max-w-[1200px] px-4 py-8 sm:px-8 lg:px-0">
        {createdResult && (
          <div className="mb-4 rounded-[16px] border border-line bg-white p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="font-display text-[14px] text-ink">Link created</p>
              <button type="button" onClick={() => setCreatedResult(null)} aria-label="Dismiss created link" className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] text-ink-muted hover:bg-subtle"><X className="h-4 w-4" /></button>
            </div>
            <ShortUrlResult shortUrl={createdResult.shortUrl} variant="banner" onReset={() => setCreatedResult(null)} />
          </div>
        )}
        <div className="mb-6 flex items-center justify-between gap-4">
          <h1 className="font-display text-[32px] leading-none tracking-[-0.04em] text-ink sm:text-[38px]">Your links</h1>
          <button type="button" onClick={openCreate} className="inline-flex min-h-[52px] items-center gap-2 rounded-[10px] bg-accent px-5 text-[15px] font-display text-white hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 focus-visible:ring-offset-2">
            <Plus className="h-5 w-5" strokeWidth={1.8} /> New link
          </button>
        </div>
        <UserUrl onCreate={openCreate} />
      </main>

      {createOpen && (
        <div role="dialog" aria-modal="true" aria-label="New link" onMouseDown={(event) => event.target === event.currentTarget && closeCreate()} className="fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-[1px]">
          <div role="document" className="flex h-full max-h-[100dvh] w-full flex-col bg-white shadow-dialog sm:w-[564px] sm:pb-0">
            <div className="flex items-start justify-between px-5 pt-5 sm:px-10 sm:pt-10">
              <div>
                <h2 className="font-display text-[28px] tracking-[-0.04em] text-ink sm:text-[34px]">New link</h2>
                <p className="mt-2 text-[14px] text-ink-muted">Only the destination is required.</p>
              </div>
              <button type="button" onClick={closeCreate} aria-label="Close new link" className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] text-ink-muted hover:bg-subtle"><X className="h-5 w-5" /></button>
            </div>
            <div className="mx-5 mt-5 border-t border-line sm:mx-10" />
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-10">
              <UrlForm variant="panel" suppressResult onCreated={handleCreated} onClose={closeCreate} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
