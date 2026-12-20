import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../api/user.api.js';

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName || !trimmedEmail || !password) {
      setMessage('Please fill in all fields.');
      return;
    }

    setIsLoading(true);
    try {
      await registerUser(trimmedName, trimmedEmail, password);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setMessage(error.message || 'Unable to create your account. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="container">
      <section className="card login-card" aria-labelledby="register-title">
        <h1 id="register-title">Create your account</h1>
        <p className="subtitle">Sign up to create and manage your short URLs.</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="login-field">
            <span>Name</span>
            <input
              className="input login-input"
              type="text"
              name="name"
              autoComplete="name"
              placeholder="Your name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </label>

          <label className="login-field">
            <span>Email</span>
            <input
              className="input login-input"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label className="login-field">
            <span>Password</span>
            <input
              className="input login-input"
              type="password"
              name="password"
              autoComplete="new-password"
              placeholder="Create a password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>

          <button className="button login-button" type="submit" disabled={isLoading}>
            {isLoading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        {message && (
          <p className="login-status error" role="alert">
            {message}
          </p>
        )}

        <p className="auth-footer">
          Already have an account? <Link className="auth-link" to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
};

export default RegisterPage;
