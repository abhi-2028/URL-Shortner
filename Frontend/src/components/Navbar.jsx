import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useDispatch, useSelector } from 'react-redux';
import { LogOut, Menu, X } from 'lucide-react';
import { logoutUser } from '../api/user.api.js';
import { logout } from '../store/slice/authSlice.js';
import BrandMark from './ui/BrandMark.jsx';
import Button from './ui/Button.jsx';

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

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

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [mobileOpen]);

  return (
    <header className="bg-white">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-[84px] max-w-[1200px] items-center justify-between gap-4 px-4 sm:h-[98px] sm:px-8 xl:px-0"
      >
        <Link
          to="/"
          onClick={closeMobile}
          className="rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <BrandMark />
        </Link>

        <div className="hidden items-center gap-3 md:flex">
          <a
            href="/#features"
            className="inline-flex min-h-[44px] items-center rounded-[10px] px-3.5 text-[14.5px] font-medium text-ink-muted transition-colors duration-150 hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Features
          </a>

          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                className={`inline-flex min-h-[44px] items-center rounded-[10px] px-3.5 text-[14.5px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  pathname.startsWith('/dashboard')
                    ? 'bg-subtle text-ink'
                    : 'text-ink-secondary hover:bg-subtle hover:text-ink'
                }`}
              >
                Dashboard
              </Link>
              <span
                className="max-w-[160px] truncate border-l border-line pl-3.5 text-[13.5px] text-ink-muted"
                title={user?.email || user?.name}
              >
                {user?.name || user?.email || 'Account'}
              </span>
              <Button variant="secondary" size="md" onClick={handleLogout}>
                <LogOut className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                Log out
              </Button>
            </>
          ) : (
            <>
              <Link
                to="/auth"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] px-3.5 text-[14.5px] font-medium text-ink-secondary transition-colors duration-150 hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Sign in
              </Link>
              <Link
                to="/auth"
                search={{ mode: 'register' }}
                className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] border border-ink bg-ink px-5 font-display text-[14.5px] font-bold text-white transition-colors duration-150 hover:bg-ink-secondary hover:border-ink-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                Create account
              </Link>
            </>
          )}
        </div>

        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-menu"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[10px] border border-line bg-white text-ink transition-colors duration-150 hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
          )}
        </button>
      </nav>

      {mobileOpen && (
        <div
          id="mobile-nav-menu"
          className="border-t border-line bg-white px-4 pb-5 pt-3 shadow-panel sm:px-8 md:hidden"
        >
          <div className="flex flex-col gap-2">
            <a
              href="/#features"
              onClick={closeMobile}
              className="flex min-h-[44px] items-center rounded-[10px] px-3 text-[15px] font-medium text-ink-secondary transition-colors hover:bg-subtle hover:text-ink"
            >
              Features
            </a>

            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={closeMobile}
                  className="flex min-h-[44px] items-center justify-center rounded-[10px] bg-ink px-4 font-display text-[15px] font-bold text-white hover:bg-ink-secondary"
                >
                  Dashboard
                </Link>
                <div className="flex items-center justify-between gap-3 border-t border-line px-1 pt-3">
                  <span className="min-w-0 truncate text-[13px] text-ink-muted">
                    {user?.name || user?.email || 'Account'}
                  </span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[10px] px-3 text-[13px] font-medium text-danger hover:bg-danger-soft"
                  >
                    <LogOut className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                    Log out
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/auth"
                  onClick={closeMobile}
                  className="flex min-h-[44px] items-center justify-center rounded-[10px] border border-line bg-white px-4 font-display text-[15px] font-bold text-ink hover:bg-subtle"
                >
                  Sign in
                </Link>
                <Link
                  to="/auth"
                  search={{ mode: 'register' }}
                  onClick={closeMobile}
                  className="flex min-h-[44px] items-center justify-center rounded-[10px] bg-ink px-4 font-display text-[15px] font-bold text-white hover:bg-ink-secondary"
                >
                  Create account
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
