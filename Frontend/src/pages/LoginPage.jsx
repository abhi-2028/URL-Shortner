import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser } from '../api/user.api.js';

const LoginPage = () => {
    const [message, setMessage] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (event) => {
        event.preventDefault();
        setMessage('');

        if(!email.trim() || !password) {
            setMessage('Please fill in all fields');
            return;
        }
        setIsLoading(true);

        try {
            await loginUser(email.trim(), password);
            navigate('/dashboard');
            setMessage('Login successful!');
        } catch (error) {
            setMessage(error.message || 'Failed to log in');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="container">
            <section className="card login-card" aria-labelledby="login-title">
                <h1 id="login-title">Welcome back</h1>
                <p className="subtitle">Sign in to manage your short URLs.</p>

                <form className="login-form" onSubmit={handleSubmit}>
                    <label className="login-field">
                        <span>Email</span>
                        <input
                            className="input login-input"
                            type="email"
                            name="email"
                            autoComplete="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </label>

                    <label className="login-field">
                        <span>Password</span>
                        <input
                            className="input login-input"
                            type="password"
                            name="password"
                            autoComplete="current-password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </label>

                    <button className="button login-button" type="submit" disabled={isLoading}>
                        {isLoading ? 'Signing in...' : 'Sign in'}
                    </button>
                </form>

                {message && (
                    <p className="login-status" role="status">
                        {message}
                    </p>
                )}
                <p className="auth-footer">
                    New here? <Link className="auth-link" to="/register">Create an account</Link>
                </p>
            </section>
        </main>
    );
};

export default LoginPage;
