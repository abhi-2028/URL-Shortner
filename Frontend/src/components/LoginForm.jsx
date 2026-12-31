import { useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { useDispatch } from 'react-redux';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { loginUser } from '../api/user.api.js';
import { login } from '../store/slice/authSlice.js';
import Button from './ui/Button.jsx';
import Input from './ui/Input.jsx';

const LoginForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    try {
      const data = await loginUser(email.trim(), password);
      dispatch(login(data.user));
      navigate({ to: '/dashboard' });
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="font-display text-[34px] leading-tight tracking-[-0.04em] text-ink sm:text-[44px]">
        Welcome back
      </h1>
      <p className="mt-2 text-[16px] text-ink-muted">
        Sign in to manage your short links.
      </p>

      {error && (
        <div
          className="mt-4 rounded-[8px] border border-red-200 bg-red-50 px-3 py-2.5 text-[13px] text-[#B91C1C]"
          role="alert"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-[13px] font-medium text-[#3F3F3B]"
          >
            Email
          </label>
          <Input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            maxLength={254}
            required
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-[13px] font-medium text-[#3F3F3B]"
          >
            Password
          </label>
          <div className="relative">
            <Input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              maxLength={128}
              required
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[6px] text-[#6B6B65] transition-colors hover:bg-[#F4F4F2] hover:text-[#0D0D0D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]/25"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <Button type="submit" disabled={loading} className="w-full">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : (
            'Sign in'
          )}
        </Button>
      </form>

      <p className="mt-5 text-center text-[13px] text-ink-muted">
        New to Shortli? <Link to="/auth" search={{ mode: 'register' }} className="font-bold text-accent hover:underline">Create an account</Link>
      </p>
    </div>
  );
};

export default LoginForm;
