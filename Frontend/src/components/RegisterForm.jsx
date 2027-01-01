import { useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { useDispatch } from 'react-redux';
import { ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react';
import { registerUser } from '../api/user.api.js';
import { login } from '../store/slice/authSlice.js';
import { getFriendlyApiError } from '../utils/urlValidation.js';
import Button from './ui/Button.jsx';
import Input from './ui/Input.jsx';

const RegisterForm = () => {
  const [name, setName] = useState('');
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

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName || !trimmedEmail || !password) {
      setError('Please fill in all fields.');
      return;
    }

    if (trimmedName.length > 100) {
      setError('Full name must be 100 characters or fewer.');
      return;
    }

    if (password.length < 6 || password.length > 128) {
      setError('Password must be 6 to 128 characters.');
      return;
    }

    setLoading(true);
    try {
      const data = await registerUser(trimmedName, trimmedEmail, password);
      dispatch(login(data.user));
      navigate({ to: '/dashboard' });
    } catch (err) {
      setError(getFriendlyApiError(err, 'Registration failed. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="font-display text-[32px] font-bold leading-[1.08] tracking-[-0.045em] text-ink sm:text-[44px]">
        Create your account
      </h1>
      <p className="mt-2.5 text-[16px] text-ink-muted">
        Choose custom links and manage them in one place.
      </p>

      {error && (
        <div
          className="mt-5 rounded-[10px] border border-danger/20 bg-danger-soft px-3.5 py-2.5 text-[13.5px] font-medium text-danger"
          role="alert"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-7 space-y-4">
        <div>
          <label
            htmlFor="register-name"
            className="mb-1.5 block text-[13.5px] font-medium text-ink-secondary"
          >
            Full name
          </label>
          <Input
            id="register-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            autoComplete="name"
            maxLength={100}
            required
          />
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="mb-1.5 block text-[13.5px] font-medium text-ink-secondary"
          >
            Email
          </label>
          <Input
            id="register-email"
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
            htmlFor="register-password"
            className="mb-1.5 block text-[13.5px] font-medium text-ink-secondary"
          >
            Password
          </label>
          <div className="relative">
            <Input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Choose a password"
              autoComplete="new-password"
              minLength={6}
              maxLength={128}
              required
              className="pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              className="absolute right-1.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[8px] text-ink-muted transition-colors hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent"
            >
              {showPassword ? (
                <EyeOff className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
              ) : (
                <Eye className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
              )}
            </button>
          </div>
          <p className="mt-1.5 text-[13px] text-ink-muted">Use 6 to 128 characters.</p>
        </div>

        <Button type="submit" size="lg" disabled={loading} className="mt-2 w-full">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Creating account…
            </>
          ) : (
            <>
              Create account
              <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-[14px] text-ink-muted">
        Already have an account?{' '}
        <Link
          to="/auth"
          search={{}}
          className="font-bold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
};

export default RegisterForm;
