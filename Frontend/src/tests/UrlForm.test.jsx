import { configureStore } from '@reduxjs/toolkit';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import UrlForm from '../components/UrlForm.jsx';
import authReducer from '../store/slice/authSlice.js';

const mockCreateShortUrl = vi.fn();

vi.mock('../api/shortUrl.api.js', () => ({
  createShortUrl: (...args) => mockCreateShortUrl(...args),
}));
vi.mock('../api/user.api.js', () => ({
  getCurrentUser: vi.fn().mockResolvedValue({ user: { id: 'u1', name: 'Abhirup' } }),
}));

function renderUrlForm({ isAuthenticated = false } = {}) {
  const store = configureStore({
    reducer: { auth: authReducer },
    preloadedState: {
      auth: {
        user: isAuthenticated ? { id: 'u1', name: 'Abhirup' } : null,
        isAuthenticated,
      },
    },
  });
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

  render(
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <UrlForm />
      </QueryClientProvider>
    </Provider>,
  );

  return { invalidateSpy };
}

describe('UrlForm', () => {
  beforeEach(() => {
    mockCreateShortUrl.mockReset();
  });

  it('shows validation error when submitted empty and hides slug/expiry for guests', () => {
    renderUrlForm({ isAuthenticated: false });

    expect(screen.queryByLabelText(/custom slug/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/expires at/i)).not.toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: /shorten url/i }));
    return waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Please enter a URL.');
    });
  });

  it('submits URL with custom slug when authenticated and invalidates userUrls query', async () => {
    const user = userEvent.setup();
    mockCreateShortUrl.mockResolvedValueOnce('https://url-sml.vercel.app/my-docs');

    const { invalidateSpy } = renderUrlForm({ isAuthenticated: true });

    await user.type(screen.getByLabelText(/destination url/i), 'https://example.com/docs');
    await user.type(screen.getByLabelText(/custom slug/i), 'my-docs');
    await user.click(screen.getByRole('button', { name: /shorten url/i }));

    await waitFor(() => {
      expect(mockCreateShortUrl).toHaveBeenCalledWith('https://example.com/docs', 'my-docs', '');
    });

    expect(await screen.findByRole('link', { name: 'https://url-sml.vercel.app/my-docs' })).toBeInTheDocument();
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['userUrls'] });
  });
});
