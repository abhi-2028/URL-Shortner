import { Link, useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowLeft, LayoutGrid, Link2, LogOut, PlusCircle } from 'lucide-react';
import { logoutUser } from '../api/user.api.js';
import { logout } from '../store/slice/authSlice.js';
import UrlForm from '../components/UrlForm.jsx';
import UserUrl from '../components/UserUrl.jsx';
import BrandMark from '../components/ui/BrandMark.jsx';

const DashboardPage = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      dispatch(logout());
      queryClient.removeQueries({ queryKey: ['currentUser'] });
      queryClient.removeQueries({ queryKey: ['userUrls'] });
      navigate({ to: '/' });
    }
  };

  const displayName = user?.name || user?.email || 'Account';
  const initials = (user?.name || user?.email || 'S')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className="flex min-h-screen bg-[#FAFAFA] text-[#0D0D0D]">
      {/* Desktop Workspace Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-[#E5E5E0] bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-[#F4F4F2] px-5">
          <Link
            to="/"
            className="rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]/30 focus-visible:ring-offset-2"
          >
            <BrandMark />
          </Link>
        </div>

        <nav aria-label="Dashboard navigation" className="flex-1 space-y-1 px-3 py-4">
          <a
            href="#overview"
            className="flex items-center gap-2.5 rounded-[7px] bg-[#F4F4F2] px-3 py-2 text-[13.5px] font-medium text-[#0D0D0D]"
          >
            <LayoutGrid className="h-4 w-4 text-[#0F766E]" />
            Overview
          </a>
          <a
            href="#create-link"
            className="flex items-center gap-2.5 rounded-[7px] px-3 py-2 text-[13.5px] font-medium text-[#6B6B65] transition-colors hover:bg-[#FAFAFA] hover:text-[#0D0D0D]"
          >
            <PlusCircle className="h-4 w-4" />
            Create link
          </a>
          <a
            href="#links"
            className="flex items-center gap-2.5 rounded-[7px] px-3 py-2 text-[13.5px] font-medium text-[#6B6B65] transition-colors hover:bg-[#FAFAFA] hover:text-[#0D0D0D]"
          >
            <Link2 className="h-4 w-4" />
            Your links
          </a>

          <div className="my-3 border-t border-[#F4F4F2]" />

          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-[7px] px-3 py-2 text-[13px] font-medium text-[#6B6B65] transition-colors hover:bg-[#FAFAFA] hover:text-[#0D0D0D]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Shortli
          </Link>
        </nav>

        <div className="border-t border-[#E5E5E0] p-3">
          <div className="flex items-center gap-2.5 rounded-[8px] px-2 py-2">
            <span
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] bg-[#0D0D0D] text-[11px] font-semibold text-white"
              aria-hidden="true"
            >
              {initials || 'S'}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-[#0D0D0D]">{displayName}</p>
              {user?.email && user?.name && (
                <p className="truncate text-[11px] text-[#8C8C85]">{user.email}</p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-1 flex w-full cursor-pointer items-center gap-2 rounded-[7px] px-3 py-2 text-[13px] font-medium text-[#6B6B65] transition-colors hover:bg-red-50 hover:text-[#B91C1C]"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile/Tablet Workspace Header */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-[#E5E5E0] bg-white/95 px-4 backdrop-blur-md lg:hidden">
          <Link to="/" className="shrink-0">
            <BrandMark size="sm" />
          </Link>

          <div className="flex items-center gap-2">
            <span className="hidden max-w-[140px] truncate text-xs text-[#6B6B65] sm:inline">
              {displayName}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[7px] border border-[#E5E5E0] bg-white px-2.5 text-xs font-medium text-[#3F3F3B] hover:bg-red-50 hover:text-[#B91C1C]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </header>

        <div id="overview" className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-[22px] font-semibold tracking-[-0.03em] text-[#0D0D0D] sm:text-[26px]">
                Workspace
              </h1>
              <p className="mt-0.5 text-[13.5px] text-[#6B6B65]">
                Create short links, customize slugs, set expiry dates, and manage active redirects.
              </p>
            </div>
            <Link
              to="/"
              className="hidden text-[12.5px] font-medium text-[#0F766E] hover:underline lg:inline"
            >
              shortli landing page
            </Link>
          </div>

          <section
            id="create-link"
            className="mt-6 rounded-[12px] border border-[#E5E5E0] bg-white p-4 shadow-[0_6px_24px_-16px_rgba(13,13,13,0.12)] sm:p-5"
          >
            <div className="mb-3.5 flex items-center justify-between gap-2">
              <h2 className="text-[14.5px] font-semibold tracking-[-0.015em] text-[#0D0D0D]">
                Create a short link
              </h2>
              <span className="font-mono text-[11px] text-[#8C8C85]">url-sml.vercel.app</span>
            </div>
            <UrlForm />
          </section>

          <div className="mt-6">
            <UserUrl />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
