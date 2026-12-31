import { useEffect } from 'react';
import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import { useSelector } from 'react-redux';
import LoginForm from '../components/LoginForm.jsx';
import RegisterForm from '../components/RegisterForm.jsx';
import BrandMark from '../components/ui/BrandMark.jsx';

const AuthPage = () => {
  const { mode } = useSearch({ from: '/auth' });
  const isLogin = mode !== 'register';
  const { isAuthenticated } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate({ to: '/dashboard', replace: true });
    }
  }, [isAuthenticated, navigate]);

  return (
    <section className="grid min-h-screen grid-cols-1 bg-white lg:grid-cols-[46%_54%]">
      <aside className="hidden min-h-screen flex-col justify-between bg-ink px-12 py-12 lg:flex xl:px-16">
        <BrandMark inverted />
        <div>
          <h2 className="font-display text-[64px] leading-[1.02] tracking-[-0.06em] text-white">
            Your links,<br /><span className="text-accent-bright">under control.</span>
          </h2>
          <img src="/art/shortli-night.svg" alt="" width="580" height="480" className="mt-10 max-h-[480px] w-full max-w-[580px]" />
        </div>
        <span />
      </aside>
      <div className="flex min-h-screen flex-col bg-white">
        <header className="flex h-[98px] items-center justify-between px-4 sm:px-8 lg:px-12">
          <div className="lg:hidden"><BrandMark /></div>
          <Link to="/" className="ml-auto inline-flex min-h-11 items-center gap-2 text-[14px] font-bold text-ink-muted hover:text-ink">
            <span aria-hidden="true">←</span> Back to home
          </Link>
        </header>
        <div className="flex flex-1 items-center justify-center px-4 pb-12 sm:px-8 lg:px-12">
          <div className="w-full max-w-[428px]">
            {isLogin ? <LoginForm /> : <RegisterForm />}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AuthPage;
