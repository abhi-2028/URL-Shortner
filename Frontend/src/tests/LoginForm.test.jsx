import { configureStore } from '@reduxjs/toolkit';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LoginForm from '../components/LoginForm.jsx';
import RegisterForm from '../components/RegisterForm.jsx';
import { authRoute } from '../routing/auth.route.js';
import authReducer from '../store/slice/authSlice.js';

const mockLoginUser = vi.fn();
const mockRegisterUser = vi.fn();
const mockNavigate = vi.fn();

vi.mock('../api/user.api.js', () => ({
  loginUser: (...args) => mockLoginUser(...args),
  registerUser: (...args) => mockRegisterUser(...args),
}));

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    Link: ({ to, search, children, ...props }) => {
      const href = search?.mode ? `${to}?mode=${search.mode}` : to;
      return (
        <a href={typeof href === 'string' ? href : '#'} {...props}>
          {children}
        </a>
      );
    },
  };
});

function renderWithStore(node) {
  const store = configureStore({
    reducer: { auth: authReducer },
  });

  render(<Provider store={store}>{node}</Provider>);
  return { store };
}

describe('LoginForm', () => {
  beforeEach(() => {
    mockLoginUser.mockReset();
    mockRegisterUser.mockReset();
    mockNavigate.mockReset();
  });

  it('logs in user, dispatches Redux auth state, and navigates to /dashboard', async () => {
    const user = userEvent.setup();
    const apiUser = { id: 'u1', name: 'Abhirup', email: 'abhirup@example.com' };
    mockLoginUser.mockResolvedValueOnce({ user: apiUser });

    const { store } = renderWithStore(<LoginForm />);

    await user.type(screen.getByLabelText(/email/i), '  abhirup@example.com  ');
    await user.type(screen.getByLabelText(/^password$/i), 'Secret123!');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(mockLoginUser).toHaveBeenCalledWith('abhirup@example.com', 'Secret123!');
    });
    expect(store.getState().auth).toEqual({ user: apiUser, isAuthenticated: true });
    expect(mockNavigate).toHaveBeenCalledWith({ to: '/dashboard' });
  });

  it('displays server error message when login fails', async () => {
    const user = userEvent.setup();
    mockLoginUser.mockRejectedValueOnce(new Error('Invalid credentials'));

    renderWithStore(<LoginForm />);

    await user.type(screen.getByLabelText(/email/i), 'abhirup@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'wrong');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid credentials');
  });

  it('toggles password visibility via accessible button', async () => {
    const user = userEvent.setup();
    renderWithStore(<LoginForm />);

    const passwordInput = screen.getByLabelText(/^password$/i);
    expect(passwordInput).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: /show password/i }));
    expect(passwordInput).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: /hide password/i }));
    expect(passwordInput).toHaveAttribute('type', 'password');
  });

  it('registers a user with trimmed name/email and keeps password hint visible', async () => {
    const user = userEvent.setup();
    const apiUser = { id: 'u2', name: 'Test User', email: 'new@example.com' };
    mockRegisterUser.mockResolvedValueOnce({ user: apiUser });

    const { store } = renderWithStore(<RegisterForm />);
    expect(screen.getByText(/use 6 to 128 characters/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/full name/i), '  Test User  ');
    await user.type(screen.getByLabelText(/email/i), '  new@example.com  ');
    await user.type(screen.getByLabelText(/^password$/i), 'StrongPass1!');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(mockRegisterUser).toHaveBeenCalledWith('Test User', 'new@example.com', 'StrongPass1!');
    });
    expect(store.getState().auth).toEqual({ user: apiUser, isAuthenticated: true });
    expect(mockNavigate).toHaveBeenCalledWith({ to: '/dashboard' });
  });

  it('validates mode search param so only mode=register selects registration', () => {
    expect(authRoute.options.validateSearch({ mode: 'register' })).toEqual({ mode: 'register' });
    expect(authRoute.options.validateSearch({ mode: 'invalid' })).toEqual({ mode: undefined });
    expect(authRoute.options.validateSearch({})).toEqual({ mode: undefined });
  });
});
