import { useEffect } from 'react';
import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import { useSelector } from 'react-redux';
import { ArrowLeft } from 'lucide-react';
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
    <section className="grid min-h-screen grid-cols-1 bg-white min-[960px]:grid-cols-[46%_54%]">
      <aside className="hidden min-h-screen flex-col justify-between bg-ink px-10 py-10 min-[960px]:flex xl:px-16 xl:py-12">
        <Link
          to="/"
          className="inline-flex w-fit rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-bright"
        >
          <BrandMark inverted />
        </Link>

        <div className="my-auto py-10">
          <h2 className="font-display text-[52px] font-bold leading-[1.02] tracking-[-0.06em] text-white xl:text-[64px]">
            Your links,
            <br />
            <span className="text-accent-bright">under control.</span>
          </h2>
          <img
            src="/art/shortli-night.svg"
            alt=""
            width={580}
            height={480}
            className="mt-10 h-auto max-h-[460px] w-full max-w-[540px]"
          />
        </div>

        <span aria-hidden="true" />
      </aside>

      <div className="flex min-h-screen flex-col bg-white">
        <header className="flex h-[84px] items-center justify-between px-4 sm:h-[98px] sm:px-8 min-[960px]:px-12">
          <Link
            to="/"
            className="rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent min-[960px]:hidden"
          >
            <BrandMark />
          </Link>
          <Link
            to="/"
            className="ml-auto inline-flex min-h-[44px] items-center gap-2 rounded-[8px] px-2 text-[14px] font-medium text-ink-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            <span>Back to home</span>
          </Link>
        </header>

        <div className="flex flex-1 items-center justify-center px-4 pb-12 pt-2 sm:px-8 min-[960px]:px-12 min-[960px]:pt-0">
          <div className="w-full max-w-[428px]">
            {isLogin ? <LoginForm /> : <RegisterForm />}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AuthPage;
