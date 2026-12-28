import { describe, expect, it } from 'vitest';
import authReducer, { login, logout } from '../store/slice/authSlice.js';

describe('authSlice', () => {
  it('returns the initial unauthenticated state', () => {
    expect(authReducer(undefined, { type: 'unknown' })).toEqual({
      user: null,
      isAuthenticated: false,
    });
  });

  it('handles login and logout actions', () => {
    const user = { id: '1', name: 'Abhirup', email: 'abhirup@example.com' };
    const loggedInState = authReducer(undefined, login(user));

    expect(loggedInState).toEqual({
      user,
      isAuthenticated: true,
    });

    const loggedOutState = authReducer(loggedInState, logout());
    expect(loggedOutState).toEqual({
      user: null,
      isAuthenticated: false,
    });
  });
});
