import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useDispatch, useSelector } from 'react-redux';
import { LogOut, Plus } from 'lucide-react';
import { logoutUser } from '../api/user.api.js';
import { logout } from '../store/slice/authSlice.js';
import ShortUrlResult from '../components/ShortUrlResult.jsx';
import UrlForm from '../components/UrlForm.jsx';
import UserUrl from '../components/UserUrl.jsx';
import BrandMark from '../components/ui/BrandMark.jsx';
import Button from '../components/ui/Button.jsx';
import SidePanel from '../components/ui/SidePanel.jsx';

const DashboardPage = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [createOpen, setCreateOpen] = useState(false);
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createdResult, setCreatedResult] = useState(null);
  const [listMeta, setListMeta] = useState({
    total: 0,
    hasActiveFilters: false,
    isLoading: true,
    isError: false,
    shortHost: '',
  });

  useEffect(() => {
    if (window.location.hash === '#create-link') {
      setCreateOpen(true);
    }
  }, []);

  const handleMetaChange = useCallback((meta) => {
    setListMeta((prev) => {
      if (
        prev.total === meta.total &&
        prev.hasActiveFilters === meta.hasActiveFilters &&
        prev.isLoading === meta.isLoading &&
        prev.isError === meta.isError &&
        prev.shortHost === meta.shortHost
      ) {
        return prev;
      }
      return meta;
    });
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

  const handleCreated = ({ shortUrl, destination }) => {
    setCreatedResult({ shortUrl, destination, id: null });
  };

  const handleItemUpdated = useCallback((updated) => {
    setCreatedResult((prev) => {
      if (!prev) return prev;
      const matchesById = prev.id && updated.id && prev.id === updated.id;
      const matchesByUrl = prev.shortUrl && updated.shortUrl && prev.shortUrl === updated.shortUrl;
      if (!matchesById && !matchesByUrl) return prev;
      return {
        ...prev,
        id: updated.id || prev.id,
        shortUrl: updated.shortUrl || prev.shortUrl,
        destination: updated.full || prev.destination,
      };
    });
  }, []);

  const handleItemDeleted = useCallback((deletedId, deletedItem) => {
    setCreatedResult((prev) => {
      if (!prev) return prev;
      if (prev.id && prev.id === deletedId) return null;
      if (prev.shortUrl && deletedItem?.shortUrl && prev.shortUrl === deletedItem.shortUrl) {
        return null;
      }
      return prev;
    });
  }, []);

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
        <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-8 xl:px-0">
          <div className="flex items-center gap-5">
            <Link
              to="/"
              aria-label="Shortli home"
              className="rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              <BrandMark />
            </Link>
            <span className="hidden h-7 w-px bg-line sm:block" aria-hidden="true" />
            <span className="hidden text-[14px] font-medium text-ink-muted sm:inline">
              Workspace
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <span
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft font-display text-[13px] font-bold text-accent"
              aria-hidden="true"
            >
              {initials}
            </span>
            <span
              className="hidden max-w-[180px] truncate text-[14px] font-medium text-ink md:inline"
              title={displayName}
            >
              {displayName}
            </span>
            <Button variant="secondary" size="md" onClick={handleLogout}>
              <LogOut className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
              <span className="hidden sm:inline">Log out</span>
            </Button>
          </div>
        </div>
      </header>

      <main
        id="overview"
        className="mx-auto max-w-[1200px] px-4 py-8 sm:px-8 sm:py-10 xl:px-0"
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <h1
              id="links-heading"
              tabIndex={-1}
              className="font-display text-[30px] font-bold leading-none tracking-[-0.04em] text-ink focus:outline-none sm:text-[38px]"
            >
              Your links
            </h1>
            {!listMeta.isLoading && !listMeta.isError && (
              <span
                aria-label={
                  listMeta.hasActiveFilters
                    ? `${listMeta.total} matching links`
                    : `${listMeta.total} total links`
                }
                className="tabular-nums rounded-[8px] border border-line bg-white px-2.5 py-1 font-mono text-[13px] font-medium text-ink-secondary"
              >
                {listMeta.total}
              </span>
            )}
          </div>

          <Button
            variant="primary"
            size="lg"
            onClick={() => setCreateOpen(true)}
            className="shrink-0 px-4 sm:px-5"
          >
            <Plus className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            <span>New link</span>
          </Button>
        </div>

        <UserUrl
          onCreate={() => setCreateOpen(true)}
          onMetaChange={handleMetaChange}
          onItemUpdated={handleItemUpdated}
          onItemDeleted={handleItemDeleted}
          bannerSlot={
            createdResult && (
              <ShortUrlResult
                shortUrl={createdResult.shortUrl}
                variant="banner"
                onDismiss={() => setCreatedResult(null)}
              />
            )
          }
        />
      </main>

      {createOpen && (
        <SidePanel
          title="New link"
          subtitle="Only the destination is required."
          closeLabel="Close new link"
          canClose={!createSubmitting}
          onClose={() => setCreateOpen(false)}
        >
          <UrlForm
            variant="panel"
            idPrefix="panel-"
            slugPrefix={listMeta.shortHost}
            suppressResult
            onCreated={handleCreated}
            onClose={() => setCreateOpen(false)}
            onSubmittingChange={setCreateSubmitting}
          />
        </SidePanel>
      )}
    </div>
  );
};

export default DashboardPage;
