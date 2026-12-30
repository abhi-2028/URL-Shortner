import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useSelector } from 'react-redux';
import LoginForm from '../components/LoginForm.jsx';
import RegisterForm from '../components/RegisterForm.jsx';
import BrandMark from '../components/ui/BrandMark.jsx';

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const { isAuthenticated } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate({ to: '/dashboard', replace: true });
    }
  }, [isAuthenticated, navigate]);

  return (
    <section className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#FAFAFA] px-4 py-12 sm:py-16">
      <div
        aria-hidden="true"
        className="bg-hairline-grid pointer-events-none absolute inset-0 opacity-65 [mask-image:radial-gradient(ellipse_65%_65%_at_50%_40%,#000_25%,transparent_100%)]"
      />

      <div className="relative w-full max-w-[420px]">
        <div className="mb-6 flex justify-center">
          <BrandMark />
        </div>

        <div className="mb-4 grid grid-cols-2 rounded-[9px] border border-[#E5E5E0] bg-[#F4F4F2] p-1">
          <button
            type="button"
            onClick={() => setIsLogin(true)}
            aria-pressed={isLogin}
            className={`cursor-pointer rounded-[6px] py-1.5 text-[13px] font-medium transition-colors ${
              isLogin
                ? 'bg-white text-[#0D0D0D] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                : 'text-[#6B6B65] hover:text-[#0D0D0D]'
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => setIsLogin(false)}
            aria-pressed={!isLogin}
            className={`cursor-pointer rounded-[6px] py-1.5 text-[13px] font-medium transition-colors ${
              !isLogin
                ? 'bg-white text-[#0D0D0D] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                : 'text-[#6B6B65] hover:text-[#0D0D0D]'
            }`}
          >
            Create account
          </button>
        </div>

        {isLogin ? <LoginForm state={setIsLogin} /> : <RegisterForm state={setIsLogin} />}
      </div>
    </section>
  );
};

export default AuthPage;
