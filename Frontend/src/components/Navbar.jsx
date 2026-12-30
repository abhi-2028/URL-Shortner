import { useState } from 'react';
import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useDispatch, useSelector } from 'react-redux';
import { LogOut, Menu, X } from 'lucide-react';
import { logoutUser } from '../api/user.api.js';
import { logout } from '../store/slice/authSlice.js';
import BrandMark from './ui/BrandMark.jsx';
import Button from './ui/Button.jsx';

const LANDING_LINKS = [
  { label: 'Product', href: '/#product' },
  { label: 'Features', href: '/#features' },
  { label: 'How it works', href: '/#how-it-works' },
];

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const isHome = pathname === '/';

  const handleLogout = async () => {
    setMobileOpen(false);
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

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E5E0] bg-white/92 backdrop-blur-md">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
      >
        <Link
          to="/"
          onClick={closeMobile}
          className="rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]/30 focus-visible:ring-offset-2"
        >
          <BrandMark />
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {LANDING_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-[7px] px-3 py-1.5 text-[13.5px] font-medium text-[#6B6B65] transition-colors hover:bg-[#F4F4F2] hover:text-[#0D0D0D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]/25"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-2.5 md:flex">
          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                className={`rounded-[7px] px-3 py-1.5 text-[13.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]/25 ${
                  pathname.startsWith('/dashboard')
                    ? 'bg-[#F4F4F2] text-[#0D0D0D]'
                    : 'text-[#3F3F3B] hover:bg-[#F4F4F2] hover:text-[#0D0D0D]'
                }`}
              >
                Dashboard
              </Link>
              <span
                className="max-w-[140px] truncate border-l border-[#E5E5E0] pl-3 text-[13px] text-[#6B6B65]"
                title={user?.email || user?.name}
              >
                {user?.name || user?.email || 'Account'}
              </span>
              <Button variant="secondary" size="sm" onClick={handleLogout}>
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link
                to="/auth"
                className="inline-flex h-8 items-center justify-center rounded-[7px] px-3 text-[13.5px] font-medium text-[#3F3F3B] transition-colors hover:bg-[#F4F4F2] hover:text-[#0D0D0D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]/25"
              >
                Login
              </Link>
              <Link
                to="/auth"
                className="inline-flex h-8 items-center justify-center rounded-[7px] border border-[#0D0D0D] bg-[#0D0D0D] px-3.5 text-[13px] font-medium text-white shadow-[0_1px_2px_rgba(0,0,0,0.08)] transition-colors hover:bg-[#262624] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0D]/25 focus-visible:ring-offset-1"
              >
                Get started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[8px] border border-[#E5E5E0] bg-white text-[#0D0D0D] transition-colors hover:bg-[#F4F4F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]/25 md:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="border-t border-[#E5E5E0] bg-white px-4 pb-4 pt-3 shadow-sm md:hidden">
          <div className="flex flex-col gap-1">
            {(isHome || !isAuthenticated) &&
              LANDING_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={closeMobile}
                  className="flex min-h-11 items-center rounded-[8px] px-3 text-sm font-medium text-[#3F3F3B] transition-colors hover:bg-[#F4F4F2] hover:text-[#0D0D0D]"
                >
                  {item.label}
                </a>
              ))}
          </div>

          <div className="mt-3 flex flex-col gap-2 border-t border-[#E5E5E0] pt-3">
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={closeMobile}
                  className="flex min-h-11 items-center justify-center rounded-[8px] bg-[#0D0D0D] px-4 text-sm font-medium text-white hover:bg-[#262624]"
                >
                  Dashboard
                </Link>
                <div className="flex items-center justify-between px-1 py-1">
                  <span className="truncate text-xs text-[#6B6B65]">
                    Signed in as {user?.name || user?.email || 'Account'}
                  </span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 py-1.5 text-xs font-medium text-[#B91C1C] hover:bg-red-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/auth"
                  onClick={closeMobile}
                  className="flex min-h-11 items-center justify-center rounded-[8px] border border-[#E5E5E0] bg-white px-4 text-sm font-medium text-[#0D0D0D] hover:bg-[#F4F4F2]"
                >
                  Login
                </Link>
                <Link
                  to="/auth"
                  onClick={closeMobile}
                  className="flex min-h-11 items-center justify-center rounded-[8px] bg-[#0D0D0D] px-4 text-sm font-medium text-white hover:bg-[#262624]"
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
