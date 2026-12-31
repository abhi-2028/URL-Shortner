import { configureStore } from '@reduxjs/toolkit';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LoginForm from '../components/LoginForm.jsx';
import authReducer from '../store/slice/authSlice.js';

const mockLoginUser = vi.fn();
const mockNavigate = vi.fn();

vi.mock('../api/user.api.js', () => ({
  loginUser: (...args) => mockLoginUser(...args),
}));

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => mockNavigate,
  Link: ({ children, ...props }) => <a {...props}>{children}</a>,
}));

function renderLoginForm(switchMode = vi.fn()) {
  const store = configureStore({
    reducer: { auth: authReducer },
  });

  render(
    <Provider store={store}>
      <LoginForm state={switchMode} />
    </Provider>,
  );

  return { store, switchMode };
}

describe('LoginForm', () => {
  beforeEach(() => {
    mockLoginUser.mockReset();
    mockNavigate.mockReset();
  });

  it('logs in user, dispatches Redux auth state, and navigates to /dashboard', async () => {
    const user = userEvent.setup();
    const apiUser = { id: 'u1', name: 'Abhirup', email: 'abhirup@example.com' };
    mockLoginUser.mockResolvedValueOnce({ user: apiUser });

    const { store } = renderLoginForm();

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

    renderLoginForm();

    await user.type(screen.getByLabelText(/email/i), 'abhirup@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'wrong');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid credentials');
  });

  it('toggles password visibility via accessible button', async () => {
    const user = userEvent.setup();
    renderLoginForm();

    const passwordInput = screen.getByLabelText(/^password$/i);
    expect(passwordInput).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: /show password/i }));
    expect(passwordInput).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: /hide password/i }));
    expect(passwordInput).toHaveAttribute('type', 'password');
  });
});
